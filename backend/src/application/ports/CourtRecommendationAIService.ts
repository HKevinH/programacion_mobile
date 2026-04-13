export interface CourtRecommendationAICandidate {
  courtId: string;
  name: string;
  description: string;
  distanceKm: number | null;
  heuristicScore: number;
  averageRating: number | null;
  reviewCount: number;
}

export interface CourtRecommendationAISuggestion {
  courtId: string;
  score: number;
  reason: string;
}

export interface CourtRecommendationChatResult {
  message: string | null;
  suggestions: CourtRecommendationAISuggestion[];
}

export interface CourtRecommendationAIService {
  rankCandidates(input: {
    favoriteSportIds: string[];
    radiusKm: number;
    candidates: CourtRecommendationAICandidate[];
    limit: number;
  }): Promise<Map<string, CourtRecommendationAISuggestion>>;
  chatRecommendations(input: {
    userPrompt: string;
    favoriteSportIds: string[];
    radiusKm: number;
    candidates: CourtRecommendationAICandidate[];
    limit: number;
  }): Promise<CourtRecommendationChatResult>;
}
