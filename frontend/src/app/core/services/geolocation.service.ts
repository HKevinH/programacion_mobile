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
                    error: 'Tu dispositivo no soporta geolocalización.',
                    denied: false,
                });
                subscriber.complete();
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    subscriber.next({
                        location: {
                            latitude: Number(position.coords.latitude.toFixed(6)),
                            longitude: Number(position.coords.longitude.toFixed(6)),
                        },
                        error: null,
                        denied: false,
                    });
                    subscriber.complete();
                },
                (error) => {
                    const denied = error.code === error.PERMISSION_DENIED;
                    subscriber.next({
                        location: null,
                        error: denied
                            ? 'No autorizaste la ubicación. Puedes seleccionar un punto manualmente en el mapa.'
                            : 'No se pudo obtener tu ubicación actual. Verifica GPS e inténtalo de nuevo.',
                        denied,
                    });
                    subscriber.complete();
                },
                {
                    enableHighAccuracy: true,
                    timeout: 15000,
                    maximumAge: 0,
                },
            );
        });
    }
}
