/**
 * Clase base para errores específicos del dominio.
 * Ayuda a diferenciar errores del dominio de errores de infraestructura.
 */
export abstract class DomainError extends Error {
  abstract readonly code: string;
  abstract readonly httpStatus: number;

  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class UserNotAuthorized extends DomainError {
  readonly code = "USER_NOT_AUTHORIZED";
  readonly httpStatus = 403;

  constructor(identifier: string) {
    super(`User not authorized: ${identifier}`);
  }
}

export class UserNotFoundError extends DomainError {
  readonly code = "USER_NOT_FOUND";
  readonly httpStatus = 404;

  constructor(identifier: string) {
    super(`User not found: ${identifier}`);
  }
}

export class UserAlreadyExistsError extends DomainError {
  readonly code = "USER_ALREADY_EXISTS";
  readonly httpStatus = 409;

  constructor(email: string) {
    super(`User with email "${email}" already exists`);
  }
}

export class InvalidUserDataError extends DomainError {
  readonly code = "INVALID_USER_DATA";
  readonly httpStatus = 400;

  constructor(message: string) {
    super(message);
  }
}

/**
 * Error de validación de esquema (Zod).
 * Contiene los detalles de cada campo que falló la validación.
 */
export class ValidationError extends DomainError {
  readonly code = "VALIDATION_ERROR";
  readonly httpStatus = 400;
  readonly details: ValidationErrorDetail[];

  constructor(message: string, details: ValidationErrorDetail[]) {
    super(message);
    this.details = details;
  }
}

export interface ValidationErrorDetail {
  field: string;
  message: string;
  code?: string;
}

export class UserNotFriendError extends DomainError {
  readonly code = "USER_NOT_FRIEND";
  readonly httpStatus = 403;
  constructor(userId: string) {
    super(`User with ID "${userId}" is not your friend`);
  }
}

export class CourtNotFoundError extends DomainError {
  readonly code = "COURT_NOT_FOUND";
  readonly httpStatus = 404;

  constructor(identifier: string) {
    super(`Court not found: ${identifier}`);
  }
}

export class GroupNotFoundError extends DomainError {
  readonly code = "GROUP_NOT_FOUND";
  readonly httpStatus = 404;

  constructor(identifier: string) {
    super(`Group not found: ${identifier}`);
  }
}

export class GroupMemberAlreadyExistsError extends DomainError {
  readonly code = "GROUP_MEMBER_ALREADY_EXISTS";
  readonly httpStatus = 409;

  constructor(groupId: string, userId: string) {
    super(`User "${userId}" is already a member of group "${groupId}"`);
  }
}

export class GroupMemberNotFoundError extends DomainError {
  readonly code = "GROUP_MEMBER_NOT_FOUND";
  readonly httpStatus = 404;

  constructor(groupId: string, userId: string) {
    super(`User "${userId}" is not a member of group "${groupId}"`);
  }
}
