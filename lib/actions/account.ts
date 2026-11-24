"use server";

import { revalidatePath } from "next/cache";
import { auth, unstable_update } from "@/auth";
import { prisma } from "@/lib/prisma";
import { profileSchema, type ProfileInput } from "@/lib/validators";

export async function updateProfile(input: ProfileInput): Promise<{ ok: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { ok: false, error: "auth" };
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "invalid" };

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone ?? null,
      wechatId: parsed.data.wechatId ?? null,
      preferredLocale: parsed.data.preferredLocale,
    },
  });
  // Refresh the name carried in the JWT.
  await unstable_update({ user: { name: parsed.data.name } });
  revalidatePath("/[locale]/compte", "layout");
  return { ok: true };
}
