import {
  CourtRecommendationAICandidate,
  CourtRecommendationAIService,
  CourtRecommendationAISuggestion,
  CourtRecommendationChatResult,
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

  async chatRecommendations(_input: {
    userPrompt: string;
    favoriteSportIds: string[];
    radiusKm: number;
    candidates: CourtRecommendationAICandidate[];
    limit: number;
  }): Promise<CourtRecommendationChatResult> {
    return {
      message: null,
      suggestions: [],
    };
  }
}
