import 'reflect-metadata';
import { GetOnlineUsersUseCase } from './GetOnlineUsers.usecase';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Logger } from '../../../shared/logger/Logger';
import { User, UserRole } from '../../../domain/entities/User';

describe('GetOnlineUsersUseCase', () => {
    let getOnlineUsersUseCase: GetOnlineUsersUseCase;
    let mockUserRepository: jest.Mocked<UserRepository>;
    let mockLogger: jest.Mocked<Logger>;

    const users = [
        User.create({
            id: 'user-1',
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            birthDate: new Date('1990-01-01'),
            isOnline: true,
            role: UserRole.ATHLETE
        }),
        User.create({
            id: 'user-2',
            firstName: 'Jane',
            lastName: 'Smith',
            email: 'jane@example.com',
            birthDate: new Date('1992-02-02'),
            isOnline: true,
            role: UserRole.ATHLETE
        })
    ];

    beforeEach(() => {
        mockUserRepository = {
            findOnlineUsers: jest.fn().mockResolvedValue(users),
        } as any;

        mockLogger = {
            info: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
        } as any;

        getOnlineUsersUseCase = new GetOnlineUsersUseCase(
            mockUserRepository,
            mockLogger
        );
    });

    it('should return all online users successfully', async () => {
        const result = await getOnlineUsersUseCase.execute();

        expect(mockUserRepository.findOnlineUsers).toHaveBeenCalled();
        expect(result).toHaveLength(2);
        expect(result[0].id).toBe('user-1');
        expect(result[1].id).toBe('user-2');
    });

    it('should return empty array if no users are online', async () => {
        mockUserRepository.findOnlineUsers.mockResolvedValue([]);

        const result = await getOnlineUsersUseCase.execute();

        expect(result).toHaveLength(0);
    });
});
