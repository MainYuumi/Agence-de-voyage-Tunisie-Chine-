import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { mailSettings } from "./env";
import { DEMO_MODE } from "./site";

/**
 * Outgoing mail.
 * - SMTP_USER set: real SMTP (Gmail by default: smtp.gmail.com, port 465, SSL).
 * - Otherwise, in demo mode only: an Ethereal test account created on first use; every
 *   message's preview URL is printed to the server console. Outside demo mode the
 *   environment check (lib/env.ts) already refuses to start without SMTP.
 * Replies go to the agency inbox (AGENCY_INBOX) unless the message sets its own replyTo.
 * Failures are logged and returned, never thrown: the visitor's action still succeeds.
 */
const globalForMail = globalThis as unknown as { mailer?: Promise<Transporter> };

async function createTransport(): Promise<Transporter> {
  const { smtp } = mailSettings();
  if (smtp) {
    return nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: { user: smtp.user, pass: smtp.pass },
    });
  }
  if (!DEMO_MODE) throw new Error("SMTP non configuré (SMTP_USER) hors mode démo");
  const account = await nodemailer.createTestAccount();
  console.log(`[mail] Ethereal test account: ${account.user}`);
  return nodemailer.createTransport({
    host: account.smtp.host,
    port: account.smtp.port,
    secure: account.smtp.secure,
    auth: { user: account.user, pass: account.pass },
  });
}

function getTransport(): Promise<Transporter> {
  if (!globalForMail.mailer) {
    globalForMail.mailer = createTransport().catch((err) => {
      globalForMail.mailer = undefined;
      throw err;
    });
  }
  return globalForMail.mailer;
}

export type MailInput = { to: string; subject: string; text: string; html: string; replyTo?: string };

export async function sendMail(mail: MailInput): Promise<{ ok: boolean; previewUrl?: string }> {
  const { from, agencyInbox } = mailSettings();
  try {
    const transport = await getTransport();
    const info = await transport.sendMail({ from, ...mail, replyTo: mail.replyTo ?? agencyInbox });
    const previewUrl = nodemailer.getTestMessageUrl(info) || undefined;
    console.log(`[mail] "${mail.subject}" -> ${mail.to}${previewUrl ? `\n[mail] Preview: ${previewUrl}` : ""}`);
    return { ok: true, previewUrl };
  } catch (err) {
    // The recipient address is personal data: the log keeps only its domain.
    const domain = mail.to.split("@")[1] ?? "?";
    console.error(JSON.stringify({ event: "mail.failed", subject: mail.subject, toDomain: domain, message: err instanceof Error ? err.message : String(err) }));
    return { ok: false };
  }
}
