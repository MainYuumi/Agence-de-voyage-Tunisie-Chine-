/**
 * Company identity shown in the legal notice, the terms, the footer, the contact page and the emails.
 * Every value comes from the environment: nothing is written in the code, nothing is invented. A missing
 * value is `undefined`; in production lib/env.ts refuses to build or start without the required ones.
 * No Next.js or server-only import (the env check uses it).
 */

export type Company = {
  name?: string;
  address?: string;
  phone?: string;
  email?: string;
  /** Registre national des entreprises (RNE) number. */
  rne?: string;
  /** Matricule fiscal. */
  matriculeFiscal?: string;
  /** ONTT travel-agency licence. */
  licenceOntt?: string;
  /** INPDP declaration or authorization reference. */
  inpdp?: string;
  /** Optional: WeChat ID shown on the contact page. */
  wechat?: string;
  /** Optional: coordinates of the office, for the map. Both or none. */
  office?: { lat: number; lng: number };
};

/** Variables the legal pages and the contact page cannot do without, in every production build. */
export const COMPANY_REQUIRED = [
  ["COMPANY_NAME", "name"],
  ["COMPANY_ADDRESS", "address"],
  ["COMPANY_PHONE", "phone"],
] as const;

/**
 * Registrations and authorizations. Required once real money can be taken (KONNECT_MODE=production); in the
 * Konnect sandbox the site can go online without them, and the legal pages then simply leave them out.
 */
export const COMPANY_LEGAL_IDS = [
  ["RNE", "rne"],
  ["MATRICULE_FISCAL", "matriculeFiscal"],
  ["LICENCE_ONTT", "licenceOntt"],
  ["INPDP_DECLARATION", "inpdp"],
] as const;

const clean = (v: string | undefined) => (v?.trim() ? v.trim() : undefined);

export function readCompany(source: NodeJS.ProcessEnv = process.env): Company {
  const lat = Number(source.COMPANY_LAT);
  const lng = Number(source.COMPANY_LNG);
  const hasOffice = clean(source.COMPANY_LAT) && clean(source.COMPANY_LNG) && Number.isFinite(lat) && Number.isFinite(lng);
  return {
    name: clean(source.COMPANY_NAME),
    address: clean(source.COMPANY_ADDRESS),
    phone: clean(source.COMPANY_PHONE),
    email: clean(source.COMPANY_EMAIL) ?? clean(source.AGENCY_INBOX),
    rne: clean(source.RNE),
    matriculeFiscal: clean(source.MATRICULE_FISCAL),
    licenceOntt: clean(source.LICENCE_ONTT),
    inpdp: clean(source.INPDP_DECLARATION),
    wechat: clean(source.COMPANY_WECHAT),
    office: hasOffice ? { lat, lng } : undefined,
  };
}

/** Names of the required variables that are missing (the four legal identifiers only when `legalIds`). */
export function missingCompany(source: NodeJS.ProcessEnv = process.env, legalIds = true): string[] {
  const c = readCompany(source);
  return [...COMPANY_REQUIRED, ...(legalIds ? COMPANY_LEGAL_IDS : [])].filter(([, key]) => !c[key]).map(([name]) => name);
}

export const COMPANY: Company = readCompany();
