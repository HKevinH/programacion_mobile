import { injectable } from "tsyringe";
import { FirebaseInitializer } from "../config/firebase";
import { ProfileImageStorageService } from "@domain/repositories/ProfileImageStorageService";
import { v4 as uuidv4 } from "uuid";

@injectable()
export class FirebaseProfileImageStorageService
  implements ProfileImageStorageService
{
  async uploadUserProfileImage(params: {
    userId: string;
    fileBuffer: Buffer;
    mimeType: string;
    originalName: string;
  }): Promise<string> {
    const storage = FirebaseInitializer.getStorage();
    const bucket = storage.bucket();

    const extension = this.getExtensionFromMimeType(params.mimeType);
    const safeOriginalName = params.originalName
      .replace(/\s+/g, "_")
      .replace(/[^a-zA-Z0-9._-]/g, "");
    const fileName = `${Date.now()}-${safeOriginalName || "avatar"}.${extension}`;
    const filePath = `users/${params.userId}/profile-images/${fileName}`;
    const downloadToken = uuidv4();

    const file = bucket.file(filePath);
    await file.save(params.fileBuffer, {
      metadata: {
        contentType: params.mimeType,
        metadata: {
          firebaseStorageDownloadTokens: downloadToken,
        },
      },
      resumable: false,
      public: false,
    });

    return `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(filePath)}?alt=media&token=${downloadToken}`;
  }

  private getExtensionFromMimeType(mimeType: string): string {
    switch (mimeType) {
      case "image/jpeg":
        return "jpg";
      case "image/png":
        return "png";
      case "image/webp":
        return "webp";
      default:
        return "bin";
    }
  }
}
