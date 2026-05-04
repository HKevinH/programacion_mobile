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
  address: z.string().max(200).optional().nullable(),
  sportIds: z
    .array(
      z
        .string({ message: "El ID del deporte es requerido" })
        .min(1, "El ID del deporte no puede estar vacio")
        .transform((value) => value.trim()),
    )
    .min(1, "Debe seleccionar al menos un deporte"),
  serviceIds: z
    .array(
      z
        .string()
        .min(1)
        .transform((value) => value.trim())
    )
    .optional()
    .default([]),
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
  useAI: z.coerce.boolean().optional(),
  sportId: z.string().optional(),
  maxPrice: z.coerce.number().min(0).optional(),
});

export const recommendationChatSchema = z.object({
  prompt: z
    .string({ message: "El prompt es requerido" })
    .min(3, "Escribe al menos 3 caracteres")
    .max(400, "El prompt no puede exceder 400 caracteres"),
  limit: z.coerce.number().int().min(1).max(10).optional(),
  radiusKm: z.coerce.number().min(1).max(100).optional(),
});

const hhmmSchema = z
  .string({ message: "Formato de hora requerido" })
  .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Formato de hora invalido, use HH:mm");

const availabilityWindowSchema = z
  .object({
    startTime: hhmmSchema,
    endTime: hhmmSchema,
  })
  .refine((value) => value.startTime < value.endTime, {
    message: "startTime debe ser menor a endTime",
    path: ["endTime"],
  });

export const availabilityDayRuleSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  isEnabled: z.boolean(),
  windows: z.array(availabilityWindowSchema),
});

export const updateCourtAvailabilitySchema = z.object({
  slotDurationMinutes: z.number().int().min(30).max(240),
  minReservationDurationMinutes: z.number().int().min(30).max(480),
  timezone: z.string().min(1),
  weeklyRules: z.array(availabilityDayRuleSchema).length(7),
  minCancellationHoursBefore: z.number().int().min(0).optional(),
});

export const getCourtAvailabilityQuerySchema = z.object({
  date: z
    .string({ message: "La fecha es requerida" })
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Formato de fecha invalido, use YYYY-MM-DD"),
});

export const createCourtReservationSchema = z.object({
  startAt: z
    .string({ message: "startAt es requerido" })
    .refine((value) => !Number.isNaN(Date.parse(value)), {
      message: "startAt invalido",
    }),
  endAt: z
    .string({ message: "endAt es requerido" })
    .refine((value) => !Number.isNaN(Date.parse(value)), {
      message: "endAt invalido",
    }),
});

export const createCourtReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(500).optional(),
});

export const courtMetricsQuerySchema = z
  .object({
    from: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Formato de fecha invalido, use YYYY-MM-DD"),
    to: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Formato de fecha invalido, use YYYY-MM-DD"),
    groupBy: z.enum(["week", "month"]).optional(),
  })
  .refine((value) => value.from <= value.to, {
    message: "from debe ser menor o igual a to",
    path: ["to"],
  });

export const getMyCourtReservationsQuerySchema = z.object({
  courtId: z
    .string()
    .min(1, "El ID de la cancha no puede estar vacio")
    .optional(),
});

export const getCourtReviewsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

export type CreateCourtInput = z.infer<typeof createCourtSchema>;
export type UpdateCourtInput = z.infer<typeof updateCourtSchema>;
export type CourtIdParam = z.infer<typeof courtIdParamSchema>;
export type DiscoverCourtsQuery = z.infer<typeof discoverCourtsQuerySchema>;
export type RecommendationChatInput = z.infer<typeof recommendationChatSchema>;
export type UpdateCourtAvailabilityInput = z.infer<typeof updateCourtAvailabilitySchema>;
export type GetCourtAvailabilityQuery = z.infer<typeof getCourtAvailabilityQuerySchema>;
export type CreateCourtReservationInput = z.infer<typeof createCourtReservationSchema>;
export type CreateCourtReviewInput = z.infer<typeof createCourtReviewSchema>;
export type CourtMetricsQuery = z.infer<typeof courtMetricsQuerySchema>;
export type GetMyCourtReservationsQuery = z.infer<typeof getMyCourtReservationsQuerySchema>;
export type GetCourtReviewsQuery = z.infer<typeof getCourtReviewsQuerySchema>;
