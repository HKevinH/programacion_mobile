import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import * as L from "leaflet";
import { Subject, takeUntil } from "rxjs";
import { GeolocationService } from "../../../../../core/services/geolocation.service";
import { CourtLocation } from "../../../domain/entities/court.entity";
import { environment } from "src/environments/environment";

@Component({
  selector: "app-map-picker",
  templateUrl: "./map-picker.component.html",
  styleUrls: ["./map-picker.component.scss"],
  standalone: false,
})
export class MapPickerComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild("mapRoot", { static: true })
  mapRoot!: ElementRef<HTMLDivElement>;

  @Input() value: CourtLocation | null = null;
  @Input() autoDetectLocation = true;
  @Input() allowExpand = true;
  @Input() fullscreenMode = false;
  @Output() locationChange = new EventEmitter<CourtLocation>();

  isDetectingLocation = false;
  locationError: string | null = null;
  isExpandedMapOpen = false;
  locationDenied = false;

  private map?: L.Map;
  private marker?: L.Marker;
  private activeTileLayer?: L.TileLayer;
  private tileFallbackTimeoutId?: ReturnType<typeof setTimeout>;
  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly geolocationService: GeolocationService,
    private readonly ngZone: NgZone,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngAfterViewInit(): void {
    this.initMap();
    if (this.autoDetectLocation) {
      this.useDeviceLocation();
    }
    // Notify Angular of any state changes that happened synchronously
    // during initMap() / useDeviceLocation() to prevent NG0100.
    this.cdr.detectChanges();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.tileFallbackTimeoutId) {
      clearTimeout(this.tileFallbackTimeoutId);
      this.tileFallbackTimeoutId = undefined;
    }
    if (this.map) {
      this.map.remove();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes["value"] || !this.map || !this.value) {
      return;
    }

    this.locationError = null;
    this.locationDenied = false;
    this.map.setView([this.value.latitude, this.value.longitude], 15);
    if (this.marker) {
      this.marker.setLatLng([this.value.latitude, this.value.longitude]);
      return;
    }

    this.marker = L.marker([this.value.latitude, this.value.longitude], {
      draggable: true,
      icon: this.createPinIcon(),
    }).addTo(this.map);
    this.bindMarkerDragEvents(this.marker);
  }

  openExpandedMap(): void {
    if (!this.allowExpand) {
      return;
    }
    this.isExpandedMapOpen = true;
  }

  closeExpandedMap(): void {
    this.isExpandedMapOpen = false;
  }

  onExpandedMapOpenChange(isOpen: boolean): void {
    this.isExpandedMapOpen = isOpen;
  }

  onExpandedLocationChange(location: CourtLocation): void {
    this.locationError = null;
    this.value = location;
    this.locationChange.emit(location);
  }

  private initMap(): void {
    this.map = L.map(this.mapRoot.nativeElement, {
      zoomControl: true,
      preferCanvas: true,
    });

    if (this.value) {
      this.map.setView([this.value.latitude, this.value.longitude], 15);
    } else {
      this.map.fitWorld();
    }

    const mapboxToken = environment.mapboxToken?.trim();
    const rawStyle = environment.mapboxStyleUrl ?? "mapbox://styles/mapbox/streets-v12";

    if (mapboxToken) {
      const styleId = this.normalizeMapboxStyleId(rawStyle);
      this.attachMapboxLayerWithFallback(mapboxToken, styleId);
    } else {
      this.attachOpenStreetMapLayer();
    }

    if (this.value) {
      this.marker = L.marker([this.value.latitude, this.value.longitude], {
        draggable: true,
        icon: this.createPinIcon(),
      }).addTo(this.map);
      this.bindMarkerDragEvents(this.marker);
    }

    this.map.on("click", (event: L.LeafletMouseEvent) => {
      const coords: CourtLocation = {
        latitude: Number(event.latlng.lat.toFixed(6)),
        longitude: Number(event.latlng.lng.toFixed(6)),
      };
      this.ngZone.run(() => {
        this.locationError = null;
        this.locationDenied = false;
        this.applyLocation(coords);
        this.locationChange.emit(coords);
      });
    });

    // The map can mount inside cards/modals; force a size recompute.
    setTimeout(() => {
      this.map?.invalidateSize(false);
    }, 120);
  }

  private normalizeMapboxStyleId(input: string): string {
    const value = String(input || "").trim();
    if (!value) {
      return "mapbox/streets-v12";
    }

    if (value.startsWith("mapbox://styles/")) {
      return value.replace(/^mapbox:\/\/styles\//, "");
    }

    const stylePathMatch = value.match(/\/styles\/v1\/([^/?#]+\/[^/?#.]+)/i);
    if (stylePathMatch?.[1]) {
      return stylePathMatch[1];
    }

    const iframeMatch = value.match(/\/styles\/v1\/([^/?#]+\/[^/?#]+)\.html/i);
    if (iframeMatch?.[1]) {
      return iframeMatch[1];
    }

    return value;
  }

  useDeviceLocation(): void {
    this.isDetectingLocation = true;
    this.locationError = null;
    this.locationDenied = false;

    this.geolocationService
      .getCurrentLocation()
      .pipe(takeUntil(this.destroy$))
      .subscribe((result) => {
        this.isDetectingLocation = false;
        if (!result.location) {
          this.locationError = result.error;
          this.locationDenied = result.denied;
          return;
        }

        this.applyLocation(result.location, true);
        this.locationChange.emit(result.location);
      });
  }

  onExpandedModalDismissed(): void {
    this.isExpandedMapOpen = false;
  }

  private applyLocation(location: CourtLocation, centerMap = false): void {
    if (centerMap && this.map) {
      this.map.setView([location.latitude, location.longitude], 15);
    }

    if (this.marker) {
      this.marker.setLatLng([location.latitude, location.longitude]);
      return;
    }

    if (this.map) {
      this.marker = L.marker([location.latitude, location.longitude], {
        draggable: true,
        icon: this.createPinIcon(),
      }).addTo(this.map);
      this.bindMarkerDragEvents(this.marker);
    }
  }

  private attachMapboxLayerWithFallback(mapboxToken: string, styleId: string): void {
    if (!this.map) {
      return;
    }

    const mapboxLayer = L.tileLayer(
      `https://api.mapbox.com/styles/v1/${styleId}/tiles/256/{z}/{x}/{y}?access_token=${mapboxToken}`,
      {
        tileSize: 256,
        zoomOffset: 0,
        maxZoom: 18,
        updateWhenIdle: true,
        updateWhenZooming: false,
        attribution:
          '&copy; <a href="https://www.mapbox.com/about/maps/">Mapbox</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      },
    );

    let hasLoadedAnyTile = false;
    const switchToFallback = (): void => {
      if (hasLoadedAnyTile || !this.map) {
        return;
      }
      console.warn("[MapPicker] Mapbox failed to load tiles. Switching to OpenStreetMap fallback...");
      this.detachActiveTileLayer();
      this.attachOpenStreetMapLayer();
    };

    mapboxLayer.on("tileload", () => {
      console.log("[MapPicker] Mapbox tile loaded successfully!");
      hasLoadedAnyTile = true;
      if (this.tileFallbackTimeoutId) {
        clearTimeout(this.tileFallbackTimeoutId);
        this.tileFallbackTimeoutId = undefined;
      }
    });

    mapboxLayer.on("tileerror", (event) => {
      console.error("[MapPicker] Mapbox tile loading error:", event);
      switchToFallback();
    });

    this.detachActiveTileLayer();
    this.activeTileLayer = mapboxLayer.addTo(this.map);

    // If Mapbox is slow or blocked, fail fast to OSM so the user never sees a white map.
    this.tileFallbackTimeoutId = setTimeout(() => {
      console.warn("[MapPicker] Mapbox loading timed out after 3.5s. Attempting OpenStreetMap fallback...");
      switchToFallback();
    }, 3500);
  }

  private attachOpenStreetMapLayer(): void {
    if (!this.map) {
      return;
    }
    this.detachActiveTileLayer();
    console.log("[MapPicker] Attaching OpenStreetMap tile layer...");

    const osmLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors",
    });

    osmLayer.on("tileload", () => {
      console.log("[MapPicker] OpenStreetMap tile loaded successfully!");
    });

    osmLayer.on("tileerror", (event) => {
      console.error("[MapPicker] OpenStreetMap tile loading error:", event);
    });

    this.activeTileLayer = osmLayer.addTo(this.map);
  }

  private detachActiveTileLayer(): void {
    if (!this.activeTileLayer || !this.map) {
      return;
    }
    this.map.removeLayer(this.activeTileLayer);
    this.activeTileLayer = undefined;
  }

  get locationButtonLabel(): string {
    if (this.isDetectingLocation) {
      return "Buscando ubicacion...";
    }
    if (this.locationDenied) {
      return "Volver a solicitar ubicacion";
    }
    return "Usar ubicacion actual";
  }

  private bindMarkerDragEvents(marker: L.Marker): void {
    marker.on("dragend", (event: L.LeafletEvent) => {
      const latLng = (event.target as L.Marker).getLatLng();
      if (!latLng) {
        return;
      }
      const coords: CourtLocation = {
        latitude: Number(latLng.lat.toFixed(6)),
        longitude: Number(latLng.lng.toFixed(6)),
      };
      this.ngZone.run(() => {
        this.locationError = null;
        this.locationDenied = false;
        this.locationChange.emit(coords);
      });
    });
  }

  private createPinIcon(): L.DivIcon {
    return L.divIcon({
      className: "map-picker-pin",
      html: '<div class="map-picker-pin__dot"></div><div class="map-picker-pin__tip"></div>',
      iconSize: [30, 40],
      iconAnchor: [15, 36],
    });
  }
}
