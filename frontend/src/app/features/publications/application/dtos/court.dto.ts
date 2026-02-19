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
}
