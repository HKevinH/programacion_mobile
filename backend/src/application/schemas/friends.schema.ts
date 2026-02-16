import { z } from 'zod';

export const FriendIdParamSchema = z.object({
    friendId: z.string({ message: 'El ID del amigo es requerido' }).min(1, { message: 'El ID del amigo no puede estar vacío' })
});

export type FriendIdParam = z.infer<typeof FriendIdParamSchema>;

export const SendFriendSchema = z.object({
    to: z.string({ message: 'El ID del usuario a quien se le envía la solicitud es requerido' }).min(1, { message: 'El ID del usuario a quien se le envía la solicitud no puede estar vacío' })
});

export type SendFriendInput = z.infer<typeof SendFriendSchema>;


export const RespondFriendRequestSchema = z.object({
    requestId: z.string({ message: 'El ID de la solicitud de amistad es requerido' }).min(1, { message: 'El ID de la solicitud de amistad no puede estar vacío' }),
    accept: z.boolean({ message: 'El campo "accept" es requerido' })
});


export type RespondFriendRequestInput = z.infer<typeof RespondFriendRequestSchema>;

export const RemoveFriendSchema = z.object({
    id: z.string({ message: 'El ID del amigo es requerido' }).min(1, { message: 'El ID del amigo no puede estar vacío' })
});

export type RemoveFriendInput = z.infer<typeof RemoveFriendSchema>;

export const GetFriendsListSchema = z.object({
    userId: z.string({ message: 'El ID del usuario es requerido' }).min(1, { message: 'El ID del usuario no puede estar vacío' })
});

export type GetFriendsListInput = z.infer<typeof GetFriendsListSchema>;

export const AcceptFriendRequestSchema = z.object({
    requestId: z.string({ message: 'El ID de la solicitud de amistad es requerido' }).min(1, { message: 'El ID de la solicitud de amistad no puede estar vacío' })
});

export const RejectFriendRequestSchema = z.object({
    requestId: z.string({ message: 'El ID de la solicitud de amistad es requerido' }).min(1, { message: 'El ID de la solicitud de amistad no puede estar vacío' })
});

export type AcceptFriendRequestInput = z.infer<typeof AcceptFriendRequestSchema>;
export type RejectFriendRequestInput = z.infer<typeof RejectFriendRequestSchema>;