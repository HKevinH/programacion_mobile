import 'reflect-metadata';
import { GetSportByIdUseCase } from './GetSportByIdUseCase';
import { SportsRepository } from '../../../domain/repositories/SportsRepository';
import { Logger } from '../../../shared/logger/Logger';
import { Sports } from '../../../domain/entities/Sports';

describe('GetSportByIdUseCase', () => {
    let getSportByIdUseCase: GetSportByIdUseCase;
    let mockSportsRepository: jest.Mocked<SportsRepository>;
    let mockLogger: jest.Mocked<Logger>;

    const sportId = 'sport-1';
    const sport = Sports.create({
        id: sportId,
        name: 'Soccer',
        iconKey: 'football-outline'
    });

    beforeEach(() => {
        mockSportsRepository = {
            findById: jest.fn().mockResolvedValue(sport),
        } as any;

        mockLogger = {
            info: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
        } as any;

        getSportByIdUseCase = new GetSportByIdUseCase(
            mockSportsRepository,
            mockLogger
        );
    });

    it('should retrieve a sport successfully', async () => {
        const result = await getSportByIdUseCase.execute(sportId);

        expect(mockSportsRepository.findById).toHaveBeenCalledWith(sportId);
        expect(result?.id).toBe(sportId);
        expect(result?.name).toBe('Soccer');
    });

    it('should return null when sport is not found', async () => {
        mockSportsRepository.findById.mockResolvedValue(null);

        const result = await getSportByIdUseCase.execute('non-existent');

        expect(result).toBeNull();
    });
});
