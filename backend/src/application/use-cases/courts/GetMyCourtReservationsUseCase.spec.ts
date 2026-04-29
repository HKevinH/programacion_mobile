import 'reflect-metadata';
import { GetMyCourtReservationsUseCase } from './GetMyCourtReservationsUseCase';
import { CourtRepository } from '../../../domain/repositories/CourtRepository';
import { CourtReservationRepository } from '../../../domain/repositories/CourtReservationRepository';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { User, UserRole } from '../../../domain/entities/User';
import { Court } from '../../../domain/entities/Court';
import { CourtReservation, CourtReservationStatus } from '../../../domain/entities/CourtReservation';
import { CourtReviewWriteRepository } from '../../../domain/repositories/CourtReviewWriteRepository';
import { UserNotFoundError } from '../../../domain/errors/DomainErrors';

describe('GetMyCourtReservationsUseCase', () => {
    let getMyCourtReservationsUseCase: GetMyCourtReservationsUseCase;
    let mockCourtRepository: jest.Mocked<CourtRepository>;
    let mockCourtReservationRepository: jest.Mocked<CourtReservationRepository>;
    let mockUserRepository: jest.Mocked<UserRepository>;
    let mockCourtReviewWriteRepository: jest.Mocked<CourtReviewWriteRepository>;
    let mockCourtAvailabilityRepository: jest.Mocked<any>;

    const athleteUser = User.create({
        id: 'user-1',
        firstName: 'Alice',
        lastName: 'Doe',
        email: 'alice@example.com',
        birthDate: new Date('1990-01-01'),
        isOnline: true,
        role: UserRole.ATHLETE
    });

    const court1 = Court.create({
        id: 'court-1',
        landlordId: 'landlord-1',
        name: 'Court One',
        description: 'Descripción válida',
        location: { latitude: 0, longitude: 0 },
        sportIds: ['sport-1'],
        isActive: true,
        rentalPrice: 50,
        allowsOnlinePayment: true,
        imageUrls: []
    });

    const court2 = Court.create({
        id: 'court-2',
        landlordId: 'landlord-1',
        name: 'Court Two',
        description: 'Descripción válida',
        location: { latitude: 0, longitude: 0 },
        sportIds: ['sport-1'],
        isActive: true,
        rentalPrice: 50,
        allowsOnlinePayment: true,
        imageUrls: []
    });

    const reservation1 = CourtReservation.create({
        id: 'res-1',
        courtId: court1.id,
        athleteId: 'user-1',
        startAt: new Date(Date.now() + 86400000), // future
        endAt: new Date(Date.now() + 90000000),
        status: CourtReservationStatus.CONFIRMED
    });

    const reservation2 = CourtReservation.create({
        id: 'res-2',
        courtId: court2.id,
        athleteId: 'user-1',
        startAt: new Date(Date.now() - 90000000), // past
        endAt: new Date(Date.now() - 86400000),
        status: CourtReservationStatus.CONFIRMED
    });

    beforeEach(() => {
        mockCourtRepository = {
            findById: jest.fn().mockImplementation((id: string) => {
                if (id === 'court-1') return Promise.resolve(court1);
                if (id === 'court-2') return Promise.resolve(court2);
                return Promise.resolve(null);
            }),
        } as any;

        mockCourtReservationRepository = {
            findByAthleteId: jest.fn().mockResolvedValue([reservation1, reservation2]),
        } as any;

        mockUserRepository = {
            findById: jest.fn().mockResolvedValue(athleteUser),
        } as any;

        mockCourtReviewWriteRepository = {
            findByReservationId: jest.fn().mockResolvedValue(null),
        } as any;

        mockCourtAvailabilityRepository = {
            findByCourtId: jest.fn().mockResolvedValue({
                minCancellationHoursBefore: 24,
            }),
        };

        getMyCourtReservationsUseCase = new GetMyCourtReservationsUseCase(
            mockUserRepository,
            mockCourtReservationRepository,
            mockCourtRepository,
            mockCourtReviewWriteRepository,
            mockCourtAvailabilityRepository,
        );
    });

    it('should retrieve all reservations with display status mapped correctly', async () => {
        const result = await getMyCourtReservationsUseCase.execute({ requesterUserId: 'user-1' });

        expect(mockUserRepository.findById).toHaveBeenCalledWith('user-1');
        expect(mockCourtReservationRepository.findByAthleteId).toHaveBeenCalled();
        expect(result).toHaveLength(2);

        const res1 = result.find(r => r.id === 'res-1')!;
        const res2 = result.find(r => r.id === 'res-2')!;

        expect(res1.displayStatus).toBe('confirmed'); // Future
        expect(res2.displayStatus).toBe('finished'); // Past
    });

    it('should filter reservations by courtId if provided', async () => {
        const result = await getMyCourtReservationsUseCase.execute({ requesterUserId: 'user-1', courtId: 'court-1' });

        expect(result).toHaveLength(1);
        expect(result[0].id).toBe('res-1');
        expect(result[0].courtName).toBe('Court One');
    });

    it('should throw UserNotFoundError when requester does not exist', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(getMyCourtReservationsUseCase.execute({ requesterUserId: 'not-found' })).rejects.toThrow(UserNotFoundError);
    });
});
