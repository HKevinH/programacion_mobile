import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { CourtLocation } from "../../../domain/entities/court.entity";
import { Sport } from "../../../domain/entities/sport.entity";

export interface CourtFormValue {
  name: string;
  description: string;
  location: CourtLocation;
  sportIds: string[];
  rentalPrice: number;
  allowsOnlinePayment: boolean;
  images: File[];
}

@Component({
  selector: "app-court-form",
  templateUrl: "./court-form.component.html",
  styleUrls: ["./court-form.component.scss"],
  standalone: false,
})
export class CourtFormComponent implements OnChanges {
  @Input() sports: Sport[] = [];
  @Input() isLoading = false;
  @Output() submitted = new EventEmitter<CourtFormValue>();

  form: FormGroup;
  selectedImages: File[] = [];
  imagePreviews: string[] = [];
  showImageValidationError = false;

  constructor(private readonly fb: FormBuilder) {
    this.form = this.fb.group({
      name: ["", [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
      description: ["", [Validators.required, Validators.minLength(10), Validators.maxLength(600)]],
      latitude: [null, [Validators.required, Validators.min(-90), Validators.max(90)]],
      longitude: [null, [Validators.required, Validators.min(-180), Validators.max(180)]],
      sportIds: [[], [Validators.required]],
      rentalPrice: [null, [Validators.required, Validators.min(0.01)]],
      allowsOnlinePayment: [false],
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["sports"] && this.sports.length > 0) {
      const selected = this.form.get("sportIds")?.value as string[] | null;
      if (!selected || selected.length === 0) {
        return;
      }

      const available = new Set(this.sports.map((sport) => sport.id));
      const filtered = selected.filter((id) => available.has(id));
      this.form.patchValue({ sportIds: filtered }, { emitEvent: false });
    }
  }

  get selectedLocation(): CourtLocation | null {
    const latitude = this.form.get("latitude")?.value;
    const longitude = this.form.get("longitude")?.value;
    if (typeof latitude !== "number" || typeof longitude !== "number") {
      return null;
    }
    return { latitude, longitude };
  }

  onLocationChange(location: CourtLocation): void {
    this.form.patchValue({
      latitude: location.latitude,
      longitude: location.longitude,
    });
    this.form.get("latitude")?.markAsTouched();
    this.form.get("longitude")?.markAsTouched();
  }

  onSportsChange(sportIds: string[]): void {
    this.form.patchValue({ sportIds });
    this.form.get("sportIds")?.markAsTouched();
  }

  submit(): void {
    if (this.selectedImages.length < 1) {
      this.showImageValidationError = true;
      this.form.markAllAsTouched();
      return;
    }

    console.log("Submitting court form with values:", this.form.value, "and images:", this.selectedImages);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      console.log("Form is invalid. Current errors:", {
        name: this.form.get("name")?.errors,
        description: this.form.get("description")?.errors,
        latitude: this.form.get("latitude")?.errors,
        longitude: this.form.get("longitude")?.errors,
        sportIds: this.form.get("sportIds")?.errors,
        rentalPrice: this.form.get("rentalPrice")?.errors,
      });
      return;
    }

    console.log("Form is valid. Proceeding to emit submitted event.");

    const raw = this.form.value as {
      name: string;
      description: string;
      latitude: number;
      longitude: number;
      sportIds: string[];
      rentalPrice: number;
      allowsOnlinePayment: boolean;
    };
    console.log("Submitting court form with values:", raw, "and images:", this.selectedImages);

    this.submitted.emit({
      name: raw.name,
      description: raw.description,
      location: {
        latitude: Number(raw.latitude),
        longitude: Number(raw.longitude),
      },
      sportIds: raw.sportIds,
      rentalPrice: Number(raw.rentalPrice),
      allowsOnlinePayment: raw.allowsOnlinePayment,
      images: this.selectedImages,
    });
  }

  onGalleryImagesSelected(event: Event): void {
    this.onImagesSelected(event);
  }

  onCameraImagesSelected(event: Event): void {
    this.onImagesSelected(event);
  }

  removeImage(index: number): void {
    this.selectedImages = this.selectedImages.filter((_, idx) => idx !== index);
    this.imagePreviews = this.imagePreviews.filter((_, idx) => idx !== index);
    if (this.selectedImages.length > 0) {
      this.showImageValidationError = false;
    }
  }

  private onImagesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    if (files.length === 0) {
      return;
    }

    const remainingSlots = Math.max(0, 5 - this.selectedImages.length);
    const filesToAdd = files.slice(0, remainingSlots);
    if (filesToAdd.length === 0) {
      input.value = "";
      return;
    }

    this.selectedImages = [...this.selectedImages, ...filesToAdd];
    if (this.selectedImages.length > 0) {
      this.showImageValidationError = false;
    }
    filesToAdd.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          this.imagePreviews = [...this.imagePreviews, reader.result];
        }
      };
      reader.readAsDataURL(file);
    });

    input.value = "";
  }

  get hasImageValidationError(): boolean {
    return this.showImageValidationError && this.selectedImages.length < 1;
  }
}
