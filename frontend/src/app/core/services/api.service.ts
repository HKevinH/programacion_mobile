import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * ApiService — centralized HTTP client.
 * All HTTP calls go through this service.
 * Components NEVER use HttpClient directly.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
    private readonly baseUrl = environment.apiUrl;

    constructor(private readonly http: HttpClient) { }

    get<T>(endpoint: string, options?: { headers?: HttpHeaders }): Observable<T> {
        return this.http.get<T>(`${this.baseUrl}${endpoint}`, options);
    }

    post<T>(endpoint: string, body: unknown, options?: { headers?: HttpHeaders }): Observable<T> {
        return this.http.post<T>(`${this.baseUrl}${endpoint}`, body, options);
    }

    put<T>(endpoint: string, body: unknown, options?: { headers?: HttpHeaders }): Observable<T> {
        return this.http.put<T>(`${this.baseUrl}${endpoint}`, body, options);
    }

    patch<T>(endpoint: string, body: unknown, options?: { headers?: HttpHeaders }): Observable<T> {
        return this.http.patch<T>(`${this.baseUrl}${endpoint}`, body, options);
    }

    delete<T>(endpoint: string, options?: { headers?: HttpHeaders }): Observable<T> {
        return this.http.delete<T>(`${this.baseUrl}${endpoint}`, options);
    }
}
