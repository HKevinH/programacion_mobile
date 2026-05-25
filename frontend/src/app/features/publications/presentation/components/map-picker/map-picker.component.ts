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
  @ViewChild("expandedMapPicker")
  private expandedMapPicker?: MapPickerComponent;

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
  private readonly initialCenter: L.LatLngExpression = [4.711, -74.0721];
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

  openExpandedMap(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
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

  onExpandedModalPresented(): void {
    this.expandedMapPicker?.refreshSize();
    setTimeout(() => this.expandedMapPicker?.refreshSize(), 180);
  }

  refreshSize(): void {
    this.map?.invalidateSize({ animate: false, pan: false });
  }

  private initMap(): void {
    this.map = L.map(this.mapRoot.nativeElement, {
      zoomControl: true,
      preferCanvas: true,
      doubleClickZoom: false,
    });

    if (this.value) {
      this.map.setView([this.value.latitude, this.value.longitude], 15);
    } else {
      this.map.setView(this.initialCenter, 12);
    }

    if (environment.mapProvider === "mapbox" && environment.mapboxToken?.trim()) {
      this.attachMapboxLayerWithFallback(
        environment.mapboxToken.trim(),
        this.normalizeMapboxStyleId(environment.mapboxStyleUrl),
      );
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

  private normalizeMapboxStyleId(input: string): string {
    const value = String(input || "").trim();
    if (!value) {
      return "mapbox/streets-v12";
    }
    if (value.startsWith("mapbox://styles/")) {
      return value.replace(/^mapbox:\/\/styles\//, "");
    }
    const stylePathMatch = value.match(/\/styles\/v1\/([^/?#]+\/[^/?#.]+)/i);
    return stylePathMatch?.[1] ?? value;
  }

  private attachMapboxLayerWithFallback(mapboxToken: string, styleId: string): void {
    if (!this.map) {
      return;
    }

    const mapboxLayer = L.tileLayer(
      `https://api.mapbox.com/styles/v1/${styleId}/tiles/256/{z}/{x}/{y}?access_token=${mapboxToken}`,
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.mapbox.com/about/maps/">Mapbox</a> &copy; OpenStreetMap contributors',
      },
    );

    let hasLoadedTiles = false;
    mapboxLayer.on("tileload", () => {
      hasLoadedTiles = true;
      if (this.tileFallbackTimeoutId) {
        clearTimeout(this.tileFallbackTimeoutId);
        this.tileFallbackTimeoutId = undefined;
      }
    });
    mapboxLayer.on("tileerror", (_event: L.TileErrorEvent) => {
      if (!hasLoadedTiles) {
        this.attachOpenStreetMapLayer();
      }
    });

    this.detachActiveTileLayer();
    this.activeTileLayer = mapboxLayer.addTo(this.map);
    this.tileFallbackTimeoutId = setTimeout(() => {
      if (!hasLoadedTiles) {
        this.attachOpenStreetMapLayer();
      }
    }, 3500);
  }

  private attachOpenStreetMapLayer(): void {
    if (!this.map) {
      return;
    }
    if (this.tileFallbackTimeoutId) {
      clearTimeout(this.tileFallbackTimeoutId);
      this.tileFallbackTimeoutId = undefined;
    }
    this.detachActiveTileLayer();
    const osmLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors",
    });

    osmLayer.on("tileerror", (event: L.TileErrorEvent) => {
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
