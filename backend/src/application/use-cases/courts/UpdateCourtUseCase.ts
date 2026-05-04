import { inject, injectable } from "tsyringe";
import {
  CourtResponseDTO,
  UpdateCourtDTO,
  UploadedCourtImageDTO,
} from "application/dto/CourtDTO";
import { Court } from "domain/entities/Court";
import {
  CourtNotFoundError,
  InvalidUserDataError,
  UserNotAuthorized,
  UserNotFoundError,
} from "domain/errors/DomainErrors";
import { CourtRepository } from "domain/repositories/CourtRepository";
import { CourtImageStorageService } from "domain/repositories/CourtImageStorageService";
import { SportsRepository } from "domain/repositories/SportsRepository";
import { CourtServiceRepository } from "domain/repositories/CourtServiceRepository";
import { UserRepository } from "domain/repositories/UserRepository";
import { Logger } from "shared/logger/Logger";

@injectable()
export class UpdateCourtUseCase {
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
    @inject("UserRepository")
    private readonly userRepository: UserRepository,
    @inject("Logger")
    private readonly logger: Logger,
  ) {}

  async execute(
    requesterUserId: string,
    dto: UpdateCourtDTO,
    images: UploadedCourtImageDTO[] = [],
  ): Promise<CourtResponseDTO> {
    this.logger.info(`[UpdateCourt] Updating court ${dto.id}`);

    const requester = await this.userRepository.findById(requesterUserId);
    if (!requester) {
      throw new UserNotFoundError(requesterUserId);
    }

    const currentCourt = await this.courtRepository.findById(dto.id);
    if (!currentCourt) {
      throw new CourtNotFoundError(dto.id);
    }

    if (currentCourt.landlordId !== requesterUserId) {
      throw new UserNotAuthorized(requesterUserId);
    }

    this.validateImages(images);
    await this.ensureSportsExist(dto.sportIds);
    if (dto.serviceIds && dto.serviceIds.length > 0) {
      await this.ensureServicesExist(dto.serviceIds);
    }
    const uploadedImageUrls = await this.uploadImages(
      currentCourt.id,
      currentCourt.landlordId,
      images,
    );
    const finalImageUrls =
      uploadedImageUrls.length > 0 ? uploadedImageUrls : currentCourt.imageUrls;
    if (finalImageUrls.length < 1) {
      throw new InvalidUserDataError(
        "La cancha debe tener al menos 1 imagen",
      );
    }
    if (finalImageUrls.length > UpdateCourtUseCase.MAX_IMAGES) {
      throw new InvalidUserDataError(
        "Solo se permiten hasta 5 imágenes por cancha",
      );
    }

    const updatedCourt = Court.create({
      id: dto.id,
      landlordId: currentCourt.landlordId,
      name: dto.name,
      description: dto.description,
      location: dto.location,
      address: dto.address ?? currentCourt.address,
      sportIds: dto.sportIds,
      serviceIds: dto.serviceIds ?? currentCourt.serviceIds,
      rentalPrice: dto.rentalPrice,
      allowsOnlinePayment: dto.allowsOnlinePayment,
      imageUrls: finalImageUrls,
      isActive: dto.isActive ?? currentCourt.isActive,
      createdAt: currentCourt.createdAt,
      updatedAt: new Date(),
    });

    await this.courtRepository.update(updatedCourt);
    return updatedCourt.toPrimitives();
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
    if (images.length > UpdateCourtUseCase.MAX_IMAGES) {
      throw new InvalidUserDataError("Solo se permiten hasta 5 imágenes por cancha");
    }

    for (const image of images) {
      if (!UpdateCourtUseCase.ALLOWED_MIME_TYPES.has(image.mimeType)) {
        throw new InvalidUserDataError(
          "Formato de imagen no soportado. Permitidos: JPG, PNG, WEBP",
        );
      }

      if (image.fileSize > UpdateCourtUseCase.MAX_FILE_SIZE_BYTES) {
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
