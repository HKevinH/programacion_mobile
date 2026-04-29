import 'reflect-metadata';
import { UpdateSportUseCase } from './UpdateSportUseCase';
import { SportsRepository } from '../../../domain/repositories/SportsRepository';
import { Logger } from '../../../shared/logger/Logger';
import { Sports } from '../../../domain/entities/Sports';

describe('UpdateSportUseCase', () => {
    let updateSportUseCase: UpdateSportUseCase;
    let mockSportsRepository: jest.Mocked<SportsRepository>;
    let mockLogger: jest.Mocked<Logger>;

    const sportId = 'sport-1';
    const existingSport = Sports.create({
        id: sportId,
        name: 'Soccer',
        iconKey: 'football-outline'
    });

    const updateProps = {
        id: sportId,
        name: 'Football',
        iconKey: 'football'
    };

    beforeEach(() => {
        mockSportsRepository = {
            findById: jest.fn().mockResolvedValue(existingSport),
            update: jest.fn().mockResolvedValue(undefined),
        } as any;

        mockLogger = {
            info: jest.fn(),
            error: jest.fn(),
            warn: jest.fn(),
            debug: jest.fn(),
        } as any;

        updateSportUseCase = new UpdateSportUseCase(
            mockSportsRepository,
            mockLogger
        );
    });

    it('should update a sport successfully', async () => {
        await updateSportUseCase.execute(updateProps);

        expect(mockSportsRepository.findById).toHaveBeenCalledWith(sportId);
        expect(mockSportsRepository.update).toHaveBeenCalledWith(expect.objectContaining({
            _id: sportId,
            _name: 'Football',
            _iconKey: 'football'
        }));
    });

    it('should throw error when sport ID is missing', async () => {
        await expect(updateSportUseCase.execute({ name: 'No ID' } as any)).rejects.toThrow('El ID del deporte es requerido para actualizar');
    });

    it('should throw error when sport is not found', async () => {
        mockSportsRepository.findById.mockResolvedValue(null);

        await expect(updateSportUseCase.execute(updateProps)).rejects.toThrow('Deporte no encontrado');
    });
});
