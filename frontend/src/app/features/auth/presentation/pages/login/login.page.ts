import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LoadingController } from '@ionic/angular';
import { Subject, takeUntil } from 'rxjs';
import { AuthState } from '../../state/auth.state';
import { GoogleAuthService } from 'src/app/core/services/google-auth.service';

@Component({
    selector: 'app-login',
    templateUrl: './login.page.html',
    styleUrls: ['./login.page.scss'],
    standalone: false,
})
export class LoginPage implements OnInit, OnDestroy {
    loginForm!: FormGroup;
    showPassword = false;
    emailFocused = false;
    passwordFocused = false;
    googleLoading = false;

    isLoading$ = this.authState.isLoading$;
    error$ = this.authState.error$;

    private readonly destroy$ = new Subject<void>();

    constructor(
        private readonly fb: FormBuilder,
        private readonly authState: AuthState,
        private readonly router: Router,
        private readonly googleAuth: GoogleAuthService,
    ) { }

    ngOnInit(): void {
        this.loginForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required]],
            rememberMe: [false],
        });

        this.authState.clearError();
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    onSubmit(): void {
        if (this.loginForm.invalid) {
            this.loginForm.markAllAsTouched();
            return;
        }

        const { email, password, rememberMe } = this.loginForm.value;

        this.authState.login(email, password, !!rememberMe)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => this.router.navigate(['/home']),
                error: () => { /* Error handled by AuthState */ },
            });
    }

    async onGoogleSignIn(): Promise<void> {
        if (this.googleLoading) return;

        this.googleLoading = true;
        this.authState.clearError();

        try {
            const idToken = await this.googleAuth.signInWithGoogle();
            
            this.authState.loginWithGoogle(idToken, !!this.rememberMeControl?.value)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: () => this.router.navigate(['/home']),
                    error: (err) => {
                        console.error('Google login error:', err);
                    },
                });
        } catch (error: any) {
            console.error('Google sign in error:', error);
            if (error.code === 'auth/popup-closed-by-user') {
                this.authState.clearError();
            } else {
                this.authState.setError(error.message || 'Error al iniciar sesion con Google');
            }
        } finally {
            this.googleLoading = false;
        }
    }

    togglePassword(): void {
        this.showPassword = !this.showPassword;
    }

    get emailControl() { return this.loginForm.get('email'); }
    get passwordControl() { return this.loginForm.get('password'); }
    get rememberMeControl() { return this.loginForm.get('rememberMe'); }
}
