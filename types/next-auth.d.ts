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
      /** Admin only: when the session ends whatever happens (epoch ms). */
      endsAt?: number;
    } & DefaultSession["user"];
    /** Sent to `unstable_update` once the second factor is checked (lib/actions/two-factor.ts). */
    mfaProof?: string;
    /** Sent to `unstable_update` by the open admin page to report activity (lib/actions/admin-session.ts). */
    activityProof?: string;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: Role;
    remember?: boolean;
    signedInAt?: number;
    /** Admin: last activity reported by the browser (epoch ms). */
    lastActiveAt?: number;
    mfaPending?: boolean;
  }
}
