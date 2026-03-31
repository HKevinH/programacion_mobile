import 'reflect-metadata';
import { UpdateAthletePreferencesUseCase, UpdateAthletePreferencesDTO } from './UpdateAthletePreferences.usecase';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { SportsRepository } from '../../../domain/repositories/SportsRepository';
import { Logger } from '../../../shared/logger/Logger';
import { User, UserRole } from '../../../domain/entities/User';
import { Sports } from '../../../domain/entities/Sports';
import { UserNotAuthorized, UserNotFoundError, InvalidUserDataError } from '../../../domain/errors/DomainErrors';

describe('UpdateAthletePreferencesUseCase', () => {
    let updateAthletePreferencesUseCase: UpdateAthletePreferencesUseCase;
    let mockUserRepo: jest.Mocked<UserRepository>;
    let mockSportsRepo: jest.Mocked<SportsRepository>;
    let mockLogger: jest.Mocked<Logger>;

    const athleteUser = User.create({
        id: 'user-1',
        firstName: 'Alice',
        lastName: 'Doe',
        email: 'alice@example.com',
        birthDate: new Date('1990-01-01'),
        isOnline: true,
        role: UserRole.ATHLETE
    });

    const activeSport = Sports.create({ id: 'sport-1', name: 'Soccer', iconKey: 'soccer', isActive: true });

    const dto: UpdateAthletePreferencesDTO = {
        requesterUserId: 'user-1',
        favoriteSportIds: ['sport-1'],
        baseLocation: {
            latitude: 10,
            longitude: 20
        }
    };

    beforeEach(() => {
        mockUserRepo = {
            findById: jest.fn().mockResolvedValue(athleteUser),
            save: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockSportsRepo = {
            findById: jest.fn().mockResolvedValue(activeSport),
        } as any;

        mockLogger = {
            info: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
        } as any;

        updateAthletePreferencesUseCase = new UpdateAthletePreferencesUseCase(
            mockUserRepo,
            mockSportsRepo,
            mockLogger
        );
    });

    it('should update preferences successfully', async () => {
        const result = await updateAthletePreferencesUseCase.execute(dto);

        expect(mockUserRepo.findById).toHaveBeenCalledWith('user-1');
        expect(mockSportsRepo.findById).toHaveBeenCalledWith('sport-1');
        expect(mockUserRepo.save).toHaveBeenCalled();
        expect(result.athletePreferences?.favoriteSportIds).toEqual(['sport-1']);
        expect(result.athletePreferences?.baseLocation).toEqual(dto.baseLocation);
    });

    it('should throw UserNotFoundError when requester does not exist', async () => {
        mockUserRepo.findById.mockResolvedValue(null);

        await expect(updateAthletePreferencesUseCase.execute(dto)).rejects.toThrow(UserNotFoundError);
    });

    it('should throw UserNotAuthorized when user is not an athlete', async () => {
        const landlordUser = User.create({ ...athleteUser.toPrimitives(), role: UserRole.COURT_LANDLORD });
        mockUserRepo.findById.mockResolvedValue(landlordUser);

        await expect(updateAthletePreferencesUseCase.execute(dto)).rejects.toThrow(UserNotAuthorized);
    });

    it('should throw InvalidUserDataError when a sport is not found or inactive', async () => {
        mockSportsRepo.findById.mockResolvedValue(null);

        await expect(updateAthletePreferencesUseCase.execute(dto)).rejects.toThrow(InvalidUserDataError);
    });
});
