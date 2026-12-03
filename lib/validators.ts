import { z } from "zod";
import { BUDGETS, GUIDE_LANGUAGES, INTERESTS, LOCALES, MAX_TRAVELERS, PAYMENT_METHODS } from "./constants";

/**
 * Shared zod schemas. Error messages are keys of the `validation` message
 * namespace, so the same schema works on the client (translated) and the server.
 */

const email = z.string().trim().toLowerCase().min(1, "required").email("email").max(160, "tooLong");
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, "tooLong")
    .optional()
    .transform((v) => (v ? v : undefined));

export const passwordSchema = z
  .string()
  .min(8, "passwordWeak")
  .max(100, "tooLong")
  .regex(/[A-Z]/, "passwordWeak")
  .regex(/[0-9]/, "passwordWeak");

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "required").max(100, "tooLong"),
  /** Unchecked: the session ends after 12 hours instead of 30 days. */
  remember: z.boolean().optional(),
});
export type SignInInput = z.infer<typeof signInSchema>;

export const signUpSchema = z
  .object({
    name: z.string().trim().min(1, "required").max(80, "tooLong"),
    email,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "required"),
    acceptTerms: z.boolean().refine((v) => v === true, "termsPrivacy"),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "passwordMismatch" });
export type SignUpInput = z.infer<typeof signUpSchema>;

export const forgotPasswordSchema = z.object({ email });
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    token: z.string().min(20, "invalidToken").max(600, "invalidToken"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "required"),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "passwordMismatch" });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "required");
const flag = z
  .union([z.literal("1"), z.literal("true"), z.literal(""), z.boolean()])
  .optional()
  .transform((v) => v === true || v === "1" || v === "true");

/** Query string of /reservation, and payload of the createBooking action. */
export const bookingRequestSchema = z.object({
  tour: z.string().trim().min(1).max(120),
  date: isoDate,
  travelers: z.coerce.number().int().min(1, "min").max(MAX_TRAVELERS, "max"),
  guide: flag,
  singles: z.coerce.number().int().min(0).max(MAX_TRAVELERS).optional().default(0),
  transfer: flag,
  cuisine: flag,
});
export type BookingRequest = z.infer<typeof bookingRequestSchema>;

export const createBookingSchema = bookingRequestSchema.extend({
  notes: optionalText(1000),
  acceptTerms: z.literal(true, { error: "terms" }),
});
export type CreateBookingInput = z.input<typeof createBookingSchema>;

export const paymentSchema = z.object({
  reference: z.string().regex(/^JS-\d{4}-[A-Z0-9]{6}$/),
  method: z.enum(PAYMENT_METHODS),
});

export const contactSchema = z.object({
  name: z.string().trim().min(1, "required").max(80, "tooLong"),
  email,
  wechatId: optionalText(60),
  subject: z.string().trim().min(1, "required").max(140, "tooLong"),
  message: z.string().trim().min(10, "tooShort").max(4000, "tooLong"),
});
export type ContactInput = z.infer<typeof contactSchema>;
/** What the form holds before zod's transforms (optional fields may be absent). */
export type ContactFormValues = z.input<typeof contactSchema>;

export const bespokeSchema = z
  .object({
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    flexibleDates: z.boolean(),
    adults: z.coerce.number().int().min(1, "min").max(MAX_TRAVELERS, "max"),
    children: z.coerce.number().int().min(0, "min").max(MAX_TRAVELERS, "max"),
    interests: z.array(z.enum(INTERESTS)).min(1, "interests"),
    budget: z.enum(BUDGETS, { error: "required" }),
    guideLanguage: z.enum(GUIDE_LANGUAGES, { error: "required" }),
    message: optionalText(2000),
    name: z.string().trim().min(1, "required").max(80, "tooLong"),
    email,
    phone: optionalText(40),
    wechatId: optionalText(60),
  })
  .superRefine((d, ctx) => {
    const valid = (s?: string) => Boolean(s && /^\d{4}-\d{2}-\d{2}$/.test(s));
    if (!d.flexibleDates && (!valid(d.startDate) || !valid(d.endDate))) {
      ctx.addIssue({ code: "custom", path: ["startDate"], message: "dateRequired" });
    }
    if (valid(d.startDate) && valid(d.endDate) && d.endDate! <= d.startDate!) {
      ctx.addIssue({ code: "custom", path: ["endDate"], message: "dateOrder" });
    }
  });
export type BespokeInput = z.input<typeof bespokeSchema>;

export const profileSchema = z.object({
  name: z.string().trim().min(1, "required").max(80, "tooLong"),
  phone: optionalText(40),
  wechatId: optionalText(60),
  preferredLocale: z.enum(LOCALES),
});
export type ProfileInput = z.infer<typeof profileSchema>;
export type ProfileFormValues = z.input<typeof profileSchema>;

/** Only same-site relative paths are accepted as post-login destinations. */
export function safeCallbackUrl(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (value.startsWith("/api")) return fallback;
  return value;
}
