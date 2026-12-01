import "server-only";
import type { MailInput } from "./mail";
import { formatCny, formatDate, formatEur } from "./format";
import type { Locale } from "./constants";

type L = Locale;
const pickL = <T,>(r: Record<L, T>, l: string): T => r[(l as L)] ?? r.zh;

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function layout(locale: string, title: string, body: string): string {
  const lang = locale === "zh" ? "zh-Hans" : locale;
  return `<!doctype html><html lang="${lang}"><body style="margin:0;background:#FBFCFD;color:#0E2238;font-family:Helvetica,Arial,'PingFang SC','Microsoft YaHei',sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:40px 16px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#F1F5F9;border:1px solid #D6E2EE">
<tr><td style="padding:32px 40px;border-bottom:1px solid #D6E2EE"><span style="font-family:Georgia,'Songti SC',serif;font-size:26px">Jasmin Secret</span><span style="font-family:Georgia,'Songti SC',serif;font-size:15px;color:#4B6584;margin-left:10px">茉莉秘境</span></td></tr>
<tr><td style="padding:36px 40px"><h1 style="font-family:Georgia,'Songti SC',serif;font-weight:400;font-size:30px;line-height:1.15;margin:0 0 24px">${escape(title)}</h1>${body}</td></tr>
<tr><td style="padding:24px 40px;border-top:1px solid #D6E2EE;font-size:12px;color:#4B6584">Avenue Habib Bourguiba, 5000 Monastir · bonjour@jasminsecret.tn · WeChat JasminSecretTN</td></tr>
</table></td></tr></table></body></html>`;
}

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
  demo: {
    zh: "演示项目：此付款为模拟付款，未产生任何实际扣款。",
    fr: "Projet de démonstration : ce paiement est simulé, aucun montant n’a été prélevé.",
    en: "Demo project: this payment is simulated and nothing was charged.",
  },
} as const;

const METHOD: Record<string, Record<L, string>> = {
  WECHAT: { zh: "微信支付", fr: "WeChat Pay", en: "WeChat Pay" },
  ALIPAY: { zh: "支付宝", fr: "Alipay", en: "Alipay" },
  UNIONPAY: { zh: "银联", fr: "UnionPay", en: "UnionPay" },
  CARD: { zh: "银行卡", fr: "Carte bancaire", en: "Card" },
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
  ].join("");
  const intro = pickL(COPY.intro, l)(input.name);
  const html = layout(
    l,
    title,
    `<p style="font-size:15px;line-height:1.7;margin:0 0 24px">${escape(intro)}</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table><p style="font-size:12px;color:#4B6584;margin:24px 0 0">${escape(pickL(COPY.demo, l))}</p>`,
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
    "",
    pickL(COPY.demo, l),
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
    html: layout(l, subject, `<p style="font-size:15px;line-height:1.7;margin:0">${escape(body)}</p>`),
  };
}

const REPLY = {
  subject: { zh: "回复：", fr: "Réponse : ", en: "Re: " },
} as const;

/** Reply sent from the back office to a bespoke request or a contact message. */
export function replyEmail(input: { locale: string; to: string; subject: string; message: string }): MailInput {
  const l = input.locale;
  const subject = `${pickL(REPLY.subject, l)}${input.subject}`;
  const paragraphs = input.message
    .split(/\r?\n\s*\r?\n/)
    .map((p) => `<p style="font-size:15px;line-height:1.7;margin:0 0 16px">${escape(p).replace(/\r?\n/g, "<br>")}</p>`)
    .join("");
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
      `<p style="font-size:15px;line-height:1.7;margin:0 0 24px">${escape(body)}</p>` +
        `<p style="margin:0 0 24px"><a href="${url}" style="display:inline-block;background:#0B3D6E;color:#FBFCFD;text-decoration:none;padding:14px 24px;font-size:14px;letter-spacing:.08em">${escape(cta)}</a></p>` +
        `<p style="font-size:13px;line-height:1.6;color:#4B6584;margin:0 0 8px">${url}</p>` +
        `<p style="font-size:13px;line-height:1.6;color:#4B6584;margin:0">${escape(ignore)}</p>`,
    ),
  };
}
