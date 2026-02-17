import { SPORT_ICON_KEYS } from "../constants/sport-icon-catalog";
import { z } from "zod";

export const createSportSchema = z.object({
  name: z
    .string({ message: "El nombre del deporte es requerido" })
    .min(2, "El nombre debe tener al menos 2 caracteres.")
    .max(60, "El nombre no puede superar 60 caracteres.")
    .transform((val) => val.trim()),
  iconKey: z
    .string({ message: "El icono es requerido" })
    .refine((value) => SPORT_ICON_KEYS.includes(value), {
      message: "El icono seleccionado no es valido.",
    }),
  isActive: z.boolean().optional(),
});

export type CreateSportInput = z.infer<typeof createSportSchema>;
