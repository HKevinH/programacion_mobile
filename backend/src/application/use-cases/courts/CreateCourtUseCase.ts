import { inject, injectable } from "tsyringe";
import {
  CreateCourtDTO,
  CourtResponseDTO,
  UploadedCourtImageDTO,
} from "application/dto/CourtDTO";
import { Court } from "domain/entities/Court";
import { UserRole } from "domain/entities/User";
import {
  InvalidUserDataError,
  UserNotAuthorized,
  UserNotFoundError,
} from "domain/errors/DomainErrors";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { CourtImageStorageService } from "domain/repositories/CourtImageStorageService";
import { CourtAvailabilityRepository } from "domain/repositories/CourtAvailabilityRepository";
import { SportsRepository } from "domain/repositories/SportsRepository";
import { CourtServiceRepository } from "domain/repositories/CourtServiceRepository";
import { UserRepository } from "domain/repositories/UserRepository";
import { Logger } from "shared/logger/Logger";
import { CourtAvailability } from "domain/entities/CourtAvailability";

@injectable()
export class CreateCourtUseCase {
  private static readonly ALLOWED_MIME_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
  ]);
  private static readonly MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
  private static readonly MAX_IMAGES = 5;

  constructor(
    @inject("CourtRepository")
    private readonly courtRepository: CourtRepository,
    @inject("SportsRepository")
    private readonly sportsRepository: SportsRepository,
    @inject("CourtServiceRepository")
    private readonly courtServiceRepository: CourtServiceRepository,
    @inject("CourtImageStorageService")
    private readonly courtImageStorageService: CourtImageStorageService,
    @inject("CourtAvailabilityRepository")
    private readonly courtAvailabilityRepository: CourtAvailabilityRepository,
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(
    requesterUserId: string,
    dto: CreateCourtDTO,
    images: UploadedCourtImageDTO[] = [],
  ): Promise<CourtResponseDTO> {
    this.logger.info(
      `[CreateCourt] Creating court "${dto.name}" for user ${requesterUserId}`,
    );

    const requester = await this.userRepository.findById(requesterUserId);
    if (!requester) {
      throw new UserNotFoundError(requesterUserId);
    }

    if (requester.role !== UserRole.COURT_LANDLORD) {
      throw new UserNotAuthorized(requesterUserId);
    }

    this.validateImages(images);
    await this.ensureSportsExist(dto.sportIds);
    if (dto.serviceIds && dto.serviceIds.length > 0) {
      await this.ensureServicesExist(dto.serviceIds);
    }

    const baseCourt = Court.create({
      landlordId: requesterUserId,
      ...dto,
      imageUrls: [],
    });
    const imageUrls = await this.uploadImages(baseCourt.id, requesterUserId, images);
    const court = Court.create({
      ...baseCourt.toPrimitives(),
      imageUrls,
    });

    await this.courtRepository.save(court);
    await this.courtAvailabilityRepository.save(
      CourtAvailability.createDisabledDefault(court.id),
    );
    return court.toPrimitives();
  }

  private async ensureSportsExist(sportIds: string[]): Promise<void> {
    const uniqueIds = [...new Set(sportIds.map((id) => id.trim()))];
    const checks = await Promise.all(
      uniqueIds.map((sportId) => this.sportsRepository.findById(sportId)),
    );

    const missing = uniqueIds.filter((_id, index) => !checks[index]);
    if (missing.length > 0) {
      throw new InvalidUserDataError(
        `Los siguientes deportes no existen: ${missing.join(", ")}`,
      );
    }
  }

  private async ensureServicesExist(serviceIds: string[]): Promise<void> {
    const uniqueIds = [...new Set(serviceIds.map((id) => id.trim()))];
    const checks = await Promise.all(
      uniqueIds.map((serviceId) => this.courtServiceRepository.findById(serviceId)),
    );

    const missing = uniqueIds.filter((_id, index) => !checks[index]);
    if (missing.length > 0) {
      throw new InvalidUserDataError(
        `Los siguientes servicios no existen: ${missing.join(", ")}`,
      );
    }
  }

  private validateImages(images: UploadedCourtImageDTO[]): void {
    if (images.length < 1) {
      throw new InvalidUserDataError(
        "Debes subir al menos 1 imagen de la cancha",
      );
    }

    if (images.length > CreateCourtUseCase.MAX_IMAGES) {
      throw new InvalidUserDataError("Solo se permiten hasta 5 imágenes por cancha");
    }

    for (const image of images) {
      if (!CreateCourtUseCase.ALLOWED_MIME_TYPES.has(image.mimeType)) {
        throw new InvalidUserDataError(
          "Formato de imagen no soportado. Permitidos: JPG, PNG, WEBP",
        );
      }

      if (image.fileSize > CreateCourtUseCase.MAX_FILE_SIZE_BYTES) {
        throw new InvalidUserDataError(
          "Cada imagen debe pesar como máximo 5MB",
        );
      }
    }
  }

  private async uploadImages(
    courtId: string,
    landlordId: string,
    images: UploadedCourtImageDTO[],
  ): Promise<string[]> {
    if (images.length === 0) {
      return [];
    }

    return Promise.all(
      images.map((image) =>
        this.courtImageStorageService.uploadCourtImage({
          courtId,
          landlordId,
          fileBuffer: image.fileBuffer,
          mimeType: image.mimeType,
          originalName: image.originalName,
        }),
      ),
    );
  }
}
