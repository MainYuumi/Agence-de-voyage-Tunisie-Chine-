import "server-only";
import { cookies } from "next/headers";
import { unstable_update } from "@/auth";

/** Auth.js session cookie, whole or in chunks (`authjs.session-token`, `__Secure-authjs.session-token.0`…). */
const SESSION_COOKIE = /^(__Secure-)?authjs\.session-token(\.\d+)?$/;

/**
 * Auth.js always gives its session cookie the lifetime of the session (30 days). An admin's cookie
 * must end with the browser: this writes it again with the same value and no Expires / Max-Age.
 * To call after every Auth.js step that writes the cookie (sign-in, `unstable_update`) when the user is an admin.
 */
export async function makeSessionCookieTemporary(): Promise<void> {
  const jar = await cookies();
  for (const { name, value } of jar.getAll()) {
    if (!SESSION_COOKIE.test(name)) continue;
    jar.set(name, value, { httpOnly: true, sameSite: "lax", path: "/", secure: name.startsWith("__Secure-") });
  }
}

/** `unstable_update` for an admin session: the cookie stays temporary. */
export async function updateAdminSession(data: Parameters<typeof unstable_update>[0]): Promise<void> {
  await unstable_update(data);
  await makeSessionCookieTemporary();
}
