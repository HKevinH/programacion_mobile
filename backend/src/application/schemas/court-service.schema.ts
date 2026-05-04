import { z } from 'zod';

export const createCourtServiceSchema = z.object({
    name: z.string().min(2, "El nombre del servicio debe tener al menos 2 caracteres").max(60),
    iconKey: z.string().min(1, "El ícono es obligatorio"),
});

export const updateCourtServiceSchema = z.object({
    id: z.string().uuid("El ID del servicio no es válido"),
    name: z.string().min(2, "El nombre del servicio debe tener al menos 2 caracteres").max(60).optional(),
    iconKey: z.string().min(1, "El ícono no puede estar vacío").optional(),
    isActive: z.boolean().optional(),
});

export type CreateCourtServiceInput = z.infer<typeof createCourtServiceSchema>;
export type UpdateCourtServiceInput = z.infer<typeof updateCourtServiceSchema>;
