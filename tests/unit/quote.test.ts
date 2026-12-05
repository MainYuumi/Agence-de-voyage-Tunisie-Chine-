import { describe, expect, it } from "vitest";
import { quoteQuery, readQuote } from "@/lib/quote";

const tours = { "sahara-express": { label: "Sahara express", days: 5 } };
const read = (qs: string) => readQuote(new URLSearchParams(qs), tours);

describe("demande de devis (réservation en ligne fermée)", () => {
  it("le lien porte le circuit, la date, les voyageurs et les options", () => {
    const qs = quoteQuery({ tour: "sahara-express", date: "2027-03-10", travelers: 3, guide: true, singles: 1, transfer: false, cuisine: true });
    expect(new URLSearchParams(qs).toString()).toBe("tour=sahara-express&date=2027-03-10&travelers=3&guide=1&singles=1&cuisine=1");
  });

  it("le formulaire est prérempli : dates, voyageurs, message pour l'agence", () => {
    const p = read(quoteQuery({ tour: "sahara-express", date: "2027-03-10", travelers: 3, guide: true, singles: 1 }));
    expect(p).toMatchObject({ startDate: "2027-03-10", endDate: "2027-03-14", adults: 3 });
    expect(p?.message).toContain("Sahara express (sahara-express)");
    expect(p?.message).toContain("Départ : 2027-03-10 · 3 voyageurs");
    expect(p?.message).toContain("guide mandarinophone, 1 chambre individuelle");
  });

  it("circuit inconnu, date absente ou invalide : rien n'est prérempli", () => {
    expect(read("tour=inconnu&date=2027-03-10&travelers=2")).toBeNull();
    expect(read("tour=sahara-express&travelers=2")).toBeNull();
    expect(read("tour=sahara-express&date=demain")).toBeNull();
    expect(read("tour=sahara-express&date=2027-13-45")).toBeNull();
  });

  it("voyageurs bornés, chambres individuelles au plus égales aux voyageurs", () => {
    expect(read("tour=sahara-express&date=2027-03-10&travelers=999")?.adults).toBe(12);
    expect(read("tour=sahara-express&date=2027-03-10&travelers=-4")?.adults).toBe(1);
    expect(read("tour=sahara-express&date=2027-03-10&travelers=2&singles=9")?.message).toContain("2 chambres individuelles");
  });
});
