import { Component, EventEmitter, Input, Output } from "@angular/core";
import { CourtService } from "../../../domain/entities/court-service.entity";

@Component({
  selector: "app-service-multi-select",
  templateUrl: "./service-multi-select.component.html",
  styleUrls: ["./service-multi-select.component.scss"],
  standalone: false,
})
export class ServiceMultiSelectComponent {
  @Input() services: CourtService[] = [];
  @Input() selectedServiceIds: string[] = [];
  @Output() selectedServiceIdsChange = new EventEmitter<string[]>();

  toggleService(serviceId: string): void {
    const current = new Set(this.selectedServiceIds);
    if (current.has(serviceId)) {
      current.delete(serviceId);
    } else {
      current.add(serviceId);
    }
    this.selectedServiceIdsChange.emit(Array.from(current));
  }

  isSelected(serviceId: string): boolean {
    return this.selectedServiceIds.includes(serviceId);
  }

  trackByServiceId(_index: number, service: CourtService): string {
    return service.id;
  }
}
