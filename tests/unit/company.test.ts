import { describe, expect, it } from "vitest";
import { missingCompany, readCompany } from "@/lib/company";
import { buildLegal } from "@/lib/content/legal";
import { resolveDemoMode } from "@/lib/demo-mode";

const env = (vars: Record<string, string>) => vars as unknown as NodeJS.ProcessEnv;
const FULL = {
  COMPANY_NAME: "Société X",
  COMPANY_ADDRESS: "1 rue des Jasmins, 5000 Monastir",
  COMPANY_PHONE: "+216 00 000 000",
  AGENCY_INBOX: "contact@x.tn",
  RNE: "R-123",
  MATRICULE_FISCAL: "M-456",
  LICENCE_ONTT: "L-789",
  INPDP_DECLARATION: "I-012",
};

describe("identité de l'entreprise", () => {
  it("lit les variables, jamais de valeur par défaut", () => {
    expect(readCompany(env({}))).toMatchObject({ name: undefined, address: undefined, rne: undefined, office: undefined });
    expect(missingCompany(env({}))).toHaveLength(7);
    expect(missingCompany(env(FULL))).toEqual([]);
    expect(readCompany(env(FULL)).email).toBe("contact@x.tn");
    expect(readCompany(env({ ...FULL, COMPANY_LAT: "35.7", COMPANY_LNG: "10.8" })).office).toEqual({ lat: 35.7, lng: 10.8 });
    expect(readCompany(env({ ...FULL, COMPANY_LAT: "35.7" })).office).toBeUndefined();
  });

  it("DEMO_MODE : seulement la valeur explicite true", () => {
    expect(resolveDemoMode("true")).toBe(true);
    for (const v of [undefined, "", "false", "TRUE", "1"]) expect(resolveDemoMode(v)).toBe(false);
  });
});

describe("pages légales", () => {
  const legal = buildLegal(readCompany(env(FULL)));

  it.each(["fr", "zh", "en"] as const)("%s : les valeurs de l'entreprise apparaissent, aucun reste de démonstration", (locale) => {
    const all = JSON.stringify(legal.notice[locale]) + JSON.stringify(legal.terms[locale]) + JSON.stringify(legal.privacy[locale]);
    for (const v of ["Société X", "1 rue des Jasmins", "+216 00 000 000", "contact@x.tn", "R-123", "M-456", "L-789", "I-012"]) expect(all).toContain(v);
    expect(all).not.toMatch(/\{\{/);
    expect(all).not.toMatch(/universit|高校|démonstration|demonstration|fictif|fictitious|虚构|simul|模拟|演示|Node\.js|jasminsecret\.tn/i);
  });

  it("valeur absente : un tiret, jamais une valeur inventée", () => {
    const text = JSON.stringify(buildLegal(readCompany(env({}))).notice.fr);
    expect(text).toContain("RNE) : —");
    expect(text).not.toContain("Habib Bourguiba");
  });
});
