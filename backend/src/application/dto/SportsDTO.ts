
/**
 * DTO Para la creación de un deporte
 */

export interface CreateSportsDTO {
    name: string;
    icon: string;
}

/**
 * DTO Para la respuesta de un deporte
 */

export interface SportsResponseDTO {
    id: string;
    name: string;
    icon: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}