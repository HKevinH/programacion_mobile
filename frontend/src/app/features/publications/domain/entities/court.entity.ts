export interface CourtLocation {
  readonly latitude: number;
  readonly longitude: number;
}

export interface Court {
  readonly id: string;
  readonly landlordId: string;
  readonly name: string;
  readonly description: string;
  readonly location: CourtLocation;
  readonly sportIds: string[];
  readonly rentalPrice: number;
  readonly allowsOnlinePayment: boolean;
  readonly imageUrls: string[];
  readonly isActive: boolean;
  readonly distanceKm?: number | null;
  readonly relevanceScore?: number;
  readonly matchReason?: "sport_and_distance" | "sport_only" | "fallback_recent";
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export function createCourt(
  data: Partial<Court> &
    Pick<
      Court,
      | "id"
      | "landlordId"
      | "name"
      | "description"
      | "location"
      | "sportIds"
      | "rentalPrice"
      | "allowsOnlinePayment"
      | "imageUrls"
    >,
): Court {
  return {
    id: data.id,
    landlordId: data.landlordId,
    name: data.name,
    description: data.description,
    location: data.location,
    sportIds: data.sportIds,
    rentalPrice: data.rentalPrice,
    allowsOnlinePayment: data.allowsOnlinePayment,
    imageUrls: data.imageUrls,
    isActive: data.isActive ?? true,
    distanceKm: data.distanceKm ?? null,
    relevanceScore: data.relevanceScore ?? 0,
    matchReason: data.matchReason ?? "fallback_recent",
    createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
    updatedAt: data.updatedAt ? new Date(data.updatedAt) : new Date(),
  };
}
