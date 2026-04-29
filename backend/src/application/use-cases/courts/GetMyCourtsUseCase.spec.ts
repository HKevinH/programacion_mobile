import 'reflect-metadata';
import { GetMyCourtsUseCase } from './GetMyCourtsUseCase';
import { CourtRepository } from '../../../domain/repositories/CourtRepository';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Logger } from '../../../shared/logger/Logger';
import { Court } from '../../../domain/entities/Court';
import { User, UserRole } from '../../../domain/entities/User';
import { UserNotAuthorized, UserNotFoundError } from '../../../domain/errors/DomainErrors';

describe('GetMyCourtsUseCase', () => {
    let getMyCourtsUseCase: GetMyCourtsUseCase;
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
            findByLandlordId: jest.fn().mockResolvedValue([court]),
        } as any;

        mockUserRepository = {
            findById: jest.fn().mockResolvedValue(landlord),
        } as any;

        mockLogger = {
            info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn(),
        } as any;

        getMyCourtsUseCase = new GetMyCourtsUseCase(
            mockCourtRepository,
            mockUserRepository,
            mockLogger
        );
    });

    it('should retrieve courts for landlord successfully', async () => {
        const result = await getMyCourtsUseCase.execute('landlord-1');

        expect(mockUserRepository.findById).toHaveBeenCalledWith('landlord-1');
        expect(mockCourtRepository.findByLandlordId).toHaveBeenCalledWith('landlord-1');
        expect(result).toHaveLength(1);
        expect(result[0].id).toBe('court-1');
    });

    it('should throw UserNotFoundError when requester does not exist', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(getMyCourtsUseCase.execute('not-found')).rejects.toThrow(UserNotFoundError);
        expect(mockCourtRepository.findByLandlordId).not.toHaveBeenCalled();
    });

    it('should throw UserNotAuthorized when requester is not a landlord', async () => {
        const athlete = User.create({ ...landlord.toPrimitives(), role: UserRole.ATHLETE });
        mockUserRepository.findById.mockResolvedValue(athlete);

        await expect(getMyCourtsUseCase.execute('landlord-1')).rejects.toThrow(UserNotAuthorized);
    });
});
