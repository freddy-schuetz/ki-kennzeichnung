/**
 * Sanfte Begrenzung fuer die Bildpruefung.
 *
 * WICHTIG, damit sich niemand darauf verlaesst: Auf Vercel laeuft jede Route in
 * kurzlebigen, unabhaengigen Instanzen. Dieser Zaehler lebt im Arbeitsspeicher
 * einer Instanz und ist damit KEINE harte Obergrenze — er daempft Stossverkehr
 * und einzelne Dauerklicker, mehr nicht.
 *
 * Die einzige belastbare Kostenbremse ist das Ausgabelimit im Anthropic-Konto
 * (Console → Settings → Limits). Das muss gesetzt sein, bevor die Seite oeffentlich
 * geht; dieser Code ersetzt es nicht.
 */

const TAG = 24 * 60 * 60 * 1000;

interface Eintrag {
  anzahl: number;
  fenster: number;
}

const proAbsender = new Map<string, Eintrag>();
let monatsZaehler = { monat: "", anzahl: 0 };

export const GRENZE_PRO_TAG = 5;
export const GRENZE_PRO_MONAT = 1500;

function jetzt(): number {
  return Date.now();
}

function monatsschluessel(): string {
  const d = new Date();
  return `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}`;
}

/** Erste Adresse aus x-forwarded-for; hinter Vercel ist das der Besucher. */
export function absenderAus(kopf: Headers): string {
  const weitergeleitet = kopf.get("x-forwarded-for");
  if (weitergeleitet) return weitergeleitet.split(",")[0].trim();
  return kopf.get("x-real-ip") ?? "unbekannt";
}

export interface Pruefung {
  erlaubt: boolean;
  grund?: "tageslimit" | "monatslimit";
  verbleibend?: number;
}

export function pruefeUndZaehle(absender: string): Pruefung {
  const monat = monatsschluessel();
  if (monatsZaehler.monat !== monat) monatsZaehler = { monat, anzahl: 0 };
  if (monatsZaehler.anzahl >= GRENZE_PRO_MONAT) {
    return { erlaubt: false, grund: "monatslimit" };
  }

  const zeit = jetzt();
  const vorhanden = proAbsender.get(absender);

  if (!vorhanden || zeit - vorhanden.fenster > TAG) {
    proAbsender.set(absender, { anzahl: 1, fenster: zeit });
    monatsZaehler.anzahl++;
    aufraeumen(zeit);
    return { erlaubt: true, verbleibend: GRENZE_PRO_TAG - 1 };
  }

  if (vorhanden.anzahl >= GRENZE_PRO_TAG) {
    return { erlaubt: false, grund: "tageslimit" };
  }

  vorhanden.anzahl++;
  monatsZaehler.anzahl++;
  return { erlaubt: true, verbleibend: GRENZE_PRO_TAG - vorhanden.anzahl };
}

/** Haelt die Map klein — ohne das waechst sie mit jedem neuen Besucher. */
function aufraeumen(zeit: number) {
  if (proAbsender.size < 5000) return;
  for (const [schluessel, eintrag] of proAbsender) {
    if (zeit - eintrag.fenster > TAG) proAbsender.delete(schluessel);
  }
}
