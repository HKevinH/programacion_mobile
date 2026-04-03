import 'reflect-metadata';
import { GetCourtAvailabilityUseCase } from './GetCourtAvailabilityUseCase';
import { CourtRepository } from '../../../domain/repositories/CourtRepository';
import { CourtAvailabilityRepository } from '../../../domain/repositories/CourtAvailabilityRepository';
import { CourtReservationRepository } from '../../../domain/repositories/CourtReservationRepository';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Logger } from '../../../shared/logger/Logger';
import { Court } from '../../../domain/entities/Court';
import { User, UserRole } from '../../../domain/entities/User';
import { CourtAvailability } from '../../../domain/entities/CourtAvailability';
import { CourtReservationStatus } from '../../../domain/entities/CourtReservation';
import { CourtNotFoundError, UserNotAuthorized, UserNotFoundError } from '../../../domain/errors/DomainErrors';
import * as CourtAvailabilityEngine from '../../../application/services/CourtAvailabilityEngine';

describe('GetCourtAvailabilityUseCase', () => {
    let getCourtAvailabilityUseCase: GetCourtAvailabilityUseCase;
    let mockCourtRepository: jest.Mocked<CourtRepository>;
    let mockCourtAvailabilityRepository: jest.Mocked<CourtAvailabilityRepository>;
    let mockCourtReservationRepository: jest.Mocked<CourtReservationRepository>;
    let mockUserRepository: jest.Mocked<UserRepository>;
    let mockLogger: jest.Mocked<Logger>;

    const athleteUser = User.create({
        id: 'athlete-1',
        firstName: 'Alice',
        lastName: 'Doe',
        email: 'alice@example.com',
        birthDate: new Date('1990-01-01'),
        isOnline: true,
        role: UserRole.ATHLETE
    });

    const landlordUser = User.create({
        ...athleteUser.toPrimitives(),
        id: 'landlord-1',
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

    const availabilityConfig = CourtAvailability.createDisabledDefault(court.id);
    Object.defineProperty(availabilityConfig, 'slotDurationMinutes', { get: () => 60 });
    Object.defineProperty(availabilityConfig, 'timezone', { get: () => 'UTC' });

    beforeEach(() => {
        mockCourtRepository = {
            findById: jest.fn().mockResolvedValue(court),
        } as any;

        mockCourtAvailabilityRepository = {
            findByCourtId: jest.fn().mockResolvedValue(availabilityConfig),
        } as any;

        mockCourtReservationRepository = {
            findByCourtAndRange: jest.fn().mockResolvedValue([]),
        } as any;

        mockUserRepository = {
            findById: jest.fn().mockResolvedValue(athleteUser),
        } as any;

        mockLogger = {
            info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn(),
        } as any;

        // Mock generateDailySlots to return a dummy slot
        jest.spyOn(CourtAvailabilityEngine, 'generateDailySlots').mockReturnValue([
            { startAt: new Date(), endAt: new Date(), status: 'available' as any }
        ]);

        getCourtAvailabilityUseCase = new GetCourtAvailabilityUseCase(
            mockCourtRepository,
            mockCourtAvailabilityRepository,
            mockCourtReservationRepository,
            mockUserRepository,
            mockLogger
        );
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should retrieve court availability successfully', async () => {
        const result = await getCourtAvailabilityUseCase.execute('athlete-1', 'court-1', '2024-01-01');

        expect(mockUserRepository.findById).toHaveBeenCalledWith('athlete-1');
        expect(mockCourtRepository.findById).toHaveBeenCalledWith('court-1');
        expect(mockCourtAvailabilityRepository.findByCourtId).toHaveBeenCalledWith('court-1');
        expect(mockCourtReservationRepository.findByCourtAndRange).toHaveBeenCalledWith(
            'court-1',
            expect.any(Date),
            expect.any(Date),
            [CourtReservationStatus.CONFIRMED]
        );
        expect(result.courtId).toBe('court-1');
        expect(result.date).toBe('2024-01-01');
        expect(result.slots).toHaveLength(1);
    });

    it('should throw UserNotFoundError when requester does not exist', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(getCourtAvailabilityUseCase.execute('not-found', 'court-1', '2024-01-01')).rejects.toThrow(UserNotFoundError);
    });

    it('should throw CourtNotFoundError when court does not exist', async () => {
        mockCourtRepository.findById.mockResolvedValue(null);

        await expect(getCourtAvailabilityUseCase.execute('athlete-1', 'not-found', '2024-01-01')).rejects.toThrow(CourtNotFoundError);
    });

    it('should throw UserNotAuthorized when athlete tries to fetch availability for an inactive court', async () => {
        const inactiveCourt = Court.create({ ...court.toPrimitives(), isActive: false });
        mockCourtRepository.findById.mockResolvedValue(inactiveCourt);

        await expect(getCourtAvailabilityUseCase.execute('athlete-1', 'court-1', '2024-01-01')).rejects.toThrow(UserNotAuthorized);
    });

    it('should retrieve court availability for an inactive court if requester is the landlord', async () => {
        const inactiveCourt = Court.create({ ...court.toPrimitives(), isActive: false });
        mockCourtRepository.findById.mockResolvedValue(inactiveCourt);
        mockUserRepository.findById.mockResolvedValue(landlordUser); // Landlord of court-1

        const result = await getCourtAvailabilityUseCase.execute('landlord-1', 'court-1', '2024-01-01');
        expect(result.slots).toHaveLength(1);
    });
});
