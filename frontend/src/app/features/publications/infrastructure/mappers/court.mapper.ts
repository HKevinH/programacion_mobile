import { CourtResponseDto } from "../../application/dtos/court.dto";
import { Court, createCourt } from "../../domain/entities/court.entity";

export class CourtMapper {
  static toDomainCourt(dto: CourtResponseDto): Court {
    return createCourt({
      id: dto.id,
      landlordId: dto.landlordId,
      name: dto.name,
      description: dto.description,
      location: {
        latitude: dto.location.latitude,
        longitude: dto.location.longitude,
      },
      sportIds: dto.sportIds,
      rentalPrice: dto.rentalPrice,
      allowsOnlinePayment: dto.allowsOnlinePayment,
      imageUrls: dto.imageUrls ?? [],
      isActive: dto.isActive,
      distanceKm: dto.distanceKm ?? null,
      relevanceScore: dto.relevanceScore ?? 0,
      matchReason: dto.matchReason ?? "fallback_recent",
      createdAt: new Date(dto.createdAt),
      updatedAt: new Date(dto.updatedAt),
    });
  }
}
