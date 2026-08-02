import { describe, expect, it } from "vitest";
import { ERGEBNISSE, FRAGEN, STARTFRAGE, ergebnisNach, istErgebnis } from "../lib/regelwerk";
import { wienerSachtextformel, wortstatistik } from "../lib/lesbarkeit";

/* ============================================================================
 * Diese Datei ist die Absicherung des obersten Bauprinzips.
 *
 * Ein Werkzeug, das Laien durch ein Gesetz fuehren soll, verliert seine
 * Berechtigung in dem Moment, in dem es Rechtsvokabular in eine Frage
 * schreibt — genau daran scheitert der amtliche Compliance-Kompass. Diese
 * Tests machen daraus eine Bedingung, die der Build erzwingt.
 * ========================================================================== */

/** Woerter, die niemand ohne Vorbildung sicher zuordnen kann. In FRAGEN verboten. */
const GESPERRT = [
  "anbieter",
  "betreiber",
  "deepfake",
  "inverkehrbringen",
  "synthetisch",
  "subsumtion",
  "angelegenheiten von öffentlichem interesse",
  "kennzeichnungspflichtig",
  "art. 50",
  "ki-vo",
  "verordnung",
];

/** Alles, was dem Nutzer im Frageschritt begegnet. */
function fragetexte(): { wo: string; text: string }[] {
  const raus: { wo: string; text: string }[] = [];
  for (const f of FRAGEN) {
    raus.push({ wo: `${f.id}.text`, text: f.text });
    if (f.hinweis) raus.push({ wo: `${f.id}.hinweis`, text: f.hinweis });
    for (const [i, o] of f.optionen.entries()) {
      raus.push({ wo: `${f.id}.optionen[${i}].text`, text: o.text });
      if (o.beispiel) raus.push({ wo: `${f.id}.optionen[${i}].beispiel`, text: o.beispiel });
    }
  }
  return raus;
}

describe("Sperrliste — keine Rechtsbegriffe in Fragen", () => {
  it.each(fragetexte())("$wo bleibt frei von Rechtsvokabular", ({ text }) => {
    const klein = text.toLowerCase();
    const treffer = GESPERRT.filter((w) => klein.includes(w));
    expect(treffer, `verbotenes Wort in: „${text}“`).toEqual([]);
  });

  it("die Sperrliste greift ueberhaupt (Gegenprobe)", () => {
    const beispiel = "Sind Sie Anbieter und/oder Betreiber eines KI-Systems?";
    const treffer = GESPERRT.filter((w) => beispiel.toLowerCase().includes(w));
    expect(treffer.length).toBeGreaterThan(0);
  });
});

describe("Lesbarkeit im Ganzen — Zielniveau B1", () => {
  // Die Wiener Sachtextformel braucht Fliesstext. Auf einen einzelnen Vier-Wort-
  // Satz angewandt liefert sie Unsinn, deshalb wird sie hier ueber die Summe
  // aller Texte gemessen. Die Einzelfrage prueft der naechste Block mit Massen,
  // die auch im Kurzen tragen.
  it("alle Fragen zusammen liegen auf Stufe 9 oder darunter", () => {
    const alles = FRAGEN.map((f) => `${f.text} ${f.hinweis ?? ""}`).join(" ");
    const w = wienerSachtextformel(alles);
    expect(w.woerter).toBeGreaterThan(100);
    expect(w.stufe, `Stufe ${w.stufe} über ${w.woerter} Wörter`).toBeLessThanOrEqual(9);
  });

  it("alle Antwortmoeglichkeiten zusammen liegen auf Stufe 9 oder darunter", () => {
    const alles = FRAGEN.flatMap((f) => f.optionen.map((o) => `${o.text}. ${o.beispiel ?? ""}`)).join(" ");
    const w = wienerSachtextformel(alles);
    expect(w.stufe, `Stufe ${w.stufe} über ${w.woerter} Wörter`).toBeLessThanOrEqual(9);
  });

  it("alle Handlungsanweisungen zusammen liegen auf Stufe 9 oder darunter", () => {
    const w = wienerSachtextformel(ERGEBNISSE.map((e) => e.handlung).join(" "));
    expect(w.stufe, `Stufe ${w.stufe}`).toBeLessThanOrEqual(9);
  });

  it("die Begruendungen duerfen schwerer sein, aber nicht beliebig", () => {
    const w = wienerSachtextformel(ERGEBNISSE.map((e) => e.begruendung).join(" "));
    expect(w.stufe, `Stufe ${w.stufe}, Satzlänge ${w.mittlereSatzlaenge}`).toBeLessThanOrEqual(13);
  });

  it("die Formel misst plausibel", () => {
    const leicht = wienerSachtextformel(
      "Wie ist das Bild entstanden? Wir fragen das kurz. Dann geht es weiter. " +
        "Du kannst jeden Schritt zurück gehen. Am Ende siehst du, was zu tun ist.",
    );
    const schwer = wienerSachtextformel(
      "Die Transparenzverpflichtungen der Kennzeichnungsvorschriften unterliegen " +
        "verordnungsrechtlichen Konkretisierungserfordernissen, deren Anwendungsvorrang " +
        "gegenüber mitgliedstaatlichen Durchführungsbestimmungen unberührt bleibt.",
    );
    expect(leicht.stufe).toBeLessThan(schwer.stufe);
  });
});

describe("Verstaendlichkeit der einzelnen Frage", () => {
  const einzeln = fragetexte();

  it.each(einzeln)("$wo: kein Satz laenger als 20 Woerter", ({ text }) => {
    const s = wortstatistik(text);
    expect(s.maxSatzlaenge, `„${text}“`).toBeLessThanOrEqual(20);
  });

  it.each(einzeln)("$wo: keine Bandwurmwoerter", ({ text }) => {
    const s = wortstatistik(text);
    expect(s.bandwuermer, `„${text}“`).toEqual([]);
  });

  it.each(einzeln)("$wo: lange Woerter nehmen nicht ueberhand", ({ text }) => {
    const s = wortstatistik(text);
    expect(
      s.vielsilbige.length,
      `${s.vielsilbige.join(", ")} — ${s.vielsilbige.length} von ${s.anzahlWoerter} Wörtern in „${text}“`,
    ).toBeLessThanOrEqual(s.vielsilbigErlaubt);
  });

  it.each(ERGEBNISSE.map((e) => ({ id: e.id, text: e.handlung })))(
    "$id: die Handlungsanweisung bleibt kurz",
    ({ text }) => {
      const s = wortstatistik(text);
      expect(s.maxSatzlaenge, `„${text}“`).toBeLessThanOrEqual(16);
      expect(s.bandwuermer).toEqual([]);
    },
  );

  it("die Einzelmasse greifen ueberhaupt (Gegenprobe)", () => {
    const s = wortstatistik(
      "Die Transparenzverpflichtungen unterliegen Konkretisierungserfordernissen.",
    );
    expect(s.bandwuermer.length).toBeGreaterThan(0);
    expect(s.vielsilbige.length).toBeGreaterThan(1);
  });
});

describe("Handlungsanweisung statt Gutachten", () => {
  it.each(ERGEBNISSE.map((e) => ({ id: e.id, text: e.handlung })))(
    "$id sagt in einem Satz, was zu tun ist",
    ({ text }) => {
      const satzzeichen = (text.match(/[.!?]/g) ?? []).length;
      expect(satzzeichen, `„${text}“`).toBeLessThanOrEqual(1);
      expect(text.length).toBeLessThanOrEqual(90);
    },
  );
});

describe("Struktur des Entscheidungsbaums", () => {
  it("die Startfrage existiert", () => {
    expect(FRAGEN.some((f) => f.id === STARTFRAGE)).toBe(true);
  });

  it("jeder Verweis fuehrt irgendwohin", () => {
    const fragenIds = new Set(FRAGEN.map((f) => f.id));
    const fehlend: string[] = [];
    for (const f of FRAGEN) {
      for (const o of f.optionen) {
        const gefunden = istErgebnis(o.weiter) ? !!ergebnisNach(o.weiter) : fragenIds.has(o.weiter);
        if (!gefunden) fehlend.push(`${f.id} → ${o.weiter}`);
      }
    }
    expect(fehlend).toEqual([]);
  });

  it("keine Frage ist unerreichbar", () => {
    const erreicht = new Set([STARTFRAGE]);
    let gewachsen = true;
    while (gewachsen) {
      gewachsen = false;
      for (const f of FRAGEN) {
        if (!erreicht.has(f.id)) continue;
        for (const o of f.optionen) {
          if (!istErgebnis(o.weiter) && !erreicht.has(o.weiter)) {
            erreicht.add(o.weiter);
            gewachsen = true;
          }
        }
      }
    }
    const verwaist = FRAGEN.filter((f) => !erreicht.has(f.id)).map((f) => f.id);
    expect(verwaist).toEqual([]);
  });

  it("jedes Ergebnis ist erreichbar", () => {
    const angesteuert = new Set(FRAGEN.flatMap((f) => f.optionen.map((o) => o.weiter)));
    // Das strittige Landschafts-Ergebnis wird nicht direkt verlinkt, sondern in
    // ergebnisFuer() eingesetzt. Alles andere muss aus dem Baum heraus erreichbar sein.
    const ausnahmen = new Set(["r_bild_strittig"]);
    const tot = ERGEBNISSE.filter((e) => !angesteuert.has(e.id) && !ausnahmen.has(e.id)).map((e) => e.id);
    expect(tot).toEqual([]);
  });

  it("jede Frage nennt ihre Fundstelle", () => {
    const ohne = FRAGEN.filter((f) => !f.quelle || f.quelle.length < 8).map((f) => f.id);
    expect(ohne).toEqual([]);
  });

  it("jedes Ergebnis nennt seine Rechtsgrundlage", () => {
    const ohne = ERGEBNISSE.filter((e) => !e.rechtsgrundlage).map((e) => e.id);
    expect(ohne).toEqual([]);
  });

  it("Ergebnis-IDs sind eindeutig", () => {
    const ids = ERGEBNISSE.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
