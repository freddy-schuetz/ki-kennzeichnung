import { describe, expect, it } from "vitest";
import { antworte, starte, zurueck, type Zustand } from "../lib/ablauf";
import { zusatzhinweise } from "../lib/regelwerk";

/* ============================================================================
 * Fallpruefungen — der Entscheidungsbaum gegen ausformulierte Sachverhalte.
 *
 * Fuenf davon muessen „keine Pflicht“ ergeben. Das ist Absicht: Ein Werkzeug,
 * das im Zweifel immer „Pflicht“ sagt, ist bequem gebaut und fachlich falsch.
 * Die Faelle stammen aus den Gegenbeispiel-Listen der Kommissions-Leitlinien.
 * ========================================================================== */

/** Beantwortet den Baum, indem je Schritt die erste passende Option gewaehlt wird. */
function durchlaufe(...anfaenge: string[]): Zustand {
  let z = starte();
  for (const anfang of anfaenge) {
    expect(z.frage, `keine Frage mehr offen, aber „${anfang}“ sollte noch beantwortet werden`).toBeDefined();
    const index = z.frage!.optionen.findIndex((o) => o.text.startsWith(anfang));
    expect(index, `keine Option in ${z.frage!.id} beginnt mit „${anfang}“`).toBeGreaterThanOrEqual(0);
    z = antworte(z, index);
  }
  return z;
}

const NUTZER_NEU = ["Ich benutze fertige", "Nein, so etwas", "Er ist neu"];

describe("Faelle ohne Kennzeichnungspflicht", () => {
  it("KI-geschriebener Werbetext auf der eigenen Website", () => {
    const z = durchlaufe(...NUTZER_NEU, "Ein Text", "Alle, die wollen", "Er soll etwas verkaufen");
    expect(z.ergebnis?.id).toBe("r_text_werbung");
    expect(z.ergebnis?.stufe).toBe("keine");
  });

  it("echtes Hotelfoto, nur mit KI aufgehellt und zugeschnitten", () => {
    const z = durchlaufe(...NUTZER_NEU, "Ein Bild", "Es ist eine echte Aufnahme", "Nur aufgehübscht");
    expect(z.ergebnis?.id).toBe("r_bagatelle");
    expect(z.ergebnis?.stufe).toBe("keine");
  });

  it("echtes Produkt vor erfundener Kulisse", () => {
    const z = durchlaufe(...NUTZER_NEU, "Ein Bild", "Es ist eine echte Aufnahme", "Den Hintergrund");
    expect(z.ergebnis?.id).toBe("r_kulisse");
    expect(z.ergebnis?.stufe).toBe("keine");
  });

  it("offensichtlich unmoegliche Fantasie-Illustration", () => {
    const z = durchlaufe(...NUTZER_NEU, "Ein Bild", "Vollständig von einer KI", "Etwas, das es so gar nicht");
    expect(z.ergebnis?.id).toBe("r_unmoeglich");
    expect(z.ergebnis?.stufe).toBe("keine");
  });

  it("Bild, das schon vor dem Stichtag online stand", () => {
    const z = durchlaufe("Ich benutze fertige", "Nein, so etwas", "Er ist vor dem 2. August 2026 online");
    expect(z.ergebnis?.id).toBe("r_bestand");
    expect(z.ergebnis?.stufe).toBe("keine");
  });

  it("erkennbare Zeichnung, die niemand fuer ein Foto haelt", () => {
    const z = durchlaufe(
      ...NUTZER_NEU,
      "Ein Bild",
      "Vollständig von einer KI",
      "Ein Ding, ein Raum",
      "Nein, man erkennt sofort",
    );
    expect(z.ergebnis?.id).toBe("r_erkennbar_gemacht");
    expect(z.ergebnis?.stufe).toBe("keine");
  });

  it("Text ueber ein oeffentliches Thema, aber redaktionell geprueft", () => {
    const z = durchlaufe(
      ...NUTZER_NEU,
      "Ein Text",
      "Alle, die wollen",
      "Er soll die Leute",
      "Über etwas, das die Allgemeinheit",
      "Ja — jemand hat die Aussagen",
    );
    expect(z.ergebnis?.id).toBe("r_text_redaktion");
    expect(z.ergebnis?.stufe).toBe("keine");
  });
});

describe("Faelle mit Kennzeichnungspflicht", () => {
  it("fotorealistisches KI-Bild eines Hotelzimmers fuer die Website", () => {
    const z = durchlaufe(
      ...NUTZER_NEU,
      "Ein Bild",
      "Vollständig von einer KI",
      "Ein Ding, ein Raum",
      "Ja, das sieht aus wie ein Foto",
      "Ganz normal",
    );
    expect(z.ergebnis?.id).toBe("r_pflicht_bild");
    expect(z.ergebnis?.stufe).toBe("pflicht");
    expect(z.ergebnis?.zumKennzeichner).toBe(true);
  });

  it("KI-Text ueber ein oeffentliches Thema ohne redaktionelle Pruefung", () => {
    const z = durchlaufe(
      ...NUTZER_NEU,
      "Ein Text",
      "Alle, die wollen",
      "Er soll die Leute",
      "Über etwas, das die Allgemeinheit",
      "Nein, oder nur die Sprache",
    );
    expect(z.ergebnis?.id).toBe("r_pflicht_text");
    expect(z.ergebnis?.stufe).toBe("pflicht");
  });

  it("Kamera, die das Alter der Gaeste schaetzt", () => {
    const z = durchlaufe(...NUTZER_NEU, "Eine Kamera oder ein Mikrofon");
    expect(z.ergebnis?.id).toBe("r_personenerkennung");
    expect(z.ergebnis?.stufe).toBe("pflicht");
  });

  it("kuenstlerisches Werk bekommt die gelockerte Platzierung", () => {
    const z = durchlaufe(
      ...NUTZER_NEU,
      "Ein Bild",
      "Vollständig von einer KI",
      "Ein Mensch, den es geben",
      "Ja, das sieht aus wie ein Foto",
      "In einem Kunstwerk",
    );
    expect(z.ergebnis?.id).toBe("r_gelockert");
    expect(z.ergebnis?.stufe).toBe("gelockert");
  });
});

describe("Der strittige Fall wird als strittig ausgewiesen", () => {
  it("KI-Stimmungsbild einer Landschaft behauptet kein Ergebnis", () => {
    const z = durchlaufe(
      ...NUTZER_NEU,
      "Ein Bild",
      "Vollständig von einer KI",
      "Eine Landschaft oder ein Ort",
      "Ja, das sieht aus wie ein Foto",
      "Ganz normal",
    );
    expect(z.ergebnis?.id).toBe("r_bild_strittig");
    expect(z.ergebnis?.stufe).toBe("strittig");
    // Beide Auffassungen muessen im Text vorkommen — sonst ist es keine
    // Darstellung der Uneinigkeit, sondern eine versteckte Entscheidung.
    expect(z.ergebnis?.begruendung).toMatch(/Kommission/);
    expect(z.ergebnis?.begruendung).toMatch(/Wettbewerbszentrale/);
  });
});

describe("Zusatzhinweise aus dem Zusammenspiel mehrerer Antworten", () => {
  it("selbst gebauter Chatbot loest einen eigenen Hinweis aus", () => {
    const hinweise = zusatzhinweise({ eigenerBot: "selbst-gebaut" });
    expect(hinweise.map((h) => h.titel).join(" ")).toMatch(/Chatbot/);
  });

  it("zugekauftes Chat-Fenster verschiebt die Pflicht zum Hersteller", () => {
    const hinweise = zusatzhinweise({ eigenerBot: "fremd-eingebunden" });
    expect(hinweise[0].text).toMatch(/Hersteller/);
  });

  it("alter Inhalt, neu veroeffentlicht, wird als Vorsicht ausgewiesen — nicht als Rechtslage", () => {
    const hinweise = zusatzhinweise({ zeitpunkt: "alt-aber-neu-veroeffentlicht", modalitaet: "bild" });
    expect(hinweise).toHaveLength(1);
    expect(hinweise[0].text).toMatch(/Vorsichtsmaßnahme/);
    expect(hinweise[0].text).toMatch(/nicht als geltende Rechtslage/);
  });

  it("bei Text greift der Vorsichtshinweis nicht, dort ist die Lage klar", () => {
    const hinweise = zusatzhinweise({ zeitpunkt: "alt-aber-neu-veroeffentlicht", modalitaet: "text" });
    expect(hinweise).toHaveLength(0);
  });
});

describe("Zurueck-Weg", () => {
  it("nimmt genau einen Schritt zurueck und stellt die Befunde wieder her", () => {
    const z = durchlaufe(...NUTZER_NEU, "Ein Bild", "Vollständig von einer KI");
    expect(z.frage?.id).toBe("q_bild_gegenstand");

    const eins = zurueck(z);
    expect(eins.frage?.id).toBe("q_bild_entstehung");
    expect(eins.schritte).toHaveLength(z.schritte.length - 1);
    expect(eins.befunde.entstehung).toBeUndefined();
    expect(eins.befunde.modalitaet).toBe("bild");
  });

  it("bleibt am Anfang stehen, statt ins Leere zu laufen", () => {
    const z = starte();
    expect(zurueck(z).frage?.id).toBe(z.frage?.id);
  });
});
