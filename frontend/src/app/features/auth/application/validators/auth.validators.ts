import { Email } from '../../domain/value-objects/email.vo';
import { Password } from '../../domain/value-objects/password.vo';

/**
 * AuthValidators — Application layer.
 * Centralized validation logic used by use cases.
 */
export class AuthValidators {

    static validateEmail(email: string): string[] {
        const errors: string[] = [];
        if (!email || email.trim().length === 0) {
            errors.push('El email es requerido');
        } else if (!Email.isValid(email)) {
            errors.push('El formato del email no es válido');
        }
        return errors;
    }

    static validatePassword(password: string): string[] {
        const errors: string[] = [];
        if (!password || password.length === 0) {
            errors.push('La contraseña es requerida');
            return errors;
        }
        return Password.validate(password);
    }

    static validateDisplayName(name: string): string[] {
        const errors: string[] = [];
        if (!name || name.trim().length === 0) {
            errors.push('El nombre es requerido');
        } else if (name.trim().length < 2) {
            errors.push('El nombre debe tener al menos 2 caracteres');
        } else if (name.trim().length > 100) {
            errors.push('El nombre no puede exceder 100 caracteres');
        }
        return errors;
    }

    static validateLastName(lastName: string): string[] {
        const errors: string[] = [];
        if (!lastName || lastName.trim().length === 0) {
            errors.push('El apellido es requerido');
        } else if (lastName.trim().length < 2) {
            errors.push('El apellido debe tener al menos 2 caracteres');
        } else if (lastName.trim().length > 100) {
            errors.push('El apellido no puede exceder 100 caracteres');
        }
        return errors;
    }

    static validateLogin(email: string, password: string): string[] {
        return [
            ...AuthValidators.validateEmail(email),
            ...(password ? [] : ['La contraseña es requerida']),
        ];
    }

    static validateBirthDate(birthDate: string): string[] {
        const errors: string[] = [];
        if (!birthDate || birthDate.trim().length === 0) {
            errors.push('La fecha de nacimiento es requerida');
        } else {
            const date = new Date(birthDate);
            if (isNaN(date.getTime())) {
                errors.push('La fecha de nacimiento no es válida');
            } else {
                const age = new Date().getFullYear() - date.getFullYear();
                if (age < 18) {
                    errors.push('Debes ser mayor de 18 años');
                }
            }
        }
        return errors;
    }

    static validateRegister(email: string, password: string, displayName: string, lastName: string, birthDate: string): string[] {
        return [
            ...AuthValidators.validateEmail(email),
            ...AuthValidators.validatePassword(password),
            ...AuthValidators.validateDisplayName(displayName),
            ...AuthValidators.validateLastName(lastName),
            ...AuthValidators.validateBirthDate(birthDate),
        ];
    }

    static validateRole(role: string): string[] {
        if (role === 'athlete' || role === 'court_landlord') {
            return [];
        }
        return ['Debes seleccionar un tipo de perfil'];
    }

    static validateRegisterWithRole(
        email: string,
        password: string,
        displayName: string,
        lastName: string,
        birthDate: string,
        role: string,
    ): string[] {
        return [
            ...AuthValidators.validateEmail(email),
            ...AuthValidators.validatePassword(password),
            ...AuthValidators.validateDisplayName(displayName),
            ...AuthValidators.validateLastName(lastName),
            ...AuthValidators.validateBirthDate(birthDate),
            ...AuthValidators.validateRole(role),
        ];
    }
}
