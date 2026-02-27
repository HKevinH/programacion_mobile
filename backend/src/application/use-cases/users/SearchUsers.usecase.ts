import { injectable, inject } from 'tsyringe';
import { UserRepository } from '../../../domain/repositories/UserRepository';

export interface SearchUsersResult {
    id: string;
    firstName: string;
    lastName: string;
    fullName: string;
    email: string;
    isOnline: boolean;
    photoUrl: string | null;
    lastSeen: Date | null;
}

/**
 * SearchUsersUseCase — Application layer.
 * Searches users by name or email query.
 */
@injectable()
export class SearchUsersUseCase {
    constructor(
        @inject('UserRepository') private readonly userRepository: UserRepository
    ) {}

    async execute(query: string, excludeUserId?: string): Promise<SearchUsersResult[]> {
        if (!query || query.trim().length < 2) {
            return [];
        }

        const users = await this.userRepository.searchByQuery(query, excludeUserId, 20);
        
        return users.map(user => ({
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            fullName: user.fullName,
            email: user.email.value,
            isOnline: user.isOnline,
            photoUrl: user.profileImageUrl,
            lastSeen: user.lastSeen,
        }));
    }
}
