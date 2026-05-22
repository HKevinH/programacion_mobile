import { Router, Response } from "express";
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
import { firebaseAuthMiddleware, AuthenticatedRequest } from "../middleware/authMiddleware";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../middleware/validationMiddleware";
import { FirebaseInitializer } from "infrastructure/config/firebase";
import { SocketGateway } from "infrastructure/websocket/SocketGateway";
import * as admin from "firebase-admin";
import { v4 as uuidv4 } from "uuid";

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
    "/groups/my-chats",
    firebaseAuthMiddleware(),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const userId = req.user!.uid;
        const firestore = FirebaseInitializer.getFirestore();

        const toDate = (v: unknown): Date | null => {
          if (v instanceof admin.firestore.Timestamp) return v.toDate();
          if (v) return new Date(v as any);
          return null;
        };

        // Find all groups where this user is a member
        const membershipsSnapshot = await firestore
          .collection("groupMembers")
          .where("userId", "==", userId)
          .get();

        if (membershipsSnapshot.empty) {
          res.status(200).json([]);
          return;
        }

        const groupIds = membershipsSnapshot.docs.map((doc) => doc.data().groupId as string);

        // Firestore 'in' supports up to 30 items per query
        const chunks: string[][] = [];
        for (let i = 0; i < groupIds.length; i += 30) {
          chunks.push(groupIds.slice(i, i + 30));
        }

        const groupSnapshots = await Promise.all(
          chunks.map((chunk) =>
            firestore.collection("groups").where(admin.firestore.FieldPath.documentId(), "in", chunk).get()
          )
        );

        const userGroups = groupSnapshots
          .flatMap((snap) => snap.docs)
          .filter((doc) => doc.data().isActive === true && !!doc.data().lastMessage)
          .map((doc) => {
            const data = doc.data();
            const lm = data.lastMessage;
            return {
              groupId: doc.id,
              groupName: data.name,
              lastMessage: {
                content: lm.content as string,
                senderName: lm.senderName as string,
                senderId: lm.senderId as string,
                createdAt: toDate(lm.createdAt),
              },
              lastMessageAt: toDate(data.lastMessageAt),
            };
          })
          .sort((a, b) => (b.lastMessageAt?.getTime() ?? 0) - (a.lastMessageAt?.getTime() ?? 0));

        res.status(200).json(userGroups);
      } catch (error: any) {
        res.status(400).json({ error: error.message });
      }
    },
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

  router.post(
    "/groups/:id/messages",
    firebaseAuthMiddleware(),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const groupId = String(req.params['id']);
        const senderId = req.user!.uid;
        const { content } = req.body;

        if (!content?.trim()) {
          res.status(400).json({ error: "content is required" });
          return;
        }

        const firestore = FirebaseInitializer.getFirestore();
        const messageId = uuidv4();
        const now = new Date();

        const userDoc = await firestore.collection("users").doc(senderId).get();
        const userData = userDoc.data();

        const message = {
          id: messageId,
          groupId,
          senderId,
          senderName: userData?.firstName && userData?.lastName
            ? `${userData.firstName} ${userData.lastName}`
            : userData?.displayName ?? userData?.fullName ?? "Usuario",
          senderImageUrl: userData?.profileImageUrl ?? null,
          content: content.trim(),
          createdAt: admin.firestore.Timestamp.fromDate(now),
        };

        await firestore.collection("groupMessages").doc(messageId).set(message);

        await firestore.collection("groups").doc(groupId).update({
          lastMessage: {
            content: message.content,
            senderName: message.senderName,
            senderId,
            createdAt: admin.firestore.Timestamp.fromDate(now),
          },
          lastMessageAt: admin.firestore.Timestamp.fromDate(now),
        }).catch(() => { });

        const responseMessage = { ...message, createdAt: now };

        SocketGateway.emitGroupMessage(groupId, responseMessage);

        res.status(201).json(responseMessage);
      } catch (error: any) {
        res.status(400).json({ error: error.message });
      }
    },
  );

  router.get(
    "/groups/:id/messages",
    firebaseAuthMiddleware(),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const groupId = String(req.params['id']);
        const firestore = FirebaseInitializer.getFirestore();
        const snapshot = await firestore
          .collection("groupMessages")
          .where("groupId", "==", groupId)
          .limit(100)
          .get();

        const toDate = (v: unknown): Date => {
          if (v instanceof admin.firestore.Timestamp) return v.toDate();
          return new Date(v as string | number | Date);
        };

        const messages = snapshot.docs
          .map((doc) => {
            const data = doc.data();
            return { ...data, createdAt: toDate(data.createdAt) };
          })
          .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

        res.status(200).json(messages);
      } catch (error: any) {
        res.status(400).json({ error: error.message });
      }
    },
  );

  return router;
}
