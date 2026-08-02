/**
 * Wiener Sachtextformel — Lesbarkeit deutscher Sachtexte.
 *
 * Ergebnis ist eine Schulstufe zwischen etwa 4 und 15: 4 heisst sehr leicht,
 * 15 sehr schwer. Zielniveau B1 liegt bei rund 8 bis 10.
 *
 * Die Formel ist der messbare Teil des Bauprinzips „niedrigschwellig“. Ohne
 * Messung bleibt Verstaendlichkeit eine Absichtserklaerung, die beim naechsten
 * Umformulieren still verlorengeht.
 */

const VOKALE = "aeiouäöüy";

/**
 * Silbenzahl eines deutschen Wortes, genaehert ueber Vokalgruppen.
 * Fuer die Formel reicht das: sie braucht Anteile ueber viele Woerter, keine
 * exakte Trennung im Einzelfall.
 */
export function silben(wort: string): number {
  const w = wort.toLowerCase().replace(/[^a-zäöüß]/g, "");
  if (!w) return 0;

  let zahl = 0;
  let imVokal = false;
  for (const z of w) {
    const istVokal = VOKALE.includes(z);
    if (istVokal && !imVokal) zahl++;
    imVokal = istVokal;
  }

  // Stummes -e am Wortende zaehlt nicht als eigene Silbe ("Farbe" hat zwei,
  // nicht drei) — ausser das Wort besteht nur daraus.
  if (zahl > 1 && /[^aeiouäöüy]e$/.test(w)) zahl--;

  return Math.max(1, zahl);
}

function woerter(text: string): string[] {
  return text
    .replace(/[–—]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^[^\wäöüÄÖÜß]+|[^\wäöüÄÖÜß]+$/g, ""))
    .filter((w) => w.length > 0 && /[a-zäöüßA-ZÄÖÜ]/.test(w));
}

function saetze(text: string): number {
  const treffer = text.split(/[.!?:;]+/).filter((s) => woerter(s).length > 0);
  return Math.max(1, treffer.length);
}

export interface Lesewert {
  stufe: number;
  woerter: number;
  mittlereSatzlaenge: number;
}

export interface Wortstatistik {
  anzahlWoerter: number;
  /** Laengster Satz in Woertern. */
  maxSatzlaenge: number;
  /** Woerter ueber 18 Zeichen — im Deutschen fast immer eine Zumutung. */
  bandwuermer: string[];
  /** Woerter mit vier oder mehr Silben. */
  vielsilbige: string[];
  /**
   * Obergrenze fuer vielsilbige Woerter: ein Viertel des Textes, mindestens
   * eines. Absolut zu zaehlen waere im Deutschen unfair — eine Aufzaehlung wie
   * „Produkttext, Angebot, Werbung, Stellenanzeige“ ist gut lesbar, obwohl sie
   * lange Woerter enthaelt. Schwer wird es erst, wenn sie ueberhandnehmen.
   */
  vielsilbigErlaubt: number;
}

/**
 * Robuste Einzelmasse fuer KURZE Texte.
 *
 * Die Wiener Sachtextformel braucht Fliesstext — bei einem Vier-Wort-Satz macht
 * ein einziges mehrsilbiges Wort ein Viertel der Statistik aus und der Wert
 * schiesst nach oben, obwohl der Satz kinderleicht ist. („Worueber informiert
 * der Text?“ ergibt Stufe 14.) Fuer einzelne Fragen misst man deshalb besser
 * die Dinge, die auch im Kurzen aussagekraeftig bleiben: Satzlaenge, Wortlaenge,
 * Silbenzahl. Die Formel selbst gilt erst ueber die Summe aller Texte.
 */
export function wortstatistik(text: string): Wortstatistik {
  const teile = text.split(/[.!?:;]+/).filter((s) => woerter(s).length > 0);
  const maxSatzlaenge = teile.reduce((m, s) => Math.max(m, woerter(s).length), 0);
  const ws = woerter(text);

  return {
    anzahlWoerter: ws.length,
    maxSatzlaenge,
    bandwuermer: ws.filter((w) => w.replace(/[^a-zäöüßA-ZÄÖÜ]/g, "").length > 18),
    vielsilbige: ws.filter((w) => silben(w) >= 4),
    vielsilbigErlaubt: Math.max(1, Math.ceil(ws.length * 0.25)),
  };
}

export function wienerSachtextformel(text: string): Lesewert {
  const ws = woerter(text);
  if (ws.length === 0) return { stufe: 0, woerter: 0, mittlereSatzlaenge: 0 };

  const anzahlSaetze = saetze(text);
  const silbenzahlen = ws.map(silben);

  const ms = (silbenzahlen.filter((s) => s >= 3).length / ws.length) * 100;
  const sl = ws.length / anzahlSaetze;
  const iw = (ws.filter((w) => w.length > 6).length / ws.length) * 100;
  const es = (silbenzahlen.filter((s) => s === 1).length / ws.length) * 100;

  const stufe = 0.1935 * ms + 0.1672 * sl + 0.1297 * iw - 0.0327 * es - 0.875;

  return {
    stufe: Math.round(stufe * 10) / 10,
    woerter: ws.length,
    mittlereSatzlaenge: Math.round(sl * 10) / 10,
  };
}
