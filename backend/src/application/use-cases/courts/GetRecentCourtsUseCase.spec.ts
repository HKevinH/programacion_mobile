import 'reflect-metadata';
import { GetRecentCourtsUseCase } from './GetRecentCourtsUseCase';
import { CourtRepository } from '../../../domain/repositories/CourtRepository';
import { Logger } from '../../../shared/logger/Logger';
import { Court } from '../../../domain/entities/Court';

describe('GetRecentCourtsUseCase', () => {
    let getRecentCourtsUseCase: GetRecentCourtsUseCase;
    let mockCourtRepository: jest.Mocked<CourtRepository>;
    let mockLogger: jest.Mocked<Logger>;

    const court = Court.create({
        id: 'court-1',
        landlordId: 'landlord-1',
        name: 'Recent Court',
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
            findRecent: jest.fn().mockResolvedValue([court]),
        } as any;

        mockLogger = {
            info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn(),
        } as any;

        getRecentCourtsUseCase = new GetRecentCourtsUseCase(
            mockCourtRepository,
            mockLogger
        );
    });

    it('should retrieve recent courts with default limit', async () => {
        const result = await getRecentCourtsUseCase.execute();

        expect(mockCourtRepository.findRecent).toHaveBeenCalledWith(15);
        expect(result).toHaveLength(1);
        expect(result[0].id).toBe('court-1');
    });

    it('should retrieve recent courts with custom bounded limit', async () => {
        await getRecentCourtsUseCase.execute(5);
        expect(mockCourtRepository.findRecent).toHaveBeenCalledWith(5);
    });

    it('should limit the maximum amount of courts to 30', async () => {
        await getRecentCourtsUseCase.execute(100);
        expect(mockCourtRepository.findRecent).toHaveBeenCalledWith(30);
    });
});
