import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/ui/Photo";

export default async function NotFound() {
  const t = await getTranslations("errors");
  return (
    <div className="container-x grid gap-12 py-16 md:grid-cols-12 md:py-28">
      <div className="md:col-span-6 md:self-center">
        <p className="eyebrow">{t("notFoundEyebrow")}</p>
        <h1 className="display-lg mt-5">{t("notFoundTitle")}</h1>
        <p className="lead mt-6 max-w-md">{t("notFoundBody")}</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/" className="btn btn-primary">
            {t("home")}
          </Link>
          <Link href="/circuits" className="btn btn-outline">
            {t("tours")}
          </Link>
        </div>
      </div>
      <div className="md:col-span-5 md:col-start-8">
        <Photo src="douzDune" locale="fr" ratio="4/5" sizes="(min-width: 768px) 40vw, 100vw" />
      </div>
    </div>
  );
}
