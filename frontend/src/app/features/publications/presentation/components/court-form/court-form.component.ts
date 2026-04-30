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
  @Output() validationFailed = new EventEmitter<void>();

  form: FormGroup;
  selectedImages: File[] = [];
  imagePreviews: string[] = [];
  showImageValidationError = false;

  constructor(private readonly fb: FormBuilder) {
    this.form = this.fb.group({
      name: ["", [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
      description: ["", [Validators.required, Validators.minLength(6), Validators.maxLength(600)]],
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

  /**
   * Formatea el precio mientras el usuario escribe
   * Convierte entrada a número y mantiene el formato visual
   * Ej: Usuario ve "$ 45.000" pero guarda 45000
   */
  onPriceInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value;

    // Remover caracteres especiales y espacios para obtener el número puro
    const numericValue = value.replace(/[^\d]/g, "");

    if (!numericValue) {
      this.form.patchValue({ rentalPrice: null }, { emitEvent: false });
      input.value = "";
      return;
    }

    const numValue = Number(numericValue);

    // Guardar el número puro en el formulario
    this.form.patchValue({ rentalPrice: numValue }, { emitEvent: false });

    // Mostrar el valor formateado con separadores de miles (colombiano)
    const formatted = this.formatColombianPrice(numValue);
    input.value = formatted;
  }

  /**
   * Formatea un número al formato colombiano de precios
   * Ejemplo: 45000 -> "$ 45.000"
   */
  private formatColombianPrice(value: number): string {
    if (!value || value <= 0) return "";
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  }

  submit(): void {
    if (this.selectedImages.length < 1) {
      this.showImageValidationError = true;
      this.form.markAllAsTouched();
      this.validationFailed.emit();
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.validationFailed.emit();
      return;
    }

    const raw = this.form.value as {
      name: string;
      description: string;
      latitude: number;
      longitude: number;
      sportIds: string[];
      rentalPrice: number;
      allowsOnlinePayment: boolean;
    };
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

  reset(): void {
    this.form.reset({
      name: "",
      description: "",
      latitude: null,
      longitude: null,
      sportIds: [],
      rentalPrice: null,
      allowsOnlinePayment: false,
    });
    this.selectedImages = [];
    this.imagePreviews = [];
    this.showImageValidationError = false;
  }
}
