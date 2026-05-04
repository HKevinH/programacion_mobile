export interface CourtLocationDTO {
  latitude: number;
  longitude: number;
}

export interface CreateCourtDTO {
  name: string;
  description: string;
  location: CourtLocationDTO;
  address?: string | null;
  sportIds: string[];
  serviceIds?: string[];
  rentalPrice: number;
  allowsOnlinePayment: boolean;
}

export interface UploadedCourtImageDTO {
  fileBuffer: Buffer;
  mimeType: string;
  originalName: string;
  fileSize: number;
}

export interface UpdateCourtDTO {
  id: string;
  name: string;
  description: string;
  location: CourtLocationDTO;
  address?: string | null;
  sportIds: string[];
  serviceIds?: string[];
  rentalPrice: number;
  allowsOnlinePayment: boolean;
  isActive?: boolean;
}

export interface CourtResponseDTO {
  id: string;
  landlordId: string;
  name: string;
  description: string;
  location: CourtLocationDTO;
  address: string | null;
  sportIds: string[];
  serviceIds?: string[];
  rentalPrice: number;
  allowsOnlinePayment: boolean;
  imageUrls: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DiscoverCourtResponseDTO extends CourtResponseDTO {
  distanceKm: number | null;
  relevanceScore: number;
  matchReason: "sport_and_distance" | "sport_only" | "fallback_recent";
  reviewScore: number | null;
  reviewCount: number;
  aiReason: string | null;
  aiScore: number | null;
}

export interface DiscoverProfileHintsDTO {
  missingSports: boolean;
  missingLocation: boolean;
  shouldSuggestProfileCompletion: boolean;
}

export interface DiscoverCourtsResponseDTO {
  courts: DiscoverCourtResponseDTO[];
  personalizationApplied: boolean;
  profileHints: DiscoverProfileHintsDTO;
}

export interface CourtRecommendationChatResponseDTO {
  message: string;
  courts: DiscoverCourtResponseDTO[];
  provider: "gemini" | "openrouter" | "none";
}

export interface CourtAvailabilityWindowDTO {
  startTime: string;
  endTime: string;
}

export interface CourtAvailabilityDayRuleDTO {
  dayOfWeek: number;
  windows: CourtAvailabilityWindowDTO[];
  isEnabled: boolean;
}

export interface CourtAvailabilityConfigDTO {
  courtId: string;
  slotDurationMinutes: number;
  minReservationDurationMinutes: number;
  minCancellationHoursBefore: number;
  timezone: string;
  weeklyRules: CourtAvailabilityDayRuleDTO[];
  updatedAt: Date;
}

export type CourtAvailabilitySlotStatus = "AVAILABLE" | "OCCUPIED" | "DISABLED";

export interface CourtAvailabilitySlotDTO {
  startAt: string;
  endAt: string;
  status: CourtAvailabilitySlotStatus;
}

export interface CourtAvailabilityByDateDTO {
  courtId: string;
  date: string;
  timezone: string;
  slotDurationMinutes: number;
  slots: CourtAvailabilitySlotDTO[];
}

export interface CreateCourtReservationDTO {
  courtId: string;
  startAt: string;
  endAt: string;
}

export interface CourtReservationResponseDTO {
  id: string;
  courtId: string;
  athleteId: string;
  startAt: string;
  endAt: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  cancelledAt: string | null;
}

export interface MyCourtReservationItemDTO {
  id: string;
  courtId: string;
  courtName: string;
  athleteId: string;
  startAt: string;
  endAt: string;
  status: string;
  displayStatus: "confirmed" | "pending" | "cancelled" | "finished" | "rejected";
  hasReview: boolean;
  reviewRating: number | null;
  reviewComment: string | null;
  minCancellationHoursBefore: number;
  createdAt: string;
  updatedAt: string;
  cancelledAt: string | null;
}

export interface CourtMetricsPeriodDTO {
  key: string;
  reservationsCount: number;
  hoursBooked: number;
}

export interface CourtUsageMetricsDTO {
  courtId: string;
  from: string;
  to: string;
  groupBy: "week" | "month";
  reservationsCount: number;
  totalHoursBooked: number;
  busiestDay: string | null;
  mostRequestedSlot: string | null;
  occupancyRate: number;
  periods: CourtMetricsPeriodDTO[];
}

export interface LandlordCourtReservationItemDTO extends MyCourtReservationItemDTO {
  athleteName: string;
  athletePhotoUrl: string | null;
}
