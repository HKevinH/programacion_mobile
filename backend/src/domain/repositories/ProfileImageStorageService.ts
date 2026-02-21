export interface ProfileImageStorageService {
  uploadUserProfileImage(params: {
    userId: string;
    fileBuffer: Buffer;
    mimeType: string;
    originalName: string;
  }): Promise<string>;
}
