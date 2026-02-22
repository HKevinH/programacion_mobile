import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AuthState } from '../../state/auth.state';
import { Password } from '../../../domain/value-objects/password.vo';
import { IonModal } from '@ionic/angular';

@Component({
    selector: 'app-register',
    templateUrl: './register.page.html',
    styleUrls: ['./register.page.scss'],
    standalone: false,
})
export class RegisterPage implements OnInit, OnDestroy {
    registerForm!: FormGroup;
    @ViewChild('dateModal') dateModal!: IonModal;
    showPassword = false;
    showConfirmPassword = false;
    passwordStrength = 0;

    isLoading$ = this.authState.isLoading$;
    error$ = this.authState.error$;

    private readonly destroy$ = new Subject<void>();

    constructor(
        private readonly fb: FormBuilder,
        private readonly authState: AuthState,
        private readonly router: Router,
    ) { }

    ngOnInit(): void {
        this.registerForm = this.fb.group({
            displayName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
            lastName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(Password.MIN_LENGTH), this.passwordStrengthValidator]],
            confirmPassword: ['', [Validators.required]],
            birthDate: ['', [Validators.required]],
            role: ['', [Validators.required]],
            acceptTerms: [false, [Validators.requiredTrue]],
        }, { validators: this.passwordMatchValidator });

        this.registerForm.get('password')?.valueChanges
            .pipe(takeUntil(this.destroy$))
            .subscribe(value => this.updatePasswordStrength(value));

        this.authState.clearError();
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    onSubmit(): void {
        if (this.registerForm.invalid) {
            this.registerForm.markAllAsTouched();
            return;
        }

        const { email, password, displayName, lastName, birthDate, role } = this.registerForm.value;

        this.authState.register(email, password, displayName, lastName, birthDate, role)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => this.router.navigate(['/home']),
                error: () => { },
            });
    }

    togglePassword(): void {
        this.showPassword = !this.showPassword;
    }

    toggleConfirmPassword(): void {
        this.showConfirmPassword = !this.showConfirmPassword;
    }

    get displayNameControl() { return this.registerForm.get('displayName'); }
    get lastNameControl() { return this.registerForm.get('lastName'); }
    get emailControl() { return this.registerForm.get('email'); }
    get passwordControl() { return this.registerForm.get('password'); }
    get confirmPasswordControl() { return this.registerForm.get('confirmPassword'); }
    get birthDateControl() { return this.registerForm.get('birthDate'); }
    get roleControl() { return this.registerForm.get('role'); }
    get acceptTermsControl() { return this.registerForm.get('acceptTerms'); }

    get strengthLabel(): string {
        if (this.passwordStrength <= 25) return 'Débil';
        if (this.passwordStrength <= 50) return 'Regular';
        if (this.passwordStrength <= 75) return 'Buena';
        return 'Fuerte';
    }

    get strengthColor(): string {
        if (this.passwordStrength <= 25) return 'danger';
        if (this.passwordStrength <= 50) return 'warning';
        if (this.passwordStrength <= 75) return 'secondary';
        return 'success';
    }

    private updatePasswordStrength(password: string): void {
        if (!password) {
            this.passwordStrength = 0;
            return;
        }
        let score = 0;
        if (password.length >= 8) score += 25;
        if (/[A-Z]/.test(password)) score += 25;
        if (/[0-9]/.test(password)) score += 25;
        if (/[^A-Za-z0-9]/.test(password)) score += 25;
        this.passwordStrength = score;
    }

    private passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
        const value = control.value;
        if (!value) return null;
        const errors = Password.validate(value);
        return errors.length > 0 ? { weakPassword: errors } : null;
    }

    private passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
        const password = group.get('password')?.value;
        const confirm = group.get('confirmPassword')?.value;
        if (password && confirm && password !== confirm) {
            group.get('confirmPassword')?.setErrors({ passwordMismatch: true });
            return { passwordMismatch: true };
        }
        return null;
    }

    openDateModal(): void {
        console.log('Opening date modal');
        this.dateModal?.present();
    }

    closeDateModal(): void {
        this.dateModal?.dismiss();
    }

    onDateChange(event: any): void {
        const value = event.detail.value;
        this.registerForm.get('birthDate')?.setValue(value);
    }
}
