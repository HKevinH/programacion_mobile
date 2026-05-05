export interface CreateCourtServiceDTO {
    name: string;
    iconKey: string;
}

export interface UpdateCourtServiceDTO {
    id: string;
    name?: string;
    iconKey?: string;
    isActive?: boolean;
}

export interface CourtServiceResponseDTO {
    id: string;
    name: string;
    iconKey: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
