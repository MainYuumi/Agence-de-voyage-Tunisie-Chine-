"use client";

import { useEffect, useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import { useVisitor } from "@/components/layout/VisitorProvider";
import { getWishlistState } from "@/lib/actions/prefill";
import { toggleWishlist } from "@/lib/actions/wishlist";

export function WishlistButton({ tourId }: { tourId: string }) {
  const t = useTranslations("tour");
  const router = useRouter();
  const pathname = usePathname();
  const visitor = useVisitor();
  const signedIn = Boolean(visitor);
  const [saved, setSaved] = useState(false);
  // The tour page is cached for everyone: whether this visitor saved it is read once the session is known.
  useEffect(() => {
    if (!visitor) return setSaved(false);
    let live = true;
    getWishlistState(tourId).then((s) => live && setSaved(s));
    return () => {
      live = false;
    };
  }, [visitor?.id, tourId]); // eslint-disable-line react-hooks/exhaustive-deps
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
