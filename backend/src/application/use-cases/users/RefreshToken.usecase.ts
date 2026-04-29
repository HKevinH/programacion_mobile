import { inject, injectable } from "tsyringe";
import { FirebaseAuthService } from "../../../infrastructure/auth/FirebaseAuthService";
import { Logger } from "@shared/logger/Logger";

export interface RefreshTokenDTO {
    refreshToken: string;
}

export interface RefreshTokenResult {
    accessToken: string;
    refreshToken: string;
    expiresIn: string;
}

@injectable()
export class RefreshTokenUseCase {
    constructor(
        @inject("FirebaseAuthService") private readonly authService: FirebaseAuthService,
        @inject("Logger") private readonly logger: Logger,
    ) {}

    async execute(dto: RefreshTokenDTO): Promise<RefreshTokenResult> {
        const refreshToken = dto.refreshToken?.trim();
        if (!refreshToken) {
            throw new Error("Refresh token requerido");
        }

        this.logger.info("[RefreshToken] Refreshing access token");
        return this.authService.refreshToken(refreshToken);
    }
}
