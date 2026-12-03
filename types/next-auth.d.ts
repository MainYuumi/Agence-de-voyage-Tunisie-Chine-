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
      /** Admin signed in with the password only: the second factor is still to be checked. */
      mfaPending: boolean;
    } & DefaultSession["user"];
    /** Sent to `unstable_update` once the second factor is checked (lib/actions/two-factor.ts). */
    mfaProof?: string;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: Role;
    remember?: boolean;
    signedInAt?: number;
    mfaPending?: boolean;
  }
}
