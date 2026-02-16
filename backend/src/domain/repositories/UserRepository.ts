import { User } from '../entities/User';

/**
 * Interfaz del repositorio para el agregado User.
 * Este es un PORT — implementaciones viven en la capa de infraestructura.
 * @param {User} user - User
 * @param {string} id - Id
 * @param {string} email - Email
 * @param {string} firstName - User first name
 * @param {string} lastName - User last name
 * @param {string} password - Password
 * @param {boolean} online - Online
 */
export interface UserRepository {
    save(user: User): Promise<void>;
    findById(id: string): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
    findAll(): Promise<User[]>;
    findOnlineUsers(): Promise<User[]>;
    searchByQuery(query: string, excludeUserId?: string, limit?: number): Promise<User[]>;
    delete(id: string): Promise<void>;
}
