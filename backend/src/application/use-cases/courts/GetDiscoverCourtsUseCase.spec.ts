import 'reflect-metadata';
import { GetDiscoverCourtsUseCase, GetDiscoverCourtsInput } from './GetDiscoverCourtsUseCase';
import { CourtRepository } from '../../../domain/repositories/CourtRepository';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { Logger } from '../../../shared/logger/Logger';
import { Court } from '../../../domain/entities/Court';
import { User, UserRole } from '../../../domain/entities/User';
import { UserNotFoundError } from '../../../domain/errors/DomainErrors';
import { CourtReviewRepository } from '../../../domain/repositories/CourtReviewRepository';
import { CourtRecommendationAIService } from '../../../application/ports/CourtRecommendationAIService';

describe('GetDiscoverCourtsUseCase', () => {
    let getDiscoverCourtsUseCase: GetDiscoverCourtsUseCase;
    let mockCourtRepository: jest.Mocked<CourtRepository>;
    let mockUserRepository: jest.Mocked<UserRepository>;
    let mockLogger: jest.Mocked<Logger>;
    let mockCourtReviewRepository: jest.Mocked<CourtReviewRepository>;
    let mockRecommendationAIService: jest.Mocked<CourtRecommendationAIService>;

    const athleteWithoutPreferences = User.create({
        id: 'user-1',
        firstName: 'Alice',
        lastName: 'Doe',
        email: 'alice@example.com',
        birthDate: new Date('1990-01-01'),
        isOnline: true,
        role: UserRole.ATHLETE
    });

    const athleteWithPreferences = User.create({
        ...athleteWithoutPreferences.toPrimitives(),
        id: 'user-2',
        athletePreferences: {
            favoriteSportIds: ['sport-1'],
            baseLocation: { latitude: 0, longitude: 0 },
            preferredRadiusKm: 15,
            updatedAt: new Date()
        }
    });

    const court1 = Court.create({
        id: 'court-1',
        landlordId: 'landlord-1',
        name: 'Nearby Soccer',
        description: 'Descripción válida',
        location: { latitude: 0, longitude: 0 }, // Very close to 0,0
        sportIds: ['sport-1'],
        isActive: true,
        rentalPrice: 50,
        allowsOnlinePayment: true,
        imageUrls: []
    });

    const court2 = Court.create({
        id: 'court-2',
        landlordId: 'landlord-1',
        name: 'Faraway Tennis',
        description: 'Descripción válida',
        location: { latitude: 0, longitude: 0 }, // Far from 0,0
        sportIds: ['sport-2'],
        isActive: true,
        rentalPrice: 50,
        allowsOnlinePayment: true,
        imageUrls: []
    });

    beforeEach(() => {
        mockCourtRepository = {
            findRecentActive: jest.fn().mockResolvedValue([court1, court2]),
            findActiveBySports: jest.fn().mockResolvedValue([court1]),
        } as any;

        mockUserRepository = {
            findById: jest.fn(),
        } as any;

        mockLogger = {
            info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn(),
        } as any;

        mockCourtReviewRepository = {
            findSignalsByCourtIds: jest.fn().mockResolvedValue(new Map()),
        } as any;

        mockRecommendationAIService = {
            rankCandidates: jest.fn().mockResolvedValue(new Map()),
            chatRecommendations: jest.fn().mockResolvedValue({ message: null, suggestions: [] }),
        } as any;

        getDiscoverCourtsUseCase = new GetDiscoverCourtsUseCase(
            mockUserRepository,
            mockCourtRepository,
            mockCourtReviewRepository,
            mockRecommendationAIService,
            mockLogger
        );
    });

    it('should return recent courts when user has no preferences', async () => {
        mockUserRepository.findById.mockResolvedValue(athleteWithoutPreferences);

        const input: GetDiscoverCourtsInput = { requesterUserId: 'user-1' };
        const result = await getDiscoverCourtsUseCase.execute(input);

        expect(mockCourtRepository.findRecentActive).toHaveBeenCalled();
        expect(result.personalizationApplied).toBe(false);
        expect(result.profileHints.shouldSuggestProfileCompletion).toBe(true);
        expect(result.courts.length).toBe(2);
        expect(result.courts[0].matchReason).toBe('fallback_recent');
    });

    it('should return personalized courts based on sports and distance', async () => {
        mockUserRepository.findById.mockResolvedValue(athleteWithPreferences);

        const input: GetDiscoverCourtsInput = { requesterUserId: 'user-2', radiusKm: 15 };
        const result = await getDiscoverCourtsUseCase.execute(input);

        expect(mockCourtRepository.findActiveBySports).toHaveBeenCalledWith(['sport-1'], expect.any(Number));
        expect(result.personalizationApplied).toBe(true);
        expect(result.profileHints.shouldSuggestProfileCompletion).toBe(false);
        expect(result.courts.length).toBeGreaterThan(0);
        expect(result.courts[0].matchReason).toBe('sport_and_distance');
    });

    it('should throw UserNotFoundError when requester does not exist', async () => {
        mockUserRepository.findById.mockResolvedValue(null);

        const input: GetDiscoverCourtsInput = { requesterUserId: 'not-found' };
        await expect(getDiscoverCourtsUseCase.execute(input)).rejects.toThrow(UserNotFoundError);
    });
});
