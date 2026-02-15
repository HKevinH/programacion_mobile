import { Sports } from "domain/entities/Sports";

/**
 * Interfaz del repositorio para el agregado Sports.
 * Este es un PORT — implementaciones viven en la capa de infraestructura.
 * @param {Sports} sport - Sports
 */

export interface SportsRepository {
    save(sport: Sports): Promise<void>;
    findById(id: string): Promise<Sports | null>;
    findAll(): Promise<Sports[]>;
    findByName(name: string): Promise<Sports | null>;
    delete(id: string): Promise<void>;
    update(sport: Sports): Promise<void>;
}