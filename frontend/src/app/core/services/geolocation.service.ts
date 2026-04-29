import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CourtLocation } from '../../features/publications/domain/entities/court.entity';

export interface GeolocationResult {
    readonly location: CourtLocation | null;
    readonly error: string | null;
    readonly denied: boolean;
}

@Injectable({ providedIn: 'root' })
export class GeolocationService {
    getCurrentLocation(): Observable<GeolocationResult> {
        return new Observable<GeolocationResult>((subscriber) => {
            if (!('geolocation' in navigator)) {
                subscriber.next({
                    location: null,
                    error: 'Tu dispositivo no soporta geolocalizacion.',
                    denied: false,
                });
                subscriber.complete();
                return;
            }

            const success = (position: GeolocationPosition): void => {
                subscriber.next({
                    location: {
                        latitude: Number(position.coords.latitude.toFixed(6)),
                        longitude: Number(position.coords.longitude.toFixed(6)),
                    },
                    error: null,
                    denied: false,
                });
                subscriber.complete();
            };

            const fail = (error: GeolocationPositionError): void => {
                const denied = error.code === error.PERMISSION_DENIED;
                if (denied) {
                    subscriber.next({
                        location: null,
                        error: 'Permiso de ubicacion bloqueado. Pulsa nuevamente para reintentar o habilitalo en ajustes del navegador.',
                        denied: true,
                    });
                    subscriber.complete();
                    return;
                }

                navigator.geolocation.getCurrentPosition(
                    success,
                    () => {
                        subscriber.next({
                            location: null,
                            error: 'No se pudo obtener tu ubicacion actual. Verifica GPS e intentalo de nuevo.',
                            denied: false,
                        });
                        subscriber.complete();
                    },
                    {
                        enableHighAccuracy: false,
                        timeout: 8000,
                        maximumAge: 120000,
                    },
                );
            };

            navigator.geolocation.getCurrentPosition(success, fail, {
                enableHighAccuracy: true,
                timeout: 12000,
                maximumAge: 0,
            });
        });
    }
}