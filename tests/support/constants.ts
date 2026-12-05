/** Addresses of the end-to-end test servers (playwright.config.ts) and of the test outbox (MAIL_OUTBOX). */
export const SIMULATED_URL = "http://localhost:3100";
export const KONNECT_URL = "http://localhost:3101";
export const TOTP_URL = "http://localhost:3102";
export const MOCK_URL = "http://localhost:3199";
export const OUTBOX = "test-results/outbox";

/** Company identity given to the test servers and to the test build (lib/company.ts). Fixtures, not real values. */
export const COMPANY_FIXTURE = {
  COMPANY_NAME: "Société Exemple SARL",
  COMPANY_ADDRESS: "1 rue des Jasmins, 5000 Monastir, Tunisie",
  COMPANY_PHONE: "+216 00 000 000",
  RNE: "RNE-EXEMPLE-1",
  MATRICULE_FISCAL: "MF-EXEMPLE-1",
  LICENCE_ONTT: "ONTT-EXEMPLE-1",
  INPDP_DECLARATION: "INPDP-EXEMPLE-1",
  AGENCY_INBOX: "agence@example.tn",
} as const;
