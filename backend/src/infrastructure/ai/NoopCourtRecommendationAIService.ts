import {
  CourtRecommendationAICandidate,
  CourtRecommendationAISuggestion,
  CourtRecommendationAIService,
} from "application/ports/CourtRecommendationAIService";

export class NoopCourtRecommendationAIService implements CourtRecommendationAIService {
  async rankCandidates(_input: {
    favoriteSportIds: string[];
    radiusKm: number;
    candidates: CourtRecommendationAICandidate[];
    limit: number;
  }): Promise<Map<string, CourtRecommendationAISuggestion>> {
    return new Map();
  }
}
