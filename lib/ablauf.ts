import { ERGEBNISSE, REGELVERSION, STARTFRAGE, ergebnisFuer, ergebnisNach, frageNach, istErgebnis } from "./regelwerk";
import type { Befunde, Durchlauf, Ergebnis, Frage } from "./types";

/**
 * Der Ablauf durch den Entscheidungsbaum. Reine Zustandslogik ohne Wertung —
 * jede inhaltliche Entscheidung steht in regelwerk.ts.
 */

export interface Zustand {
  /** Aktuelle Frage, solange der Durchlauf laeuft. */
  frage?: Frage;
  /** Steht fest, sobald ein Blatt erreicht ist. */
  ergebnis?: Ergebnis;
  /** Gegangener Weg — fuer den Zurueck-Weg und den Nachweis. */
  schritte: { frageId: string; frage: string; antwort: string; quelle: string }[];
  befunde: Partial<Befunde>;
  /** Wurde unterwegs eine KI-Vorbelegung angenommen? Gehoert in den Nachweis. */
  bildhilfeGenutzt: boolean;
}

export function starte(): Zustand {
  return { frage: frageNach(STARTFRAGE), schritte: [], befunde: {}, bildhilfeGenutzt: false };
}

export function antworte(zustand: Zustand, optionIndex: number, perBildhilfe = false): Zustand {
  const frage = zustand.frage;
  if (!frage) return zustand;

  const option = frage.optionen[optionIndex];
  if (!option) return zustand;

  const befunde = { ...zustand.befunde, ...(option.setzt ?? {}) };
  const schritte = [
    ...zustand.schritte,
    { frageId: frage.id, frage: frage.text, antwort: option.text, quelle: frage.quelle },
  ];
  const bildhilfeGenutzt = zustand.bildhilfeGenutzt || perBildhilfe;

  if (istErgebnis(option.weiter)) {
    const id = ergebnisFuer(option.weiter, befunde.hauptgegenstand);
    return { ergebnis: ergebnisNach(id), schritte, befunde, bildhilfeGenutzt };
  }

  return { frage: frageNach(option.weiter), schritte, befunde, bildhilfeGenutzt };
}

/** Einen Schritt zurueck. Der Weg wird neu abgespielt, damit die Befunde stimmen. */
export function zurueck(zustand: Zustand): Zustand {
  if (zustand.schritte.length === 0) return zustand;

  const bisher = zustand.schritte.slice(0, -1);
  let neu = starte();
  for (const schritt of bisher) {
    const frage = neu.frage;
    if (!frage) break;
    const index = frage.optionen.findIndex((o) => o.text === schritt.antwort);
    if (index < 0) break;
    neu = antworte(neu, index);
  }
  return { ...neu, bildhilfeGenutzt: zustand.bildhilfeGenutzt };
}

/**
 * Wie tief kann es von hier aus noch gehen? Ergibt eine ehrliche
 * Fortschrittsanzeige statt einer erfundenen Gesamtzahl.
 */
export function restTiefe(frageId: string | undefined, gesehen = new Set<string>()): number {
  if (!frageId) return 0;
  const frage = frageNach(frageId);
  if (!frage || gesehen.has(frageId)) return 0;
  gesehen.add(frageId);

  let tiefste = 0;
  for (const o of frage.optionen) {
    const weiter = istErgebnis(o.weiter) ? 0 : restTiefe(o.weiter, new Set(gesehen));
    tiefste = Math.max(tiefste, weiter);
  }
  return 1 + tiefste;
}

export function fortschritt(zustand: Zustand): { schritt: number; von: number } {
  const getan = zustand.schritte.length;
  const rest = zustand.ergebnis ? 0 : restTiefe(zustand.frage?.id);
  return { schritt: getan + (zustand.ergebnis ? 0 : 1), von: getan + rest };
}

export function alsDurchlauf(
  zustand: Zustand,
  zusatz: { asset?: string; verantwortlich?: string } = {},
): Durchlauf | undefined {
  if (!zustand.ergebnis) return undefined;
  return {
    schritte: zustand.schritte.map((s) => ({ frage: s.frage, antwort: s.antwort, quelle: s.quelle })),
    befunde: zustand.befunde,
    ergebnis: zustand.ergebnis,
    zeitpunkt: new Date().toISOString(),
    regelversion: REGELVERSION,
    bildhilfeGenutzt: zustand.bildhilfeGenutzt,
    ...zusatz,
  };
}

/** Alle Ergebnisse — fuer Uebersichtsseiten und Tests. */
export function alleErgebnisse(): Ergebnis[] {
  return ERGEBNISSE;
}
