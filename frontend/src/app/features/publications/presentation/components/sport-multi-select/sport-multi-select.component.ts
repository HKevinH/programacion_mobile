import { Component, EventEmitter, Input, Output } from "@angular/core";
import { Sport } from "../../../domain/entities/sport.entity";

@Component({
  selector: "app-sport-multi-select",
  templateUrl: "./sport-multi-select.component.html",
  styleUrls: ["./sport-multi-select.component.scss"],
  standalone: false,
})
export class SportMultiSelectComponent {
  @Input() sports: Sport[] = [];
  @Input() selectedSportIds: string[] = [];
  @Output() selectedSportIdsChange = new EventEmitter<string[]>();

  toggleSport(sportId: string): void {
    const current = new Set(this.selectedSportIds);
    if (current.has(sportId)) {
      current.delete(sportId);
    } else {
      current.add(sportId);
    }
    this.selectedSportIdsChange.emit(Array.from(current));
  }

  isSelected(sportId: string): boolean {
    return this.selectedSportIds.includes(sportId);
  }

  trackBySportId(_index: number, sport: Sport): string {
    return sport.id;
  }
}
