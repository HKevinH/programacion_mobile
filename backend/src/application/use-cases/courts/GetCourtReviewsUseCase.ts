import { inject, injectable } from "tsyringe";
import { CourtNotFoundError } from "domain/errors/DomainErrors";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { CourtReviewRepository } from "domain/repositories/CourtReviewRepository";
import { UserRepository } from "domain/repositories/UserRepository";
import { Logger } from "shared/logger/Logger";

export interface CourtReviewDetailDTO {
  id: string;
  courtId: string;
  athleteId: string;
  athleteName: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface CourtReviewsResultDTO {
  reviews: CourtReviewDetailDTO[];
  averageRating: number | null;
  reviewCount: number;
}

@injectable()
export class GetCourtReviewsUseCase {
  constructor(
    @inject("CourtRepository")
    private readonly courtRepository: CourtRepository,
    @inject("CourtReviewRepository")
    private readonly courtReviewRepository: CourtReviewRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(courtId: string, limit = 20): Promise<CourtReviewsResultDTO> {
    this.logger.info(`[GetCourtReviews] Fetching reviews for court ${courtId}`);

    const court = await this.courtRepository.findById(courtId);
    if (!court) {
      throw new CourtNotFoundError(courtId);
    }

    const reviews = await this.courtReviewRepository.findByCourtId(courtId, limit);
    
    // Get aggregate signals
    const signalsMap = await this.courtReviewRepository.findSignalsByCourtIds([courtId]);
    const signal = signalsMap.get(courtId);

    const detailedReviews: CourtReviewDetailDTO[] = [];

    // Enrich with user names
    for (const review of reviews) {
      let athleteName = "Usuario Anónimo";
      if (review.athleteId) {
        try {
          const user = await this.userRepository.findById(review.athleteId);
          if (user) {
            athleteName = user.fullName;
          }
        } catch (error) {
          this.logger.warn(`Could not fetch user ${review.athleteId} for review ${review.id}`);
        }
      }

      detailedReviews.push({
        id: review.id,
        courtId: review.courtId,
        athleteId: review.athleteId,
        athleteName,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt.toISOString(),
      });
    }

    return {
      reviews: detailedReviews,
      averageRating: signal?.averageRating ?? null,
      reviewCount: signal?.reviewCount ?? 0,
    };
  }
}
