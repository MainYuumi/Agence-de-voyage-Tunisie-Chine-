"use client";

import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import { toggleWishlist } from "@/lib/actions/wishlist";

export function WishlistButton({ tourId, initial, signedIn }: { tourId: string; initial: boolean; signedIn: boolean }) {
  const t = useTranslations("tour");
  const router = useRouter();
  const pathname = usePathname();
  const [saved, setSaved] = useState(initial);
  const [pending, startTransition] = useTransition();

  const onClick = () => {
    if (!signedIn) {
      router.push(`/connexion?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }
    startTransition(async () => {
      const res = await toggleWishlist({ tourId });
      if (res.needsAuth) router.push(`/connexion?callbackUrl=${encodeURIComponent(pathname)}`);
      else if (res.ok && typeof res.saved === "boolean") setSaved(res.saved);
    });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-pressed={signedIn ? saved : undefined}
      title={signedIn ? undefined : t("wishlistSignIn")}
      className="inline-flex min-h-11 items-center gap-2 text-sm transition-colors hover:text-earth-deep disabled:opacity-60"
    >
      <Heart size={16} strokeWidth={1.25} aria-hidden fill={saved ? "currentColor" : "none"} className={saved ? "text-earth" : ""} />
      <span className="link-quiet">{saved ? t("removeWishlist") : t("addWishlist")}</span>
    </button>
  );
}
