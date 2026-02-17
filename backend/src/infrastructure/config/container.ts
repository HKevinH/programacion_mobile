import "reflect-metadata";
import { container } from "tsyringe";
import { ConsoleLogger } from "../../shared/logger/Logger";
import { envConfig } from "../../shared/env/envConfig";
import { FirestoreUserRepository } from "../repositories/FirestoreUserRepository";
import { FirebaseAuthService } from "../auth/FirebaseAuthService";
import { FirebaseInitializer } from "./firebase";
import { FirestoreSportsRepository } from "infrastructure/repositories/FirestoreSportsRepository";
import { FirebaseFriendRepository } from "infrastructure/repositories/FirebaseFriendRepository";
import { FirebaseMessageRepository } from "../repositories/FirebaseMessageRepository";
import { FirebaseProfileImageStorageService } from "../storage/FirebaseProfileImageStorageService";

/**
 * Inyeccion de dependencias
 * @description Registra todas las implementaciones para sus interfaces aquí.
 *
 * Este es el COMPOSITION ROOT — el único lugar donde las clases concretas
 * se enlazan con sus interfaces.
 */
export function configureDependencies(): void {
  const logger = new ConsoleLogger();

  container.registerSingleton("Logger", ConsoleLogger);

  // -- Repositories & Services --
  if (
    envConfig.hasFirebaseServiceAccountFile ||
    envConfig.hasFirebaseInlineCredentials
  ) {
    FirebaseInitializer.initialize(logger);
    const firestore = FirebaseInitializer.getFirestore();

    const userRepo = new FirestoreUserRepository(firestore);
    container.register("UserRepository", { useValue: userRepo });
    logger.info("[DI] UserRepository → FirestoreUserRepository");

    container.register("FirebaseAuthService", {
      useValue: new FirebaseAuthService(logger),
    });
    logger.info("[DI] FirebaseAuthService → FirebaseAuthService");

    container.register("ProfileImageStorageService", {
      useValue: new FirebaseProfileImageStorageService(),
    });
    logger.info(
      "[DI] ProfileImageStorageService → FirebaseProfileImageStorageService",
    );

    container.register("SportsRepository", {
      useValue: new FirestoreSportsRepository(firestore),
    });
    logger.info("[DI] SportsRepository → FirestoreSportsRepository");

    container.register("FriendRepository", {
      useValue: new FirebaseFriendRepository(firestore),
    });
    logger.info("[DI] FriendRepository → FirebaseFriendRepository");

    const messageRepo = new FirebaseMessageRepository(userRepo);
    container.register("MessageRepository", { useValue: messageRepo });
    logger.info("[DI] MessageRepository → FirebaseMessageRepository");

    // Register GetActiveChatsUseCase
    logger.info("[DI] GetActiveChatsUseCase → GetActiveChatsUseCase");
  } else {
    logger.warn("[DI] UserRepository  (no Firebase credentials found)");
    container.register("ProfileImageStorageService", {
      useValue: {
        async uploadUserProfileImage(): Promise<string> {
          throw new Error(
            "Profile image storage is not configured. Firebase credentials are required.",
          );
        },
      },
    });
    container.register("MessageRepository", {
      useValue: new FirebaseMessageRepository(),
    });
    logger.info("[DI] MessageRepository → FirebaseMessageRepository");
  }
}
