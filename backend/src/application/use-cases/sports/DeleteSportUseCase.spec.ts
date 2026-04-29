import 'reflect-metadata';
import { DeleteSportUseCase } from './DeleteSportUseCase';
import { SportsRepository } from '../../../domain/repositories/SportsRepository';
import { Logger } from '../../../shared/logger/Logger';
import { Sports } from '../../../domain/entities/Sports';

describe('DeleteSportUseCase', () => {
    let deleteSportUseCase: DeleteSportUseCase;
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
            delete: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockLogger = {
            info: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
        } as any;

        deleteSportUseCase = new DeleteSportUseCase(
            mockSportsRepository,
            mockLogger
        );
    });

    it('should delete a sport successfully', async () => {
        await deleteSportUseCase.execute(sportId);

        expect(mockSportsRepository.findById).toHaveBeenCalledWith(sportId);
        expect(mockSportsRepository.delete).toHaveBeenCalledWith(sportId);
    });

    it('should throw error when sport is not found', async () => {
        mockSportsRepository.findById.mockResolvedValue(null);

        await expect(deleteSportUseCase.execute('non-existent')).rejects.toThrow('Deporte no encontrado');
        expect(mockSportsRepository.delete).not.toHaveBeenCalled();
    });
});
