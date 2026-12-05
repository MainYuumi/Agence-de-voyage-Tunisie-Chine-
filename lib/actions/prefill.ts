"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export type ProfilePrefill = { name: string; email: string; phone: string; wechatId: string };

/** Contact details of the signed-in visitor, to pre-fill forms on cached public pages. */
export async function getProfilePrefill(): Promise<ProfilePrefill | null> {
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, phone: true, wechatId: true },
  });
  return user ? { name: user.name ?? "", email: user.email, phone: user.phone ?? "", wechatId: user.wechatId ?? "" } : null;
}

/** Whether the signed-in visitor has saved this tour (the heart on a tour page). */
export async function getWishlistState(tourId: string): Promise<boolean> {
  const session = await auth();
  if (!session?.user?.id || typeof tourId !== "string" || tourId.length > 40) return false;
  const row = await prisma.wishlist.findUnique({ where: { userId_tourId: { userId: session.user.id, tourId } }, select: { userId: true } });
  return Boolean(row);
}
