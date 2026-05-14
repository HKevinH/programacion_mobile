import { Router, Request, Response } from "express";
import { container } from "tsyringe";
import { GroupController } from "interfaces/http/GroupController";
import {
  addGroupMemberSchema,
  createGroupSchema,
  getMyGroupsQuerySchema,
  groupIdParamSchema,
  groupMemberParamSchema,
  updateAttendanceStatusSchema,
  updateGroupReservationSchema,
  updateGroupSchema,
} from "application/schemas/group.schema";
import { firebaseAuthMiddleware } from "../middleware/authMiddleware";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../middleware/validationMiddleware";
import { FirebaseInitializer } from "infrastructure/config/firebase";
import * as admin from "firebase-admin";

export function createGroupRoutes(): Router {
  const router = Router();
  const groupController = container.resolve(GroupController);

  router.post(
    "/groups",
    firebaseAuthMiddleware(),
    validateBody(createGroupSchema),
    (req, res, next) => groupController.create(req, res, next),
  );

  router.get(
    "/groups/me",
    firebaseAuthMiddleware(),
    validateQuery(getMyGroupsQuerySchema),
    (req, res, next) => groupController.getMine(req, res, next),
  );

  router.get(
    "/groups/:id",
    firebaseAuthMiddleware(),
    validateParams(groupIdParamSchema),
    (req, res, next) => groupController.getById(req, res, next),
  );

  router.patch(
    "/groups/:id",
    firebaseAuthMiddleware(),
    validateParams(groupIdParamSchema),
    validateBody(updateGroupSchema),
    (req, res, next) => groupController.update(req, res, next),
  );

  router.post(
    "/groups/:id/members",
    firebaseAuthMiddleware(),
    validateParams(groupIdParamSchema),
    validateBody(addGroupMemberSchema),
    (req, res, next) => groupController.addMember(req, res, next),
  );

  router.delete(
    "/groups/:id/members/:userId",
    firebaseAuthMiddleware(),
    validateParams(groupMemberParamSchema),
    (req, res, next) => groupController.removeMember(req, res, next),
  );

  router.patch(
    "/groups/:id/reservation",
    firebaseAuthMiddleware(),
    validateParams(groupIdParamSchema),
    validateBody(updateGroupReservationSchema),
    (req, res, next) => groupController.updateReservation(req, res, next),
  );

  router.patch(
    "/groups/:id/attendance",
    firebaseAuthMiddleware(),
    validateParams(groupIdParamSchema),
    validateBody(updateAttendanceStatusSchema),
    (req, res, next) => groupController.updateAttendance(req, res, next),
  );

  router.get(
    "/groups/:id/messages",
    firebaseAuthMiddleware(),
    async (req: Request, res: Response) => {
      try {
        const groupId = req.params.id;
        const firestore = FirebaseInitializer.getFirestore();
        const snapshot = await firestore
          .collection("groupMessages")
          .where("groupId", "==", groupId)
          .orderBy("createdAt", "asc")
          .limit(100)
          .get();

        const messages = snapshot.docs.map((doc) => {
          const data = doc.data();
          const toDate = (v: unknown): Date => {
            if (v instanceof admin.firestore.Timestamp) return v.toDate();
            return new Date(v as string | number | Date);
          };
          return { ...data, createdAt: toDate(data.createdAt) };
        });

        res.status(200).json(messages);
      } catch (error: any) {
        res.status(400).json({ error: error.message });
      }
    },
  );

  return router;
}
