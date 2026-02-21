import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../../environments/environment';

/**
 * SocketService — centralized WebSocket client.
 * Wraps Socket.IO in a clean, Angular-friendly API with Observables.
 * Infrastructure repositories use this, never components directly.
 */
@Injectable({ providedIn: 'root' })
export class SocketService {
        private socket: Socket | null = null;

        connect(token?: string): void {
                if (this.socket) {
                        this.socket.auth = token ? { token } : {};
                        if (this.socket.connected) {
                                this.socket.disconnect();
                        }
                        this.socket.connect();
                        return;
                }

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
                        if (!this.socket) {
                                observer.error(new Error('[Socket] Not initialized'));
                                return;
                        }

                        const handler = (data: T) => observer.next(data);
                        this.socket.on(event, handler as any);

                        // Cleanup on unsubscribe
                        return () => {
                                this.socket?.off(event, handler as any);
                        };
                });
        }

        get isConnected(): boolean {
                return this.socket?.connected ?? false;
        }
}
