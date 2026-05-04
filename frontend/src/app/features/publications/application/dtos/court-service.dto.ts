export interface CourtServiceResponseDto {
    id: string;
    name: string;
    iconKey: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateCourtServiceDto {
    name: string;
    iconKey: string;
}

export interface UpdateCourtServiceDto {
    id: string;
    name?: string;
    iconKey?: string;
    isActive?: boolean;
}
