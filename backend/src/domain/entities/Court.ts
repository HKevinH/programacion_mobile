import { v4 as uuidv4 } from "uuid";

export interface CourtLocation {
  latitude: number;
  longitude: number;
}

export interface CourtProps {
  id?: string;
  landlordId: string;
  name: string;
  description: string;
  location: CourtLocation;
  address?: string | null;
  sportIds: string[];
  serviceIds?: string[];
  rentalPrice: number;
  allowsOnlinePayment: boolean;
  imageUrls?: string[];
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Court {
  private readonly _id: string;
  private readonly _landlordId: string;
  private readonly _name: string;
  private readonly _description: string;
  private readonly _location: CourtLocation;
  private readonly _address: string | null;
  private readonly _sportIds: string[];
  private readonly _serviceIds: string[];
  private readonly _rentalPrice: number;
  private readonly _allowsOnlinePayment: boolean;
  private readonly _imageUrls: string[];
  private _isActive: boolean;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: {
    id: string;
    landlordId: string;
    name: string;
    description: string;
    location: CourtLocation;
    address: string | null;
    sportIds: string[];
    serviceIds: string[];
    rentalPrice: number;
    allowsOnlinePayment: boolean;
    imageUrls: string[];
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }) {
    this._id = props.id;
    this._landlordId = props.landlordId;
    this._name = props.name;
    this._description = props.description;
    this._location = props.location;
    this._address = props.address;
    this._sportIds = props.sportIds;
    this._serviceIds = props.serviceIds;
    this._rentalPrice = props.rentalPrice;
    this._allowsOnlinePayment = props.allowsOnlinePayment;
    this._imageUrls = props.imageUrls;
    this._isActive = props.isActive;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  static create(props: CourtProps): Court {
    if (!props.landlordId || props.landlordId.trim().length === 0) {
      throw new Error("Landlord ID is required");
    }

    if (!props.name || props.name.trim().length < 2) {
      throw new Error("Court name must have at least 2 characters");
    }

    if (!props.description || props.description.trim().length < 6) {
      throw new Error("Court description must have at least 6 characters");
    }

    if (!Array.isArray(props.sportIds) || props.sportIds.length === 0) {
      throw new Error("At least one sport must be selected");
    }

    const location = props.location;
    if (
      !location ||
      Number.isNaN(location.latitude) ||
      Number.isNaN(location.longitude)
    ) {
      throw new Error("Court location is invalid");
    }

    if (location.latitude < -90 || location.latitude > 90) {
      throw new Error("Latitude must be between -90 and 90");
    }

    if (location.longitude < -180 || location.longitude > 180) {
      throw new Error("Longitude must be between -180 and 180");
    }

    if (!Number.isFinite(props.rentalPrice) || props.rentalPrice <= 0) {
      throw new Error("Rental price must be greater than 0");
    }

    const imageUrls = props.imageUrls ?? [];
    if (imageUrls.length > 5) {
      throw new Error("Court can have a maximum of 5 images");
    }

    const now = new Date();
    return new Court({
      id: props.id ?? uuidv4(),
      landlordId: props.landlordId,
      name: props.name.trim(),
      description: props.description.trim(),
      location: {
        latitude: Number(props.location.latitude),
        longitude: Number(props.location.longitude),
      },
      address: props.address ?? null,
      sportIds: [...new Set(props.sportIds.map((id) => id.trim()))],
      serviceIds: props.serviceIds ? [...new Set(props.serviceIds.map((id) => id.trim()))] : [],
      rentalPrice: Number(props.rentalPrice),
      allowsOnlinePayment: props.allowsOnlinePayment,
      imageUrls,
      isActive: props.isActive ?? true,
      createdAt: props.createdAt ?? now,
      updatedAt: props.updatedAt ?? now,
    });
  }

  get id(): string {
    return this._id;
  }

  get landlordId(): string {
    return this._landlordId;
  }

  get name(): string {
    return this._name;
  }

  get description(): string {
    return this._description;
  }

  get location(): CourtLocation {
    return this._location;
  }

  get address(): string | null {
    return this._address;
  }

  get sportIds(): string[] {
    return this._sportIds;
  }

  get serviceIds(): string[] {
    return this._serviceIds;
  }

  get rentalPrice(): number {
    return this._rentalPrice;
  }

  get allowsOnlinePayment(): boolean {
    return this._allowsOnlinePayment;
  }

  get imageUrls(): string[] {
    return this._imageUrls;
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

  deactivate(): void {
    this._isActive = false;
    this._updatedAt = new Date();
  }

  activate(): void {
    this._isActive = true;
    this._updatedAt = new Date();
  }

  toPrimitives() {
    return {
      id: this._id,
      landlordId: this._landlordId,
      name: this._name,
      description: this._description,
      location: this._location,
      address: this._address,
      sportIds: this._sportIds,
      serviceIds: this._serviceIds,
      rentalPrice: this._rentalPrice,
      allowsOnlinePayment: this._allowsOnlinePayment,
      imageUrls: this._imageUrls,
      isActive: this._isActive,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }
}
