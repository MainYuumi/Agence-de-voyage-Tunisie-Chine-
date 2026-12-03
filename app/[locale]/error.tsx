"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { reportClientError } from "@/lib/report-error";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("errors");

  useEffect(() => {
    console.error(error);
    reportClientError(error);
  }, [error]);

  return (
    <div className="container-x py-24 md:py-36">
      <p className="eyebrow">{t("errorEyebrow")}</p>
      <h1 className="display-lg mt-5 max-w-3xl">{t("errorTitle")}</h1>
      <p className="lead mt-6 max-w-lg">{t("errorBody")}</p>
      {error.digest ? <p className="mt-4 font-mono text-xs text-muted">{error.digest}</p> : null}
      <div className="mt-10 flex flex-wrap gap-4">
        <button type="button" onClick={reset} className="btn btn-primary">
          {t("retry")}
        </button>
        <Link href="/" className="btn btn-outline">
          {t("home")}
        </Link>
      </div>
    </div>
  );
}
