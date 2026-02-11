import { Request, Response, NextFunction } from 'express';
import { injectable, inject } from 'tsyringe';
import { ConnectUserUseCase } from '../../application/use-cases/ConnectUser.usecase';
import { DisconnectUserUseCase } from '../../application/use-cases/DisconnectUser.usecase';
import { GetUserUseCase } from '../../application/use-cases/GetUser.usecase';
import { GetOnlineUsersUseCase } from '../../application/use-cases/GetOnlineUsers.usecase';
import { CreateUserUseCase } from '@application/use-cases/CreateUser.usecase';
import { LoginUserUseCase } from '@application/use-cases/LoginUser.usecase';
import { LogoutUserUseCase } from '@application/use-cases/LogoutUser.usecase';
import { AuthenticatedRequest } from '../../infrastructure/http/middleware/authMiddleware';

/**
 * HTTP Controller — adapts HTTP requests to use case calls.
 * @description Esta es una capa delgada que adapta las peticiones HTTP a llamadas de caso de uso.
 */
@injectable()
export class UserController {
    constructor(
        @inject(ConnectUserUseCase) private readonly connectUserUseCase: ConnectUserUseCase,
        @inject(DisconnectUserUseCase) private readonly disconnectUserUseCase: DisconnectUserUseCase,
        @inject(GetUserUseCase) private readonly getUserUseCase: GetUserUseCase,
        @inject(GetOnlineUsersUseCase) private readonly getOnlineUsersUseCase: GetOnlineUsersUseCase,
        @inject(CreateUserUseCase) private readonly createUserUseCase: CreateUserUseCase,
        @inject(LoginUserUseCase) private readonly loginUserUseCase: LoginUserUseCase,
        @inject(LogoutUserUseCase) private readonly logoutUserUseCase: LogoutUserUseCase
    ) { }

    async connect(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const result = await this.connectUserUseCase.execute(req.body);
            if (!result) {
                res.status(404).json({ success: false, message: 'User not found' });
                return;
            }
            res.status(200).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    async disconnect(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = req.params.id;
            if (!id || typeof id !== 'string') {
                res.status(400).json({ success: false, message: 'User ID is required' });
                return;
            }
            const result = await this.disconnectUserUseCase.execute(id);
            res.status(200).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const id = req.params.id;
            if (!id || typeof id !== 'string') {
                res.status(400).json({ success: false, message: 'User ID is required' });
                return;
            }
            const result = await this.getUserUseCase.execute(id);
            res.status(200).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    async getOnlineUsers(_req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const result = await this.getOnlineUsersUseCase.execute();
            res.status(200).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    async create(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { firstName, lastName, email, password, birthDate } = req.body;
            
            if (!firstName || !lastName || !email || !password || !birthDate) {
                res.status(400).json({ 
                    success: false, 
                    message: 'firstName, lastName, email, password and birthDate are required' 
                });
                return;
            }

            if (firstName.trim().length < 2) {
                res.status(400).json({ 
                    success: false, 
                    message: 'First name must be at least 2 characters long' 
                });
                return;
            }

            if (lastName.trim().length < 2) {
                res.status(400).json({ 
                    success: false, 
                    message: 'Last name must be at least 2 characters long' 
                });
                return;
            }

            if (password.length < 6) {
                res.status(400).json({ 
                    success: false, 
                    message: 'Password must be at least 6 characters long' 
                });
                return;
            }

            const parsedDate = new Date(birthDate);
            if (isNaN(parsedDate.getTime())) {
                res.status(400).json({ 
                    success: false, 
                    message: 'Invalid birth date format. Use ISO format (YYYY-MM-DD)' 
                });
                return;
            }

            const result = await this.createUserUseCase.execute({ 
                firstName, 
                lastName, 
                email, 
                password, 
                birthDate 
            });
            
            res.status(201).json({ 
                success: true, 
                message: 'User created successfully',
                data: {
                    uid: result.id,
                    email: result.email,
                    firstName: result.firstName,
                    lastName: result.lastName,
                    fullName: result.fullName,
                }
            });
        } catch (error) {
            next(error);
        }
    }

    async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { email, password } = req.body;
            
            if (!email || !password) {
                res.status(400).json({ 
                    success: false, 
                    message: 'Email and password are required' 
                });
                return;
            }

            const result = await this.loginUserUseCase.execute({ email, password });
            
            res.status(200).json({ 
                success: true, 
                message: 'Login successful',
                data: result
            });
        } catch (error) {
            next(error);
        }
    }

    async logout(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
        try {
            const userId = req.user?.uid;
            
            if (!userId) {
                res.status(401).json({ 
                    success: false, 
                    message: 'User not authenticated' 
                });
                return;
            }

            const result = await this.logoutUserUseCase.execute({ userId });
            
            res.status(200).json({ 
                success: true, 
                message: result.message,
                data: {
                    userId: result.userId
                }
            });
        } catch (error) {
            next(error);
        }
    }
}
