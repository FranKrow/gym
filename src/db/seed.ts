import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { adminEnvSchema } from "@/lib/schemas";
import { db } from "./index";
import { users } from "./schema";

export function ensureAdmin() {
  const env = adminEnvSchema.safeParse({
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  });
  if (!env.success) return;

  const existing = db
    .select()
    .from(users)
    .where(eq(users.email, env.data.ADMIN_EMAIL))
    .get();
  if (existing) return;

  const now = Date.now();
  db.insert(users)
    .values({
      name: "Administrador",
      email: env.data.ADMIN_EMAIL,
      passwordHash: bcrypt.hashSync(env.data.ADMIN_PASSWORD, 10),
      role: "admin",
      createdAt: now,
      updatedAt: now,
    })
    .run();
}