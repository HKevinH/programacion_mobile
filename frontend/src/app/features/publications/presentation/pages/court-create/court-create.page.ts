import { Component, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { Observable, Subject, takeUntil } from "rxjs";
import { Sport } from "../../../domain/entities/sport.entity";
import { GetSportsUseCase } from "../../../application/use-cases/get-sports.use-case";
import { GetCourtServicesUseCase } from "../../../application/use-cases/court-services.use-cases";
import { CourtManagementState } from "../../state/court-management.state";
import { CourtFormComponent, CourtFormValue } from "../../components/court-form/court-form.component";
import { AlertController, NavController, IonContent } from "@ionic/angular";

@Component({
  selector: "app-court-create",
  templateUrl: "./court-create.page.html",
  styleUrls: ["./court-create.page.scss"],
  standalone: false,
})
export class CourtCreatePage implements OnInit, OnDestroy {
  @ViewChild(CourtFormComponent) private courtForm?: CourtFormComponent;
  @ViewChild(IonContent) private content?: IonContent;

  readonly sports$: Observable<Sport[]> = this.getSportsUseCase.execute();
  readonly services$ = this.getCourtServicesUseCase.execute();
  readonly isLoading$ = this.courtManagementState.isLoading$;
  readonly error$ = this.courtManagementState.error$;
  readonly successMessage$ = this.courtManagementState.successMessage$;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly getSportsUseCase: GetSportsUseCase,
    private readonly getCourtServicesUseCase: GetCourtServicesUseCase,
    private readonly courtManagementState: CourtManagementState,
    private readonly alertController: AlertController,
    private readonly navCtrl: NavController
  ) {}

  ngOnInit(): void {
    this.courtManagementState.clearMessages();
  }

  ngOnDestroy(): void {
    this.courtManagementState.clearMessages();
    this.destroy$.next();
    this.destroy$.complete();
  }

  async createCourt(payload: CourtFormValue): Promise<void> {
    this.courtManagementState
      .createCourt(payload)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: async () => {
          this.courtForm?.reset();
          await this.showSuccessAlert();
          this.navCtrl.back();
        },
        error: () => {
          this.onValidationFailed();
        },
      });
  }

  onValidationFailed(): void {
    this.content?.scrollToTop(600);
  }

  private async showSuccessAlert() {
    const alert = await this.alertController.create({
      header: '¡Éxito!',
      message: 'La cancha ha sido registrada correctamente.',
      buttons: ['Aceptar'],
      cssClass: 'app-alert-success'
    });
    await alert.present();
  }
}
