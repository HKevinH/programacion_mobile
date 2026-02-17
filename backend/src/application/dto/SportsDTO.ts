
/**
 * DTO Para la creación de un deporte
 */

export interface CreateSportsDTO {
    name: string;
    iconKey: string;
}

/**
 * DTO Para la respuesta de un deporte
 */

export interface SportsResponseDTO {
    id: string;
    name: string;
    iconKey: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
