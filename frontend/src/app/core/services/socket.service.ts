import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import type { Socket } from 'socket.io-client';
import { environment } from '../../../environments/environment';

/**
 * SocketService — centralized WebSocket client.
 * Wraps Socket.IO in a clean, Angular-friendly API with Observables.
 * Infrastructure repositories use this, never components directly.
 */
@Injectable({ providedIn: 'root' })
export class SocketService {
        private socket: Socket | null = null;
        private socketReady: Promise<void> | null = null;

        async connect(token?: string): Promise<void> {
                if (this.socket) {
                        this.socket.auth = token ? { token } : {};
                        if (this.socket.connected) {
                                this.socket.disconnect();
                        }
                        this.socket.connect();
                        return;
                }

                if (this.socketReady) {
                        await this.socketReady;
                        return this.connect(token);
                }

                this.socketReady = this.createSocket(token);
                await this.socketReady;
                this.socketReady = null;
        }

        private async createSocket(token?: string): Promise<void> {
                const { io } = await import('socket.io-client');

                this.socket = io(environment.wsUrl, {
                        transports: ['websocket', 'polling'],
                        auth: token ? { token } : undefined,
                        extraHeaders: token ? { Authorization: `Bearer ${token}` } : undefined,
                        autoConnect: true,
                });

                this.socket.on('connect', () => {
                        console.log('[Socket] Connected:', this.socket?.id);
                });

                this.socket.on('disconnect', (reason: string) => {
                        console.log('[Socket] Disconnected:', reason);
                });

                this.socket.on('connect_error', (error: Error) => {
                        console.error('[Socket] Connection error:', error.message);
                });
        }

        disconnect(): void {
                if (this.socket) {
                        this.socket.disconnect();
                        this.socket = null;
                }
        }

        emit(event: string, payload: unknown): void {
                if (!this.socket?.connected) {
                        console.warn(`[Socket] Cannot emit "${event}" — not connected`);
                        return;
                }
                this.socket.emit(event, payload);
        }

        emitWithAck<TResponse = unknown>(event: string, payload: unknown, timeoutMs: number = 8000): Promise<TResponse> {
                return new Promise((resolve, reject) => {
                        if (!this.socket?.connected) {
                                reject(new Error(`[Socket] Cannot emit "${event}" — not connected`));
                                return;
                        }

                        this.socket.timeout(timeoutMs).emit(event, payload, (err: Error | null, response: TResponse) => {
                                if (err) {
                                        reject(err);
                                        return;
                                }
                                resolve(response);
                        });
                });
        }

        on<T>(event: string): Observable<T> {
                return new Observable<T>((observer) => {
                        let cleanup: (() => void) | undefined;
                        let cancelled = false;

                        void (this.socketReady ?? Promise.resolve()).then(() => {
                                if (cancelled) return;
                                if (!this.socket) {
                                        observer.error(new Error('[Socket] Not initialized'));
                                        return;
                                }

                                const handler = (data: T) => observer.next(data);
                                this.socket.on(event, handler as any);
                                cleanup = () => this.socket?.off(event, handler as any);
                        });

                        return () => {
                                cancelled = true;
                                cleanup?.();
                        };
                });
        }

        get isConnected(): boolean {
                return this.socket?.connected ?? false;
        }
}
