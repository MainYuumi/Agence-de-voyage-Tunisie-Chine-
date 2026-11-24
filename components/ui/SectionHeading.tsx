import type { ReactNode } from "react";

type Props = {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  as?: "h1" | "h2";
  size?: "xl" | "lg" | "md";
  lead?: ReactNode;
  className?: string;
};

/** Eyebrow in small spaced capitals, optional discreet numbering, large serif title. */
export function SectionHeading({ index, eyebrow, title, as = "h2", size = "lg", lead, className = "" }: Props) {
  const Tag = as;
  return (
    <div className={`reveal ${className}`}>
      <p className="eyebrow flex items-baseline gap-4">
        {index ? <span className="index-num tracking-normal normal-case">{index}</span> : null}
        <span>{eyebrow}</span>
      </p>
      <Tag className={`mt-5 display-${size}`}>{title}</Tag>
      {lead ? <p className="lead mt-6 max-w-xl">{lead}</p> : null}
    </div>
  );
}
