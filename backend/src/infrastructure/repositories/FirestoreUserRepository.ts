import * as admin from 'firebase-admin';
import { AthletePreferences, User, UserRole } from '../../domain/entities/User';
import { UserRepository } from '../../domain/repositories/UserRepository';

/**
 * Firestore implementacion de UserRepository
 * @description El dominio no sabe que utiliza Firestore para persistir los datos
 */
export class FirestoreUserRepository implements UserRepository {
    private readonly collection: admin.firestore.CollectionReference;

    constructor(firestore: admin.firestore.Firestore) {
        this.collection = firestore.collection('users');
    }

    async save(user: User): Promise<void> {
        const data = user.toPrimitives();
        const athletePreferences = this.toFirestoreAthletePreferences(data.athletePreferences ?? null);
        await this.collection.doc(data.id).set({
            ...data,
            birthDate: admin.firestore.Timestamp.fromDate(data.birthDate),
            createdAt: admin.firestore.Timestamp.fromDate(data.createdAt),
            updatedAt: admin.firestore.Timestamp.fromDate(data.updatedAt),
            lastSeen: data.lastSeen ? admin.firestore.Timestamp.fromDate(data.lastSeen) : null,
            athletePreferences,
        }, { merge: true });
    }

    async findById(id: string): Promise<User | null> {
        const doc = await this.collection.doc(id).get();
        if (!doc.exists) return null;
        return this.toDomain(doc);
    }

    async findByEmail(email: string): Promise<User | null> {
        const snapshot = await this.collection
            .where('email', '==', email.toLowerCase().trim())
            .limit(1)
            .get();

        if (snapshot.empty) return null;
        return this.toDomain(snapshot.docs[0]);
    }

    async findAll(): Promise<User[]> {
        const snapshot = await this.collection.get();
        return snapshot.docs.map((doc) => this.toDomain(doc));
    }

    async findOnlineUsers(): Promise<User[]> {
        const snapshot = await this.collection
            .where('isOnline', '==', true)
            .get();

        return snapshot.docs.map((doc) => this.toDomain(doc));
    }

    async searchByQuery(query: string, excludeUserId?: string, limit: number = 20): Promise<User[]> {
        const normalizedQuery = query.toLowerCase().trim();
        if (!normalizedQuery) return [];

        // Firestore no soporta búsqueda full-text, entonces buscamos por coincidencia de prefijo
        // en firstName, lastName y email
        const allUsersSnapshot = await this.collection.limit(100).get();
        
        const matchingUsers = allUsersSnapshot.docs
            .map(doc => this.toDomain(doc))
            .filter(user => {
                // Excluir al usuario actual si se proporciona
                if (excludeUserId && user.id === excludeUserId) return false;
                
                const fullName = user.fullName.toLowerCase();
                const email = user.email.value.toLowerCase();
                const firstName = user.firstName.toLowerCase();
                const lastName = user.lastName.toLowerCase();
                
                return fullName.includes(normalizedQuery) ||
                       email.includes(normalizedQuery) ||
                       firstName.startsWith(normalizedQuery) ||
                       lastName.startsWith(normalizedQuery);
            })
            .slice(0, limit);

        return matchingUsers;
    }

    async delete(id: string): Promise<void> {
        await this.collection.doc(id).delete();
    }

    /**
     * @description Mapea un documento de Firestore a una entidad de dominio User.
     * Los Timestamps de Firestore se convierten de nuevo a JS Dates.
     */
    private toDomain(doc: admin.firestore.DocumentSnapshot): User {
        const data = doc.data()!;
        return User.create({
            id: doc.id,
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            birthDate: data.birthDate instanceof admin.firestore.Timestamp
                ? data.birthDate.toDate()
                : new Date(data.birthDate),
            profileImageUrl: data.profileImageUrl ?? data.photoUrl ?? data.photoURL ?? null,
            isOnline: data.isOnline ?? false,
            createdAt: data.createdAt instanceof admin.firestore.Timestamp
                ? data.createdAt.toDate()
                : new Date(data.createdAt),
            updatedAt: data.updatedAt instanceof admin.firestore.Timestamp
                ? data.updatedAt.toDate()
                : new Date(data.updatedAt),
            lastSeen: data.lastSeen instanceof admin.firestore.Timestamp
                ? data.lastSeen.toDate()
                : data.lastSeen
                    ? new Date(data.lastSeen)
                    : null,
            role: this.mapRole(data.role),
            athletePreferences: this.toDomainAthletePreferences(data.athletePreferences),
        });
    }

    private toFirestoreAthletePreferences(preferences: AthletePreferences | null): Record<string, unknown> | null {
        if (!preferences) {
            return null;
        }

        return {
            favoriteSportIds: preferences.favoriteSportIds,
            baseLocation: preferences.baseLocation,
            preferredRadiusKm: preferences.preferredRadiusKm,
            updatedAt: admin.firestore.Timestamp.fromDate(preferences.updatedAt),
        };
    }

    private toDomainAthletePreferences(raw: unknown): AthletePreferences | null {
        if (!raw || typeof raw !== 'object') {
            return null;
        }

        const typed = raw as {
            favoriteSportIds?: unknown;
            baseLocation?: unknown;
            preferredRadiusKm?: unknown;
            updatedAt?: unknown;
        };

        const favoriteSportIds = Array.isArray(typed.favoriteSportIds)
            ? typed.favoriteSportIds.map((value) => String(value)).filter((value) => value.trim().length > 0)
            : [];

        const rawLocation = typed.baseLocation as
            | { latitude?: unknown; longitude?: unknown; city?: unknown; address?: unknown }
            | null
            | undefined;
        const hasCoordinates =
            rawLocation &&
            rawLocation.latitude !== undefined &&
            rawLocation.longitude !== undefined;

        const baseLocation = hasCoordinates
            ? {
                latitude: Number(rawLocation.latitude),
                longitude: Number(rawLocation.longitude),
                city: typeof rawLocation.city === 'string' ? rawLocation.city : undefined,
                address: typeof rawLocation.address === 'string' ? rawLocation.address : undefined,
            }
            : null;

        const updatedAt = typed.updatedAt instanceof admin.firestore.Timestamp
            ? typed.updatedAt.toDate()
            : new Date(
                typeof typed.updatedAt === 'string' || typeof typed.updatedAt === 'number'
                    ? typed.updatedAt
                    : Date.now(),
            );
        const rawPreferredRadiusKm = Number(typed.preferredRadiusKm);
        const preferredRadiusKm = Number.isFinite(rawPreferredRadiusKm)
            ? Math.max(1, Math.min(100, Math.round(rawPreferredRadiusKm)))
            : 15;

        return {
            favoriteSportIds,
            baseLocation,
            preferredRadiusKm,
            updatedAt,
        };
    }

    private mapRole(role: unknown): UserRole {
        if (role === UserRole.ADMIN) return UserRole.ADMIN;
        if (role === UserRole.ATHLETE) return UserRole.ATHLETE;
        if (role === UserRole.COURT_LANDLORD) return UserRole.COURT_LANDLORD;
        return UserRole.USER;
    }
}
