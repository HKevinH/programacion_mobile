import { inject, injectable } from "tsyringe";
import {
  DiscoverCourtResponseDTO,
  DiscoverCourtsResponseDTO,
} from "application/dto/CourtDTO";
import { CourtRecommendationAIService } from "application/ports/CourtRecommendationAIService";
import { Court } from "domain/entities/Court";
import { UserNotFoundError } from "domain/errors/DomainErrors";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { CourtReviewRepository, CourtReviewSignal } from "domain/repositories/CourtReviewRepository";
import { UserRepository } from "domain/repositories/UserRepository";
import { UserRole } from "domain/entities/User";
import { Logger } from "shared/logger/Logger";

export interface GetDiscoverCourtsInput {
  requesterUserId: string;
  limit?: number;
  radiusKm?: number;
  sort?: "relevance" | "date";
  useAI?: boolean;
  sportId?: string;
  maxPrice?: number;
}

interface RankedCourt {
  court: Court;
  relevanceScore: number;
  distanceKm: number | null;
  matchReason: DiscoverCourtResponseDTO["matchReason"];
}

interface EnrichedRankedCourt extends RankedCourt {
  reviewScore: number | null;
  reviewCount: number;
  aiReason: string | null;
  aiScore: number | null;
  finalScore: number;
}

@injectable()
export class GetDiscoverCourtsUseCase {
  constructor(
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
    @inject("CourtRepository")
    private readonly courtRepository: CourtRepository,
    @inject("CourtReviewRepository")
    private readonly courtReviewRepository: CourtReviewRepository,
    @inject("CourtRecommendationAIService")
    private readonly recommendationAIService: CourtRecommendationAIService,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(input: GetDiscoverCourtsInput): Promise<DiscoverCourtsResponseDTO> {
    const user = await this.userRepository.findById(input.requesterUserId);
    if (!user) {
      throw new UserNotFoundError(input.requesterUserId);
    }

    const safeLimit =
      Number.isFinite(input.limit) && (input.limit ?? 0) > 0
        ? Math.min(input.limit ?? 15, 30)
        : 15;
    const preferredRadiusKm = user.athletePreferences?.preferredRadiusKm ?? 15;
    const radiusKm =
      Number.isFinite(input.radiusKm) && (input.radiusKm ?? 0) > 0
        ? Math.min(input.radiusKm ?? preferredRadiusKm, 100)
        : preferredRadiusKm;
    const sort = input.sort ?? "relevance";
    const useAI = input.useAI ?? false;

    const sportId = input.sportId;
    const maxPrice = input.maxPrice;

    const preferences = user.athletePreferences;
    const favoriteSportIds = sportId ? [sportId] : (preferences?.favoriteSportIds ?? []);
    const baseLocation = preferences?.baseLocation ?? null;
    const isAthlete = user.role === UserRole.ATHLETE;

    const missingSports = favoriteSportIds.length === 0 && !sportId;
    const missingLocation = !baseLocation;
    const shouldSuggestProfileCompletion = isAthlete && (missingSports || missingLocation);

    if (!isAthlete || missingSports || missingLocation) {
      let courts: Court[] = [];
      if (sportId) {
        courts = await this.courtRepository.findActiveBySports([sportId], safeLimit * 3);
      } else {
        courts = await this.courtRepository.findRecentActive(safeLimit * 3);
      }

      if (maxPrice !== undefined) {
        courts = courts.filter((c) => c.rentalPrice <= maxPrice);
      }
      courts = courts.slice(0, safeLimit);

      const reviewSignals = await this.courtReviewRepository.findSignalsByCourtIds(
        courts.map((court) => court.id),
      );
      const aiSuggestions =
        useAI && sort === "relevance"
          ? await this.recommendationAIService.rankCandidates({
              favoriteSportIds,
              radiusKm,
              limit: safeLimit,
              candidates: courts.map((court) => ({
                courtId: court.id,
                name: court.name,
                description: court.description,
                distanceKm: null,
                heuristicScore: 0.2 + this.calculateRecencyScore(court.createdAt),
                averageRating: reviewSignals.get(court.id)?.averageRating ?? null,
                reviewCount: reviewSignals.get(court.id)?.reviewCount ?? 0,
              })),
            })
          : new Map();

      const fallbackRanked = courts.map((court) => {
        const reviewSignal = reviewSignals.get(court.id);
        const reviewScore = reviewSignal?.averageRating ?? null;
        const reviewCount = reviewSignal?.reviewCount ?? 0;
        const aiSuggestion = aiSuggestions.get(court.id);
        const baseScore = 0.2 + this.calculateRecencyScore(court.createdAt);
        const score = baseScore + this.calculateReviewBoost(reviewScore, reviewCount) + (aiSuggestion?.score ?? 0) * 0.25;
        return {
          ...court.toPrimitives(),
          distanceKm: null,
          relevanceScore: Number(score.toFixed(3)),
          matchReason: "fallback_recent" as const,
          reviewScore,
          reviewCount,
          aiReason: aiSuggestion?.reason ?? null,
          aiScore: aiSuggestion ? Number(aiSuggestion.score.toFixed(3)) : null,
        };
      });

      const response = sort === "date"
        ? fallbackRanked.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        : fallbackRanked.sort((a, b) => b.relevanceScore - a.relevanceScore);

      return {
        courts: response,
        personalizationApplied: false,
        profileHints: {
          missingSports,
          missingLocation,
          shouldSuggestProfileCompletion,
        },
      };
    }

    const sportCandidates = await this.courtRepository.findActiveBySports(
      favoriteSportIds,
      safeLimit * 3,
    );

    const rankedSportCandidates = sportCandidates.map((court) =>
      this.rankCourt(court, favoriteSportIds, baseLocation, radiusKm),
    );

    const nearbyRanked = rankedSportCandidates.filter(
      (candidate) =>
        candidate.distanceKm !== null &&
        candidate.distanceKm <= radiusKm &&
        (maxPrice === undefined || candidate.court.rentalPrice <= maxPrice),
    );

    let ranked = nearbyRanked.sort((a, b) => b.relevanceScore - a.relevanceScore);
    if (sort === "date") {
      ranked = nearbyRanked.sort(
        (a, b) => b.court.createdAt.getTime() - a.court.createdAt.getTime(),
      );
    }

    const merged: RankedCourt[] = [...ranked];

    if (merged.length < safeLimit) {
      let fallbackCourts: Court[] = [];
      if (sportId) {
        fallbackCourts = await this.courtRepository.findActiveBySports([sportId], safeLimit * 2);
      } else {
        fallbackCourts = await this.courtRepository.findRecentActive(safeLimit * 2);
      }

      const selectedIds = new Set(merged.map((item) => item.court.id));
      for (const court of fallbackCourts) {
        if (selectedIds.has(court.id)) {
          continue;
        }

        const distanceKm = this.calculateDistanceKm(baseLocation, court.location);
        if (distanceKm > radiusKm) {
          continue;
        }

        if (maxPrice !== undefined && court.rentalPrice > maxPrice) {
          continue;
        }

        merged.push({
          court,
          relevanceScore: 0,
          distanceKm,
          matchReason: "fallback_recent",
        });
        selectedIds.add(court.id);
        if (merged.length >= safeLimit) {
          break;
        }
      }
    }

    const candidatePool = merged.slice(0, safeLimit);
    const reviewSignals = await this.courtReviewRepository.findSignalsByCourtIds(
      candidatePool.map((item) => item.court.id),
    );

    const aiSuggestions =
      sort === "relevance" && useAI
        ? await this.recommendationAIService.rankCandidates({
            favoriteSportIds,
            radiusKm,
            limit: safeLimit,
            candidates: candidatePool.map((item) => {
              const reviewSignal = reviewSignals.get(item.court.id);
              return {
                courtId: item.court.id,
                name: item.court.name,
                description: item.court.description,
                distanceKm: item.distanceKm,
                heuristicScore: Number(item.relevanceScore.toFixed(3)),
                averageRating: reviewSignal?.averageRating ?? null,
                reviewCount: reviewSignal?.reviewCount ?? 0,
              };
            }),
          })
        : new Map();

    const enriched = candidatePool.map((item) =>
      this.enrichRankedCourt(item, reviewSignals.get(item.court.id), aiSuggestions.get(item.court.id)),
    );

    let selected: EnrichedRankedCourt[] = enriched;
    if (sort === "date") {
      selected = enriched.sort((a, b) => b.court.createdAt.getTime() - a.court.createdAt.getTime());
    } else {
      selected = enriched.sort((a, b) => b.finalScore - a.finalScore);
    }

    const responseCourts = selected.slice(0, safeLimit).map((item) => ({
      ...item.court.toPrimitives(),
      distanceKm: item.distanceKm,
      relevanceScore: Number(item.finalScore.toFixed(3)),
      matchReason: item.matchReason,
      reviewScore: item.reviewScore,
      reviewCount: item.reviewCount,
      aiReason: item.aiReason,
      aiScore: item.aiScore,
    }));

    this.logger.info(
      `[GetDiscoverCourts] user=${input.requesterUserId} personalized=${responseCourts.length} ai=${aiSuggestions.size > 0}`,
    );

    return {
      courts: responseCourts,
      personalizationApplied: true,
      profileHints: {
        missingSports: false,
        missingLocation: false,
        shouldSuggestProfileCompletion: false,
      },
    };
  }

  private enrichRankedCourt(
    item: RankedCourt,
    reviewSignal?: CourtReviewSignal,
    aiSuggestion?: { score: number; reason: string },
  ): EnrichedRankedCourt {
    const reviewAverage = reviewSignal?.averageRating ?? null;
    const reviewCount = reviewSignal?.reviewCount ?? 0;
    const reviewBoost = this.calculateReviewBoost(reviewAverage, reviewCount);
    const aiBoost = aiSuggestion ? aiSuggestion.score * 0.25 : 0;
    const finalScore = item.relevanceScore + reviewBoost + aiBoost;

    return {
      ...item,
      reviewScore: reviewAverage,
      reviewCount,
      aiReason: aiSuggestion?.reason ?? null,
      aiScore: aiSuggestion ? Number(aiSuggestion.score.toFixed(3)) : null,
      finalScore: Number(finalScore.toFixed(3)),
    };
  }

  private calculateReviewBoost(averageRating: number | null, reviewCount: number): number {
    if (averageRating === null || reviewCount <= 0) {
      return 0;
    }

    const normalizedRating = Math.max(0, Math.min(1, averageRating / 5));
    const confidence = Math.min(1, reviewCount / 20);
    return Number((normalizedRating * confidence * 0.25).toFixed(3));
  }

  private rankCourt(
    court: Court,
    favoriteSportIds: string[],
    baseLocation: { latitude: number; longitude: number },
    radiusKm: number,
  ): RankedCourt {
    const matches = court.sportIds.filter((sportId) => favoriteSportIds.includes(sportId)).length;
    const sportMatchScore = matches > 0 ? Math.min(0.55, 0.25 + matches * 0.15) : 0;
    const distanceKm = this.calculateDistanceKm(baseLocation, court.location);
    const distanceScore =
      distanceKm <= radiusKm ? Math.max(0.1, 0.35 * (1 - distanceKm / radiusKm)) : 0;
    const recencyScore = this.calculateRecencyScore(court.createdAt);

    const relevanceScore = sportMatchScore + distanceScore + recencyScore;
    const matchReason = distanceKm <= radiusKm ? "sport_and_distance" : "sport_only";

    return {
      court,
      relevanceScore,
      distanceKm,
      matchReason,
    };
  }

  private calculateRecencyScore(createdAt: Date): number {
    const elapsedMs = Date.now() - createdAt.getTime();
    const elapsedDays = Math.max(0, elapsedMs / (1000 * 60 * 60 * 24));
    if (elapsedDays <= 1) return 0.1;
    if (elapsedDays <= 7) return 0.07;
    if (elapsedDays <= 30) return 0.04;
    return 0.01;
  }

  private calculateDistanceKm(
    from: { latitude: number; longitude: number },
    to: { latitude: number; longitude: number },
  ): number {
    const earthRadiusKm = 6371;
    const dLat = this.toRadians(to.latitude - from.latitude);
    const dLon = this.toRadians(to.longitude - from.longitude);
    const lat1 = this.toRadians(from.latitude);
    const lat2 = this.toRadians(to.latitude);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Number((earthRadiusKm * c).toFixed(3));
  }

  private toRadians(value: number): number {
    return (value * Math.PI) / 180;
  }
}
