import 'reflect-metadata';
import { GetCourtByIdUseCase } from './GetCourtByIdUseCase';
import { CourtRepository } from '../../../domain/repositories/CourtRepository';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Logger } from '../../../shared/logger/Logger';
import { Court } from '../../../domain/entities/Court';
import { User, UserRole } from '../../../domain/entities/User';
import { CourtNotFoundError, UserNotAuthorized, UserNotFoundError } from '../../../domain/errors/DomainErrors';

describe('GetCourtByIdUseCase', () => {
    let getCourtByIdUseCase: GetCourtByIdUseCase;
    let mockCourtRepository: jest.Mocked<CourtRepository>;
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

    beforeEach(() => {
        mockCourtRepository = {
            findById: jest.fn().mockResolvedValue(court),
        } as any;

        mockUserRepository = {
            findById: jest.fn().mockResolvedValue(landlord),
        } as any;

        mockLogger = {
            info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn(),
        } as any;

        getCourtByIdUseCase = new GetCourtByIdUseCase(
            mockCourtRepository,
            mockUserRepository,
            mockLogger
        );
    });

    it('should retrieve court successfully for authorized landlord', async () => {
        const result = await getCourtByIdUseCase.execute('landlord-1', 'court-1');

        expect(mockUserRepository.findById).toHaveBeenCalledWith('landlord-1');
        expect(mockCourtRepository.findById).toHaveBeenCalledWith('court-1');
        expect(result.id).toBe('court-1');
        expect(result.name).toBe('Main Court');
    });

    it('should throw UserNotFoundError when requester does not exist', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(getCourtByIdUseCase.execute('not-found', 'court-1')).rejects.toThrow(UserNotFoundError);
        expect(mockCourtRepository.findById).not.toHaveBeenCalled();
    });

    it('should throw CourtNotFoundError when court does not exist', async () => {
        mockCourtRepository.findById.mockResolvedValue(null);

        await expect(getCourtByIdUseCase.execute('landlord-1', 'not-found')).rejects.toThrow(CourtNotFoundError);
    });

    it('should throw UserNotAuthorized when requester is not the landlord of the court', async () => {
        const otherLandlord = User.create({ ...landlord.toPrimitives(), id: 'landlord-2' });
        mockUserRepository.findById.mockResolvedValue(otherLandlord);

        await expect(getCourtByIdUseCase.execute('landlord-2', 'court-1')).rejects.toThrow(UserNotAuthorized);
    });
});
