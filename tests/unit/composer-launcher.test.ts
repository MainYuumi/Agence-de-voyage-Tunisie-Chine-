import { describe, expect, it } from "vitest";
import { hasBottomBar, launcherVisible } from "@/lib/composer-launcher";

describe("lanceur du composeur", () => {
  it("est montré sur les pages publiques", () => {
    for (const p of ["/", "/circuits", "/circuits/neige-10-jours", "/experiences", "/journal", "/contact", "/recherche-photo"]) expect(launcherVisible(p)).toBe(true);
  });
  it("est caché sur le composeur, le compte, la réservation et les pages de connexion", () => {
    for (const p of ["/composer", "/compte", "/compte/profil", "/reservation/abc", "/connexion", "/inscription", "/mot-de-passe-oublie", "/nouveau-mot-de-passe", "/verifier-email"]) expect(launcherVisible(p)).toBe(false);
  });
  it("monte au-dessus de la barre de réservation d'une fiche circuit seulement", () => {
    expect(hasBottomBar("/circuits/neige-10-jours")).toBe(true);
    expect(hasBottomBar("/circuits")).toBe(false);
    expect(hasBottomBar("/")).toBe(false);
  });
});
