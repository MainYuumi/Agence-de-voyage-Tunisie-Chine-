import type { Metadata } from "next";
import QRCode from "qrcode";
import { signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { requireAdminPasswordStep } from "@/lib/admin";
import { decryptSecret, encryptSecret, generateTotpSecret, otpauthUri } from "@/lib/totp";
import { TwoFactorSetup, TwoFactorVerify } from "@/components/admin/TwoFactor";

export const metadata: Metadata = { title: "Double authentification" };

/**
 * Second step of an admin sign-in, outside the admin space (which requires it).
 * First time: the secret is created and shown as a QR code for the authenticator app.
 */
export default async function TwoFactorPage() {
  const { session, mode } = await requireAdminPasswordStep();

  async function logout() {
    "use server";
    await signOut({ redirectTo: "/" });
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
        {setup ? (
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
