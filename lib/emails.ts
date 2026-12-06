import "server-only";
import type { MailInput } from "./mail";
import { formatCny, formatDate, formatEur, formatTnd } from "./format";
import type { Locale } from "./constants";
import { COMPANY } from "./company";
import fr from "@/messages/fr.json";

type L = Locale;
const pickL = <T,>(r: Record<L, T>, l: string): T => r[(l as L)] ?? r.zh;

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Sober layout in the site's colours: cream-peach background, warm-white card, a thin
 * Sidi Bou Said blue rule on top, deep-blue serif title. Tables and inline styles only
 * (email clients ignore stylesheets).
 */
function layout(locale: string, title: string, body: string): string {
  const lang = locale === "zh" ? "zh-Hans" : locale;
  return `<!doctype html><html lang="${lang}"><body style="margin:0;background:#FBF1E6;color:#0E2238;font-family:Helvetica,Arial,'PingFang SC','Microsoft YaHei',sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF1E6"><tr><td align="center" style="padding:40px 16px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFBF5;border:1px solid #D6E2EE;border-top:4px solid #0F5BA7">
<tr><td style="padding:28px 40px;border-bottom:1px solid #D6E2EE"><span style="font-family:Georgia,'Songti SC',serif;font-size:26px;color:#0B3D6E">Jasmin Secret</span><span style="font-family:Georgia,'Songti SC',serif;font-size:15px;color:#4B6584;margin-left:10px">茉莉秘境</span></td></tr>
<tr><td style="padding:36px 40px"><h1 style="font-family:Georgia,'Songti SC',serif;font-weight:400;font-size:30px;line-height:1.15;color:#0B3D6E;margin:0 0 24px">${escape(title)}</h1>${body}</td></tr>
<tr><td style="padding:24px 40px;border-top:1px solid #D6E2EE;font-size:12px;line-height:1.6;color:#4B6584">${escape([COMPANY.name, COMPANY.address, COMPANY.email, COMPANY.phone].filter(Boolean).join(" · "))}</td></tr>
</table></td></tr></table></body></html>`;
}

const paragraph = (text: string) => `<p style="font-size:15px;line-height:1.7;margin:0 0 16px">${escape(text).replace(/\r?\n/g, "<br>")}</p>`;
const quote = (text: string) =>
  `<div style="margin:0 0 24px;padding:16px 20px;border-left:3px solid #0F5BA7;background:#FBF1E6;font-size:14px;line-height:1.7">${escape(text).replace(/\r?\n/g, "<br>")}</div>`;
const button = (href: string, label: string) =>
  `<p style="margin:8px 0 24px"><a href="${escape(href)}" style="display:inline-block;background:#0B3D6E;color:#FFFBF5;text-decoration:none;padding:14px 24px;font-size:14px;letter-spacing:.06em">${escape(label)}</a></p>`;

const row = (label: string, value: string) =>
  `<tr><td style="padding:8px 0;color:#4B6584;font-size:14px;border-bottom:1px solid #D6E2EE">${escape(label)}</td><td style="padding:8px 0;font-size:14px;text-align:right;border-bottom:1px solid #D6E2EE">${escape(value)}</td></tr>`;

const COPY = {
  subject: { zh: "预订确认", fr: "Confirmation de réservation", en: "Booking confirmation" },
  title: { zh: "您的旅行已确认", fr: "Votre voyage est confirmé", en: "Your journey is confirmed" },
  intro: {
    zh: (name: string) => `${name}，您好：感谢您的预订。您的专属顾问将在 24 小时内通过邮件或微信与您联系。`,
    fr: (name: string) => `Bonjour ${name}, merci pour votre réservation. Votre conseillère vous contactera sous 24 heures par email ou WeChat.`,
    en: (name: string) => `Hello ${name}, thank you for your booking. Your travel adviser will contact you within 24 hours by email or WeChat.`,
  },
  reference: { zh: "订单号", fr: "Référence", en: "Reference" },
  tour: { zh: "线路", fr: "Circuit", en: "Journey" },
  departure: { zh: "出发日期", fr: "Départ", en: "Departure" },
  travelers: { zh: "旅客人数", fr: "Voyageurs", en: "Travellers" },
  method: { zh: "付款方式", fr: "Paiement", en: "Payment" },
  total: { zh: "总价", fr: "Total", en: "Total" },
  approx: { zh: "约", fr: "soit env.", en: "approx." },
  charged: { zh: "实际扣款", fr: "Montant débité", en: "Amount charged" },
} as const;

const METHOD: Record<string, Record<L, string>> = {
  WECHAT: { zh: "微信支付", fr: "WeChat Pay", en: "WeChat Pay" },
  ALIPAY: { zh: "支付宝", fr: "Alipay", en: "Alipay" },
  UNIONPAY: { zh: "银联", fr: "UnionPay", en: "UnionPay" },
  CARD: { zh: "银行卡", fr: "Carte bancaire", en: "Card" },
  KONNECT: { zh: "Konnect 在线支付", fr: "Paiement en ligne Konnect", en: "Konnect online payment" },
};

export function bookingConfirmationEmail(input: {
  locale: string;
  to: string;
  name: string;
  reference: string;
  tourTitle: string;
  startDate: Date;
  travelers: number;
  totalEur: number;
  method: string;
  /** Konnect payments: the amount charged in dinars (millimes). */
  totalTnd?: number;
}): MailInput {
  const l = input.locale;
  const title = pickL(COPY.title, l);
  const total = `${formatEur(input.totalEur, l)} (${pickL(COPY.approx, l)} ${formatCny(input.totalEur, l)})`;
  const rows = [
    row(pickL(COPY.reference, l), input.reference),
    row(pickL(COPY.tour, l), input.tourTitle),
    row(pickL(COPY.departure, l), formatDate(input.startDate, l)),
    row(pickL(COPY.travelers, l), String(input.travelers)),
    row(pickL(COPY.method, l), pickL(METHOD[input.method] ?? METHOD.CARD, l)),
    row(pickL(COPY.total, l), total),
    input.totalTnd ? row(pickL(COPY.charged, l), formatTnd(input.totalTnd, l)) : "",
  ].join("");
  const intro = pickL(COPY.intro, l)(input.name);
  const html = layout(
    l,
    title,
    `${paragraph(intro)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>`,
  );
  const text = [
    title,
    "",
    intro,
    "",
    `${pickL(COPY.reference, l)}: ${input.reference}`,
    `${pickL(COPY.tour, l)}: ${input.tourTitle}`,
    `${pickL(COPY.departure, l)}: ${formatDate(input.startDate, l)}`,
    `${pickL(COPY.travelers, l)}: ${input.travelers}`,
    `${pickL(COPY.total, l)}: ${total}`,
    ...(input.totalTnd ? [`${pickL(COPY.charged, l)}: ${formatTnd(input.totalTnd, l)}`] : []),
  ].join("\n");
  return { to: input.to, subject: `${pickL(COPY.subject, l)} ${input.reference} · Jasmin Secret`, html, text };
}

const ACK = {
  subject: { zh: "我们已收到您的定制需求", fr: "Nous avons bien reçu votre demande", en: "We have received your request" },
  body: {
    zh: (name: string) => `${name}，您好：谢谢您的信任。我们会在 48 小时内用中文回复您，并附上详细行程与报价。`,
    fr: (name: string) => `Bonjour ${name}, merci de votre confiance. Nous vous répondons sous 48 heures avec un itinéraire détaillé et un prix.`,
    en: (name: string) => `Hello ${name}, thank you. We will reply within 48 hours with a detailed itinerary and a price.`,
  },
} as const;

export function bespokeAckEmail(input: { locale: string; to: string; name: string }): MailInput {
  const l = input.locale;
  const subject = pickL(ACK.subject, l);
  const body = pickL(ACK.body, l)(input.name);
  return {
    to: input.to,
    subject: `${subject} · Jasmin Secret`,
    text: `${subject}\n\n${body}`,
    html: layout(l, subject, paragraph(body)),
  };
}

const CONTACT_ACK = {
  subject: { zh: "我们已收到您的留言", fr: "Nous avons bien reçu votre message", en: "We have received your message" },
  body: {
    zh: (name: string) => `${name}，您好：感谢您的来信。我们会在 24 个工作小时内回复您。以下是您留言的副本。`,
    fr: (name: string) => `Bonjour ${name}, merci pour votre message. Nous vous répondons sous 24 heures ouvrées. En voici une copie.`,
    en: (name: string) => `Hello ${name}, thank you for your message. We will reply within 24 business hours. Here is a copy.`,
  },
  reply: {
    zh: "如需补充信息，直接回复本邮件即可。",
    fr: "Pour ajouter une précision, il suffit de répondre à cet email.",
    en: "To add anything, simply reply to this email.",
  },
} as const;

/** Acknowledgement to the visitor who used the contact form, in their language, with a copy of the message. */
export function contactAckEmail(input: { locale: string; to: string; name: string; subject: string; message: string }): MailInput {
  const l = input.locale;
  const subject = pickL(CONTACT_ACK.subject, l);
  const body = pickL(CONTACT_ACK.body, l)(input.name);
  const reply = pickL(CONTACT_ACK.reply, l);
  return {
    to: input.to,
    subject: `${subject} · Jasmin Secret`,
    text: `${subject}\n\n${body}\n\n${input.subject}\n${input.message}\n\n${reply}`,
    html: layout(l, subject, `${paragraph(body)}${quote(`${input.subject}\n\n${input.message}`)}<p style="font-size:13px;color:#4B6584;margin:0">${escape(reply)}</p>`),
  };
}

const REPLY = {
  subject: { zh: "回复：", fr: "Réponse : ", en: "Re: " },
} as const;

/** Reply sent from the back office to a bespoke request or a contact message. */
export function replyEmail(input: { locale: string; to: string; subject: string; message: string }): MailInput {
  const l = input.locale;
  const subject = `${pickL(REPLY.subject, l)}${input.subject}`;
  const paragraphs = input.message.split(/\r?\n\s*\r?\n/).map(paragraph).join("");
  return { to: input.to, subject: `${subject} · Jasmin Secret`, text: input.message, html: layout(l, input.subject, paragraphs) };
}

const RESET = {
  subject: { zh: "重设密码", fr: "Réinitialiser votre mot de passe", en: "Reset your password" },
  body: {
    zh: (name: string) => `${name}，您好：我们收到了重设您茉莉秘境账户密码的请求。请点击下方按钮设置新密码。该链接在一小时内有效，且只能使用一次。`,
    fr: (name: string) => `Bonjour ${name}, nous avons reçu une demande de réinitialisation du mot de passe de votre compte Jasmin Secret. Le bouton ci-dessous vous permet d’en choisir un nouveau. Le lien est valable une heure et ne sert qu’une fois.`,
    en: (name: string) => `Hello ${name}, we received a request to reset the password of your Jasmin Secret account. Use the button below to choose a new one. The link is valid for one hour and works only once.`,
  },
  cta: { zh: "设置新密码", fr: "Choisir un nouveau mot de passe", en: "Choose a new password" },
  ignore: {
    zh: "如果这不是您本人的操作，请忽略本邮件，您的密码不会改变。",
    fr: "Si vous n’êtes pas à l’origine de cette demande, ignorez cet email : votre mot de passe ne change pas.",
    en: "If you did not ask for this, ignore this email: your password stays the same.",
  },
} as const;

/** Link to choose a new password (see lib/password-reset.ts). */
export function passwordResetEmail(input: { locale: string; to: string; name: string; url: string }): MailInput {
  const l = input.locale;
  const subject = pickL(RESET.subject, l);
  const body = pickL(RESET.body, l)(input.name);
  const cta = pickL(RESET.cta, l);
  const ignore = pickL(RESET.ignore, l);
  const url = escape(input.url);
  return {
    to: input.to,
    subject: `${subject} · Jasmin Secret`,
    text: `${subject}\n\n${body}\n\n${cta} : ${input.url}\n\n${ignore}`,
    html: layout(
      l,
      subject,
      paragraph(body) +
        button(input.url, cta) +
        `<p style="font-size:13px;line-height:1.6;color:#4B6584;margin:0 0 8px">${url}</p>` +
        `<p style="font-size:13px;line-height:1.6;color:#4B6584;margin:0">${escape(ignore)}</p>`,
    ),
  };
}

const VERIFY = {
  subject: { zh: "请确认您的邮箱", fr: "Confirmez votre adresse email", en: "Confirm your email address" },
  body: {
    zh: (name: string) => `${name}，您好：欢迎来到茉莉秘境。请点击下方按钮确认您的邮箱，之后即可登录。该链接在 24 小时内有效。`,
    fr: (name: string) => `Bonjour ${name}, bienvenue chez Jasmin Secret. Confirmez votre adresse avec le bouton ci-dessous pour pouvoir vous connecter. Le lien est valable 24 heures.`,
    en: (name: string) => `Hello ${name}, welcome to Jasmin Secret. Confirm your address with the button below to be able to sign in. The link is valid for 24 hours.`,
  },
  cta: { zh: "确认邮箱", fr: "Confirmer mon adresse", en: "Confirm my address" },
  ignore: {
    zh: "如果您没有注册茉莉秘境账户，请忽略本邮件。",
    fr: "Si vous n’avez pas créé de compte Jasmin Secret, ignorez cet email.",
    en: "If you did not create a Jasmin Secret account, ignore this email.",
  },
} as const;

/** Sign-up: link that confirms the address (see lib/email-verification.ts). */
export function verifyEmailEmail(input: { locale: string; to: string; name: string; url: string }): MailInput {
  const l = input.locale;
  const subject = pickL(VERIFY.subject, l);
  const body = pickL(VERIFY.body, l)(input.name);
  const cta = pickL(VERIFY.cta, l);
  const ignore = pickL(VERIFY.ignore, l);
  return {
    to: input.to,
    subject: `${subject} · Jasmin Secret`,
    text: `${subject}

${body}

${cta} : ${input.url}

${ignore}`,
    html: layout(
      l,
      subject,
      paragraph(body) +
        button(input.url, cta) +
        `<p style="font-size:13px;line-height:1.6;color:#4B6584;margin:0 0 8px;word-break:break-all">${escape(input.url)}</p>` +
        `<p style="font-size:13px;line-height:1.6;color:#4B6584;margin:0">${escape(ignore)}</p>`,
    ),
  };
}

/* ------------------------------------------------------------------ */
/* Notifications to the agency inbox (AGENCY_INBOX), in French.        */
/* replyTo is the client: answering the notification writes to them.  */
/* ------------------------------------------------------------------ */

type Field = [label: string, value: string | number | null | undefined];

function agencyEmail(input: { subject: string; title: string; intro: string; fields: Field[]; message?: string | null; adminUrl: string; replyTo: string; to: string }): MailInput {
  const fields = input.fields.filter(([, v]) => v !== null && v !== undefined && v !== "");
  const rows = fields.map(([k, v]) => row(k, String(v))).join("");
  const html = layout(
    "fr",
    input.title,
    paragraph(input.intro) +
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px">${rows}</table>` +
      (input.message ? quote(input.message) : "") +
      button(input.adminUrl, "Ouvrir dans l’administration") +
      `<p style="font-size:13px;color:#4B6584;margin:0">Répondre à cet email écrit directement au client (${escape(input.replyTo)}).</p>`,
  );
  const text = [
    input.title,
    "",
    input.intro,
    "",
    ...fields.map(([k, v]) => `${k} : ${v}`),
    ...(input.message ? ["", input.message] : []),
    "",
    `Administration : ${input.adminUrl}`,
  ].join("\n");
  return { to: input.to, subject: input.subject, replyTo: input.replyTo, html, text };
}

const LANG_FR: Record<string, string> = { zh: "chinois", fr: "français", en: "anglais" };
const label = (dict: Record<string, string>, key: string) => dict[key] ?? key;

export function agencyContactEmail(input: {
  to: string;
  adminUrl: string;
  name: string;
  email: string;
  wechatId?: string | null;
  subject: string;
  message: string;
  locale: string;
}): MailInput {
  return agencyEmail({
    to: input.to,
    replyTo: input.email,
    adminUrl: input.adminUrl,
    subject: `[Jasmin Secret] Nouveau message – ${input.name}`,
    title: "Nouveau message de contact",
    intro: `${input.name} a écrit depuis le formulaire de contact.`,
    fields: [
      ["Nom", input.name],
      ["Email", input.email],
      ["WeChat", input.wechatId],
      ["Langue", label(LANG_FR, input.locale)],
      ["Sujet", input.subject],
    ],
    message: input.message,
  });
}

export function agencyBespokeEmail(input: {
  to: string;
  adminUrl: string;
  name: string;
  email: string;
  phone?: string | null;
  wechatId?: string | null;
  startDate?: Date | null;
  endDate?: Date | null;
  flexibleDates: boolean;
  adults: number;
  children: number;
  interests: string[];
  budget: string;
  guideLanguage: string;
  message?: string | null;
  locale: string;
  signedIn: boolean;
}): MailInput {
  const dates =
    input.flexibleDates || !input.startDate ? "Dates souples" : `${formatDate(input.startDate, "fr")} → ${input.endDate ? formatDate(input.endDate, "fr") : "?"}`;
  return agencyEmail({
    to: input.to,
    replyTo: input.email,
    adminUrl: input.adminUrl,
    subject: `[Jasmin Secret] Nouvelle demande sur-mesure – ${input.name}`,
    title: "Nouvelle demande sur-mesure",
    intro: `${input.name} a envoyé une demande de voyage sur-mesure${input.signedIn ? " depuis son compte" : ""}.`,
    fields: [
      ["Nom", input.name],
      ["Email", input.email],
      ["Téléphone", input.phone],
      ["WeChat", input.wechatId],
      ["Langue", label(LANG_FR, input.locale)],
      ["Dates", dates],
      ["Voyageurs", `${input.adults} adulte(s), ${input.children} enfant(s)`],
      ["Envies", input.interests.map((i) => label(fr.interests, i)).join(", ")],
      ["Budget par personne", label(fr.budgets, input.budget)],
      ["Guide", label(fr.guideLanguages, input.guideLanguage)],
    ],
    message: input.message,
  });
}

export function agencyBookingEmail(input: {
  to: string;
  adminUrl: string;
  name: string;
  email: string;
  phone?: string | null;
  wechatId?: string | null;
  reference: string;
  tourTitle: string;
  startDate: Date;
  travelers: number;
  options: string[];
  totalEur: number;
  totalTnd?: number;
  method: string;
  notes?: string | null;
  locale: string;
}): MailInput {
  return agencyEmail({
    to: input.to,
    replyTo: input.email,
    adminUrl: input.adminUrl,
    subject: `[Jasmin Secret] Nouvelle réservation ${input.reference} – ${input.name}`,
    title: `Réservation confirmée ${input.reference}`,
    intro: `${input.name} a réglé sa réservation : elle est confirmée.`,
    fields: [
      ["Référence", input.reference],
      ["Circuit", input.tourTitle],
      ["Départ", formatDate(input.startDate, "fr")],
      ["Voyageurs", input.travelers],
      ["Options", input.options.join(", ")],
      ["Total", formatEur(input.totalEur, "fr")],
      ["Débité via Konnect", input.totalTnd ? formatTnd(input.totalTnd, "fr") : null],
      ["Paiement", pickL(METHOD[input.method] ?? METHOD.CARD, "fr")],
      ["Client", input.name],
      ["Email", input.email],
      ["Téléphone", input.phone],
      ["WeChat", input.wechatId],
      ["Langue", label(LANG_FR, input.locale)],
    ],
    message: input.notes,
  });
}

const CARNET_MAIL = {
  subject: { zh: "您的旅行手册", fr: "Votre carnet de voyage", en: "Your travel notebook" },
  body: {
    zh: (name: string, tour: string) => `${name}，您好：随信附上「${tour}」的旅行手册（PDF），包含逐日行程与实用信息。如有任何问题，直接回复本邮件即可。`,
    fr: (name: string, tour: string) => `Bonjour ${name}, vous trouverez en pièce jointe le carnet de voyage de « ${tour} » (PDF) : le programme jour par jour et les informations pratiques. Pour toute question, répondez simplement à cet email.`,
    en: (name: string, tour: string) => `Hello ${name}, please find attached the travel notebook for “${tour}” (PDF): the day-by-day programme and practical information. For any question, simply reply to this email.`,
  },
} as const;

/** The travel notebook, sent to the client once the administrator has read it (lib/actions/carnet.ts). */
export function carnetEmail(input: { locale: string; to: string; name: string; tour: string; filename: string; pdf: Buffer }): MailInput {
  const l = input.locale;
  const subject = pickL(CARNET_MAIL.subject, l);
  const body = pickL(CARNET_MAIL.body, l)(input.name, input.tour);
  return {
    to: input.to,
    subject: `${subject} · ${input.tour}`,
    text: `${subject}

${body}`,
    html: layout(l, subject, paragraph(body)),
    attachments: [{ filename: input.filename, content: input.pdf, contentType: "application/pdf" }],
  };
}

/** Admin sign-in code (second factor by email). The back office is in French. */
export function adminLoginCodeEmail(input: { to: string; name: string; code: string; minutes: number }): MailInput {
  const subject = "Votre code de connexion";
  const intro = `Bonjour ${input.name}, voici votre code pour accéder à l’administration de Jasmin Secret.`;
  const validity = `Ce code est valable ${input.minutes} minutes et ne peut servir qu’une fois.`;
  const warning = "Si ce n’est pas vous, changez votre mot de passe.";
  return {
    to: input.to,
    subject: `${subject} · Jasmin Secret`,
    text: `${subject}\n\n${intro}\n\nCode : ${input.code}\n\n${validity}\n\n${warning}`,
    html: layout(
      "fr",
      subject,
      paragraph(intro) +
        `<p style="margin:8px 0 24px;padding:20px 0;text-align:center;border:1px solid #D6E2EE;background:#FBF1E6;font-family:'Courier New',monospace;font-size:34px;letter-spacing:.35em;color:#0B3D6E">${escape(input.code)}</p>` +
        `<p style="font-size:14px;line-height:1.7;margin:0 0 12px">${escape(validity)}</p>` +
        `<p style="font-size:13px;line-height:1.6;color:#4B6584;margin:0">${escape(warning)}</p>`,
    ),
  };
}

/** Invitation to join the admin team (French only: the back office is in French). The link is valid 48 hours and works once. */
export function adminInvitationEmail(input: { to: string; inviter: string; url: string; hours: number }): MailInput {
  const subject = "Invitation à rejoindre l’équipe";
  const intro = `${input.inviter} vous invite à rejoindre l’équipe d’administration de Jasmin Secret. Créez votre mot de passe avec le bouton ci-dessous, puis configurez la double authentification à votre première connexion.`;
  const validity = `Le lien est valable ${input.hours} heures et ne peut servir qu’une fois.`;
  const ignore = "Si vous n’attendiez pas cette invitation, ignorez cet email : aucun compte n’est créé sans ce lien.";
  return {
    to: input.to,
    subject: `${subject} · Jasmin Secret`,
    text: `${subject}\n\n${intro}\n\nCréer mon mot de passe : ${input.url}\n\n${validity}\n\n${ignore}`,
    html: layout(
      "fr",
      subject,
      paragraph(intro) +
        button(input.url, "Créer mon mot de passe") +
        `<p style="font-size:13px;line-height:1.6;color:#4B6584;margin:0 0 8px">${escape(input.url)}</p>` +
        `<p style="font-size:14px;line-height:1.7;margin:0 0 12px">${escape(validity)}</p>` +
        `<p style="font-size:13px;line-height:1.6;color:#4B6584;margin:0">${escape(ignore)}</p>`,
    ),
  };
}
