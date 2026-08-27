import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Email inválido"),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

export const adminEnvSchema = z.object({
  ADMIN_EMAIL: z.email("ADMIN_EMAIL inválido"),
  ADMIN_PASSWORD: z.string().min(8, "ADMIN_PASSWORD debe tener al menos 8 caracteres"),
});

export type LoginInput = z.infer<typeof loginSchema>;