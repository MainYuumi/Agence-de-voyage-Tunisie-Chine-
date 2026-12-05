import { createHmac } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";
import { expect, type Page } from "@playwright/test";
import { OUTBOX } from "./constants";

export { KONNECT_URL, MOCK_URL, OUTBOX, SIMULATED_URL } from "./constants";

export const DEMO_CLIENT = { email: "client@demo.cn", password: "Client1234!" };
export const DEMO_ADMIN = { email: "admin@jasminsecret.tn", password: "Admin1234!" };

if (existsSync(".env")) process.loadEnvFile(".env");

/** The test database, for checks the interface does not show (statuses, amounts in millimes). */
export const db = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL_TEST });

/** Forgets the attempt counters (20 sign-ins per IP per 15 min, lockouts): every journey starts clean. */
export async function resetLimits() {
  await db.rateLimitHit.deleteMany();
}

/** Turnstile (Cloudflare test key) has filled in its token. */
export async function humanCheckDone(page: Page) {
  await page.waitForFunction(() => [...document.querySelectorAll<HTMLInputElement>('input[name="cf-turnstile-response"]')].some((i) => i.value), null, { timeout: 30_000 });
}

/** Sign-in form (French pages unless `path` says otherwise). Returns the alert text, or "" when the page moved on. */
export async function signIn(page: Page, email: string, password: string, path = "/fr/connexion"): Promise<string> {
  await page.goto(path, { waitUntil: "load" });
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await humanCheckDone(page);
  const before = page.url();
  await page.locator('form button[type="submit"]').click();
  // The Next.js route announcer also has role="alert": match the form's message by its text.
  const alert = page.locator("form [role='alert']");
  await Promise.race([page.waitForURL((u) => u.href !== before, { timeout: 30_000 }), alert.first().waitFor({ timeout: 30_000 })]).catch(() => {});
  if (page.url() !== before) {
    await page.waitForLoadState("load");
    return "";
  }
  return (await alert.allTextContents()).join(" ").trim();
}

export type OutboxMail = { to: string; subject: string; text: string; html: string; replyTo: string; from: string; attachments?: { filename: string; contentType: string; bytes: number }[] };

/** Emails written by the servers (MAIL_OUTBOX) that match, oldest first; waits for at least `count`. */
export async function mails(match: (m: OutboxMail) => boolean, count = 1): Promise<OutboxMail[]> {
  let found: OutboxMail[] = [];
  await expect
    .poll(
      () => {
        if (!existsSync(OUTBOX)) return 0;
        found = readdirSync(OUTBOX)
          .sort()
          .map((f) => JSON.parse(readFileSync(join(OUTBOX, f), "utf8")) as OutboxMail)
          .filter(match);
        return found.length;
      },
      { timeout: 20_000 },
    )
    .toBeGreaterThanOrEqual(count);
  return found;
}

const isAdminCode = (m: OutboxMail) => m.to === DEMO_ADMIN.email && m.subject.startsWith("Votre code de connexion");

/** How many admin sign-in code emails the outbox holds now. */
export function adminCodeCount(): number {
  if (!existsSync(OUTBOX)) return 0;
  return readdirSync(OUTBOX).filter((f) => isAdminCode(JSON.parse(readFileSync(join(OUTBOX, f), "utf8")) as OutboxMail)).length;
}

/** The newest admin sign-in code, once the outbox holds more than `before` of them. */
export async function adminCodeAfter(before: number): Promise<string> {
  const sent = await mails(isAdminCode, before + 1);
  const code = /Code : (\d{6})/.exec(sent.at(-1)!.text)?.[1];
  if (!code) throw new Error("no code in the admin sign-in email");
  return code;
}

/** Admin sign-in by the code sent by email (the default second factor): password, then the code from the outbox. */
export async function adminEmailLogin(page: Page) {
  // A code still waiting from an earlier journey would be reused instead of sending a new one.
  await db.adminLoginCode.deleteMany();
  const before = adminCodeCount();
  await signIn(page, DEMO_ADMIN.email, DEMO_ADMIN.password, "/connexion?callbackUrl=/admin");
  await expect(page).toHaveURL(/\/admin\/2fa$/);
  await page.locator("#mfa-code").fill(await adminCodeAfter(before));
  await page.getByRole("button", { name: "Valider" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

/** First link of an email whose path contains `path`, made relative to the site. */
export function linkIn(mail: OutboxMail, path: string): string {
  const m = mail.text.match(new RegExp(`https?://[^\\s]*${path}[^\\s]*`));
  if (!m) throw new Error(`no ${path} link in "${mail.subject}"`);
  const url = new URL(m[0]);
  return url.pathname + url.search;
}

/** TOTP code (RFC 6238, SHA-1, 6 digits, 30 s) for an authenticator secret in base32, like a phone app. */
export function totp(secret: string, now = Date.now()): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const c of secret.replace(/\s/g, "").toUpperCase()) {
    value = (value << 5) | alphabet.indexOf(c);
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(now / 30_000)));
  const h = createHmac("sha1", Buffer.from(bytes)).update(counter).digest();
  const o = h[h.length - 1] & 15;
  return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1_000_000).padStart(6, "0");
}

/** A departure date `days` from today, as the booking form expects it. */
export function dateIn(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
}
