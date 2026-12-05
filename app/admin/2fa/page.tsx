import type { Metadata } from "next";
import QRCode from "qrcode";
import { signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { requireAdminPasswordStep } from "@/lib/admin";
import { hasActiveLoginCode, secondsUntilNextSend, sendLoginCode } from "@/lib/admin-otp";
import { decryptSecret, encryptSecret, generateTotpSecret, otpauthUri } from "@/lib/totp";
import { EmailCodeVerify, TwoFactorSetup, TwoFactorVerify } from "@/components/admin/TwoFactor";

export const metadata: Metadata = { title: "Double authentification" };

/**
 * Second step of an admin sign-in, outside the admin space (which requires it).
 * Email method (default): a code is sent to the admin's address. Authenticator method (ADMIN_2FA_METHOD=totp):
 * first time, the secret is created and shown as a QR code for the authenticator app.
 */
export default async function TwoFactorPage() {
  const { session, mode } = await requireAdminPasswordStep();

  async function logout() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  // Email method: the code goes out as soon as the password step is done (here, on arrival). Nothing is sent again
  // while a valid code is waiting; the one-per-minute and five-per-hour limits apply either way.
  let email: { masked: string; resendIn: number } | null = null;
  if (mode === "email") {
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, email: true, name: true } });
    if (user) {
      if (!(await hasActiveLoginCode(user.id))) await sendLoginCode(user, "login");
      const [name, domain] = user.email.split("@");
      email = { masked: `${name.slice(0, 1)}${"*".repeat(Math.max(2, name.length - 1))}@${domain}`, resendIn: await secondsUntilNextSend(user.id) };
    }
  }

  let setup: { qr: string; secret: string } | null = null;
  if (mode === "setup") {
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { totpSecret: true, email: true } });
    // Same secret on every reload until the setup is confirmed.
    let secret = user?.totpSecret ? decryptSecret(user.totpSecret) : null;
    if (!secret) {
      secret = generateTotpSecret();
      await prisma.user.update({ where: { id: session.user.id }, data: { totpSecret: encryptSecret(secret) } });
    }
    const svg = await QRCode.toString(otpauthUri(secret, user?.email ?? session.user.email ?? ""), {
      type: "svg",
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#0B3D6E", light: "#FFFFFF" },
    });
    setup = { qr: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`, secret };
  }

  return (
    <main id="admin-main" className="flex min-h-screen items-start justify-center px-5 py-16">
      <div className="w-full max-w-lg border border-rule bg-surface p-8 md:p-10">
        <p className="caption">Jasmin Secret · Administration</p>
        <h1 className="mt-3 font-serif text-4xl leading-tight">Double authentification</h1>
        {email ? (
          <EmailCodeVerify maskedEmail={email.masked} resendIn={email.resendIn} />
        ) : setup ? (
          <TwoFactorSetup qr={setup.qr} secret={setup.secret} />
        ) : (
          <TwoFactorVerify />
        )}
        <form action={logout} className="mt-8 border-t border-rule pt-6 text-sm">
          <button type="submit" className="link-quiet">
            Se déconnecter
          </button>
        </form>
      </div>
    </main>
  );
}
