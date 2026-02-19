export interface CourtImageStorageService {
  uploadCourtImage(params: {
    courtId: string;
    landlordId: string;
    fileBuffer: Buffer;
    mimeType: string;
    originalName: string;
  }): Promise<string>;
}
