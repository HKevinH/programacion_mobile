import 'reflect-metadata';
import { UpdateCourtUseCase } from './UpdateCourtUseCase';
import { CourtRepository } from '../../../domain/repositories/CourtRepository';
import { CourtImageStorageService } from '../../../domain/repositories/CourtImageStorageService';
import { SportsRepository } from '../../../domain/repositories/SportsRepository';
import { CourtServiceRepository } from '../../../domain/repositories/CourtServiceRepository';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Logger } from '../../../shared/logger/Logger';
import { Court } from '../../../domain/entities/Court';
import { User, UserRole } from '../../../domain/entities/User';
import { CourtNotFoundError, InvalidUserDataError, UserNotAuthorized, UserNotFoundError } from '../../../domain/errors/DomainErrors';
import { UpdateCourtDTO, UploadedCourtImageDTO } from '../../../application/dto/CourtDTO';

describe('UpdateCourtUseCase', () => {
    let updateCourtUseCase: UpdateCourtUseCase;
    let mockCourtRepository: jest.Mocked<CourtRepository>;
    let mockSportsRepository: jest.Mocked<SportsRepository>;
    let mockCourtServiceRepository: jest.Mocked<CourtServiceRepository>;
    let mockCourtImageStorageService: jest.Mocked<CourtImageStorageService>;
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
        imageUrls: ['https://storage.com/old-court.jpeg']
    });

    const dto: UpdateCourtDTO = {
        id: 'court-1',
        name: 'Updated Court',
        description: 'Updated Desc',
        location: { latitude: 0, longitude: 0 },
        sportIds: ['sport-1'],
        rentalPrice: 60,
        isActive: true,
        allowsOnlinePayment: true
    };

    const validImage: UploadedCourtImageDTO = {
        fileBuffer: Buffer.from('image data'),
        mimeType: 'image/jpeg',
        originalName: 'new-court.jpeg',
        fileSize: 1024
    };

    beforeEach(() => {
        mockCourtRepository = {
            findById: jest.fn().mockResolvedValue(court),
            update: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockSportsRepository = {
            findById: jest.fn().mockResolvedValue({ id: 'sport-1', name: 'Soccer', isActive: true }),
        } as any;

        mockCourtServiceRepository = {
            findById: jest.fn().mockResolvedValue({ id: 'service-1', name: 'Parking', isActive: true }),
        } as any;

        mockCourtImageStorageService = {
            uploadCourtImage: jest.fn().mockResolvedValue('https://storage.com/new-court.jpeg'),
        } as any;

        mockUserRepository = {
            findById: jest.fn().mockResolvedValue(landlord),
        } as any;

        mockLogger = {
            info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn(),
        } as any;

        updateCourtUseCase = new UpdateCourtUseCase(
            mockCourtRepository,
            mockSportsRepository,
            mockCourtServiceRepository,
            mockCourtImageStorageService,
            mockUserRepository,
            mockLogger
        );
    });

    it('should update court successfully and use existing images if none provided', async () => {
        const result = await updateCourtUseCase.execute('landlord-1', dto, []);

        expect(mockCourtRepository.findById).toHaveBeenCalledWith('court-1');
        expect(mockSportsRepository.findById).toHaveBeenCalledWith('sport-1');
        expect(mockCourtRepository.update).toHaveBeenCalled();
        expect(mockCourtImageStorageService.uploadCourtImage).not.toHaveBeenCalled();

        expect(result.name).toBe('Updated Court');
        expect(result.imageUrls).toEqual(['https://storage.com/old-court.jpeg']);
    });

    it('should update court successfully with new images', async () => {
        const result = await updateCourtUseCase.execute('landlord-1', dto, [validImage]);

        expect(mockCourtImageStorageService.uploadCourtImage).toHaveBeenCalled();
        expect(result.imageUrls).toEqual(['https://storage.com/new-court.jpeg']);
    });

    it('should throw UserNotFoundError when requester does not exist', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(updateCourtUseCase.execute('not-found', dto, [])).rejects.toThrow(UserNotFoundError);
    });

    it('should throw CourtNotFoundError when court does not exist', async () => {
        mockCourtRepository.findById.mockResolvedValue(null);

        await expect(updateCourtUseCase.execute('landlord-1', dto, [])).rejects.toThrow(CourtNotFoundError);
    });

    it('should throw UserNotAuthorized when requester is not the landlord of the court', async () => {
        const otherLandlord = User.create({ ...landlord.toPrimitives(), id: 'landlord-2' });
        mockUserRepository.findById.mockResolvedValue(otherLandlord);

        await expect(updateCourtUseCase.execute('landlord-2', dto, [])).rejects.toThrow(UserNotAuthorized);
    });

    it('should throw InvalidUserDataError when sports are missing', async () => {
        mockSportsRepository.findById.mockResolvedValue(null);

        await expect(updateCourtUseCase.execute('landlord-1', dto, [])).rejects.toThrow('Los siguientes deportes no existen: sport-1');
    });

    it('should throw InvalidUserDataError when image validation fails', async () => {
        const invalidTypeImage = { ...validImage, mimeType: 'text/plain' };
        await expect(updateCourtUseCase.execute('landlord-1', dto, [invalidTypeImage])).rejects.toThrow('Formato de imagen no soportado');
    });
});
