/**
 * Password Value Object — Domain layer.
 * Encapsulates password validation rules.
 */
export class Password {
    static readonly MIN_LENGTH = 8;
    static readonly MAX_LENGTH = 128;

    private constructor(private readonly _value: string) { }

    static create(password: string): Password {
        const errors = Password.validate(password);
        if (errors.length > 0) {
            throw new Error(`Invalid password: ${errors.join(', ')}`);
        }
        return new Password(password);
    }

    static validate(password: string): string[] {
        const errors: string[] = [];

        if (!password || password.length < Password.MIN_LENGTH) {
            errors.push(`Debe tener al menos ${Password.MIN_LENGTH} caracteres`);
        }

        if (password.length > Password.MAX_LENGTH) {
            errors.push(`No puede exceder ${Password.MAX_LENGTH} caracteres`);
        }

        if (!/[A-Z]/.test(password)) {
            errors.push('Debe contener al menos una letra mayúscula');
        }

        if (!/[a-z]/.test(password)) {
            errors.push('Debe contener al menos una letra minúscula');
        }

        if (!/[0-9]/.test(password)) {
            errors.push('Debe contener al menos un número');
        }

        if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
            errors.push('Debe contener al menos un carácter especial');
        }

        return errors;
    }

    get value(): string {
        return this._value;
    }
}
