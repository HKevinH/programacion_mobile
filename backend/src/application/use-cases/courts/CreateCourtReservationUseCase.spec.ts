import 'reflect-metadata';
import { CreateCourtReservationUseCase } from './CreateCourtReservationUseCase';
import { CourtRepository } from '../../../domain/repositories/CourtRepository';
import { CourtAvailabilityRepository } from '../../../domain/repositories/CourtAvailabilityRepository';
import { CourtReservationRepository } from '../../../domain/repositories/CourtReservationRepository';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Logger } from '../../../shared/logger/Logger';
import { User, UserRole } from '../../../domain/entities/User';
import { Court } from '../../../domain/entities/Court';
import { CourtAvailability } from '../../../domain/entities/CourtAvailability';
import { CourtReservationStatus } from '../../../domain/entities/CourtReservation';
import { InvalidUserDataError, UserNotAuthorized, UserNotFoundError, CourtNotFoundError } from '../../../domain/errors/DomainErrors';
import * as CourtAvailabilityEngine from '../../../application/services/CourtAvailabilityEngine';

describe('CreateCourtReservationUseCase', () => {
    let createCourtReservationUseCase: CreateCourtReservationUseCase;
    let mockCourtRepository: jest.Mocked<CourtRepository>;
    let mockCourtAvailabilityRepository: jest.Mocked<CourtAvailabilityRepository>;
    let mockCourtReservationRepository: jest.Mocked<CourtReservationRepository>;
    let mockUserRepository: jest.Mocked<UserRepository>;
    let mockLogger: jest.Mocked<Logger>;

    const athlete = User.create({
        id: 'athlete-1',
        firstName: 'Alice',
        lastName: 'Doe',
        email: 'alice@example.com',
        birthDate: new Date('1990-01-01'),
        isOnline: true,
        role: UserRole.ATHLETE
    });

    const court = Court.create({
        id: 'court-1',
        landlordId: 'landlord-1',
        name: 'Main Court',
        description: 'Best court',
        location: { latitude: 0, longitude: 0 },
        sportIds: ['sport-1'],
        isActive: true,
        rentalPrice: 50,
        allowsOnlinePayment: true,
        imageUrls: []
    });

    const availabilityConfig = CourtAvailability.createDisabledDefault(court.id);
    (availabilityConfig as any)._minReservationDurationMinutes = 60;
    (availabilityConfig as any)._slotDurationMinutes = 30;

    const futureStart = new Date(Date.now() + 86400000); // tomorrow
    const futureEnd = new Date(futureStart.getTime() + 3600000); // +1 hour

    const input = {
        courtId: court.id,
        startAt: futureStart.toISOString(),
        endAt: futureEnd.toISOString()
    };

    beforeEach(() => {
        mockCourtRepository = {
            findById: jest.fn().mockResolvedValue(court),
        } as any;

        mockCourtAvailabilityRepository = {
            findByCourtId: jest.fn().mockResolvedValue(availabilityConfig),
        } as any;

        mockCourtReservationRepository = {
            findByCourtAndRange: jest.fn().mockResolvedValue([]),
            save: jest.fn().mockResolvedValue(undefined),
            saveEvent: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockUserRepository = {
            findById: jest.fn().mockResolvedValue(athlete),
        } as any;

        mockLogger = {
            info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn(),
        } as any;

        jest.spyOn(CourtAvailabilityEngine, 'isRangeWithinConfiguredWindows').mockReturnValue(true);

        createCourtReservationUseCase = new CreateCourtReservationUseCase(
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

    it('should create a court reservation successfully', async () => {
        const result = await createCourtReservationUseCase.execute('athlete-1', input);

        expect(mockUserRepository.findById).toHaveBeenCalledWith('athlete-1');
        expect(mockCourtRepository.findById).toHaveBeenCalledWith(input.courtId);
        expect(mockCourtAvailabilityRepository.findByCourtId).toHaveBeenCalledWith(input.courtId);
        expect(mockCourtReservationRepository.findByCourtAndRange).toHaveBeenCalledWith(
            input.courtId,
            expect.any(Date),
            expect.any(Date),
            [CourtReservationStatus.CONFIRMED]
        );
        expect(mockCourtReservationRepository.save).toHaveBeenCalled();
        expect(mockCourtReservationRepository.saveEvent).toHaveBeenCalledTimes(2);

        expect(result.athleteId).toBe('athlete-1');
        expect(result.courtId).toBe(input.courtId);
        expect(result.status).toBe(CourtReservationStatus.CONFIRMED);
    });

    it('should throw UserNotFoundError when requester does not exist', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(createCourtReservationUseCase.execute('not-found', input)).rejects.toThrow(UserNotFoundError);
        expect(mockCourtReservationRepository.save).not.toHaveBeenCalled();
    });

    it('should throw UserNotAuthorized when requester is not an athlete', async () => {
        const landlord = User.create({ ...athlete.toPrimitives(), role: UserRole.COURT_LANDLORD });
        mockUserRepository.findById.mockResolvedValue(landlord);

        await expect(createCourtReservationUseCase.execute('landlord-1', input)).rejects.toThrow(UserNotAuthorized);
    });

    it('should throw CourtNotFoundError when court does not exist', async () => {
        mockCourtRepository.findById.mockResolvedValue(null);

        await expect(createCourtReservationUseCase.execute('athlete-1', input)).rejects.toThrow(CourtNotFoundError);
    });

    it('should throw InvalidUserDataError when dates are invalid', async () => {
        const invalidInput = { ...input, startAt: 'invalid' };
        await expect(createCourtReservationUseCase.execute('athlete-1', invalidInput)).rejects.toThrow('Fechas de reserva invalidas');
    });

    it('should throw InvalidUserDataError when start >= end', async () => {
        const invalidInput = { ...input, endAt: input.startAt };
        await expect(createCourtReservationUseCase.execute('athlete-1', invalidInput)).rejects.toThrow('El inicio debe ser menor al fin');
    });

    it('should throw InvalidUserDataError when reservation overlaps', async () => {
        mockCourtReservationRepository.findByCourtAndRange.mockResolvedValue([{} as any]);
        await expect(createCourtReservationUseCase.execute('athlete-1', input)).rejects.toThrow('El horario seleccionado ya esta ocupado');
    });
});
