import {
  CourtRecommendationAICandidate,
  CourtRecommendationAISuggestion,
  CourtRecommendationAIService,
} from "application/ports/CourtRecommendationAIService";
import { Logger } from "shared/logger/Logger";

interface OpenRouterChatResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

export class OpenRouterCourtRecommendationService implements CourtRecommendationAIService {
  private readonly endpoint = "https://openrouter.ai/api/v1/chat/completions";

  constructor(
    private readonly config: {
      apiKey: string;
      model: string;
      siteUrl?: string;
      appName?: string;
    },
    private readonly logger: Logger,
  ) {}

  async rankCandidates(input: {
    favoriteSportIds: string[];
    radiusKm: number;
    candidates: CourtRecommendationAICandidate[];
    limit: number;
  }): Promise<Map<string, CourtRecommendationAISuggestion>> {
    if (!this.config.apiKey || input.candidates.length === 0) {
      return new Map();
    }

    try {
      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.config.apiKey}`,
          ...(this.config.siteUrl ? { "HTTP-Referer": this.config.siteUrl } : {}),
          ...(this.config.appName ? { "X-Title": this.config.appName } : {}),
        },
        body: JSON.stringify({
          model: this.config.model,
          temperature: 0.2,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "Eres un motor de recomendacion de canchas deportivas. Devuelve SOLO JSON valido.",
            },
            {
              role: "user",
              content: JSON.stringify({
                task: "rank_sports_courts",
                rules: {
                  objective:
                    "Prioriza canchas cercanas y bien valoradas en reseñas reales, manteniendo diversidad",
                  scoreRange: "0_to_1",
                  reasonLanguage: "es",
                  maxReasonLength: 120,
                },
                context: {
                  favoriteSportIds: input.favoriteSportIds,
                  radiusKm: input.radiusKm,
                  limit: input.limit,
                },
                candidates: input.candidates,
                outputSchema: {
                  suggestions: [
                    {
                      courtId: "string",
                      score: "number_0_1",
                      reason: "string",
                    },
                  ],
                },
              }),
            },
          ],
        }),
      });

      if (!response.ok) {
        const raw = await response.text();
        this.logger.warn("[OpenRouterCourtRecommendationService] non-200 response", {
          status: response.status,
          body: raw.slice(0, 500),
        });
        return new Map();
      }

      const json = (await response.json()) as OpenRouterChatResponse;
      const content = json.choices?.[0]?.message?.content;
      if (!content) {
        return new Map();
      }

      const parsed = this.parseJson(content);
      const rawSuggestions = Array.isArray(parsed?.suggestions) ? parsed.suggestions : [];
      const suggestions = rawSuggestions
        .map((item) => {
          const courtId = typeof item?.courtId === "string" ? item.courtId : "";
          const rawScore = typeof item?.score === "number" ? item.score : Number(item?.score);
          const score = Number.isFinite(rawScore) ? Math.max(0, Math.min(1, rawScore)) : null;
          const reason = typeof item?.reason === "string" ? item.reason.trim().slice(0, 120) : "";
          if (!courtId || score === null) {
            return null;
          }
          return {
            courtId,
            score: Number(score.toFixed(3)),
            reason,
          } satisfies CourtRecommendationAISuggestion;
        })
        .filter((item): item is CourtRecommendationAISuggestion => Boolean(item));

      return new Map(suggestions.map((item) => [item.courtId, item]));
    } catch (error) {
      this.logger.warn("[OpenRouterCourtRecommendationService] failed", {
        error: error instanceof Error ? error.message : String(error),
      });
      return new Map();
    }
  }

  private parseJson(raw: string): Record<string, unknown> | null {
    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/i, "");
      try {
        return JSON.parse(cleaned) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
  }
}
