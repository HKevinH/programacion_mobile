import 'reflect-metadata';
import { GetAllSportsUseCase } from './GetAllSportsUseCase';
import { SportsRepository } from '../../../domain/repositories/SportsRepository';
import { Logger } from '../../../shared/logger/Logger';
import { Sports } from '../../../domain/entities/Sports';

describe('GetAllSportsUseCase', () => {
    let getAllSportsUseCase: GetAllSportsUseCase;
    let mockSportsRepository: jest.Mocked<SportsRepository>;
    let mockLogger: jest.Mocked<Logger>;

    const sports = [
        Sports.create({ id: 'sport-1', name: 'Soccer', iconKey: 'soccer', isActive: true }),
        Sports.create({ id: 'sport-2', name: 'Tennis', iconKey: 'tennis', isActive: false }),
    ];

    beforeEach(() => {
        mockSportsRepository = {
            findAll: jest.fn().mockResolvedValue(sports),
        } as any;

        mockLogger = {
            info: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
        } as any;

        getAllSportsUseCase = new GetAllSportsUseCase(
            mockSportsRepository,
            mockLogger
        );
    });

    it('should retrieve all sports successfully', async () => {
        const result = await getAllSportsUseCase.execute();

        expect(mockSportsRepository.findAll).toHaveBeenCalled();
        expect(result).toHaveLength(2);
        expect(result[0].name).toBe('Soccer');
        expect(result[1].name).toBe('Tennis');
    });

    it('should retrieve only active sports successfully', async () => {
        const result = await getAllSportsUseCase.executeActive();

        expect(mockSportsRepository.findAll).toHaveBeenCalled();
        expect(result).toHaveLength(1);
        expect(result[0].name).toBe('Soccer');
        expect(result[0].isActive).toBe(true);
    });
});
