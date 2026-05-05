import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { Court, CourtLocation } from "../../../domain/entities/court.entity";
import { Sport } from "../../../domain/entities/sport.entity";
import { CourtService } from "../../../domain/entities/court-service.entity";

export interface CourtFormValue {
  name: string;
  description: string;
  address?: string;
  location: CourtLocation;
  sportIds: string[];
  serviceIds: string[];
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
  @Input() services: CourtService[] = [];
  @Input() initialData: Court | null = null;
  @Input() isEdit = false;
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
      address: ["", [Validators.maxLength(200)]],
      latitude: [null, [Validators.required, Validators.min(-90), Validators.max(90)]],
      longitude: [null, [Validators.required, Validators.min(-180), Validators.max(180)]],
      sportIds: [[], [Validators.required]],
      serviceIds: [[]],
      rentalPrice: [null, [Validators.required, Validators.min(0.01)]],
      allowsOnlinePayment: [false],
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["initialData"] && this.initialData) {
      this.form.patchValue({
        name: this.initialData.name,
        description: this.initialData.description,
        address: this.initialData.address ?? "",
        latitude: this.initialData.location.latitude,
        longitude: this.initialData.location.longitude,
        sportIds: this.initialData.sportIds,
        serviceIds: this.initialData.serviceIds ?? [],
        rentalPrice: this.initialData.rentalPrice,
        allowsOnlinePayment: this.initialData.allowsOnlinePayment,
      });
    }

    if (changes["sports"] && this.sports.length > 0) {
      const selected = this.form.get("sportIds")?.value as string[] | null;
      if (!selected || selected.length === 0) {
        return;
      }

      const available = new Set(this.sports.map((sport) => sport.id));
      const filtered = selected.filter((id) => available.has(id));
      this.form.patchValue({ sportIds: filtered }, { emitEvent: false });
    }

    if (changes["services"] && this.services.length > 0) {
      const selected = this.form.get("serviceIds")?.value as string[] | null;
      if (!selected || selected.length === 0) {
        return;
      }

      const available = new Set(this.services.map((s) => s.id));
      const filtered = selected.filter((id) => available.has(id));
      this.form.patchValue({ serviceIds: filtered }, { emitEvent: false });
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

  onServicesChange(serviceIds: string[]): void {
    this.form.patchValue({ serviceIds });
    this.form.get("serviceIds")?.markAsTouched();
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
    const hasExistingImages = this.isEdit && this.initialData && this.initialData.imageUrls && this.initialData.imageUrls.length > 0;
    
    if (this.selectedImages.length < 1 && !hasExistingImages) {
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
      address: string;
      latitude: number;
      longitude: number;
      sportIds: string[];
      serviceIds: string[];
      rentalPrice: number;
      allowsOnlinePayment: boolean;
    };
    this.submitted.emit({
      name: raw.name,
      description: raw.description,
      address: raw.address,
      location: {
        latitude: Number(raw.latitude),
        longitude: Number(raw.longitude),
      },
      sportIds: raw.sportIds,
      serviceIds: raw.serviceIds,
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
    const hasExistingImages = this.isEdit && this.initialData && this.initialData.imageUrls && this.initialData.imageUrls.length > 0;
    return this.showImageValidationError && this.selectedImages.length < 1 && !hasExistingImages;
  }

  reset(): void {
    this.form.reset({
      name: "",
      description: "",
      address: "",
      latitude: null,
      longitude: null,
      sportIds: [],
      serviceIds: [],
      rentalPrice: null,
      allowsOnlinePayment: false,
    });
    this.selectedImages = [];
    this.imagePreviews = [];
    this.showImageValidationError = false;
  }
}
