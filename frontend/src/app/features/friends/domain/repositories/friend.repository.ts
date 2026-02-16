import { Observable } from 'rxjs';
import { FriendRequest } from '../entities/friend-request.entity';
import { Friend } from '../entities/friend.entity';

/**
 * FriendRepository — Domain interface (port).
 * Este repositorio se encarga de manejar la lógica relacionada con las solicitudes de amistad y la gestión de amigos.
 */
export abstract class FriendRepository {
    /**
     * Enviar una solicitud de amistad a otro usuario. 
     */
    abstract sendFriendRequest(receiverId: string): Observable<void>;

    /**
     * Acceptar una solicitud de amistad pendiente.
     */
    abstract acceptFriendRequest(requestId: string): Observable<void>;

    /**
     * Rechazar una solicitud de amistad pendiente.
     */
    abstract rejectFriendRequest(requestId: string): Observable<void>;

    /**
     * Traer todas las solicitudes de amistad pendientes recibidas por el usuario actual.
     */
    abstract getPendingRequests(): Observable<FriendRequest[]>;

    /**
     * Traer todas las solicitudes de amistad pendientes enviadas por el usuario actual.
     */
    abstract getSentRequests(): Observable<FriendRequest[]>;

    /**
     * Traer la lista de amigos del usuario actual.
     */
    abstract getFriends(): Observable<Friend[]>;

    /**
     * Eliminar a un amigo de la lista de amigos del usuario actual.
     */
    abstract removeFriend(friendId: string): Observable<void>;
}
