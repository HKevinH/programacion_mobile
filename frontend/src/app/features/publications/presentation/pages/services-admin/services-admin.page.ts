import { Component, OnDestroy, OnInit } from "@angular/core";
import { FormBuilder, Validators } from "@angular/forms";
import { Subject, takeUntil } from "rxjs";
import { ServiceManagementState } from "../../state/service-management.state";
import { CourtService } from "../../../domain/entities/court-service.entity";

@Component({
  selector: "app-services-admin",
  templateUrl: "./services-admin.page.html",
  styleUrls: ["./services-admin.page.scss"],
  standalone: false,
})
export class ServicesAdminPage implements OnInit, OnDestroy {
  readonly services$ = this.serviceManagementState.services$;
  readonly isLoading$ = this.serviceManagementState.isLoading$;
  readonly error$ = this.serviceManagementState.error$;
  readonly successMessage$ = this.serviceManagementState.successMessage$;

  readonly serviceIcons = [
    { key: "wifi-outline", label: "WiFi" },
    { key: "car-outline", label: "Parqueadero" },
    { key: "water-outline", label: "Baños" },
    { key: "cafe-outline", label: "Tienda/Café" },
    { key: "medical-outline", label: "Primeros Auxilios" },
    { key: "flashlight-outline", label: "Iluminación" },
    { key: "shirt-outline", label: "Vestidores" },
    { key: "storefront-outline", label: "Local Comercial" },
    { key: "shield-checkmark-outline", label: "Seguridad" },
    { key: "beer-outline", label: "Bar" },
  ];

  readonly form = this.fb.group({
    name: ["", [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    iconKey: ["", [Validators.required]],
  });

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly fb: FormBuilder,
    private readonly serviceManagementState: ServiceManagementState,
  ) {}

  ngOnInit(): void {
    this.serviceManagementState.loadServices().pipe(takeUntil(this.destroy$)).subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  selectIcon(iconKey: string): void {
    this.form.patchValue({ iconKey });
  }

  isIconSelected(iconKey: string): boolean {
    return this.form.get("iconKey")?.value === iconKey;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const name = String(this.form.get("name")?.value ?? "").trim();
    const iconKey = String(this.form.get("iconKey")?.value ?? "");

    this.serviceManagementState.createService(name, iconKey)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.form.patchValue({ name: "", iconKey: "" });
          this.form.markAsPristine();
          this.form.markAsUntouched();
        },
      });
  }

  deleteService(id: string): void {
    if (confirm("¿Estás seguro de eliminar este servicio?")) {
      this.serviceManagementState.deleteService(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe();
    }
  }

  trackByService(_index: number, service: CourtService): string {
    return service.id;
  }
}
