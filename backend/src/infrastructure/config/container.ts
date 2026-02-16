import 'reflect-metadata';
import { container } from 'tsyringe';
import { ConsoleLogger } from '../../shared/logger/Logger';
import { envConfig } from '../../shared/env/envConfig';
import { FirestoreUserRepository } from '../repositories/FirestoreUserRepository';
import { FirebaseAuthService } from '../auth/FirebaseAuthService';
import { FirebaseInitializer } from './firebase';
import { FirestoreSportsRepository } from 'infrastructure/repositories/FirestoreSportsRepository';
import { FirebaseFriendRepository } from 'infrastructure/repositories/FirebaseFriendRepository';

/**
 * Inyeccion de dependencias
 * @description Registra todas las implementaciones para sus interfaces aquí.
 *
 * Este es el COMPOSITION ROOT — el único lugar donde las clases concretas
 * se enlazan con sus interfaces.
 */
export function configureDependencies(): void {
    const logger = new ConsoleLogger();

    container.registerSingleton('Logger', ConsoleLogger);

    // -- Repositories & Services --
    if (envConfig.hasFirebaseServiceAccountFile || envConfig.hasFirebaseInlineCredentials) {
        FirebaseInitializer.initialize(logger);
        const firestore = FirebaseInitializer.getFirestore();

        container.register('UserRepository', {
            useValue: new FirestoreUserRepository(firestore),
        });
        logger.info('[DI] UserRepository → FirestoreUserRepository');

        container.register('FirebaseAuthService', {
            useValue: new FirebaseAuthService(logger),
        });
        logger.info('[DI] FirebaseAuthService → FirebaseAuthService');

        container.register('SportsRepository', {
            useValue: new FirestoreSportsRepository(firestore),
        });
        logger.info('[DI] SportsRepository → FirestoreSportsRepository');

        container.register('FriendRepository', {
            useValue: new FirebaseFriendRepository(firestore),
        });

        logger.info('[DI] FriendRepository → FirebaseFriendRepository');
    } else {
        logger.warn('[DI] UserRepository  (no Firebase credentials found)');
    }
}
