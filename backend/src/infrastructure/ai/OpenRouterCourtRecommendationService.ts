import {
  CourtRecommendationAICandidate,
  CourtRecommendationAIService,
  CourtRecommendationAISuggestion,
  CourtRecommendationChatResult,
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
    const result = await this.chatRecommendations({
      userPrompt: "Recomiéndame las mejores canchas para reservar ahora.",
      favoriteSportIds: input.favoriteSportIds,
      radiusKm: input.radiusKm,
      candidates: input.candidates,
      limit: input.limit,
    });
    return new Map(result.suggestions.map((item) => [item.courtId, item]));
  }

  async chatRecommendations(input: {
    userPrompt: string;
    favoriteSportIds: string[];
    radiusKm: number;
    candidates: CourtRecommendationAICandidate[];
    limit: number;
  }): Promise<CourtRecommendationChatResult> {
    if (!this.config.apiKey || input.candidates.length === 0) {
      return { message: null, suggestions: [] };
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
          temperature: 0.25,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "Eres un asistente experto en recomendación de canchas deportivas. Devuelve SOLO JSON válido.",
            },
            {
              role: "user",
              content: JSON.stringify({
                task: "chat_recommend_sports_courts",
                userPrompt: input.userPrompt,
                rules: {
                  objective:
                    "Responde como chat y sugiere canchas cercanas, relevantes y bien valoradas",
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
                  message: "string",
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
        return { message: null, suggestions: [] };
      }

      const json = (await response.json()) as OpenRouterChatResponse;
      const content = json.choices?.[0]?.message?.content;
      if (!content) {
        return { message: null, suggestions: [] };
      }

      const parsed = this.parseJson(content);
      const suggestions = this.parseSuggestions(parsed);
      const message = typeof parsed?.message === "string" ? parsed.message.trim().slice(0, 400) : null;
      return { message, suggestions };
    } catch (error) {
      this.logger.warn("[OpenRouterCourtRecommendationService] failed", {
        error: error instanceof Error ? error.message : String(error),
      });
      return { message: null, suggestions: [] };
    }
  }

  private parseSuggestions(parsed: Record<string, unknown> | null): CourtRecommendationAISuggestion[] {
    const rawSuggestions = Array.isArray(parsed?.suggestions) ? parsed.suggestions : [];
    return rawSuggestions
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
