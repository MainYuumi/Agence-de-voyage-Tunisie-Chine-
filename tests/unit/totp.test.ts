import { describe, expect, it } from "vitest";
import { currentStep, decryptSecret, encryptSecret, generateBackupCodes, generateTotpSecret, hashBackupCode, otpauthUri, totpCode, verifyTotp } from "@/lib/totp";

/** RFC 6238, annexe B (SHA-1) : secret ASCII "12345678901234567890", codes à 8 chiffres dont on garde les 6 derniers. */
const RFC_SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"; // base32 de "12345678901234567890"
const RFC_VECTORS: [number, string][] = [
  [59, "94287082"],
  [1111111109, "07081804"],
  [1111111111, "14050471"],
  [1234567890, "89005924"],
  [2000000000, "69279037"],
  [20000000000, "65353130"],
];

describe("TOTP (RFC 6238)", () => {
  it.each(RFC_VECTORS)("t = %i s → %s", (seconds, expected) => {
    expect(totpCode(RFC_SECRET, currentStep(seconds * 1000))).toBe(expected.slice(-6));
  });

  it("accepte le pas courant, le précédent et le suivant (décalage d'horloge de 30 s), pas au-delà", () => {
    const now = 1_800_000_000_000;
    const step = currentStep(now);
    for (const s of [step - 1, step, step + 1]) expect(verifyTotp(RFC_SECRET, totpCode(RFC_SECRET, s), null, now)).toBe(s);
    for (const s of [step - 2, step + 2]) expect(verifyTotp(RFC_SECRET, totpCode(RFC_SECRET, s), null, now)).toBeNull();
  });

  it("refuse un code déjà utilisé (rejeu) et tout pas antérieur", () => {
    const now = 1_800_000_000_000;
    const step = currentStep(now);
    const code = totpCode(RFC_SECRET, step);
    expect(verifyTotp(RFC_SECRET, code, step, now)).toBeNull();
    expect(verifyTotp(RFC_SECRET, totpCode(RFC_SECRET, step - 1), step - 1, now)).toBeNull();
    expect(verifyTotp(RFC_SECRET, totpCode(RFC_SECRET, step + 1), step, now)).toBe(step + 1);
  });

  it("refuse ce qui n'est pas 6 chiffres, tolère les espaces", () => {
    const now = 1_800_000_000_000;
    const code = totpCode(RFC_SECRET, currentStep(now));
    expect(verifyTotp(RFC_SECRET, `${code.slice(0, 3)} ${code.slice(3)}`, null, now)).not.toBeNull();
    for (const bad of ["", "12345", "1234567", "abcdef", "12 34 5"]) expect(verifyTotp(RFC_SECRET, bad, null, now)).toBeNull();
  });

  it("secret aléatoire en base32 (160 bits) et URI otpauth pour le QR code", () => {
    const secret = generateTotpSecret();
    expect(secret).toMatch(/^[A-Z2-7]{32}$/);
    expect(generateTotpSecret()).not.toBe(secret);
    const uri = new URL(otpauthUri(secret, "admin@jasminsecret.tn"));
    expect(uri.protocol).toBe("otpauth:");
    expect(uri.searchParams.get("secret")).toBe(secret);
    expect(uri.searchParams.get("issuer")).toBe("Jasmin Secret");
  });
});

describe("secret chiffré en base (AES-256-GCM)", () => {
  it("aller-retour, chiffré différent à chaque fois", () => {
    const a = encryptSecret(RFC_SECRET);
    const b = encryptSecret(RFC_SECRET);
    expect(a).not.toBe(b);
    expect(a).not.toContain(RFC_SECRET);
    expect(decryptSecret(a)).toBe(RFC_SECRET);
  });

  it("un chiffré modifié est refusé", () => {
    const stored = encryptSecret(RFC_SECRET);
    const i = stored.length - 4;
    const tampered = stored.slice(0, i) + (stored[i] === "A" ? "B" : "A") + stored.slice(i + 1);
    expect(() => decryptSecret(tampered)).toThrow();
  });
});

describe("codes de secours", () => {
  it("10 codes XXXX-XXXX, tous différents", () => {
    const codes = generateBackupCodes();
    expect(codes).toHaveLength(10);
    for (const c of codes) expect(c).toMatch(/^[0-9A-Z]{4}-[0-9A-Z]{4}$/);
    expect(new Set(codes).size).toBe(10);
  });

  it("empreinte insensible à la casse et au tiret, jamais le code en clair", () => {
    const [code] = generateBackupCodes(1);
    const hash = hashBackupCode(code);
    expect(hashBackupCode(code.toLowerCase())).toBe(hash);
    expect(hashBackupCode(code.replace("-", ""))).toBe(hash);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toContain(code.replace("-", ""));
  });
});
