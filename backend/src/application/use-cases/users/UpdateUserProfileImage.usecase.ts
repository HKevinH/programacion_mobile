import { inject, injectable } from "tsyringe";
import { UserRepository } from "@domain/repositories/UserRepository";
import { ProfileImageStorageService } from "@domain/repositories/ProfileImageStorageService";
import {
  UserNotAuthorized,
  UserNotFoundError,
  ValidationError,
} from "@domain/errors/DomainErrors";
import { Logger } from "@shared/logger/Logger";

export interface UpdateUserProfileImageInput {
  requesterUserId: string;
  targetUserId: string;
  fileBuffer: Buffer;
  mimeType: string;
  originalName: string;
  fileSize: number;
}

@injectable()
export class UpdateUserProfileImageUseCase {
  private static readonly ALLOWED_MIME_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
  ]);

  private static readonly MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

  constructor(
    @inject("UserRepository") private readonly userRepository: UserRepository,
    @inject("ProfileImageStorageService")
    private readonly profileImageStorageService: ProfileImageStorageService,
    @inject("Logger") private readonly logger: Logger,
  ) {}

  async execute(input: UpdateUserProfileImageInput): Promise<{
    userId: string;
    profileImageUrl: string;
  }> {
    if (input.requesterUserId !== input.targetUserId) {
      throw new UserNotAuthorized(input.requesterUserId);
    }

    if (!UpdateUserProfileImageUseCase.ALLOWED_MIME_TYPES.has(input.mimeType)) {
      throw new ValidationError("Validation failed", [
        {
          field: "file",
          message: "Unsupported image type. Allowed: JPG, PNG, WEBP",
          code: "invalid_type",
        },
      ]);
    }

    if (input.fileSize > UpdateUserProfileImageUseCase.MAX_FILE_SIZE_BYTES) {
      throw new ValidationError("Validation failed", [
        {
          field: "file",
          message: "Image exceeds the maximum allowed size (5MB)",
          code: "too_big",
        },
      ]);
    }

    const user = await this.userRepository.findById(input.targetUserId);
    if (!user) {
      throw new UserNotFoundError(input.targetUserId);
    }

    const profileImageUrl =
      await this.profileImageStorageService.uploadUserProfileImage({
        userId: input.targetUserId,
        fileBuffer: input.fileBuffer,
        mimeType: input.mimeType,
        originalName: input.originalName,
      });

    user.updateProfileImage(profileImageUrl);
    await this.userRepository.save(user);

    this.logger.info(
      `[UpdateUserProfileImage] Profile image updated for user: ${input.targetUserId}`,
    );

    return {
      userId: user.id,
      profileImageUrl,
    };
  }
}
