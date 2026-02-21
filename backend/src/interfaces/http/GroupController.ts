import {
  AddGroupMemberInput,
  CreateGroupInput,
  GetMyGroupsQueryInput,
  UpdateAttendanceStatusInput,
  UpdateGroupInput,
  UpdateGroupReservationInput,
} from "application/schemas/group.schema";
import { AddGroupMemberUseCase } from "application/use-cases/groups/AddGroupMemberUseCase";
import { CreateGroupUseCase } from "application/use-cases/groups/CreateGroupUseCase";
import { GetGroupByIdUseCase } from "application/use-cases/groups/GetGroupByIdUseCase";
import { GetMyGroupsUseCase } from "application/use-cases/groups/GetMyGroupsUseCase";
import { RemoveGroupMemberUseCase } from "application/use-cases/groups/RemoveGroupMemberUseCase";
import { UpdateAttendanceStatusUseCase } from "application/use-cases/groups/UpdateAttendanceStatusUseCase";
import { UpdateGroupReservationUseCase } from "application/use-cases/groups/UpdateGroupReservationUseCase";
import { UpdateGroupUseCase } from "application/use-cases/groups/UpdateGroupUseCase";
import { NextFunction, Request, Response } from "express";
import { AuthenticatedRequest } from "infrastructure/http/middleware/authMiddleware";
import { inject, injectable } from "tsyringe";

@injectable()
export class GroupController {
  constructor(
    @inject(CreateGroupUseCase)
    private readonly createGroupUseCase: CreateGroupUseCase,
    @inject(GetMyGroupsUseCase)
    private readonly getMyGroupsUseCase: GetMyGroupsUseCase,
    @inject(GetGroupByIdUseCase)
    private readonly getGroupByIdUseCase: GetGroupByIdUseCase,
    @inject(UpdateGroupUseCase)
    private readonly updateGroupUseCase: UpdateGroupUseCase,
    @inject(AddGroupMemberUseCase)
    private readonly addGroupMemberUseCase: AddGroupMemberUseCase,
    @inject(RemoveGroupMemberUseCase)
    private readonly removeGroupMemberUseCase: RemoveGroupMemberUseCase,
    @inject(UpdateGroupReservationUseCase)
    private readonly updateGroupReservationUseCase: UpdateGroupReservationUseCase,
    @inject(UpdateAttendanceStatusUseCase)
    private readonly updateAttendanceStatusUseCase: UpdateAttendanceStatusUseCase,
  ) {}

  async create(
    req: AuthenticatedRequest & Request<unknown, unknown, CreateGroupInput>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req.user?.uid;
      if (!requesterUserId) {
        res.status(401).json({ success: false, message: "User not authenticated" });
        return;
      }

      const result = await this.createGroupUseCase.execute(requesterUserId, {
        ...req.body,
        eventDateTime: new Date(req.body.eventDateTime),
      });

      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getMine(
    req: AuthenticatedRequest & Request<unknown, unknown, unknown, GetMyGroupsQueryInput>,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req.user?.uid;
      if (!requesterUserId) {
        res.status(401).json({ success: false, message: "User not authenticated" });
        return;
      }

      const result = await this.getMyGroupsUseCase.execute(
        requesterUserId,
        req.query.limit,
        req.query.cursor,
      );

      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const requesterUserId = req.user?.uid;
      if (!requesterUserId) {
        res.status(401).json({ success: false, message: "User not authenticated" });
        return;
      }

      const groupId = String(req.params.id);
      const result = await this.getGroupByIdUseCase.execute(requesterUserId, groupId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async update(
    req: AuthenticatedRequest & Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req.user?.uid;
      if (!requesterUserId) {
        res.status(401).json({ success: false, message: "User not authenticated" });
        return;
      }

      const result = await this.updateGroupUseCase.execute(requesterUserId, {
        ...(typeof (req.body as UpdateGroupInput).eventDateTime === "string"
          ? { eventDateTime: new Date((req.body as UpdateGroupInput).eventDateTime as string) }
          : {}),
        id: String(req.params.id),
        name: (req.body as UpdateGroupInput).name,
        description: (req.body as UpdateGroupInput).description,
        sportId: (req.body as UpdateGroupInput).sportId,
      });
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async addMember(
    req: AuthenticatedRequest & Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req.user?.uid;
      if (!requesterUserId) {
        res.status(401).json({ success: false, message: "User not authenticated" });
        return;
      }

      const result = await this.addGroupMemberUseCase.execute(
        requesterUserId,
        String(req.params.id),
        (req.body as AddGroupMemberInput).userId,
      );
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async removeMember(
    req: AuthenticatedRequest & Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req.user?.uid;
      if (!requesterUserId) {
        res.status(401).json({ success: false, message: "User not authenticated" });
        return;
      }

      await this.removeGroupMemberUseCase.execute(
        requesterUserId,
        String(req.params.id),
        String(req.params.userId),
      );
      res.status(200).json({ success: true, message: "Member removed successfully" });
    } catch (error) {
      next(error);
    }
  }

  async updateReservation(
    req: AuthenticatedRequest & Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req.user?.uid;
      if (!requesterUserId) {
        res.status(401).json({ success: false, message: "User not authenticated" });
        return;
      }

      const result = await this.updateGroupReservationUseCase.execute(
        requesterUserId,
        String(req.params.id),
        (req.body as UpdateGroupReservationInput).courtReservationId ?? null,
        (req.body as UpdateGroupReservationInput).courtId ?? null,
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updateAttendance(
    req: AuthenticatedRequest & Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const requesterUserId = req.user?.uid;
      if (!requesterUserId) {
        res.status(401).json({ success: false, message: "User not authenticated" });
        return;
      }

      const result = await this.updateAttendanceStatusUseCase.execute(
        requesterUserId,
        String(req.params.id),
        (req.body as UpdateAttendanceStatusInput).attendanceStatus,
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}
