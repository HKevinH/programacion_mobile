import { AttendanceStatus } from "domain/entities/GroupMember";
import { z } from "zod";

const futureDateSchema = z
  .string({ message: "Event date is required" })
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "Invalid date format",
  })
  .refine((value) => new Date(value).getTime() > Date.now(), {
    message: "Event date must be in the future",
  });

export const createGroupSchema = z.object({
  name: z
    .string({ message: "Group name is required" })
    .min(2, "Group name must have at least 2 characters")
    .max(80, "Group name cannot exceed 80 characters")
    .transform((value) => value.trim()),
  description: z
    .string()
    .max(500, "Description cannot exceed 500 characters")
    .transform((value) => value.trim())
    .optional(),
  sportId: z
    .string({ message: "Sport ID is required" })
    .min(1, "Sport ID is required")
    .transform((value) => value.trim()),
  eventDateTime: futureDateSchema,
  courtReservationId: z
    .string()
    .min(1, "Reservation ID cannot be empty")
    .transform((value) => value.trim())
    .optional(),
});

export const updateGroupSchema = z
  .object({
    name: z
      .string()
      .min(2, "Group name must have at least 2 characters")
      .max(80, "Group name cannot exceed 80 characters")
      .transform((value) => value.trim())
      .optional(),
    description: z
      .string()
      .max(500, "Description cannot exceed 500 characters")
      .transform((value) => value.trim())
      .nullable()
      .optional(),
    sportId: z
      .string()
      .min(1, "Sport ID is required")
      .transform((value) => value.trim())
      .optional(),
    eventDateTime: futureDateSchema.optional(),
  })
  .refine(
    (value) =>
      value.name !== undefined ||
      value.description !== undefined ||
      value.sportId !== undefined ||
      value.eventDateTime !== undefined,
    { message: "At least one field is required to update" },
  );

export const groupIdParamSchema = z.object({
  id: z
    .string({ message: "Group ID is required" })
    .min(1, "Group ID is required"),
});

export const groupMemberParamSchema = z.object({
  id: z
    .string({ message: "Group ID is required" })
    .min(1, "Group ID is required"),
  userId: z
    .string({ message: "User ID is required" })
    .min(1, "User ID is required"),
});

export const addGroupMemberSchema = z.object({
  userId: z
    .string({ message: "User ID is required" })
    .min(1, "User ID is required")
    .transform((value) => value.trim()),
});

export const updateGroupReservationSchema = z.object({
  courtReservationId: z
    .string()
    .min(1, "Reservation ID cannot be empty")
    .transform((value) => value.trim())
    .nullable(),
  courtId: z
    .string()
    .min(1, "Court ID cannot be empty")
    .transform((value) => value.trim())
    .nullable()
    .optional(),
}).refine(
  (value) => value.courtReservationId === null || Boolean(value.courtId),
  {
    message: "Court ID is required when reservation is provided",
    path: ["courtId"],
  },
);

export const updateAttendanceStatusSchema = z.object({
  attendanceStatus: z.nativeEnum(AttendanceStatus, {
    message: "Invalid attendance status",
  }),
});

export const getMyGroupsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(30).optional(),
  cursor: z.string().optional(),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;
export type UpdateGroupInput = z.infer<typeof updateGroupSchema>;
export type GroupIdParamInput = z.infer<typeof groupIdParamSchema>;
export type GroupMemberParamInput = z.infer<typeof groupMemberParamSchema>;
export type AddGroupMemberInput = z.infer<typeof addGroupMemberSchema>;
export type UpdateGroupReservationInput = z.infer<typeof updateGroupReservationSchema>;
export type UpdateAttendanceStatusInput = z.infer<typeof updateAttendanceStatusSchema>;
export type GetMyGroupsQueryInput = z.infer<typeof getMyGroupsQuerySchema>;
