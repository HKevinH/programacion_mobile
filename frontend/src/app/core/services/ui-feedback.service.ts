import { Injectable } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';

export type UiToastColor = 'success' | 'danger' | 'warning' | 'primary' | 'medium';

@Injectable({ providedIn: 'root' })
export class UiFeedbackService {
  constructor(
    private readonly toastController: ToastController,
    private readonly alertController: AlertController,
  ) {}

  async showToast(message: string, color: UiToastColor = 'primary', position: 'top' | 'bottom' = 'top', duration = 2500): Promise<void> {
    const toast = await this.toastController.create({
      message,
      color,
      position,
      duration,
    });
    await toast.present();
  }

  async showSuccess(message: string, position: 'top' | 'bottom' = 'top'): Promise<void> {
    await this.showToast(message, 'success', position);
  }

  async showError(message: string, position: 'top' | 'bottom' = 'top'): Promise<void> {
    await this.showToast(message, 'danger', position, 3000);
  }

  async showInfoAlert(
    header: string,
    message: string,
    confirmText = 'Aceptar',
    cssClass?: string,
  ): Promise<void> {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: [{ text: confirmText, role: 'confirm' }],
      cssClass,
    });

    await alert.present();
  }

  async showConfirmAlert(options: {
    header: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    destructive?: boolean;
    cssClass?: string;
    onConfirm: () => void;
  }): Promise<void> {
    const alert = await this.alertController.create({
      header: options.header,
      message: options.message,
      cssClass: options.cssClass,
      buttons: [
        { text: options.cancelText ?? 'Cancelar', role: 'cancel' },
        {
          text: options.confirmText ?? 'Aceptar',
          role: options.destructive ? 'destructive' : 'confirm',
          handler: options.onConfirm,
        },
      ],
    });

    await alert.present();
  }
}
