import 'reflect-metadata';
import { GetCourtUsageMetricsUseCase } from './GetCourtUsageMetricsUseCase';
import { CourtRepository } from '../../../domain/repositories/CourtRepository';
import { CourtAvailabilityRepository } from '../../../domain/repositories/CourtAvailabilityRepository';
import { CourtReservationRepository } from '../../../domain/repositories/CourtReservationRepository';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Court } from '../../../domain/entities/Court';
import { User, UserRole } from '../../../domain/entities/User';
import { CourtAvailability } from '../../../domain/entities/CourtAvailability';
import { CourtReservation, CourtReservationStatus } from '../../../domain/entities/CourtReservation';
import { CourtNotFoundError, UserNotAuthorized, UserNotFoundError } from '../../../domain/errors/DomainErrors';

describe('GetCourtUsageMetricsUseCase', () => {
    let getCourtUsageMetricsUseCase: GetCourtUsageMetricsUseCase;
    let mockCourtRepository: jest.Mocked<CourtRepository>;
    let mockCourtAvailabilityRepository: jest.Mocked<CourtAvailabilityRepository>;
    let mockCourtReservationRepository: jest.Mocked<CourtReservationRepository>;
    let mockUserRepository: jest.Mocked<UserRepository>;

    const landlordUser = User.create({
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

    const availabilityConfig = CourtAvailability.createDisabledDefault(court.id);

    const mockedWeeklyRules = availabilityConfig.weeklyRules.map((r: any) => ({
        ...r,
        isEnabled: true,
        windows: [{ startTime: '08:00', endTime: '22:00' }]
    }));
    Object.defineProperty(availabilityConfig, 'weeklyRules', { get: () => mockedWeeklyRules });

    const reservation = CourtReservation.create({
        id: 'res-1',
        courtId: court.id,
        athleteId: 'athlete-1',
        startAt: new Date('2024-01-01T10:00:00Z'),
        endAt: new Date('2024-01-01T11:00:00Z'), // 1 hour
        status: CourtReservationStatus.CONFIRMED
    });


    const input = {
        courtId: court.id,
        from: '2024-01-01',
        to: '2024-01-31',
        groupBy: 'week' as const
    };

    beforeEach(() => {
        mockCourtRepository = {
            findById: jest.fn().mockResolvedValue(court),
        } as any;

        mockCourtAvailabilityRepository = {
            findByCourtId: jest.fn().mockResolvedValue(availabilityConfig),
        } as any;

        mockCourtReservationRepository = {
            findByCourtAndRange: jest.fn().mockResolvedValue([reservation]),
        } as any;

        mockUserRepository = {
            findById: jest.fn().mockResolvedValue(landlordUser),
        } as any;

        getCourtUsageMetricsUseCase = new GetCourtUsageMetricsUseCase(
            mockCourtRepository,
            mockCourtAvailabilityRepository,
            mockCourtReservationRepository,
            mockUserRepository
        );
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should retrieve court usage metrics successfully', async () => {
        const result = await getCourtUsageMetricsUseCase.execute('landlord-1', input);

        expect(mockUserRepository.findById).toHaveBeenCalledWith('landlord-1');
        expect(mockCourtRepository.findById).toHaveBeenCalledWith('court-1');
        expect(mockCourtReservationRepository.findByCourtAndRange).toHaveBeenCalledWith(
            'court-1',
            expect.any(Date),
            expect.any(Date),
            [CourtReservationStatus.CONFIRMED]
        );

        expect(result.courtId).toBe('court-1');
        expect(result.totalHoursBooked).toBe(1);
        expect(result.reservationsCount).toBe(1);
        expect(result.periods.length).toBeGreaterThan(0);
        expect(result.occupancyRate).toBeGreaterThanOrEqual(0);
        expect(result.busiestDay).toBe('2024-01-01');
        expect(result.mostRequestedSlot).toBe('10:00');
    });

    it('should throw UserNotFoundError when requester does not exist', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(getCourtUsageMetricsUseCase.execute('not-found', input)).rejects.toThrow(UserNotFoundError);
    });

    it('should throw CourtNotFoundError when court does not exist', async () => {
        mockCourtRepository.findById.mockResolvedValue(null);

        await expect(getCourtUsageMetricsUseCase.execute('landlord-1', input)).rejects.toThrow(CourtNotFoundError);
    });

    it('should throw UserNotAuthorized when requester is not the landlord', async () => {
        const otherLandlord = User.create({ ...landlordUser.toPrimitives(), id: 'landlord-2' });
        mockUserRepository.findById.mockResolvedValue(otherLandlord);

        await expect(getCourtUsageMetricsUseCase.execute('landlord-2', input)).rejects.toThrow(UserNotAuthorized);
    });
});
