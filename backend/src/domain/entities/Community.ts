import { v4 as uuidv4 } from "uuid";

export interface CommunityProps {
  id?: string;
  name: string;
  description: string;
  privacy: "public" | "private";
  createdBy: string;
  imageUrl?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Community {
  private readonly _id: string;
  private _name: string;
  private _description: string;
  private _privacy: "public" | "private";
  private readonly _createdBy: string;
  private _imageUrl: string | undefined;
  private _isActive: boolean;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: {
    id: string;
    name: string;
    description: string;
    privacy: "public" | "private";
    createdBy: string;
    imageUrl?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }) {
    this._id = props.id;
    this._name = props.name;
    this._description = props.description;
    this._privacy = props.privacy;
    this._createdBy = props.createdBy;
    this._imageUrl = props.imageUrl;
    this._isActive = props.isActive;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  static create(props: CommunityProps): Community {
    if (!props.name || props.name.trim().length < 3) {
      throw new Error("Community name must have at least 3 characters");
    }
    if (!props.createdBy || props.createdBy.trim().length === 0) {
      throw new Error("Creator user ID is required");
    }

    const now = new Date();
    return new Community({
      id: props.id ?? uuidv4(),
      name: props.name.trim(),
      description: props.description?.trim() || "",
      privacy: props.privacy,
      createdBy: props.createdBy.trim(),
      imageUrl: props.imageUrl,
      isActive: props.isActive ?? true,
      createdAt: props.createdAt ?? now,
      updatedAt: props.updatedAt ?? now,
    });
  }

  get id(): string {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get description(): string {
    return this._description;
  }

  get privacy(): "public" | "private" {
    return this._privacy;
  }

  get createdBy(): string {
    return this._createdBy;
  }

  get imageUrl(): string | undefined {
    return this._imageUrl;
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

  updateDetails(input: {
    name?: string;
    description?: string;
    privacy?: "public" | "private";
    imageUrl?: string | null;
  }): void {
    if (input.name !== undefined) {
      if (!input.name.trim() || input.name.trim().length < 3) {
        throw new Error("Community name must have at least 3 characters");
      }
      this._name = input.name.trim();
    }
    if (input.description !== undefined) {
      this._description = input.description.trim();
    }
    if (input.privacy !== undefined) {
      this._privacy = input.privacy;
    }
    if (input.imageUrl !== undefined) {
      this._imageUrl = input.imageUrl ?? undefined;
    }
    this._updatedAt = new Date();
  }

  deactivate(): void {
    this._isActive = false;
    this._updatedAt = new Date();
  }

  toPrimitives() {
    return {
      id: this._id,
      name: this._name,
      description: this._description,
      privacy: this._privacy,
      createdBy: this._createdBy,
      imageUrl: this._imageUrl,
      isActive: this._isActive,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }
}
