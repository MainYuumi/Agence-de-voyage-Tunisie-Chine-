import type { ReactNode } from "react";
import { Photo } from "@/components/ui/Photo";

/** Split layout for sign-in and sign-up: photograph on one side, form on the other. */
export function AuthShell({
  locale,
  eyebrow,
  title,
  lead,
  photo,
  children,
}: {
  locale: string;
  eyebrow: string;
  title: string;
  lead: string;
  photo: string;
  children: ReactNode;
}) {
  return (
    <div className="container-x grid gap-12 py-12 md:grid-cols-12 md:py-20">
      <div className="hidden md:col-span-5 md:block">
        <Photo src={photo} locale={locale} ratio="4/5" sizes="40vw" priority className="md:sticky md:top-28" />
      </div>
      <div className="md:col-span-6 md:col-start-7 lg:col-span-5 lg:col-start-8">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display-lg mt-5">{title}</h1>
        <p className="lead mt-6">{lead}</p>
        <div className="mt-12">{children}</div>
      </div>
    </div>
  );
}
