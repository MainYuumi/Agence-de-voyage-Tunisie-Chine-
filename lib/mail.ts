import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

/**
 * Outgoing mail. Without SMTP_* variables, an Ethereal test account is created
 * on first use and every message's preview URL is printed to the server console.
 * Mail failures are logged and never break the user's action.
 */
const globalForMail = globalThis as unknown as { mailer?: Promise<Transporter> };

async function createTransport(): Promise<Transporter> {
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  }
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

export type MailInput = { to: string; subject: string; text: string; html: string };

export async function sendMail(mail: MailInput): Promise<{ ok: boolean; previewUrl?: string }> {
  try {
    const transport = await getTransport();
    const info = await transport.sendMail({
      from: '"Jasmin Secret · 茉莉秘境" <bonjour@jasminsecret.tn>',
      ...mail,
    });
    const previewUrl = nodemailer.getTestMessageUrl(info) || undefined;
    console.log(`[mail] "${mail.subject}" -> ${mail.to}${previewUrl ? `\n[mail] Preview: ${previewUrl}` : ""}`);
    return { ok: true, previewUrl };
  } catch (err) {
    console.error("[mail] Sending failed:", err instanceof Error ? err.message : err);
    return { ok: false };
  }
}
