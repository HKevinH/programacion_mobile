import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import { Subject, takeUntil } from "rxjs";
import { GeolocationService } from "../../../../../core/services/geolocation.service";
import { CourtLocation } from "../../../domain/entities/court.entity";
import { environment } from "src/environments/environment";

interface LeafletMap {
  setView(coords: [number, number], zoom: number): LeafletMap;
  fitWorld(): LeafletMap;
  invalidateSize(): LeafletMap;
  on(
    eventName: string,
    handler: (event: { latlng: { lat: number; lng: number } }) => void,
  ): void;
  remove(): void;
}

interface LeafletMarker {
  setLatLng(coords: [number, number]): LeafletMarker;
  addTo(map: LeafletMap): LeafletMarker;
}

interface LeafletGlobal {
  map(container: HTMLElement): LeafletMap;
  tileLayer(url: string, options: Record<string, unknown>): { addTo(map: LeafletMap): void };
  marker(coords: [number, number], options?: Record<string, unknown>): LeafletMarker;
}

declare global {
  interface Window {
    L?: LeafletGlobal;
  }
}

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

  private map?: LeafletMap;
  private marker?: LeafletMarker;
  private readonly destroy$ = new Subject<void>();

  constructor(private readonly geolocationService: GeolocationService) { }

  async ngAfterViewInit(): Promise<void> {
    await this.ensureLeafletLoaded();
    this.initMap();
    if (this.autoDetectLocation) {
      this.useDeviceLocation();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.map) {
      this.map.remove();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes["value"] || !this.map || !this.value) {
      return;
    }

    this.locationError = null;
    this.map.setView([this.value.latitude, this.value.longitude], 15);
    if (this.marker) {
      this.marker.setLatLng([this.value.latitude, this.value.longitude]);
      return;
    }

    const leaflet = window.L;
    if (!leaflet) {
      return;
    }

    this.marker = leaflet
      .marker([this.value.latitude, this.value.longitude], { draggable: false })
      .addTo(this.map);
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
    const leaflet = window.L;
    if (!leaflet) {
      return;
    }

    this.map = leaflet.map(this.mapRoot.nativeElement);
    if (this.value) {
      this.map.setView([this.value.latitude, this.value.longitude], 15);
    } else {
      this.map.fitWorld();
    }

    const mapboxToken = environment.mapboxToken?.trim();
    const rawStyle = environment.mapboxStyleUrl ?? "mapbox://styles/mapbox/streets-v12";

    if (mapboxToken) {
      leaflet
        .tileLayer(
          `https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/256/{z}/{x}/{y}@2x?access_token=${mapboxToken}`,
          {
            tileSize: 512,
            zoomOffset: -1,
            maxZoom: 20,
            attribution:
              '&copy; <a href="https://www.mapbox.com/about/maps/">Mapbox</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          } as Record<string, unknown>,
        )
        .addTo(this.map);
    } else {
      leaflet
        .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: "&copy; OpenStreetMap contributors",
        })
        .addTo(this.map);
    }

    if (this.value) {
      this.marker = leaflet
        .marker([this.value.latitude, this.value.longitude], { draggable: false })
        .addTo(this.map);
    }

    this.map.on("click", (event: { latlng: { lat: number; lng: number } }) => {
      const coords: CourtLocation = {
        latitude: Number(event.latlng.lat.toFixed(6)),
        longitude: Number(event.latlng.lng.toFixed(6)),
      };
      this.locationError = null;
      this.applyLocation(coords);
      this.locationChange.emit(coords);
    });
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

    this.geolocationService
      .getCurrentLocation()
      .pipe(takeUntil(this.destroy$))
      .subscribe((result) => {
        this.isDetectingLocation = false;
        if (!result.location) {
          this.locationError = result.error;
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
    const leaflet = window.L;
    if (!leaflet) {
      return;
    }

    if (centerMap && this.map) {
      this.map.setView([location.latitude, location.longitude], 15);
    }

    if (this.marker) {
      this.marker.setLatLng([location.latitude, location.longitude]);
      return;
    }

    if (this.map) {
      this.marker = leaflet
        .marker([location.latitude, location.longitude], { draggable: false })
        .addTo(this.map);
    }
  }

  private async ensureLeafletLoaded(): Promise<void> {
    if (window.L) {
      return;
    }

    this.ensureLeafletStyles();
    await this.loadScript("https://unpkg.com/leaflet@1.9.4/dist/leaflet.js");
  }

  private ensureLeafletStyles(): void {
    const stylesheetId = "leaflet-stylesheet";
    const existing = document.getElementById(stylesheetId);
    if (existing) {
      return;
    }

    const link = document.createElement("link");
    link.id = stylesheetId;
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
  }

  private loadScript(src: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        resolve();
        return;
      }

      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("No se pudo cargar el mapa"));
      document.body.appendChild(script);
    });
  }
}
