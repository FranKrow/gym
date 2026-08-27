import type { Role } from "@/db/schema";

declare module "@auth/core/types" {
  interface User {
    role: Role;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id?: string;
    role?: Role;
  }
}