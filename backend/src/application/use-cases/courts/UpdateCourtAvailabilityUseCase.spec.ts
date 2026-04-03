import 'reflect-metadata';
import { UpdateCourtAvailabilityUseCase } from './UpdateCourtAvailabilityUseCase';
import { CourtRepository } from '../../../domain/repositories/CourtRepository';
import { CourtAvailabilityRepository } from '../../../domain/repositories/CourtAvailabilityRepository';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Logger } from '../../../shared/logger/Logger';
import { Court } from '../../../domain/entities/Court';
import { User, UserRole } from '../../../domain/entities/User';
import { CourtNotFoundError, InvalidUserDataError, UserNotAuthorized, UserNotFoundError } from '../../../domain/errors/DomainErrors';

describe('UpdateCourtAvailabilityUseCase', () => {
    let updateCourtAvailabilityUseCase: UpdateCourtAvailabilityUseCase;
    let mockCourtRepository: jest.Mocked<CourtRepository>;
    let mockCourtAvailabilityRepository: jest.Mocked<CourtAvailabilityRepository>;
    let mockUserRepository: jest.Mocked<UserRepository>;
    let mockLogger: jest.Mocked<Logger>;

    const landlord = User.create({
        id: 'landlord-1',
        firstName: 'Bob',
        lastName: 'Smith',
        email: 'bob@example.com',
        birthDate: new Date('1980-01-01'),
        isOnline: true,
        role: UserRole.COURT_LANDLORD
    });

    const court = Court.create({
        id: 'court-1',
        landlordId: 'landlord-1',
        name: 'Main Court',
        description: 'Descripción válida',
        location: { latitude: 0, longitude: 0 },
        sportIds: ['sport-1'],
        isActive: true,
        rentalPrice: 50,
        allowsOnlinePayment: true,
        imageUrls: []
    });

    const defaultWeeklyRules = Array.from({ length: 7 }, (_, index) => ({
        dayOfWeek: index,
        isEnabled: true,
        windows: [{ startTime: '08:00', endTime: '22:00' }]
    }));

    const input = {
        slotDurationMinutes: 30,
        minReservationDurationMinutes: 60,
        timezone: 'America/Bogota',
        weeklyRules: defaultWeeklyRules
    };

    beforeEach(() => {
        mockCourtRepository = {
            findById: jest.fn().mockResolvedValue(court),
        } as any;

        mockCourtAvailabilityRepository = {
            save: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockUserRepository = {
            findById: jest.fn().mockResolvedValue(landlord),
        } as any;

        mockLogger = {
            info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn(),
        } as any;

        updateCourtAvailabilityUseCase = new UpdateCourtAvailabilityUseCase(
            mockCourtRepository,
            mockCourtAvailabilityRepository,
            mockUserRepository,
            mockLogger
        );
    });

    it('should update court availability config successfully', async () => {
        const result = await updateCourtAvailabilityUseCase.execute('landlord-1', 'court-1', input);

        expect(mockUserRepository.findById).toHaveBeenCalledWith('landlord-1');
        expect(mockCourtRepository.findById).toHaveBeenCalledWith('court-1');
        expect(mockCourtAvailabilityRepository.save).toHaveBeenCalled();
        expect(result.slotDurationMinutes).toBe(30);
        expect(result.minReservationDurationMinutes).toBe(60);
    });

    it('should throw UserNotFoundError when requester does not exist', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(updateCourtAvailabilityUseCase.execute('not-found', 'court-1', input)).rejects.toThrow(UserNotFoundError);
    });

    it('should throw UserNotAuthorized when requester is not a landlord', async () => {
        const athlete = User.create({ ...landlord.toPrimitives(), role: UserRole.ATHLETE });
        mockUserRepository.findById.mockResolvedValue(athlete);

        await expect(updateCourtAvailabilityUseCase.execute('landlord-1', 'court-1', input)).rejects.toThrow(UserNotAuthorized);
    });

    it('should throw CourtNotFoundError when court does not exist', async () => {
        mockCourtRepository.findById.mockResolvedValue(null);

        await expect(updateCourtAvailabilityUseCase.execute('landlord-1', 'not-found', input)).rejects.toThrow(CourtNotFoundError);
    });

    it('should throw UserNotAuthorized when requester is not the landlord of the court', async () => {
        const otherLandlord = User.create({ ...landlord.toPrimitives(), id: 'landlord-2' });
        mockUserRepository.findById.mockResolvedValue(otherLandlord);

        await expect(updateCourtAvailabilityUseCase.execute('landlord-2', 'court-1', input)).rejects.toThrow(UserNotAuthorized);
    });

    it('should throw InvalidUserDataError when min duration is not a multiple of slot duration', async () => {
        const invalidInput = { ...input, minReservationDurationMinutes: 45, slotDurationMinutes: 30 };
        await expect(updateCourtAvailabilityUseCase.execute('landlord-1', 'court-1', invalidInput)).rejects.toThrow(InvalidUserDataError);
    });
});
