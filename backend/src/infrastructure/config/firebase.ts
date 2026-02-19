import * as admin from "firebase-admin";
import { envConfig } from "../../shared/env/envConfig";
import { Logger } from "../../shared/logger/Logger";
import path from "path";
import fs from "fs";

/**
 * Firebase Admin SDK initializer.
 * Vive en la infraestructura — el dominio NUNCA sabe sobre Firebase.
 *
 * Soporta dos estrategias de inicialización:
 *   1. Service Account JSON file (recommended for development)
 *   2. Inline credentials from environment variables (recommended for production)
 */
export class FirebaseInitializer {
  private static initialized = false;

  private static normalizeBucketName(bucket: string): string {
    if (!bucket) return bucket;
    return bucket
      .trim()
      .replace(/^gs:\/\//, "")
      .replace(/\/+$/, "");
  }

  static initialize(logger: Logger): admin.app.App {
    if (this.initialized) {
      logger.warn("[Firebase] Already initialized, returning existing app");
      return admin.app();
    }

    const { firebase } = envConfig;

    try {
      if (envConfig.hasFirebaseServiceAccountFile) {
        const absolutePath = path.resolve(firebase.serviceAccountPath);

        if (fs.existsSync(absolutePath)) {
          const serviceAccount = JSON.parse(
            fs.readFileSync(absolutePath, "utf-8"),
          );

          const storageBucket = this.normalizeBucketName(
            firebase.storageBucket || serviceAccount.storageBucket,
          );

          admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
            storageBucket: storageBucket || undefined,
          });

          logger.info(
            `[Firebase] Initialized with service account file: ${absolutePath}`,
          );
          logger.info(
            `[Firebase] Storage bucket: ${storageBucket || "(default not configured)"}`,
          );
        } else if (envConfig.hasFirebaseInlineCredentials) {
          logger.warn(
            `[Firebase] Service account file not found at ${absolutePath}. Falling back to inline credentials.`,
          );
        } else {
          throw new Error(`Service account file not found: ${absolutePath}`);
        }
      }

      if (!admin.apps.length && envConfig.hasFirebaseInlineCredentials) {
        const storageBucket = this.normalizeBucketName(firebase.storageBucket);

        admin.initializeApp({
          credential: admin.credential.cert({
            projectId: firebase.projectId,
            clientEmail: firebase.clientEmail,
            privateKey: firebase.privateKey,
          }),
          storageBucket: storageBucket || undefined,
        });

        logger.info(
          `[Firebase] Initialized with inline credentials for project: ${firebase.projectId}`,
        );
        logger.info(
          `[Firebase] Storage bucket: ${storageBucket || "(default not configured)"}`,
        );
      }

      if (!admin.apps.length) {
        throw new Error(
          "No Firebase credentials found. Set either FIREBASE_SERVICE_ACCOUNT_PATH or " +
            "FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY in .env",
        );
      }

      this.initialized = true;
      return admin.app();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      logger.error(`[Firebase] Initialization failed: ${message}`);
      throw error;
    }
  }

  static getFirestore(): admin.firestore.Firestore {
    this.ensureInitialized();
    return admin.firestore();
  }

  static getAuth(): admin.auth.Auth {
    this.ensureInitialized();
    return admin.auth();
  }

  static getStorage(): admin.storage.Storage {
    this.ensureInitialized();
    return admin.storage();
  }

  static getMessaging(): admin.messaging.Messaging {
    this.ensureInitialized();
    return admin.messaging();
  }

  private static ensureInitialized(): void {
    if (!this.initialized) {
      throw new Error(
        "[Firebase] Not initialized. Call FirebaseInitializer.initialize() first.",
      );
    }
  }
}
