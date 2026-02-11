/**
 * Clase Email
 * @description Clase que representa un email
 */

export class Email {
    private readonly _value: string;
    private constructor(value: string) {
        this._value = value;
    }

    static create(value: string): Email {
        if (!value || !Email.isValid(value)) {
            throw new Error(`Invalid email format: "${value}"`);
        }
        return new Email(value.toLowerCase().trim());
    }

    private static isValid(email: string): boolean {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    get value(): string {
        return this._value;
    }

    equals(other: Email): boolean {
        return this._value === other._value;
    }

    toString(): string {
        return this._value;
    }
}
