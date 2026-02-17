import { z } from "zod";

export const createMessageSchema = z.object({
    receiverId: z.string().min(1),
    content: z.string().trim().min(1).max(1000),
});


export type CreateMessageInput = z.infer<typeof createMessageSchema>;
