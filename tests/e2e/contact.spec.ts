import { expect, test } from "@playwright/test";
import { db, humanCheckDone, mails } from "../support/e2e";

test("formulaire de contact : message enregistré, notification à l'agence (Reply-To = client) et accusé de réception", async ({ page }) => {
  const email = `contact.${Date.now()}@example.cn`;
  await page.goto("/fr/contact", { waitUntil: "load" });
  await page.locator('input[name="name"]').fill("Chen Jie");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="subject"]').fill("Voyage de noces en avril");
  await page.locator('textarea[name="message"]').fill("Bonjour, nous aimerions un circuit calme dans le Sud, avec un guide mandarinophone.");
  await humanCheckDone(page);
  await page.locator('form button[type="submit"]').click();
  await expect(page.getByText("Message envoyé")).toBeVisible();

  const saved = await db.contactMessage.findFirst({ where: { email } });
  expect(saved?.subject).toBe("Voyage de noces en avril");

  const [agency] = await mails((m) => m.subject.startsWith("[Jasmin Secret] Nouveau message") && m.replyTo === email);
  expect(agency.text).toContain("guide mandarinophone");
  expect(agency.text).toContain(`/admin/messages#m-${saved?.id}`);
  const [ack] = await mails((m) => m.to === email);
  expect(ack.replyTo).not.toBe(email);
});

test("formulaire de contact : champs obligatoires vérifiés avant l'envoi", async ({ page }) => {
  await page.goto("/fr/contact", { waitUntil: "load" });
  await page.locator('form button[type="submit"]').click();
  await expect(page.locator("form [role='alert']").first()).toBeVisible();
});
