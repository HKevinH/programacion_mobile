import 'reflect-metadata';
import { SearchUsersUseCase } from './SearchUsers.usecase';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { User, UserRole } from '../../../domain/entities/User';

describe('SearchUsersUseCase', () => {
    let searchUsersUseCase: SearchUsersUseCase;
    let mockUserRepository: jest.Mocked<UserRepository>;

    const users = [
        User.create({
            id: 'user-1',
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            birthDate: new Date('1990-01-01'),
            isOnline: true,
            role: UserRole.ATHLETE
        })
    ];

    beforeEach(() => {
        mockUserRepository = {
            searchByQuery: jest.fn().mockResolvedValue(users),
        } as any;

        searchUsersUseCase = new SearchUsersUseCase(mockUserRepository);
    });

    it('should return users when query is valid', async () => {
        const result = await searchUsersUseCase.execute('John');

        expect(mockUserRepository.searchByQuery).toHaveBeenCalledWith('John', undefined, 20);
        expect(result).toHaveLength(1);
        expect(result[0].id).toBe('user-1');
        expect(result[0].fullName).toBe('John Doe');
    });

    it('should return empty array if query is too short', async () => {
        const result = await searchUsersUseCase.execute('J');

        expect(mockUserRepository.searchByQuery).not.toHaveBeenCalled();
        expect(result).toEqual([]);
    });

    it('should return empty array if query is empty', async () => {
        const result = await searchUsersUseCase.execute('');

        expect(mockUserRepository.searchByQuery).not.toHaveBeenCalled();
        expect(result).toEqual([]);
    });

    it('should pass excludeUserId to repository', async () => {
        await searchUsersUseCase.execute('John', 'exclude-me');

        expect(mockUserRepository.searchByQuery).toHaveBeenCalledWith('John', 'exclude-me', 20);
    });
});
