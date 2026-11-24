"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { toggleWishlist } from "@/lib/actions/wishlist";

export function RemoveFavoriteButton({ tourId }: { tourId: string }) {
  const t = useTranslations("account");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className="link-line text-sm text-muted hover:text-ink disabled:opacity-50"
      onClick={() =>
        startTransition(async () => {
          await toggleWishlist({ tourId });
          router.refresh();
        })
      }
    >
      {t("remove")}
    </button>
  );
}
