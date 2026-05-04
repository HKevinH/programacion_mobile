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
  readonly address?: string | null;
  readonly sportIds: string[];
  readonly serviceIds?: string[];
  readonly rentalPrice: number;
  readonly allowsOnlinePayment: boolean;
  readonly imageUrls: string[];
  readonly isActive: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly distanceKm?: number | null;
  readonly relevanceScore?: number;
  readonly matchReason?: "sport_and_distance" | "sport_only" | "fallback_recent";
  readonly reviewScore?: number | null;
  readonly reviewCount?: number;
  readonly aiReason?: string | null;
  readonly aiScore?: number | null;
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

export interface RecommendationChatResponseDto {
  readonly message: string;
  readonly courts: CourtResponseDto[];
  readonly provider: "gemini" | "openrouter" | "none";
}

export type AvailabilitySlotStatus = "AVAILABLE" | "OCCUPIED" | "DISABLED";

export interface CourtAvailabilitySlotDto {
  readonly startAt: string;
  readonly endAt: string;
  readonly status: AvailabilitySlotStatus;
}

export interface CourtAvailabilityResponseDto {
  readonly courtId: string;
  readonly date: string;
  readonly timezone: string;
  readonly slotDurationMinutes: number;
  readonly slots: CourtAvailabilitySlotDto[];
}

export interface CourtAvailabilityWindowDto {
  readonly startTime: string;
  readonly endTime: string;
}

export interface CourtAvailabilityDayRuleDto {
  readonly dayOfWeek: number;
  readonly isEnabled: boolean;
  readonly windows: CourtAvailabilityWindowDto[];
}

export interface CourtAvailabilityConfigDto {
  readonly courtId: string;
  readonly slotDurationMinutes: number;
  readonly minReservationDurationMinutes: number;
  readonly minCancellationHoursBefore: number;
  readonly timezone: string;
  readonly weeklyRules: CourtAvailabilityDayRuleDto[];
  readonly updatedAt: string;
}

export interface CourtReservationResponseDto {
  readonly id: string;
  readonly courtId: string;
  readonly courtName?: string;
  readonly athleteId: string;
  readonly athleteName?: string;
  readonly athletePhotoUrl?: string | null;
  readonly startAt: string;
  readonly endAt: string;
  readonly status: string;
  readonly displayStatus?: "confirmed" | "pending" | "cancelled" | "finished" | "rejected";
  readonly hasReview?: boolean;
  readonly reviewRating?: number | null;
  readonly reviewComment?: string | null;
  readonly minCancellationHoursBefore?: number;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly cancelledAt: string | null;
}

export interface CourtReviewResponseDto {
  readonly id: string;
  readonly reservationId: string;
  readonly courtId: string;
  readonly athleteId: string;
  readonly rating: number;
  readonly comment: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CourtReviewDetailDto {
  readonly id: string;
  readonly courtId: string;
  readonly athleteId: string;
  readonly athleteName: string;
  readonly rating: number;
  readonly comment: string | null;
  readonly createdAt: string;
}

export interface CourtReviewsResponseDto {
  readonly reviews: CourtReviewDetailDto[];
  readonly averageRating: number | null;
  readonly reviewCount: number;
}

export interface CourtMetricPeriodDto {
  readonly key: string;
  readonly reservationsCount: number;
  readonly hoursBooked: number;
}

export interface CourtUsageMetricsDto {
  readonly courtId: string;
  readonly from: string;
  readonly to: string;
  readonly groupBy: "week" | "month";
  readonly reservationsCount: number;
  readonly totalHoursBooked: number;
  readonly busiestDay: string | null;
  readonly mostRequestedSlot: string | null;
  readonly occupancyRate: number;
  readonly periods: CourtMetricPeriodDto[];
}
