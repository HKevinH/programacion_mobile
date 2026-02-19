import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
  ViewChild,
} from "@angular/core";
import { CourtLocation } from "../../../domain/entities/court.entity";

interface LeafletMap {
  setView(coords: [number, number], zoom: number): LeafletMap;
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
export class MapPickerComponent implements AfterViewInit, OnDestroy {
  @ViewChild("mapRoot", { static: true })
  mapRoot!: ElementRef<HTMLDivElement>;

  @Input() value: CourtLocation | null = null;
  @Output() locationChange = new EventEmitter<CourtLocation>();

  private map?: LeafletMap;
  private marker?: LeafletMarker;
  private readonly defaultLocation: CourtLocation = {
    latitude: -0.1807,
    longitude: -78.4678,
  };

  async ngAfterViewInit(): Promise<void> {
    await this.ensureLeafletLoaded();
    this.initMap();
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  private initMap(): void {
    const leaflet = window.L;
    if (!leaflet) {
      return;
    }

    const selected = this.value ?? this.defaultLocation;
    this.map = leaflet.map(this.mapRoot.nativeElement).setView(
      [selected.latitude, selected.longitude],
      15,
    );

    leaflet
      .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors",
      })
      .addTo(this.map);

    this.marker = leaflet
      .marker([selected.latitude, selected.longitude], { draggable: false })
      .addTo(this.map);

    // Sync initial map point with parent form state.
    this.locationChange.emit(selected);

    this.map.on("click", (event: { latlng: { lat: number; lng: number } }) => {
      const coords = {
        latitude: Number(event.latlng.lat.toFixed(6)),
        longitude: Number(event.latlng.lng.toFixed(6)),
      };

      if (this.marker) {
        this.marker.setLatLng([coords.latitude, coords.longitude]);
      }

      this.locationChange.emit(coords);
    });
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
