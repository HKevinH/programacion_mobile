/**
 * Evento de dominio: Emitido cuando un usuario se conecta.
 * Los eventos de dominio son parte del lenguaje universal.
 */
export interface DomainEvent {
    readonly eventName: string;
    readonly occurredOn: Date;
    readonly payload: Record<string, unknown>;
}

export class UserConnectedEvent implements DomainEvent {
    readonly eventName = 'user.connected';
    readonly occurredOn: Date;
    readonly payload: Record<string, unknown>;

    constructor(userId: string, fullName: string) {
        this.occurredOn = new Date();
        this.payload = { userId, fullName };
    }
}

export class UserDisconnectedEvent implements DomainEvent {
    readonly eventName = 'user.disconnected';
    readonly occurredOn: Date;
    readonly payload: Record<string, unknown>;

    constructor(userId: string, fullName: string) {
        this.occurredOn = new Date();
        this.payload = { userId, fullName };
    }
}
