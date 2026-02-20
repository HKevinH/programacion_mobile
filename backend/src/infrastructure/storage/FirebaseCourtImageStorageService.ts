import { injectable } from "tsyringe";
import { v4 as uuidv4 } from "uuid";
import { CourtImageStorageService } from "domain/repositories/CourtImageStorageService";
import { FirebaseInitializer } from "infrastructure/config/firebase";

@injectable()
export class FirebaseCourtImageStorageService implements CourtImageStorageService {
  async uploadCourtImage(params: {
    courtId: string;
    landlordId: string;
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
    const fileName = `${Date.now()}-${safeOriginalName || "court-image"}.${extension}`;
    const filePath = `courts/${params.landlordId}/${params.courtId}/${fileName}`;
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
