import { inject, injectable } from "tsyringe";
import {
  CourtRecommendationChatResponseDTO,
  DiscoverCourtResponseDTO,
} from "application/dto/CourtDTO";
import { CourtRecommendationAIService } from "application/ports/CourtRecommendationAIService";
import { Court } from "domain/entities/Court";
import { UserRole } from "domain/entities/User";
import { UserNotFoundError } from "domain/errors/DomainErrors";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { CourtReviewRepository, CourtReviewSignal } from "domain/repositories/CourtReviewRepository";
import { UserRepository } from "domain/repositories/UserRepository";

export interface AskCourtRecommendationsInput {
  requesterUserId: string;
  prompt: string;
  limit?: number;
  radiusKm?: number;
}

interface RankedCourt {
  court: Court;
  heuristicScore: number;
  distanceKm: number | null;
  matchReason: DiscoverCourtResponseDTO["matchReason"];
}

@injectable()
export class AskCourtRecommendationsUseCase {
  constructor(
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
    @inject("CourtRepository")
    private readonly courtRepository: CourtRepository,
    @inject("CourtReviewRepository")
    private readonly courtReviewRepository: CourtReviewRepository,
    @inject("CourtRecommendationAIService")
    private readonly recommendationAIService: CourtRecommendationAIService,
  ) {}

  async execute(input: AskCourtRecommendationsInput): Promise<CourtRecommendationChatResponseDTO> {
    const user = await this.userRepository.findById(input.requesterUserId);
    if (!user) {
      throw new UserNotFoundError(input.requesterUserId);
    }

    const prompt = input.prompt.trim();
    const safeLimit =
      Number.isFinite(input.limit) && (input.limit ?? 0) > 0
        ? Math.min(input.limit ?? 3, 10)
        : 3;
    const preferredRadiusKm = user.athletePreferences?.preferredRadiusKm ?? 15;
    const radiusKm =
      Number.isFinite(input.radiusKm) && (input.radiusKm ?? 0) > 0
        ? Math.min(input.radiusKm ?? preferredRadiusKm, 100)
        : preferredRadiusKm;

    const favoriteSportIds = user.athletePreferences?.favoriteSportIds ?? [];
    const baseLocation = user.athletePreferences?.baseLocation ?? null;

    const primaryCandidates =
      favoriteSportIds.length > 0 && user.role === UserRole.ATHLETE
        ? await this.courtRepository.findActiveBySports(favoriteSportIds, safeLimit * 5)
        : await this.courtRepository.findRecentActive(safeLimit * 5);

    const pool = await this.expandPool(primaryCandidates, safeLimit * 5);
    if (pool.length === 0) {
      return {
        message: "No hay canchas disponibles para recomendar en este momento.",
        courts: [],
        provider: "none",
      };
    }

    const reviewSignals = await this.courtReviewRepository.findSignalsByCourtIds(
      pool.map((court) => court.id),
    );

    const ranked = pool.map((court) =>
      this.rankCandidate(court, favoriteSportIds, baseLocation, radiusKm, reviewSignals.get(court.id)),
    );

    const aiResult = await this.recommendationAIService.chatRecommendations({
      userPrompt: prompt,
      favoriteSportIds,
      radiusKm,
      limit: safeLimit,
      candidates: ranked.map((item) => ({
        courtId: item.court.id,
        name: item.court.name,
        description: item.court.description.slice(0, 180),
        distanceKm: item.distanceKm,
        heuristicScore: item.heuristicScore,
        averageRating: reviewSignals.get(item.court.id)?.averageRating ?? null,
        reviewCount: reviewSignals.get(item.court.id)?.reviewCount ?? 0,
      })),
    });

    const suggestionMap = new Map(
      aiResult.suggestions.map((suggestion) => [suggestion.courtId, suggestion]),
    );

    const selected = ranked
      .map((item) => {
        const signal = reviewSignals.get(item.court.id);
        const suggestion = suggestionMap.get(item.court.id);
        const reviewBoost = this.calculateReviewBoost(signal?.averageRating ?? null, signal?.reviewCount ?? 0);
        const aiBoost = suggestion ? suggestion.score * 0.5 : 0;
        const finalScore = Number((item.heuristicScore + reviewBoost + aiBoost).toFixed(3));

        return {
          item,
          signal,
          suggestion,
          finalScore,
        };
      })
      .sort((a, b) => {
        if (b.finalScore !== a.finalScore) {
          return b.finalScore - a.finalScore;
        }
        return b.item.court.createdAt.getTime() - a.item.court.createdAt.getTime();
      })
      .slice(0, safeLimit);

    const courts = selected.map(({ item, signal, suggestion, finalScore }) => ({
      ...item.court.toPrimitives(),
      distanceKm: item.distanceKm,
      relevanceScore: finalScore,
      matchReason: item.matchReason,
      reviewScore: signal?.averageRating ?? null,
      reviewCount: signal?.reviewCount ?? 0,
      aiReason: suggestion?.reason ?? null,
      aiScore: suggestion ? Number(suggestion.score.toFixed(3)) : null,
    }));

    const message = aiResult.message && aiResult.message.length > 0
      ? aiResult.message
      : this.buildFallbackMessage(courts);

    const aiContributed = aiResult.suggestions.length > 0 || (aiResult.message !== null && aiResult.message.length > 0);

    return {
      message,
      courts,
      provider: aiContributed ? this.detectProvider() : "none",
    };
  }

  private async expandPool(base: Court[], targetSize: number): Promise<Court[]> {
    const selected = [...base];
    if (selected.length >= targetSize) {
      return selected.slice(0, targetSize);
    }

    const selectedIds = new Set(selected.map((court) => court.id));
    const fallback = await this.courtRepository.findRecentActive(targetSize * 2);
    for (const court of fallback) {
      if (selectedIds.has(court.id)) {
        continue;
      }
      selected.push(court);
      selectedIds.add(court.id);
      if (selected.length >= targetSize) {
        break;
      }
    }
    return selected;
  }

  private rankCandidate(
    court: Court,
    favoriteSportIds: string[],
    baseLocation: { latitude: number; longitude: number } | null,
    radiusKm: number,
    reviewSignal?: CourtReviewSignal,
  ): RankedCourt {
    const matches = court.sportIds.filter((sportId) => favoriteSportIds.includes(sportId)).length;
    const sportScore = favoriteSportIds.length > 0 ? Math.min(0.4, matches * 0.2) : 0.1;
    const distanceKm = baseLocation ? this.calculateDistanceKm(baseLocation, court.location) : null;
    const distanceScore = typeof distanceKm === "number"
      ? distanceKm <= radiusKm
        ? Math.max(0.05, 0.3 * (1 - distanceKm / radiusKm))
        : 0
      : 0.05;
    const reviewBoost = this.calculateReviewBoost(
      reviewSignal?.averageRating ?? null,
      reviewSignal?.reviewCount ?? 0,
    );
    const recencyScore = this.calculateRecencyScore(court.createdAt);
    const heuristicScore = Number((sportScore + distanceScore + reviewBoost + recencyScore).toFixed(3));

    let matchReason: DiscoverCourtResponseDTO["matchReason"] = "fallback_recent";
    if (matches > 0 && typeof distanceKm === "number" && distanceKm <= radiusKm) {
      matchReason = "sport_and_distance";
    } else if (matches > 0) {
      matchReason = "sport_only";
    }

    return {
      court,
      heuristicScore,
      distanceKm,
      matchReason,
    };
  }

  private calculateReviewBoost(averageRating: number | null, reviewCount: number): number {
    if (averageRating === null || reviewCount <= 0) {
      return 0;
    }
    const normalizedRating = Math.max(0, Math.min(1, averageRating / 5));
    const confidence = Math.min(1, reviewCount / 25);
    return Number((normalizedRating * confidence * 0.2).toFixed(3));
  }

  private calculateRecencyScore(createdAt: Date): number {
    const elapsedMs = Date.now() - createdAt.getTime();
    const elapsedDays = Math.max(0, elapsedMs / (1000 * 60 * 60 * 24));
    if (elapsedDays <= 1) return 0.1;
    if (elapsedDays <= 7) return 0.08;
    if (elapsedDays <= 30) return 0.05;
    return 0.02;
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

  private buildFallbackMessage(courts: DiscoverCourtResponseDTO[]): string {
    if (courts.length === 0) {
      return "No encontre canchas para recomendar con esos criterios.";
    }
    return `Te recomiendo: ${courts.map((court) => court.name).join(", ")}.`;
  }

  private detectProvider(): CourtRecommendationChatResponseDTO["provider"] {
    const serviceName = this.recommendationAIService.constructor?.name ?? "";
    if (serviceName.includes("Gemini")) {
      return "gemini";
    }
    if (serviceName.includes("OpenRouter")) {
      return "openrouter";
    }
    return "none";
  }
}
