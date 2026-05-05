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
  readonly address?: string | null;
  readonly sportIds: string[];
  readonly serviceIds?: string[];
  readonly rentalPrice: number;
  readonly allowsOnlinePayment: boolean;
  readonly imageUrls: string[];
  readonly isActive: boolean;
  readonly distanceKm?: number | null;
  readonly relevanceScore?: number;
  readonly matchReason?: "sport_and_distance" | "sport_only" | "fallback_recent";
  readonly reviewScore?: number | null;
  readonly reviewCount?: number;
  readonly aiReason?: string | null;
  readonly aiScore?: number | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export type AvailabilitySlotStatus = "AVAILABLE" | "OCCUPIED" | "DISABLED";

export interface CourtAvailabilitySlot {
  readonly startAt: Date;
  readonly endAt: Date;
  readonly status: AvailabilitySlotStatus;
}

export interface CourtAvailability {
  readonly courtId: string;
  readonly date: string;
  readonly timezone: string;
  readonly slotDurationMinutes: number;
  readonly slots: CourtAvailabilitySlot[];
}

export interface CourtAvailabilityWindow {
  readonly startTime: string;
  readonly endTime: string;
}

export interface CourtAvailabilityDayRule {
  readonly dayOfWeek: number;
  readonly isEnabled: boolean;
  readonly windows: CourtAvailabilityWindow[];
}

export interface CourtAvailabilityConfig {
  readonly courtId: string;
  readonly slotDurationMinutes: number;
  readonly minReservationDurationMinutes: number;
  readonly minCancellationHoursBefore: number;
  readonly timezone: string;
  readonly weeklyRules: CourtAvailabilityDayRule[];
  readonly updatedAt: Date;
}

export interface CourtReservation {
  readonly id: string;
  readonly courtId: string;
  readonly courtName?: string;
  readonly athleteId: string;
  readonly athleteName?: string;
  readonly athletePhotoUrl?: string | null;
  readonly startAt: Date;
  readonly endAt: Date;
  readonly status: string;
  readonly displayStatus?: "confirmed" | "pending" | "cancelled" | "finished" | "rejected";
  readonly hasReview?: boolean;
  readonly reviewRating?: number | null;
  readonly reviewComment?: string | null;
  readonly minCancellationHoursBefore?: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly cancelledAt: Date | null;
  readonly totalCost?: number | null; // <--- AQUÍ ESTÁ LA MAGIA QUE SOLUCIONA EL ERROR
}

export interface CourtReview {
  readonly id: string;
  readonly reservationId: string;
  readonly courtId: string;
  readonly athleteId: string;
  readonly rating: number;
  readonly comment: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface CourtReviewDetail {
  readonly id: string;
  readonly courtId: string;
  readonly athleteId: string;
  readonly athleteName: string;
  readonly rating: number;
  readonly comment: string | null;
  readonly createdAt: Date;
}

export interface CourtReviewsResult {
  readonly reviews: CourtReviewDetail[];
  readonly averageRating: number | null;
  readonly reviewCount: number;
}

export interface CourtUsageMetrics {
  readonly courtId: string;
  readonly from: string;
  readonly to: string;
  readonly groupBy: "week" | "month";
  readonly reservationsCount: number;
  readonly totalHoursBooked: number;
  readonly busiestDay: string | null;
  readonly mostRequestedSlot: string | null;
  readonly occupancyRate: number;
  readonly periods: {
    readonly key: string;
    readonly reservationsCount: number;
    readonly hoursBooked: number;
  }[];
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
    address: data.address ?? null,
    sportIds: data.sportIds,
    serviceIds: data.serviceIds ?? [],
    rentalPrice: data.rentalPrice,
    allowsOnlinePayment: data.allowsOnlinePayment,
    imageUrls: data.imageUrls,
    isActive: data.isActive ?? true,
    distanceKm: data.distanceKm ?? null,
    relevanceScore: data.relevanceScore ?? 0,
    matchReason: data.matchReason ?? "fallback_recent",
    reviewScore: data.reviewScore ?? null,
    reviewCount: data.reviewCount ?? 0,
    aiReason: data.aiReason ?? null,
    aiScore: data.aiScore ?? null,
    createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
    updatedAt: data.updatedAt ? new Date(data.updatedAt) : new Date(),
  };
}