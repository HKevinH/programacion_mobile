/**
 * Email Value Object — Domain layer.
 * Encapsulates email validation logic.
 */
export class Email {
    private static readonly EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    private constructor(private readonly _value: string) { }

    static create(email: string): Email {
        const trimmed = email.trim().toLowerCase();
        if (!Email.isValid(trimmed)) {
            throw new Error(`Invalid email format: "${email}"`);
        }
        return new Email(trimmed);
    }

    static isValid(email: string): boolean {
        return Email.EMAIL_REGEX.test(email.trim());
    }

    get value(): string {
        return this._value;
    }

    get domain(): string {
        return this._value.split('@')[1];
    }

    equals(other: Email): boolean {
        return this._value === other._value;
    }

    toString(): string {
        return this._value;
    }
}
