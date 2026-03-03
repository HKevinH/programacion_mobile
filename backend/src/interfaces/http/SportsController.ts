import { CreateSportsUseCase } from "application/use-cases/sports/CreateSports.usecase";
import { CreateSportInput } from "application/schemas/sports.schema";
import { DeleteSportUseCase } from "application/use-cases/sports/DeleteSportUseCase";
import { GetAllSportsUseCase } from "application/use-cases/sports/GetAllSportsUseCase";
import { GetSportByIdUseCase } from "application/use-cases/sports/GetSportByIdUseCase";
import { UpdateSportUseCase } from "application/use-cases/sports/UpdateSportUseCase";
import { NextFunction, Response, Request } from "express";
import { inject, injectable } from "tsyringe";
import { AuthenticatedRequest } from "../../infrastructure/http/middleware/authMiddleware";
import { UserNotAuthorized } from "domain/errors/DomainErrors";

@injectable()
export class SportsController {
    constructor(
        @inject(CreateSportsUseCase) private readonly createSportsUseCase: CreateSportsUseCase,
        @inject(GetAllSportsUseCase) private readonly getAllSportsUseCase: GetAllSportsUseCase,
        @inject(GetSportByIdUseCase) private readonly getSportByIdUseCase: GetSportByIdUseCase,
        @inject(UpdateSportUseCase) private readonly updateSportUseCase: UpdateSportUseCase,
        @inject(DeleteSportUseCase) private readonly deleteSportUseCase: DeleteSportUseCase
    ) { }

    async create(req: AuthenticatedRequest & Request<unknown, unknown, CreateSportInput>, res: Response, next: NextFunction): Promise<void> {
        try {
            const requesterUserId = req?.user?.uid;
            if (!requesterUserId) {
                throw new UserNotAuthorized("User not authenticated");
            }
            const sport = await this.createSportsUseCase.execute(requesterUserId, req.body);
            res.status(201).json({ success: true, data: sport });
        } catch (error) {
            next(error);
        }
    }

    async getIconCatalog(_req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const icons = this.createSportsUseCase.getAvailableIcons();
            res.status(200).json({ success: true, data: icons });
        } catch (error) {
            next(error);
        }
    }

    async getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const sports = await this.getAllSportsUseCase.execute();
            res.status(200).json({ success: true, data: sports });
        } catch (error) {
            next(error);
        }
    }

    async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = req.params.id;
            if (!id || typeof id !== 'string') {
                res.status(400).json({ success: false, message: 'Sport ID is required' });
                return;
            }
            const sport = await this.getSportByIdUseCase.execute(id);
            if (!sport) {
                res.status(404).json({ success: false, message: 'Sport not found' });
                return;
            }
            res.status(200).json({ success: true, data: sport });
        } catch (error) {
            next(error);
        }
    }

    async update(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const body = req.body;
            if (!body || typeof body !== 'object' || !body.id) {
                res.status(400).json({ success: false, message: 'Invalid request body or missing sport ID' });
                return;
            }
            await this.updateSportUseCase.execute(body);
            res.status(200).json({ success: true, message: 'Sport updated successfully' });
        }
        catch (error) {
            next(error);
        }
    }

    async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = req.params.id;
            if (!id || typeof id !== 'string') {
                res.status(400).json({ success: false, message: 'Sport ID is required' });
                return;
            }
            await this.deleteSportUseCase.execute(id);
            res.status(200).json({ success: true, message: 'Sport deleted successfully' });
        }
        catch (error) {
            next(error);
        }
    }
}
