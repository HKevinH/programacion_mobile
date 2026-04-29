import 'reflect-metadata';
import { CancelCourtReservationUseCase } from './CancelCourtReservationUseCase';
import { CourtRepository } from '../../../domain/repositories/CourtRepository';
import { CourtReservationRepository } from '../../../domain/repositories/CourtReservationRepository';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { CourtReservation, CourtReservationStatus } from '../../../domain/entities/CourtReservation';
import { Court } from '../../../domain/entities/Court';
import { User, UserRole } from '../../../domain/entities/User';
import { InvalidUserDataError, UserNotAuthorized, UserNotFoundError } from '../../../domain/errors/DomainErrors';

describe('CancelCourtReservationUseCase', () => {
    let cancelCourtReservationUseCase: CancelCourtReservationUseCase;
    let mockCourtRepository: jest.Mocked<CourtRepository>;
    let mockCourtReservationRepository: jest.Mocked<CourtReservationRepository>;
    let mockUserRepository: jest.Mocked<UserRepository>;
    let mockCourtAvailabilityRepository: jest.Mocked<any>;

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

    const reservation = CourtReservation.create({
        id: 'res-1',
        courtId: court.id,
        athleteId: 'athlete-1',
        startAt: new Date(Date.now() + 86400000),
        endAt: new Date(Date.now() + 90000000),
        status: CourtReservationStatus.CONFIRMED,
        createdAt: new Date(),
        updatedAt: new Date(),
        cancelledAt: null
    });

    beforeEach(() => {
        mockCourtRepository = {
            findById: jest.fn().mockResolvedValue(court),
        } as any;

        mockCourtReservationRepository = {
            findById: jest.fn().mockResolvedValue(reservation),
            update: jest.fn().mockResolvedValue(undefined),
            saveEvent: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockUserRepository = {
            findById: jest.fn().mockResolvedValue(athleteUser),
        } as any;

        mockCourtAvailabilityRepository = {
            findByCourtId: jest.fn().mockResolvedValue({
                minCancellationHoursBefore: 24,
            }),
        };

        cancelCourtReservationUseCase = new CancelCourtReservationUseCase(
            mockCourtReservationRepository,
            mockCourtRepository,
            mockUserRepository,
            mockCourtAvailabilityRepository
        );
    });

    it('should cancel reservation successfully as an athlete', async () => {
        const result = await cancelCourtReservationUseCase.execute('athlete-1', 'res-1');

        expect(mockUserRepository.findById).toHaveBeenCalledWith('athlete-1');
        expect(mockCourtReservationRepository.findById).toHaveBeenCalledWith('res-1');
        expect(mockCourtReservationRepository.update).toHaveBeenCalled();
        expect(mockCourtReservationRepository.saveEvent).toHaveBeenCalled();

        expect(result.status).toBe(CourtReservationStatus.CANCELLED);
    });

    it('should cancel reservation successfully as a landlord', async () => {
        mockUserRepository.findById.mockResolvedValue(landlordUser); // Requester is now landlord

        const result = await cancelCourtReservationUseCase.execute('landlord-1', 'res-1');

        expect(mockCourtReservationRepository.update).toHaveBeenCalled();
        expect(result.status).toBe(CourtReservationStatus.CANCELLED);
    });

    it('should throw UserNotFoundError when requester does not exist', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(cancelCourtReservationUseCase.execute('not-found', 'res-1')).rejects.toThrow(UserNotFoundError);
        expect(mockCourtReservationRepository.update).not.toHaveBeenCalled();
    });

    it('should throw InvalidUserDataError when reservation does not exist', async () => {
        mockCourtReservationRepository.findById.mockResolvedValue(null);

        await expect(cancelCourtReservationUseCase.execute('athlete-1', 'not-found')).rejects.toThrow('Reserva no encontrada');
    });

    it('should throw UserNotAuthorized when another athlete tries to cancel it', async () => {
        const otherAthlete = User.create({ ...athleteUser.toPrimitives(), id: 'athlete-2' });
        mockUserRepository.findById.mockResolvedValue(otherAthlete);

        await expect(cancelCourtReservationUseCase.execute('athlete-2', 'res-1')).rejects.toThrow(UserNotAuthorized);
    });

    it('should throw UserNotAuthorized when another landlord tries to cancel it', async () => {
        const otherLandlord = User.create({ ...athleteUser.toPrimitives(), id: 'landlord-2', role: UserRole.COURT_LANDLORD });
        mockUserRepository.findById.mockResolvedValue(otherLandlord);

        // Court belongs to landlord-1
        await expect(cancelCourtReservationUseCase.execute('landlord-2', 'res-1')).rejects.toThrow(UserNotAuthorized);
    });
});
