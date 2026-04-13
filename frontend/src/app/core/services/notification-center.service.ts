import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  isRead: boolean;
  data?: Record<string, string>;
}

const STORAGE_KEY = 'app_notifications_inbox_v1';
const MAX_NOTIFICATIONS = 50;

@Injectable({ providedIn: 'root' })
export class NotificationCenterService {
  private readonly notificationsSubject = new BehaviorSubject<AppNotification[]>(this.loadFromStorage());
  readonly notifications$ = this.notificationsSubject.asObservable();
  readonly unreadCount$ = this.notifications$.pipe(
    map((list) => list.filter((item) => !item.isRead).length),
  );

  add(notification: { title?: string; body?: string; data?: Record<string, string> }): AppNotification {
    const next: AppNotification = {
      id: this.buildId(),
      title: (notification.title ?? 'Notificación').trim() || 'Notificación',
      body: (notification.body ?? '').trim(),
      createdAt: new Date().toISOString(),
      isRead: false,
      data: notification.data,
    };

    const updated = [next, ...this.notificationsSubject.value].slice(0, MAX_NOTIFICATIONS);
    this.notificationsSubject.next(updated);
    this.saveToStorage(updated);
    return next;
  }

  markAsRead(id: string): void {
    const updated = this.notificationsSubject.value.map((item) =>
      item.id === id ? { ...item, isRead: true } : item,
    );
    this.notificationsSubject.next(updated);
    this.saveToStorage(updated);
  }

  markAllAsRead(): void {
    const updated = this.notificationsSubject.value.map((item) => ({ ...item, isRead: true }));
    this.notificationsSubject.next(updated);
    this.saveToStorage(updated);
  }

  private buildId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  private loadFromStorage(): AppNotification[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as AppNotification[];
      if (!Array.isArray(parsed)) return [];
      return parsed.slice(0, MAX_NOTIFICATIONS);
    } catch {
      return [];
    }
  }

  private saveToStorage(items: AppNotification[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore local storage failures
    }
  }
}
