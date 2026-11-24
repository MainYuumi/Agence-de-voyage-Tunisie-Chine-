"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ tourId: z.string().cuid() });

export async function toggleWishlist(input: { tourId: string }): Promise<{ ok: boolean; saved?: boolean; needsAuth?: boolean }> {
  const session = await auth();
  if (!session?.user) return { ok: false, needsAuth: true };
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false };

  const key = { userId_tourId: { userId: session.user.id, tourId: parsed.data.tourId } };
  const existing = await prisma.wishlist.findUnique({ where: key });
  if (existing) {
    await prisma.wishlist.delete({ where: key });
  } else {
    const tour = await prisma.tour.findFirst({ where: { id: parsed.data.tourId, published: true }, select: { id: true } });
    if (!tour) return { ok: false };
    await prisma.wishlist.create({ data: { userId: session.user.id, tourId: tour.id } });
  }
  revalidatePath("/[locale]/compte", "layout");
  return { ok: true, saved: !existing };
}
