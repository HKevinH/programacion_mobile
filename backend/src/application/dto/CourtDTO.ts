export interface CourtLocationDTO {
  latitude: number;
  longitude: number;
}

export interface CreateCourtDTO {
  name: string;
  description: string;
  location: CourtLocationDTO;
  sportIds: string[];
  rentalPrice: number;
  allowsOnlinePayment: boolean;
}

export interface UploadedCourtImageDTO {
  fileBuffer: Buffer;
  mimeType: string;
  originalName: string;
  fileSize: number;
}

export interface UpdateCourtDTO {
  id: string;
  name: string;
  description: string;
  location: CourtLocationDTO;
  sportIds: string[];
  rentalPrice: number;
  allowsOnlinePayment: boolean;
  isActive?: boolean;
}

export interface CourtResponseDTO {
  id: string;
  landlordId: string;
  name: string;
  description: string;
  location: CourtLocationDTO;
  sportIds: string[];
  rentalPrice: number;
  allowsOnlinePayment: boolean;
  imageUrls: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
