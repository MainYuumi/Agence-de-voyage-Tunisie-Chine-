import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Birdcage } from "@/components/sbs/Birdcage";
import { MachmoumDivider } from "@/components/sbs/JasminePhotos";
import { TileBand } from "@/components/sbs/TileBand";
import { COMPANY } from "@/lib/company";

const OSM_URL = COMPANY.office
  ? `https://www.openstreetmap.org/?mlat=${COMPANY.office.lat}&mlon=${COMPANY.office.lng}#map=17/${COMPANY.office.lat}/${COMPANY.office.lng}`
  : null;

export async function Footer() {
  const [t, nav] = await Promise.all([getTranslations("footer"), getTranslations("nav")]);
  const year = new Date().getFullYear();

  const columns = [
    {
      title: t("explore"),
      links: [
        { href: "/circuits", label: nav("tours") },
        { href: "/experiences", label: nav("experiences") },
        { href: "/sur-mesure", label: nav("bespoke") },
      ],
    },
    {
      title: t("agency"),
      links: [
        { href: "/a-propos", label: nav("about") },
        { href: "/journal", label: nav("journal") },
        { href: "/faq", label: nav("faq") },
        { href: "/contact", label: nav("contact") },
      ],
    },
    {
      title: t("legal"),
      links: [
        { href: "/mentions-legales", label: t("legalNotice") },
        { href: "/cgv", label: t("terms") },
        { href: "/confidentialite", label: t("privacy") },
      ],
    },
  ];

  return (
    <footer className="bg-scarf-jaune mt-32">
      <TileBand />
      <div className="container-x relative grid gap-14 py-16 md:grid-cols-12 md:py-20 md:pr-36 lg:pr-48">
        {/* Signature: a Sidi Bou Saïd birdcage hanging from the tiles. */}
        <Birdcage className="pointer-events-none absolute -top-px right-6 hidden h-40 w-24 md:block lg:right-16" />
        <div className="md:col-span-4">
          <p className="font-serif text-4xl leading-none">Jasmin Secret</p>
          <p className="mt-2 font-serif text-lg text-muted">茉莉秘境</p>
          <MachmoumDivider className="mt-6 justify-start [&>span:first-child]:hidden" />
          <address className="mt-8 max-w-xs text-sm not-italic leading-relaxed text-muted">
            {COMPANY.address}
            {OSM_URL ? (
              <>
                <br />
                <a href={OSM_URL} target="_blank" rel="noopener noreferrer" className="link-quiet text-ink">
                  {t("mapLink")}
                  <span className="sr-only"> {t("newTab")}</span>
                </a>
              </>
            ) : null}
            {COMPANY.email ? (
              <>
                <br />
                <a href={`mailto:${COMPANY.email}`} className="link-quiet text-ink">
                  {COMPANY.email}
                </a>
              </>
            ) : null}
            {COMPANY.phone ? (
              <>
                <br />
                <a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`} className="link-quiet text-ink">
                  {COMPANY.phone}
                </a>
              </>
            ) : null}
          </address>
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:col-span-5">
          {columns.map((col) => (
            <div key={col.title}>
              <p className="eyebrow">{col.title}</p>
              <ul className="mt-5 space-y-3 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="link-quiet">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {COMPANY.wechat ? (
          <div className="text-sm md:col-span-3 md:text-right">
            <p className="eyebrow">{t("wechat")}</p>
            <p className="mt-3 text-muted">ID : {COMPANY.wechat}</p>
          </div>
        ) : null}
      </div>

      <div className="border-t border-rule">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-muted md:flex-row md:justify-between">
          <p>
            © {year} {COMPANY.name ?? "Jasmin Secret"}. {t("rights")}
          </p>
          <p>
            {t("photos")}
          </p>
        </div>
      </div>
    </footer>
  );
}
