/**
 * DTO para la conexión de un usuario
 */
export interface ConnectUserDTO {
    email: string;
    socketId?: string;
}

/**
 * DTO para la respuesta de un usuario
 */
export interface UserResponseDTO {
    id: string;
    firstName: string;
    lastName: string;
    fullName: string;
    email: string;
    birthDate: Date;
    profileImageUrl: string | null;
    isOnline: boolean;
    role: string;
    createdAt: Date;
    updatedAt: Date;
}
