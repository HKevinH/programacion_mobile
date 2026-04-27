import { Component, EventEmitter, Input, Output } from "@angular/core";

@Component({
  selector: "app-star-rating",
  templateUrl: "./star-rating.component.html",
  styleUrls: ["./star-rating.component.scss"],
  standalone: false,
})
export class StarRatingComponent {
  @Input() rating: number | null = 0;
  @Input() readonly = true;
  @Input() size: "sm" | "md" | "lg" = "md";
  @Output() ratingChange = new EventEmitter<number>();

  stars = [1, 2, 3, 4, 5];

  get currentRating(): number {
    return this.rating ?? 0;
  }

  getIconName(star: number): string {
    const value = this.currentRating;
    if (value >= star) {
      return "star";
    }
    if (value >= star - 0.5) {
      return "star-half";
    }
    return "star-outline";
  }

  setRating(star: number): void {
    if (this.readonly) {
      return;
    }
    this.rating = star;
    this.ratingChange.emit(star);
  }
}
