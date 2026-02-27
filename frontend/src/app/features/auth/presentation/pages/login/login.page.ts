import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthState } from '../../state/auth.state';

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

    isLoading$ = this.authState.isLoading$;
    error$ = this.authState.error$;

    private readonly destroy$ = new Subject<void>();

    constructor(
        private readonly fb: FormBuilder,
        private readonly authState: AuthState,
        private readonly router: Router,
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

        const { email, password } = this.loginForm.value;

        this.authState.login(email, password)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => this.router.navigate(['/home']),
                error: () => { /* Error handled by AuthState */ },
            });
    }

    togglePassword(): void {
        this.showPassword = !this.showPassword;
    }

    get emailControl() { return this.loginForm.get('email'); }
    get passwordControl() { return this.loginForm.get('password'); }
    get rememberMeControl() { return this.loginForm.get('rememberMe'); }
}
