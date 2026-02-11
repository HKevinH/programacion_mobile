import { Injectable } from '@angular/core';
import { LoadingController } from '@ionic/angular';

/**
 * LoadingService — Core layer.
 * Centralized loading overlay management.
 * Components call this instead of managing ion-loading directly.
 */
@Injectable({ providedIn: 'root' })
export class LoadingService {
    private isActive = false;

    constructor(private readonly loadingCtrl: LoadingController) { }

    async show(message: string = 'Cargando...'): Promise<void> {
        if (this.isActive) return;
        this.isActive = true;

        const loading = await this.loadingCtrl.create({
            message,
            cssClass: 'global-loading',
            spinner: 'crescent',
            backdropDismiss: false,
        });

        await loading.present();
    }

    async dismiss(): Promise<void> {
        if (!this.isActive) return;
        this.isActive = false;

        try {
            await this.loadingCtrl.dismiss();
        } catch {
            // No loading to dismiss
        }
    }

    async wrap<T>(promise: Promise<T>, message?: string): Promise<T> {
        await this.show(message);
        try {
            return await promise;
        } finally {
            await this.dismiss();
        }
    }
}
