import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { Platform, ToastController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { ApiService } from './api.service';
import { environment } from 'src/environments/environment';
import { NotificationCenterService } from './notification-center.service';

export interface PushRouteData {
  route?: string;
  senderId?: string;
  type?: string;
}

interface PushToken {
  value: string;
}

interface PushNotificationPayload {
  title?: string;
  body?: string;
  data?: Record<string, string>;
}

interface PushPermissionStatus {
  receive: 'prompt' | 'granted' | 'denied';
}

interface PushNotificationActionPerformed {
  notification: PushNotificationPayload;
}

interface PushNotificationsPlugin {
  register(): Promise<void>;
  checkPermissions(): Promise<PushPermissionStatus>;
  requestPermissions(): Promise<PushPermissionStatus>;
  removeAllListeners(): Promise<void>;
  addListener(
    eventName: 'registration',
    listenerFunc: (token: PushToken) => void,
  ): Promise<{ remove: () => Promise<void> }>;
  addListener(
    eventName: 'registrationError',
    listenerFunc: (error: unknown) => void,
  ): Promise<{ remove: () => Promise<void> }>;
  addListener(
    eventName: 'pushNotificationReceived',
    listenerFunc: (notification: PushNotificationPayload) => void,
  ): Promise<{ remove: () => Promise<void> }>;
  addListener(
    eventName: 'pushNotificationActionPerformed',
    listenerFunc: (action: PushNotificationActionPerformed) => void,
  ): Promise<{ remove: () => Promise<void> }>;
}

const PushNotifications = registerPlugin<PushNotificationsPlugin>('PushNotifications');
const REGISTRATION_STORAGE_KEY = 'push_registration_snapshot';

interface PushRegistrationSnapshot {
  token: string;
  userId?: string;
}

@Injectable({ providedIn: 'root' })
export class PushNotificationsService {
  private initialized = false;
  private currentAuthenticatedUserId?: string;

  constructor(
    private readonly api: ApiService,
    private readonly router: Router,
    private readonly toastController: ToastController,
    private readonly platform: Platform,
    private readonly notificationCenter: NotificationCenterService,
  ) {}

  async initializeForAuthenticatedUser(userId?: string): Promise<void> {
    if (!this.platform.is('capacitor')) return;
    if (!environment.pushNotificationsEnabled) return;
    if (!this.isNativePlatform()) return;

    this.currentAuthenticatedUserId = userId?.trim() || undefined;

    if (!this.initialized) {
      await this.setupListeners();
      this.initialized = true;
    }

    const permission = await this.ensurePermissions();
    if (permission.receive !== 'granted') return;

    await PushNotifications.register();
  }

  async unregisterCurrentToken(): Promise<void> {
    if (!environment.pushNotificationsEnabled) return;
    if (!this.isNativePlatform()) return;

    const token = this.getStoredRegistration()?.token ?? null;
    if (!token) return;

    try {
      await firstValueFrom(this.api.delete(`/push/tokens/${encodeURIComponent(token)}`));
    } catch {
      // ignore backend errors during logout
    }

    this.clearStoredRegistration();
    this.currentAuthenticatedUserId = undefined;
  }

  private async setupListeners(): Promise<void> {
    await PushNotifications.removeAllListeners();

    await PushNotifications.addListener('registration', async (token) => {
      // alert(`[Push] Registered with token: ${token.value}`);
      await this.syncToken(token.value, this.currentAuthenticatedUserId);
    });

    await PushNotifications.addListener('registrationError', (error: unknown) => {
      console.error('[Push] Registration error', error);
    });

    await PushNotifications.addListener('pushNotificationReceived', async (notification) => {
      const normalized = this.normalizeNotificationPayload(notification);
      this.notificationCenter.add({
        title: normalized.title,
        body: normalized.body,
        data: normalized.data,
      });
      await this.presentForegroundToast(normalized);
    });

    await PushNotifications.addListener('pushNotificationActionPerformed', async (action) => {
      const normalized = this.normalizeNotificationPayload(action.notification);
      this.notificationCenter.add({
        title: normalized.title,
        body: normalized.body,
        data: normalized.data,
      });
      await this.navigateFromNotificationData(normalized.data as PushRouteData);
    });
  }

  private async ensurePermissions(): Promise<PushPermissionStatus> {
    let permission = await PushNotifications.checkPermissions();

    if (permission.receive === 'prompt') {
      permission = await PushNotifications.requestPermissions();
    }

    return permission;
  }

  private async syncToken(token: string, userId?: string): Promise<void> {
    const normalizedToken = token.trim();
    if (!normalizedToken) return;

    const storedRegistration = this.getStoredRegistration();
    const normalizedUserId = userId?.trim() || undefined;

    if (
      storedRegistration?.token === normalizedToken &&
      storedRegistration?.userId === normalizedUserId
    ) {
      return;
    }

    await firstValueFrom(this.api.post('/push/tokens', {
      token: normalizedToken,
      platform: this.resolvePlatform(),
    }));

    this.storeRegistration({
      token: normalizedToken,
      userId: normalizedUserId,
    });
  }

  private async presentForegroundToast(notification: PushNotificationPayload): Promise<void> {
    const title = notification.title?.trim() || 'Nueva notificacion';
    const body = notification.body?.trim() || 'Tienes una actualizacion nueva.';

    const toast = await this.toastController.create({
      header: title,
      message: body,
      icon: 'notifications-outline',
      duration: 5000,
      position: 'top',
      cssClass: 'app-push-toast',
      buttons: [
        {
          text: 'Abrir',
          role: 'info',
          handler: () => {
            void this.navigateFromNotificationData(notification.data as PushRouteData);
          },
        },
        {
          text: 'Cerrar',
          role: 'cancel',
        },
      ],
    });

    await toast.present();
  }

  private normalizeNotificationPayload(notification: PushNotificationPayload): PushNotificationPayload {
    const data = notification.data ?? {};
    const title = notification.title?.trim() || data['title']?.trim() || data['appName']?.trim() || 'Kancha';
    const body = notification.body?.trim() || data['body']?.trim() || 'Tienes una nueva notificacion';

    return {
      title,
      body,
      data,
    };
  }

  private async navigateFromNotificationData(data: PushRouteData): Promise<void> {
    const route = this.resolveRoute(data);
    if (!route) return;

    if (route.startsWith('/home/chats/chat') && data.senderId) {
      await this.router.navigate(['/home/chats/chat'], {
        queryParams: { friendId: data.senderId },
      });
      return;
    }

    await this.router.navigateByUrl(route);
  }

  async openNotificationData(data?: PushRouteData): Promise<void> {
    if (!data) return;
    await this.navigateFromNotificationData(data);
  }

  private resolveRoute(data: PushRouteData): string | null {
    const explicitRoute = data.route?.trim();

    if (explicitRoute) {
      if (explicitRoute === '/tabs/friends') return '/home/friends';
      if (explicitRoute === '/tabs/home') return '/home';
      if (explicitRoute.startsWith('/tabs/chats')) return '/home/chats/chat';
      if (explicitRoute.startsWith('/home')) return explicitRoute;
    }

    if (data.type === 'message.sent' && data.senderId) {
      return '/home/chats/chat';
    }

    return '/home';
  }

  private resolvePlatform(): 'ios' | 'android' | 'web' | 'unknown' {
    const platform = Capacitor.getPlatform();
    if (platform === 'ios') return 'ios';
    if (platform === 'android') return 'android';
    if (platform === 'web') return 'web';
    return 'unknown';
  }

  private isNativePlatform(): boolean {
    return Capacitor.isNativePlatform();
  }

  private getStoredRegistration(): PushRegistrationSnapshot | null {
    try {
      const rawValue = localStorage.getItem(REGISTRATION_STORAGE_KEY);
      if (!rawValue) return null;

      const parsed = JSON.parse(rawValue) as Partial<PushRegistrationSnapshot>;
      const token = typeof parsed.token === 'string' ? parsed.token.trim() : '';
      if (!token) return null;

      return {
        token,
        userId: typeof parsed.userId === 'string' && parsed.userId.trim()
          ? parsed.userId.trim()
          : undefined,
      };
    } catch {
      return null;
    }
  }

  private storeRegistration(snapshot: PushRegistrationSnapshot): void {
    try {
      localStorage.setItem(REGISTRATION_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // ignore
    }
  }

  private clearStoredRegistration(): void {
    try {
      localStorage.removeItem(REGISTRATION_STORAGE_KEY);
    } catch {
      // ignore
    }
  }
}
