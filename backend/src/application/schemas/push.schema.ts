import { z } from "zod";

export const registerPushTokenSchema = z.object({
  token: z.string({ message: "Token is required" }).min(10),
  platform: z.enum(["ios", "android", "web", "unknown"]).optional(),
  deviceId: z.string().min(1).max(120).optional(),
});

export const unregisterPushTokenParamSchema = z.object({
  token: z.string({ message: "Token is required" }).min(10),
});

export type RegisterPushTokenInput = z.infer<typeof registerPushTokenSchema>;
