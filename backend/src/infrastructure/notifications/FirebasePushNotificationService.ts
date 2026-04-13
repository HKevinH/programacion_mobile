import { PushNotificationPayload, PushNotificationService } from "application/ports/PushNotificationService";
import { PushTokenRepository } from "application/ports/PushTokenRepository";
import { FirebaseInitializer } from "infrastructure/config/firebase";
import { inject, injectable } from "tsyringe";
import { Logger } from "shared/logger/Logger";

@injectable()
export class FirebasePushNotificationService implements PushNotificationService {
  constructor(
    @inject("PushTokenRepository")
    private readonly pushTokenRepository: PushTokenRepository,
    @inject("Logger") private readonly logger: Logger,
  ) {}

  async sendToUser(userId: string, payload: PushNotificationPayload): Promise<void> {
    const devices = await this.pushTokenRepository.findEnabledByUserId(userId);
    if (devices.length === 0) {
      this.logger.debug(`[Push] No tokens found for user ${userId}`);
      return;
    }

    const messaging = FirebaseInitializer.getMessaging();
    const tokens = devices.map((device) => device.token);
    const normalizedTitle = payload.title?.trim() || "Kancha";
    const normalizedBody = payload.body?.trim() || "Tienes una nueva notificacion";

    const response = await messaging.sendEachForMulticast({
      tokens,
      notification: {
        title: normalizedTitle,
        body: normalizedBody,
      },
      data: {
        ...(payload.data ?? {}),
        title: normalizedTitle,
        body: normalizedBody,
        appName: "Kancha",
      },
      android: {
        priority: "high",
        notification: {
          icon: "ic_launcher",
        },
      },
      apns: {
        headers: {
          "apns-priority": "10",
        },
      },
    });

    const invalidTokens: string[] = [];

    response.responses.forEach((result, index) => {
      if (result.success) return;

      const errorCode = result.error?.code;
      const failedToken = tokens[index];

      this.logger.warn("[Push] Failed sending notification", {
        userId,
        token: failedToken,
        code: errorCode,
        message: result.error?.message,
      });

      if (
        errorCode === "messaging/registration-token-not-registered" ||
        errorCode === "messaging/invalid-registration-token"
      ) {
        invalidTokens.push(failedToken);
      }
    });

    if (invalidTokens.length > 0) {
      await this.pushTokenRepository.removeManyByToken(userId, invalidTokens);
      this.logger.info("[Push] Removed invalid tokens", {
        userId,
        count: invalidTokens.length,
      });
    }
  }
}
