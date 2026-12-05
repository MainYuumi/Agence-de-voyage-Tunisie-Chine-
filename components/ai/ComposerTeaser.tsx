"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { WishBox } from "./WishBox";
import { HANDOFF_KEY } from "./TripComposer";

/** Home page: the field and the microphone; the composition itself happens on /composer. */
export function ComposerTeaser() {
  const t = useTranslations("composer");
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <div>
      <WishBox
        inputId="home-wish"
        pending={pending}
        onSubmit={(text) => {
          setPending(true);
          // The sentence goes through sessionStorage, not the address: it stays out of server logs and history.
          sessionStorage.setItem(HANDOFF_KEY, text);
          router.push("/composer");
        }}
      />
      <p className="mt-6 text-sm">
        <Link href="/recherche-photo" className="link-line">
          {t("photoLink")}
        </Link>
      </p>
    </div>
  );
}
