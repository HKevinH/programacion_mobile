import 'reflect-metadata';
import { CreateCourtUseCase } from './CreateCourtUseCase';
import { CourtRepository } from '../../../domain/repositories/CourtRepository';
import { CourtImageStorageService } from '../../../domain/repositories/CourtImageStorageService';
import { CourtAvailabilityRepository } from '../../../domain/repositories/CourtAvailabilityRepository';
import { SportsRepository } from '../../../domain/repositories/SportsRepository';
import { CourtServiceRepository } from '../../../domain/repositories/CourtServiceRepository';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Logger } from '../../../shared/logger/Logger';
import { User, UserRole } from '../../../domain/entities/User';
import { InvalidUserDataError, UserNotAuthorized, UserNotFoundError } from '../../../domain/errors/DomainErrors';
import { CreateCourtDTO, UploadedCourtImageDTO } from '../../../application/dto/CourtDTO';

describe('CreateCourtUseCase', () => {
    let createCourtUseCase: CreateCourtUseCase;
    let mockCourtRepository: jest.Mocked<CourtRepository>;
    let mockSportsRepository: jest.Mocked<SportsRepository>;
    let mockCourtServiceRepository: jest.Mocked<CourtServiceRepository>;
    let mockCourtImageStorageService: jest.Mocked<CourtImageStorageService>;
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

    const dto: CreateCourtDTO = {
        name: 'Main Court',
        description: 'Best court',
        location: { latitude: 0, longitude: 0 },
        sportIds: ['sport-1'],
        rentalPrice: 50,
        allowsOnlinePayment: true
    };

    const validImage: UploadedCourtImageDTO = {
        fileBuffer: Buffer.from('image data'),
        mimeType: 'image/jpeg',
        originalName: 'court.jpeg',
        fileSize: 1024
    };

    beforeEach(() => {
        mockCourtRepository = {
            save: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockSportsRepository = {
            findById: jest.fn().mockResolvedValue({ id: 'sport-1', name: 'Soccer', isActive: true }),
        } as any;

        mockCourtServiceRepository = {
            findById: jest.fn().mockResolvedValue({ id: 'service-1', name: 'Parking', isActive: true }),
        } as any;

        mockCourtImageStorageService = {
            uploadCourtImage: jest.fn().mockResolvedValue('https://storage.com/court.jpeg'),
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

        createCourtUseCase = new CreateCourtUseCase(
            mockCourtRepository,
            mockSportsRepository,
            mockCourtServiceRepository,
            mockCourtImageStorageService,
            mockCourtAvailabilityRepository,
            mockUserRepository,
            mockLogger
        );
    });

    it('should create a court successfully', async () => {
        const result = await createCourtUseCase.execute('landlord-1', dto, [validImage]);

        expect(mockUserRepository.findById).toHaveBeenCalledWith('landlord-1');
        expect(mockSportsRepository.findById).toHaveBeenCalledWith('sport-1');
        expect(mockCourtImageStorageService.uploadCourtImage).toHaveBeenCalled();
        expect(mockCourtRepository.save).toHaveBeenCalled();
        expect(mockCourtAvailabilityRepository.save).toHaveBeenCalled();
        
        expect(result.name).toBe(dto.name);
        expect(result.imageUrls).toContain('https://storage.com/court.jpeg');
    });

    it('should throw UserNotFoundError when requester does not exist', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        await expect(createCourtUseCase.execute('not-found', dto, [validImage])).rejects.toThrow(UserNotFoundError);
        expect(mockCourtRepository.save).not.toHaveBeenCalled();
    });

    it('should throw UserNotAuthorized when requester is not a landlord', async () => {
        const athlete = User.create({
            id: 'athlete-1',
            firstName: 'Alice',
            lastName: 'Doe',
            email: 'alice@example.com',
            birthDate: new Date('1990-01-01'),
            isOnline: true,
            role: UserRole.ATHLETE
        });
        mockUserRepository.findById.mockResolvedValue(athlete);

        await expect(createCourtUseCase.execute('athlete-1', dto, [validImage])).rejects.toThrow(UserNotAuthorized);
    });

    it('should throw InvalidUserDataError when no images are provided', async () => {
        await expect(createCourtUseCase.execute('landlord-1', dto, [])).rejects.toThrow('Debes subir al menos 1 imagen de la cancha');
    });

    it('should throw InvalidUserDataError when too many images are provided', async () => {
        const manyImages = new Array(6).fill(validImage);
        await expect(createCourtUseCase.execute('landlord-1', dto, manyImages)).rejects.toThrow('Solo se permiten hasta 5 imágenes por cancha');
    });

    it('should throw InvalidUserDataError when image type is unsupported', async () => {
        const invalidTypeImage = { ...validImage, mimeType: 'text/plain' };
        await expect(createCourtUseCase.execute('landlord-1', dto, [invalidTypeImage])).rejects.toThrow('Formato de imagen no soportado');
    });

    it('should throw InvalidUserDataError when sports are missing', async () => {
        mockSportsRepository.findById.mockResolvedValue(null);
        await expect(createCourtUseCase.execute('landlord-1', dto, [validImage])).rejects.toThrow('Los siguientes deportes no existen: sport-1');
    });
});
