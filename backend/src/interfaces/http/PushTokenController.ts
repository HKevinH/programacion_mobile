import { NextFunction, Response } from "express";
import { inject, injectable } from "tsyringe";
import { AuthenticatedRequest } from "infrastructure/http/middleware/authMiddleware";
import { RegisterPushTokenUseCase } from "application/use-cases/push/RegisterPushTokenUseCase";
import { UnregisterPushTokenUseCase } from "application/use-cases/push/UnregisterPushTokenUseCase";
import { RegisterPushTokenInput } from "application/schemas/push.schema";
import { UserNotAuthorized } from "domain/errors/DomainErrors";

@injectable()
export class PushTokenController {
  constructor(
    @inject(RegisterPushTokenUseCase)
    private readonly registerPushTokenUseCase: RegisterPushTokenUseCase,
    @inject(UnregisterPushTokenUseCase)
    private readonly unregisterPushTokenUseCase: UnregisterPushTokenUseCase,
  ) {}

  async registerToken(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user?.uid;
      if (!userId) {
        throw new UserNotAuthorized("User not authenticated");
        return;
      }

      const body = req.body as RegisterPushTokenInput;
      await this.registerPushTokenUseCase.execute({
        userId,
        token: body.token,
        platform: body.platform,
        deviceId: body.deviceId,
      });

      res.status(200).json({ success: true, message: "Push token registered" });
    } catch (error) {
      next(error);
    }
  }

  async removeToken(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user?.uid;
      if (!userId) {
        res
          .status(401)
          .json({ success: false, message: "User not authenticated" });
        return;
      }

      const rawToken = req.params.token;
      const token = Array.isArray(rawToken) ? rawToken[0] : rawToken;
      if (!token) {
        res
          .status(400)
          .json({ success: false, message: "Push token is required" });
        return;
      }
      await this.unregisterPushTokenUseCase.execute(userId, token);

      res.status(200).json({ success: true, message: "Push token removed" });
    } catch (error) {
      next(error);
    }
  }
}
