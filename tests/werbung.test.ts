import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/* ============================================================================
 * Werbe-Schranke.
 *
 * Nach dem BGH-Urteil smartlaw (I ZR 113/20) war nicht der Generator die
 * Rechtsverletzung, sondern die WERBUNG dafür: Ein regelbasierter Generator
 * „erweitert das Hilfsangebot wie ein Formularhandbuch“ und ist zulässig —
 * die Anpreisung als anwaltsgleiche Leistung war es nicht.
 *
 * Diese Datei hält die Wortwahl der Seite auf der richtigen Seite dieser Linie.
 * Sie prüft den Quelltext blanko, also auch Kommentare: eine Regel ohne
 * Ausnahmen hält länger als eine mit.
 * ========================================================================== */

const GESPERRT = [
  "rechtssicher",
  "rechtsverbindlich",
  "abmahnsicher",
  "abmahnungssicher",
  "ai-act-konform",
  "ai act konform",
  "ki-vo-konform",
  "garantiert",
  "garantie",
  "zu 100 %",
  "auf der sicheren seite sind sie",
  "anwaltlich geprüft",
  "wie ein anwalt",
];

/** Diese Wörter sollen vorkommen — sie tragen die zulässige Positionierung. */
const ERWARTET = ["Orientierung", "keine Rechtsberatung"];

const WURZELN = ["app", "components", "lib"];
const ENDUNGEN = [".ts", ".tsx"];

function dateien(pfad: string): string[] {
  const raus: string[] = [];
  for (const eintrag of readdirSync(pfad)) {
    if (eintrag === "node_modules" || eintrag.startsWith(".")) continue;
    const voll = join(pfad, eintrag);
    if (statSync(voll).isDirectory()) raus.push(...dateien(voll));
    else if (ENDUNGEN.some((e) => voll.endsWith(e))) raus.push(voll);
  }
  return raus;
}

const ALLE = WURZELN.flatMap(dateien);

describe("Werbe-Schranke", () => {
  it("findet ueberhaupt Dateien zum Pruefen", () => {
    expect(ALLE.length).toBeGreaterThan(8);
  });

  it.each(ALLE.map((datei) => ({ datei })))("$datei wirbt nicht mit Rechtssicherheit", ({ datei }) => {
    const inhalt = readFileSync(datei, "utf8").toLowerCase();
    const treffer = GESPERRT.filter((w) => inhalt.includes(w));
    expect(treffer, `gesperrte Werbeaussage in ${datei}`).toEqual([]);
  });

  it("die Sperrliste greift ueberhaupt (Gegenprobe)", () => {
    const beispiel = "Damit sind Sie rechtssicher und abmahnsicher unterwegs.".toLowerCase();
    expect(GESPERRT.filter((w) => beispiel.includes(w)).length).toBeGreaterThan(1);
  });

  it("die zulaessige Positionierung steht auch wirklich da", () => {
    const gesamt = ALLE.map((d) => readFileSync(d, "utf8")).join("\n");
    for (const wort of ERWARTET) {
      expect(gesamt, `„${wort}“ fehlt in den Seitentexten`).toContain(wort);
    }
  });
});
