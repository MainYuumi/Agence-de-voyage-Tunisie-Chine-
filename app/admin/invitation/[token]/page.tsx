import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { hashInviteToken, inviteState } from "@/lib/admin-team";
import { AcceptInvitationForm } from "@/components/admin/AcceptInvitationForm";

export const metadata: Metadata = { title: "Invitation" };

/** Public page (no session): the single-use link received by email. */
export default async function InvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const row = token.length >= 20 && token.length <= 80 ? await prisma.adminInvitation.findUnique({ where: { tokenHash: hashInviteToken(token) } }) : null;
  const valid = row && inviteState(row) === "valid";
  return (
    <main id="main" className="flex min-h-screen items-center justify-center bg-peche p-4">
      <div className="w-full max-w-md border border-blue-deep bg-surface p-8 shadow-sm">
        <p className="eyebrow">Administration</p>
        {valid ? (
          <>
            <h1 className="mt-3 font-serif text-3xl">Rejoindre l’équipe</h1>
            <p className="mt-2 text-sm text-muted">
              Invitation pour <strong className="break-all">{row.email}</strong>. Choisissez votre nom et votre mot de passe ; la double authentification se configure à la première connexion.
            </p>
            <AcceptInvitationForm token={token} />
          </>
        ) : (
          <>
            <h1 className="mt-3 font-serif text-3xl">Invitation invalide</h1>
            <p className="mt-2 text-sm text-muted">Ce lien a expiré, a déjà été utilisé ou a été annulé. Demandez une nouvelle invitation à un administrateur.</p>
          </>
        )}
      </div>
    </main>
  );
}
