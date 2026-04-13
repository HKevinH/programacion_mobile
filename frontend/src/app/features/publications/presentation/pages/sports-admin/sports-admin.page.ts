import { Component, OnDestroy, OnInit } from "@angular/core";
import { FormBuilder, Validators } from "@angular/forms";
import { Subject, takeUntil } from "rxjs";
import { SportManagementState } from "../../state/sport-management.state";
import { SportIcon } from "../../../domain/entities/sport.entity";

@Component({
  selector: "app-sports-admin",
  templateUrl: "./sports-admin.page.html",
  styleUrls: ["./sports-admin.page.scss"],
  standalone: false,
})
export class SportsAdminPage implements OnInit, OnDestroy {
  readonly icons$ = this.sportManagementState.icons$;
  readonly sports$ = this.sportManagementState.sports$;
  readonly isLoading$ = this.sportManagementState.isLoading$;
  readonly error$ = this.sportManagementState.error$;
  readonly successMessage$ = this.sportManagementState.successMessage$;

  readonly form = this.fb.group({
    name: ["", [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    iconKey: ["", [Validators.required]],
  });

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly fb: FormBuilder,
    private readonly sportManagementState: SportManagementState,
  ) {}

  ngOnInit(): void {
    this.sportManagementState.loadSports().pipe(takeUntil(this.destroy$)).subscribe();
    this.sportManagementState.loadIconCatalog().pipe(takeUntil(this.destroy$)).subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  selectIcon(icon: SportIcon): void {
    this.form.patchValue({ iconKey: icon.key });
  }

  isIconSelected(icon: SportIcon): boolean {
    return this.form.get("iconKey")?.value === icon.key;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const name = String(this.form.get("name")?.value ?? "").trim();
    const iconKey = String(this.form.get("iconKey")?.value ?? "");

    this.sportManagementState.createSport(name, iconKey)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.form.patchValue({ name: "" });
          this.form.get("name")?.markAsPristine();
        },
      });
  }

  trackByIcon(_index: number, icon: SportIcon): string {
    return icon.key;
  }

  trackBySport(_index: number, sport: { id: string }): string {
    return sport.id;
  }
}
