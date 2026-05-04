import { CreateCourtServiceUseCase } from "application/use-cases/court-services/CreateCourtServiceUseCase";
import { CreateCourtServiceInput } from "application/schemas/court-service.schema";
import { DeleteCourtServiceUseCase } from "application/use-cases/court-services/DeleteCourtServiceUseCase";
import { GetAllCourtServicesUseCase } from "application/use-cases/court-services/GetAllCourtServicesUseCase";
import { GetCourtServiceByIdUseCase } from "application/use-cases/court-services/GetCourtServiceByIdUseCase";
import { UpdateCourtServiceUseCase } from "application/use-cases/court-services/UpdateCourtServiceUseCase";
import { NextFunction, Response, Request } from "express";
import { inject, injectable } from "tsyringe";
import { AuthenticatedRequest } from "../../infrastructure/http/middleware/authMiddleware";
import { UserNotAuthorized } from "domain/errors/DomainErrors";

@injectable()
export class CourtServiceController {
    constructor(
        @inject(CreateCourtServiceUseCase) private readonly createCourtServiceUseCase: CreateCourtServiceUseCase,
        @inject(GetAllCourtServicesUseCase) private readonly getAllCourtServicesUseCase: GetAllCourtServicesUseCase,
        @inject(GetCourtServiceByIdUseCase) private readonly getCourtServiceByIdUseCase: GetCourtServiceByIdUseCase,
        @inject(UpdateCourtServiceUseCase) private readonly updateCourtServiceUseCase: UpdateCourtServiceUseCase,
        @inject(DeleteCourtServiceUseCase) private readonly deleteCourtServiceUseCase: DeleteCourtServiceUseCase
    ) { }

    async create(req: AuthenticatedRequest & Request<unknown, unknown, CreateCourtServiceInput>, res: Response, next: NextFunction): Promise<void> {
        try {
            const requesterUserId = req?.user?.uid;
            if (!requesterUserId) {
                throw new UserNotAuthorized("User not authenticated");
            }
            const service = await this.createCourtServiceUseCase.execute(requesterUserId, req.body);
            res.status(201).json({ success: true, data: service.toPrimitives() });
        } catch (error) {
            next(error);
        }
    }

    async getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const services = await this.getAllCourtServicesUseCase.execute();
            res.status(200).json({ success: true, data: services.map(s => s.toPrimitives()) });
        } catch (error) {
            next(error);
        }
    }

    async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = req.params.id;
            if (!id || typeof id !== 'string') {
                res.status(400).json({ success: false, message: 'Service ID is required' });
                return;
            }
            const service = await this.getCourtServiceByIdUseCase.execute(id);
            if (!service) {
                res.status(404).json({ success: false, message: 'Service not found' });
                return;
            }
            res.status(200).json({ success: true, data: service.toPrimitives() });
        } catch (error) {
            next(error);
        }
    }

    async update(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const body = req.body;
            if (!body || typeof body !== 'object' || !body.id) {
                res.status(400).json({ success: false, message: 'Invalid request body or missing service ID' });
                return;
            }
            await this.updateCourtServiceUseCase.execute(body);
            res.status(200).json({ success: true, message: 'Service updated successfully' });
        }
        catch (error) {
            next(error);
        }
    }

    async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = req.params.id;
            if (!id || typeof id !== 'string') {
                res.status(400).json({ success: false, message: 'Service ID is required' });
                return;
            }
            await this.deleteCourtServiceUseCase.execute(id);
            res.status(200).json({ success: true, message: 'Service deleted successfully' });
        }
        catch (error) {
            next(error);
        }
    }
}
