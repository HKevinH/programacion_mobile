export interface CourtService {
    readonly id: string;
    readonly name: string;
    readonly iconKey: string;
    readonly isActive: boolean;
    readonly createdAt?: Date;
    readonly updatedAt?: Date;
}
