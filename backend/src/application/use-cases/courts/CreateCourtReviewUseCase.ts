import { inject, injectable } from "tsyringe";
import { CourtReservationStatus } from "domain/entities/CourtReservation";
import { CourtNotFoundError, UserNotFoundError } from "domain/errors/DomainErrors";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { CourtReservationRepository } from "domain/repositories/CourtReservationRepository";
import { CourtReviewWriteRepository } from "domain/repositories/CourtReviewWriteRepository";
import { UserRepository } from "domain/repositories/UserRepository";

interface CreateCourtReviewInput {
  requesterUserId: string;
  reservationId: string;
  rating: number;
  comment?: string;
}

interface CourtReviewResponseDTO {
  id: string;
  reservationId: string;
  courtId: string;
  athleteId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
}

@injectable()
export class CreateCourtReviewUseCase {
  constructor(
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
    @inject("CourtReservationRepository")
    private readonly courtReservationRepository: CourtReservationRepository,
    @inject("CourtRepository")
    private readonly courtRepository: CourtRepository,
    @inject("CourtReviewWriteRepository")
    private readonly courtReviewWriteRepository: CourtReviewWriteRepository,
  ) {}

  async execute(input: CreateCourtReviewInput): Promise<CourtReviewResponseDTO> {
    const user = await this.userRepository.findById(input.requesterUserId);
    if (!user) {
      throw new UserNotFoundError(input.requesterUserId);
    }

    const reservation = await this.courtReservationRepository.findById(input.reservationId);
    if (!reservation || reservation.athleteId !== input.requesterUserId) {
      throw new Error("No puedes reseñar esta reserva");
    }

    const isFinished =
      reservation.status === CourtReservationStatus.EXPIRED ||
      reservation.endAt.getTime() <= Date.now();
    if (!isFinished) {
      throw new Error("Solo puedes reseñar reservas finalizadas");
    }

    if (reservation.status === CourtReservationStatus.CANCELLED) {
      throw new Error("No puedes reseñar una reserva cancelada");
    }

    const court = await this.courtRepository.findById(reservation.courtId);
    if (!court) {
      throw new CourtNotFoundError(reservation.courtId);
    }

    const normalizedComment = this.normalizeComment(input.comment);
    const saved = await this.courtReviewWriteRepository.createOrUpdate({
      reservationId: reservation.id,
      courtId: reservation.courtId,
      athleteId: reservation.athleteId,
      rating: input.rating,
      comment: normalizedComment,
    });

    return {
      id: saved.id,
      reservationId: saved.reservationId,
      courtId: saved.courtId,
      athleteId: saved.athleteId,
      rating: saved.rating,
      comment: saved.comment,
      createdAt: saved.createdAt.toISOString(),
      updatedAt: saved.updatedAt.toISOString(),
    };
  }

  private normalizeComment(comment?: string): string | null {
    if (typeof comment !== "string") {
      return null;
    }
    const normalized = comment.trim().replace(/\s+/g, " ");
    return normalized.length > 0 ? normalized : null;
  }
}
