import "reflect-metadata";
import { container } from "tsyringe";
import { ConsoleLogger } from "../../shared/logger/Logger";
import { envConfig } from "../../shared/env/envConfig";
import { FirestoreUserRepository } from "../repositories/FirestoreUserRepository";
import { FirebaseAuthService } from "../auth/FirebaseAuthService";
import { FirebaseInitializer } from "./firebase";
import { FirestoreSportsRepository } from "@infrastructure/repositories/FirestoreSportsRepository";
import { FirestoreCourtServiceRepository } from "@infrastructure/repositories/FirestoreCourtServiceRepository";
import { FirebaseFriendRepository } from "infrastructure/repositories/FirebaseFriendRepository";
import { FirebaseMessageRepository } from "../repositories/FirebaseMessageRepository";
import { FirebaseProfileImageStorageService } from "../storage/FirebaseProfileImageStorageService";
import { EventBusService } from "application/services/EventBusService";
import { FirestorePushTokenRepository } from "../repositories/FirestorePushTokenRepository";
import { FirebasePushNotificationService } from "../notifications/FirebasePushNotificationService";
import { FirestoreCourtRepository } from "../repositories/FirestoreCourtRepository";
import { FirestoreCourtAvailabilityRepository } from "../repositories/FirestoreCourtAvailabilityRepository";
import { FirestoreCourtReservationRepository } from "../repositories/FirestoreCourtReservationRepository";
import { FirebaseCourtImageStorageService } from "../storage/FirebaseCourtImageStorageService";
import { FirestoreGroupRepository } from "../repositories/FirestoreGroupRepository";
import { FirestoreGroupMemberRepository } from "../repositories/FirestoreGroupMemberRepository";
import { FirestoreCourtReviewRepository } from "../repositories/FirestoreCourtReviewRepository";
import { OpenRouterCourtRecommendationService } from "../ai/OpenRouterCourtRecommendationService";
import { NoopCourtRecommendationAIService } from "../ai/NoopCourtRecommendationAIService";
import { GeminiCourtRecommendationService } from "../ai/GeminiCourtRecommendationService";
import { FirestoreCommunityRepository } from "../repositories/FirestoreCommunityRepository";
import { FirestoreCommunityMemberRepository } from "../repositories/FirestoreCommunityMemberRepository";
import { FirestoreCommunityPostRepository } from "../repositories/FirestoreCommunityPostRepository";

/**
 * Inyeccion de dependencias
 * @description Registra todas las implementaciones para sus interfaces aqui.
 *
 * Este es el COMPOSITION ROOT - el unico lugar donde las clases concretas
 * se enlazan con sus interfaces.
 */
export function configureDependencies(): void {
  const logger = new ConsoleLogger();

  container.registerSingleton("Logger", ConsoleLogger);
  container.registerSingleton(EventBusService, EventBusService);

  if (
    envConfig.hasFirebaseServiceAccountFile ||
    envConfig.hasFirebaseInlineCredentials
  ) {
    FirebaseInitializer.initialize(logger);
    const firestore = FirebaseInitializer.getFirestore();

    const userRepo = new FirestoreUserRepository(firestore);
    container.register("UserRepository", { useValue: userRepo });
    logger.info("[DI] UserRepository -> FirestoreUserRepository");

    container.register("FirebaseAuthService", {
      useValue: new FirebaseAuthService(logger),
    });
    logger.info("[DI] FirebaseAuthService -> FirebaseAuthService");

    container.register("ProfileImageStorageService", {
      useValue: new FirebaseProfileImageStorageService(),
    });
    logger.info("[DI] ProfileImageStorageService -> FirebaseProfileImageStorageService");

    container.register("SportsRepository", {
      useValue: new FirestoreSportsRepository(firestore),
    });
    container.register("CourtServiceRepository", {
      useValue: new FirestoreCourtServiceRepository(firestore),
    });
    container.register("CourtRepository", {
      useValue: new FirestoreCourtRepository(firestore),
    });
    const courtReviewRepo = new FirestoreCourtReviewRepository(firestore);
    container.register("CourtReviewRepository", {
      useValue: courtReviewRepo,
    });
    container.register("CourtReviewWriteRepository", {
      useValue: courtReviewRepo,
    });
    container.register("CourtAvailabilityRepository", {
      useValue: new FirestoreCourtAvailabilityRepository(firestore),
    });

    const courtReservationRepo = new FirestoreCourtReservationRepository(firestore);
    container.register("CourtReservationRepository", {
      useValue: courtReservationRepo,
    });

    container.register("GroupRepository", {
      useValue: new FirestoreGroupRepository(firestore),
    });
    container.register("GroupMemberRepository", {
      useValue: new FirestoreGroupMemberRepository(firestore),
    });

    container.register("CommunityRepository", {
      useValue: new FirestoreCommunityRepository(firestore),
    });
    container.register("CommunityMemberRepository", {
      useValue: new FirestoreCommunityMemberRepository(firestore),
    });
    container.register("CommunityPostRepository", {
      useValue: new FirestoreCommunityPostRepository(firestore),
    });
    container.register("ReservationReadRepository", {
      useValue: {
        async canUseReservation(
          courtReservationId: string,
          requesterUserId: string,
          expectedCourtId?: string,
        ): Promise<boolean> {
          const reservation = await courtReservationRepo.findById(courtReservationId);
          if (!reservation || reservation.athleteId !== requesterUserId) {
            return false;
          }

          if (expectedCourtId && reservation.courtId !== expectedCourtId) {
            return false;
          }

          return true;
        },
      },
    });

    container.register("CourtImageStorageService", {
      useValue: new FirebaseCourtImageStorageService(),
    });

    container.register("FriendRepository", {
      useValue: new FirebaseFriendRepository(firestore),
    });

    const messageRepo = new FirebaseMessageRepository(userRepo);
    container.register("MessageRepository", { useValue: messageRepo });

    container.register("PushTokenRepository", {
      useValue: new FirestorePushTokenRepository(firestore),
    });

    container.register("PushNotificationService", {
      useClass: FirebasePushNotificationService,
    });

    const requestedProvider = envConfig.ai.provider;
    const useOpenRouter =
      (requestedProvider === "openrouter" && envConfig.hasOpenRouter) ||
      (requestedProvider !== "gemini" && envConfig.hasOpenRouter);
    const useGemini =
      (requestedProvider === "gemini" && envConfig.hasGemini) ||
      (!useOpenRouter && envConfig.hasGemini);

    if (useOpenRouter) {
      container.register("CourtRecommendationAIService", {
        useValue: new OpenRouterCourtRecommendationService(
          {
            apiKey: envConfig.openRouter.apiKey,
            model: envConfig.openRouter.model,
            siteUrl: envConfig.openRouter.siteUrl || undefined,
            appName: envConfig.openRouter.appName || undefined,
          },
          logger,
        ),
      });
      logger.info("[DI] CourtRecommendationAIService -> OpenRouterCourtRecommendationService");
    } else if (useGemini) {
      container.register("CourtRecommendationAIService", {
        useValue: new GeminiCourtRecommendationService(
          {
            apiKey: envConfig.gemini.apiKey,
            model: envConfig.gemini.model,
            baseUrl: envConfig.gemini.baseUrl,
          },
          logger,
        ),
      });
      logger.info("[DI] CourtRecommendationAIService -> GeminiCourtRecommendationService");
    } else {
      container.register("CourtRecommendationAIService", {
        useValue: new NoopCourtRecommendationAIService(),
      });
      logger.warn("[DI] CourtRecommendationAIService -> NoopCourtRecommendationAIService");
    }
  } else {
    logger.warn("[DI] UserRepository (no Firebase credentials found)");
    throw new Error(
      "Firebase credentials are required to start the backend. Set FIREBASE_SERVICE_ACCOUNT_PATH or inline Firebase env vars.",
    );
  }
}
