export interface CourtLocationDto {
  readonly latitude: number;
  readonly longitude: number;
}

export interface CourtResponseDto {
  readonly id: string;
  readonly landlordId: string;
  readonly name: string;
  readonly description: string;
  readonly location: CourtLocationDto;
  readonly sportIds: string[];
  readonly rentalPrice: number;
  readonly allowsOnlinePayment: boolean;
  readonly imageUrls: string[];
  readonly isActive: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly distanceKm?: number | null;
  readonly relevanceScore?: number;
  readonly matchReason?: "sport_and_distance" | "sport_only" | "fallback_recent";
}

export interface DiscoverProfileHintsDto {
  readonly missingSports: boolean;
  readonly missingLocation: boolean;
  readonly shouldSuggestProfileCompletion: boolean;
}

export interface DiscoverCourtsResponseDto {
  readonly courts: CourtResponseDto[];
  readonly personalizationApplied: boolean;
  readonly profileHints: DiscoverProfileHintsDto;
}
