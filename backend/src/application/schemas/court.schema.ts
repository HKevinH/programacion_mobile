import { z } from "zod";

const coordinatesSchema = z.object({
  latitude: z
    .number({ message: "La latitud es requerida" })
    .min(-90, "La latitud debe estar entre -90 y 90")
    .max(90, "La latitud debe estar entre -90 y 90"),
  longitude: z
    .number({ message: "La longitud es requerida" })
    .min(-180, "La longitud debe estar entre -180 y 180")
    .max(180, "La longitud debe estar entre -180 y 180"),
});

const courtBodySchema = z.object({
  name: z
    .string({ message: "El nombre de la cancha es requerido" })
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(80, "El nombre no puede exceder 80 caracteres")
    .transform((value) => value.trim()),
  description: z
    .string({ message: "La descripcion es requerida" })
    .min(6, "La descripcion debe tener al menos 6 caracteres")
    .max(600, "La descripcion no puede exceder 600 caracteres")
    .transform((value) => value.trim()),
  location: coordinatesSchema,
  sportIds: z
    .array(
      z
        .string({ message: "El ID del deporte es requerido" })
        .min(1, "El ID del deporte no puede estar vacio")
        .transform((value) => value.trim()),
    )
    .min(1, "Debe seleccionar al menos un deporte"),
  rentalPrice: z
    .number({ message: "El precio de alquiler es requerido" })
    .positive("El precio debe ser mayor a 0"),
  allowsOnlinePayment: z.boolean({
    message: "Debes indicar si permites pago online",
  }),
});

export const createCourtSchema = courtBodySchema;

export const updateCourtSchema = courtBodySchema.extend({
  isActive: z.boolean().optional(),
});

export const courtIdParamSchema = z.object({
  id: z
    .string({ message: "El ID de la cancha es requerido" })
    .min(1, "El ID de la cancha no puede estar vacio"),
});

export const discoverCourtsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(30).optional(),
  radiusKm: z.coerce.number().min(1).max(100).optional(),
  sort: z.enum(["relevance", "date"]).optional(),
});

export type CreateCourtInput = z.infer<typeof createCourtSchema>;
export type UpdateCourtInput = z.infer<typeof updateCourtSchema>;
export type CourtIdParam = z.infer<typeof courtIdParamSchema>;
export type DiscoverCourtsQuery = z.infer<typeof discoverCourtsQuerySchema>;
