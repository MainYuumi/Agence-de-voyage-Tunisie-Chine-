import type { DefaultSession } from "next-auth";
import type { Role } from "@/lib/constants";

declare module "next-auth" {
  interface User {
    role?: Role;
    /** « Se souvenir de moi » at sign-in. */
    remember?: boolean;
  }
  interface Session {
    user: {
      id: string;
      role: Role;
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: Role;
    remember?: boolean;
    signedInAt?: number;
  }
}
