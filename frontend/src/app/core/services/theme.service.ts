import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'app_theme_mode';

/**
 * ThemeService — manages light/dark theme switching.
 * Persists user preference to localStorage.
 * Applies the 'dark' class to <body> for Ionic theming.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
    private readonly themeSubject: BehaviorSubject<ThemeMode>;
    readonly theme$: Observable<ThemeMode>;

    constructor() {
        const saved = this.loadSavedTheme();
        this.themeSubject = new BehaviorSubject<ThemeMode>(saved);
        this.theme$ = this.themeSubject.asObservable();
        this.applyTheme(saved);
    }

    get currentTheme(): ThemeMode {
        return this.themeSubject.value;
    }

    get isDark(): boolean {
        return this.currentTheme === 'dark';
    }

    setTheme(mode: ThemeMode): void {
        this.themeSubject.next(mode);
        this.applyTheme(mode);
        this.saveTheme(mode);
    }

    toggleTheme(): void {
        this.setTheme(this.isDark ? 'light' : 'dark');
    }

    private applyTheme(mode: ThemeMode): void {
        document.body.classList.toggle('dark', mode === 'dark');
    }

    private loadSavedTheme(): ThemeMode {
        try {
            const saved = localStorage.getItem(THEME_STORAGE_KEY);
            if (saved === 'dark' || saved === 'light') {
                return saved;
            }
        } catch { /* localStorage not available */ }

        // Default: detect system preference
        if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }

    private saveTheme(mode: ThemeMode): void {
        try {
            localStorage.setItem(THEME_STORAGE_KEY, mode);
        } catch { /* localStorage not available */ }
    }
}
