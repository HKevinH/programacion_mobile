import { Request, Response, NextFunction } from "express";
import { injectable, inject } from "tsyringe";
import { ConnectUserUseCase } from "../../application/use-cases/users/ConnectUser.usecase";
import { DisconnectUserUseCase } from "../../application/use-cases/users/DisconnectUser.usecase";
import { GetUserUseCase } from "../../application/use-cases/users/GetUser.usecase";
import { GetOnlineUsersUseCase } from "../../application/use-cases/users/GetOnlineUsers.usecase";
import { CreateUserUseCase } from "application/use-cases/users/CreateUser.usecase";
import { LoginUserUseCase } from "application/use-cases/users/LoginUser.usecase";
import { LogoutUserUseCase } from "application/use-cases/users/LogoutUser.usecase";
import { SearchUsersUseCase } from "application/use-cases/users/SearchUsers.usecase";
import { UpdateUserProfileImageUseCase } from "application/use-cases/users/UpdateUserProfileImage.usecase";
import { UpdateAthletePreferencesUseCase } from "application/use-cases/users/UpdateAthletePreferences.usecase";
import { LoginWithGoogleUseCase } from "application/use-cases/users/LoginWithGoogle.usecase";
import { RefreshTokenUseCase } from "application/use-cases/users/RefreshToken.usecase";
import { AuthenticatedRequest } from "../../infrastructure/http/middleware/authMiddleware";
import {
  CreateUserInput,
  LoginUserInput,
  ConnectUserInput,
  SearchUsersQuery,
  UpdateAthletePreferencesInput,
  LoginWithGoogleInput,
  RefreshTokenInput,
} from "../../application/schemas/user.schema";
import { UserNotAuthorized } from "domain/errors/DomainErrors";

/**
 * HTTP Controller — adapts HTTP requests to use case calls.
 * @description Esta es una capa delgada que adapta las peticiones HTTP a llamadas de caso de uso.
 * La validación de entrada se realiza en el middleware antes de llegar aquí.
 */
@injectable()
export class UserController {
  constructor(
    @inject(ConnectUserUseCase)
    private readonly connectUserUseCase: ConnectUserUseCase,
    @inject(DisconnectUserUseCase)
    private readonly disconnectUserUseCase: DisconnectUserUseCase,
    @inject(GetUserUseCase) private readonly getUserUseCase: GetUserUseCase,
    @inject(GetOnlineUsersUseCase)
    private readonly getOnlineUsersUseCase: GetOnlineUsersUseCase,
    @inject(CreateUserUseCase)
    private readonly createUserUseCase: CreateUserUseCase,
    @inject(LoginUserUseCase)
    private readonly loginUserUseCase: LoginUserUseCase,
    @inject(LogoutUserUseCase)
    private readonly logoutUserUseCase: LogoutUserUseCase,
    @inject(SearchUsersUseCase)
    private readonly searchUsersUseCase: SearchUsersUseCase,
    @inject(UpdateUserProfileImageUseCase)
    private readonly updateUserProfileImageUseCase: UpdateUserProfileImageUseCase,
    @inject(UpdateAthletePreferencesUseCase)
    private readonly updateAthletePreferencesUseCase: UpdateAthletePreferencesUseCase,
    @inject(LoginWithGoogleUseCase)
    private readonly loginWithGoogleUseCase: LoginWithGoogleUseCase,
    @inject(RefreshTokenUseCase)
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
  ) {}

  /**
   * Conecta un usuario (validado por middleware con connectUserSchema)
   */
  async connect(
    req: Request<unknown, unknown, ConnectUserInput>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await this.connectUserUseCase.execute(req.body);
      if (!result) {
        res.status(404).json({ success: false, message: "User not found" });
        return;
      }
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Desconecta un usuario (validado por middleware con userIdParamSchema)
   */
  async disconnect(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { id } = req.params as { id: string };
      const result = await this.disconnectUserUseCase.execute(id);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obtiene un usuario por ID (validado por middleware con userIdParamSchema)
   */
  async getById(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { id } = req.params as { id: string };
      const result = await this.getUserUseCase.execute(id);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getOnlineUsers(
    _req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await this.getOnlineUsersUseCase.execute();
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Crea un nuevo usuario (validado por middleware con createUserSchema)
   */
  async create(
    req: Request<unknown, unknown, CreateUserInput>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await this.createUserUseCase.execute(req.body);

      res.status(201).json({
        success: true,
        message: "User created successfully",
        data: {
          id: result.id,
          uid: result.id,
          email: result.email,
          firstName: result.firstName,
          lastName: result.lastName,
          fullName: result.fullName,
          role: result.role,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Login de usuario (validado por middleware con loginUserSchema)
   */
  async login(
    req: Request<unknown, unknown, LoginUserInput>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await this.loginUserUseCase.execute(req.body);

      res.status(200).json({
        success: true,
        message: "Login successful",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Login con Google Sign-In (validado por middleware con loginWithGoogleSchema)
   */
  async loginWithGoogle(
    req: Request<unknown, unknown, LoginWithGoogleInput>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await this.loginWithGoogleUseCase.execute(req.body);

      res.status(200).json({
        success: true,
        message: result.isNewUser
          ? "Usuario creado exitosamente con Google"
          : "Login con Google exitoso",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(
    req: Request<unknown, unknown, RefreshTokenInput>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await this.refreshTokenUseCase.execute(req.body);

      res.status(200).json({
        success: true,
        message: "Token refrescado correctamente",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async logout(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req?.user?.uid;
      if (!userId) {
        throw new UserNotAuthorized("User not authenticated");
      }
      const result = await this.logoutUserUseCase.execute({ userId });

      res.status(200).json({
        success: true,
        message: result.message,
        data: {
          userId: result.userId,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async me(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req?.user?.uid;
      if (!userId) {
        throw new UserNotAuthorized("User not authenticated");
      }
      const result = await this.getUserUseCase.execute(userId);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Búsqueda de usuarios por nombre o email (validado por middleware con searchUsersQuerySchema)
   */
  async search(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { q } = req.query as SearchUsersQuery;
      const currentUserId = req?.user?.uid;
      const result = await this.searchUsersUseCase.execute(q, currentUserId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateProfileImage(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req?.user?.uid;

      if (!userId) {
        throw new UserNotAuthorized("User not authenticated");
      }
      const file = req.file as Express.Multer.File | undefined;

      if (!file) {
        res.status(400).json({
          success: false,
          message: "Image file is required",
        });
        return;
      }

      const result = await this.updateUserProfileImageUseCase.execute({
        requesterUserId: userId,
        targetUserId: userId,
        fileBuffer: file.buffer,
        mimeType: file.mimetype,
        originalName: file.originalname,
        fileSize: file.size,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateAthletePreferences(
    req: AuthenticatedRequest &
      Request<unknown, unknown, UpdateAthletePreferencesInput>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req?.user?.uid;
      if (!userId) {
        throw new UserNotAuthorized("User not authenticated");
      }
      const result = await this.updateAthletePreferencesUseCase.execute({
        requesterUserId: userId,
        favoriteSportIds: req.body.favoriteSportIds ?? [],
        baseLocation: req.body.baseLocation ?? null,
        preferredRadiusKm: req.body.preferredRadiusKm,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
