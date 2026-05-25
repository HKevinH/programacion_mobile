import {
  CourtRecommendationAICandidate,
  CourtRecommendationAIService,
  CourtRecommendationAISuggestion,
  CourtRecommendationChatResult,
} from "application/ports/CourtRecommendationAIService";
import { Logger } from "shared/logger/Logger";

interface GeminiGenerateContentResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
}

export class GeminiCourtRecommendationService implements CourtRecommendationAIService {
  constructor(
    private readonly config: {
      apiKey: string;
      model: string;
      baseUrl?: string;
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

    const baseUrl = (this.config.baseUrl ?? "https://generativelanguage.googleapis.com").replace(/\/+$/, "");
    const endpoint = `${baseUrl}/v1beta/models/${encodeURIComponent(this.config.model)}:generateContent?key=${encodeURIComponent(this.config.apiKey)}`;

    this.logger.info("[GeminiCourtRecommendationService] calling API", {
      model: this.config.model,
      candidatesCount: input.candidates.length,
      hasApiKey: this.config.apiKey.length > 0,
    });

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          generationConfig: {
            temperature: 0.25,
          },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: JSON.stringify({
                    task: "chat_recommend_sports_courts",
                    userPrompt: input.userPrompt,
                    rules: {
                      objective:
                        "Responde como chat y sugiere canchas cercanas, relevantes y bien valoradas en reseñas",
                      scoreRange: "0_to_1",
                      reasonLanguage: "es",
                      maxReasonLength: 120,
                      responseFormat: "respond with raw JSON only, no markdown, no code blocks",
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
            },
          ],
        }),
      });

      if (!response.ok) {
        const raw = await response.text();
        this.logger.warn("[GeminiCourtRecommendationService] non-200 response", {
          status: response.status,
          body: raw.slice(0, 500),
        });
        return { message: null, suggestions: [] };
      }

      const json = (await response.json()) as GeminiGenerateContentResponse;
      const textContent = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!textContent) {
        this.logger.warn("[GeminiCourtRecommendationService] empty text in response", {
          candidatesCount: json.candidates?.length ?? 0,
          partsCount: json.candidates?.[0]?.content?.parts?.length ?? 0,
        });
        return { message: null, suggestions: [] };
      }

      const parsed = this.parseJson(textContent);
      if (!parsed) {
        this.logger.warn("[GeminiCourtRecommendationService] JSON parse failed", {
          textPreview: textContent.slice(0, 200),
        });
        return { message: null, suggestions: [] };
      }

      const suggestions = this.parseSuggestions(parsed);
      const message = typeof parsed?.message === "string" ? parsed.message.trim().slice(0, 400) : null;
      this.logger.info("[GeminiCourtRecommendationService] success", {
        suggestionsCount: suggestions.length,
        hasMessage: message !== null,
      });
      return { message, suggestions };
    } catch (error) {
      this.logger.warn("[GeminiCourtRecommendationService] failed", {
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
