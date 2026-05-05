import { v4 as uuidv4 } from 'uuid';

export interface CourtServiceProps {
    id?: string;
    name: string;
    iconKey: string;
    isActive?: boolean;
    updatedAt?: Date;
    createdAt?: Date;
}

export class CourtService {
    private readonly _id: string;
    private readonly _name: string;
    private readonly _iconKey: string;
    private _isActive: boolean;
    private readonly _createdAt: Date;
    private _updatedAt: Date;

    private constructor(props: {
        id: string;
        name: string;
        iconKey: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }) {
        this._id = props.id;
        this._name = props.name;
        this._iconKey = props.iconKey;
        this._isActive = props.isActive;
        this._createdAt = props.createdAt;
        this._updatedAt = props.updatedAt;
    }

    static create(props: CourtServiceProps): CourtService {
        if (!props.iconKey || props.iconKey.trim().length === 0) {
            throw new Error("CourtService icon key is required");
        }
        if (!props.name || props.name.trim().length < 2) {
            throw new Error("CourtService name must be at least 2 characters long");
        }

        const now = new Date();
        return new CourtService({
            id: props.id || uuidv4(),
            name: props.name.trim(),
            iconKey: props.iconKey.trim(),
            isActive: props.isActive ?? true,
            createdAt: props.createdAt || now,
            updatedAt: props.updatedAt || now,
        });
    }

    get id(): string {
        return this._id;
    }

    get name(): string {
        return this._name;
    }

    get iconKey(): string {
        return this._iconKey;
    }

    get isActive(): boolean {
        return this._isActive;
    }

    get createdAt(): Date {
        return this._createdAt;
    }

    get updatedAt(): Date {
        return this._updatedAt;
    }

    activate() {
        this._isActive = true;
        this._updatedAt = new Date();
    }

    deactivate() {
        this._isActive = false;
        this._updatedAt = new Date();
    }

    toPrimitives() {
        return {
            id: this._id,
            name: this._name,
            iconKey: this._iconKey,
            isActive: this._isActive,
            createdAt: this._createdAt,
            updatedAt: this._updatedAt,
        };
    }

    toDomain(): CourtService {
        return new CourtService({
            id: this._id,
            name: this._name,
            iconKey: this._iconKey,
            isActive: this._isActive,
            createdAt: this._createdAt,
            updatedAt: this._updatedAt,
        });
    }
}
