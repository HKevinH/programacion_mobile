import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import {
  CourtRepository,
  RecommendationChatResult,
} from "../../domain/repositories/court.repository";

@Injectable()
export class AskCourtRecommendationsUseCase {
  constructor(private readonly repository: CourtRepository) {}

  execute(input: {
    prompt: string;
    limit?: number;
    radiusKm?: number;
  }): Observable<RecommendationChatResult> {
    return this.repository.chatRecommendations(input);
  }
}
