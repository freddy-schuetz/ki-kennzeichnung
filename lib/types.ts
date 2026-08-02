/**
 * Typen des Pflicht-Tests.
 *
 * Grundsatz des ganzen Werkzeugs: Eine `Frage` fragt ausschliesslich nach
 * Tatsachen, die der Nutzer aus eigener Anschauung kennt. Rechtsbegriffe
 * gehoeren in `Ergebnis.rechtsgrundlage` und `Ergebnis.wortlaut` — niemals in
 * `Frage.text` oder `Option.text`. Die Datei tests/sprache.test.ts erzwingt das.
 */

/** Rolle nach KI-VO — wird ermittelt, nie erfragt. */
export type Rolle = "anbieter" | "nutzer" | "beides" | "privat";

/** Ergebnisstufe. `strittig` ist bewusst eine eigene Stufe: Wo Kommission und
 *  Wettbewerbszentrale sich widersprechen, behauptet das Werkzeug nichts. */
export type Stufe = "pflicht" | "gelockert" | "strittig" | "keine";

export interface Option {
  /** Antworttext in Alltagssprache. Keine Rechtsbegriffe. */
  text: string;
  /** Optionale Beispiele — ersetzen Definitionen, wo ein Begriff unvermeidbar ist. */
  beispiel?: string;
  /** Naechste Frage-ID oder Ergebnis-ID (mit Praefix `r_`). */
  weiter: string;
  /** Merkt Tatsachen fuer spaetere Fragen, das Ergebnis und den Nachweis. */
  setzt?: Partial<Befunde>;
}

export interface Frage {
  id: string;
  /** Die Frage selbst. Ein Satz, Alltagssprache, keine Rechtsbegriffe. */
  text: string;
  /** Optionaler Zusatz unter der Frage — erklaert, warum gefragt wird. */
  hinweis?: string;
  optionen: Option[];
  /** Fundstelle. Wird NICHT an der Frage angezeigt, sondern erst im Ergebnis
   *  und im Nachweis-Protokoll. */
  quelle: string;
  /** Kann die KI-Zweitmeinung hier eine Vorbelegung liefern? Sie beantwortet
   *  ausschliesslich Wahrnehmungsfragen und entscheidet nie. */
  bildhilfe?: BildhilfeFeld;
}

/** Die drei Wahrnehmungsfragen, die ein Bildmodell beantworten darf. */
export type BildhilfeFeld = "wirktWieFoto" | "hauptgegenstand" | "koennteEchtWirken";

/** Tatsachen, die im Verlauf gesammelt werden. Gehen unveraendert in den Nachweis. */
export interface Befunde {
  rolle: Rolle;
  eigenerBot: "fremd-eingebunden" | "selbst-gebaut" | "keiner";
  zeitpunkt: "vor-stichtag-veroeffentlicht" | "alt-aber-neu-veroeffentlicht" | "neu";
  modalitaet: "bild" | "video-ton" | "text" | "personenerkennung";
  entstehung: "ki-erzeugt" | "ki-bearbeitet" | "ohne-ki";
  hauptgegenstand: "sache-oder-raum" | "person" | "ort-landschaft" | "unmoeglich";
  wirktWieFoto: boolean;
  kontext: "werblich-informativ" | "kuenstlerisch";
  textOeffentlich: boolean;
  textZweck: "werbend" | "informierend";
  textThema: "oeffentliche-angelegenheit" | "eigenes-umfeld";
  redaktionellGeprueft: boolean;
}

export interface Ergebnis {
  id: string;
  stufe: Stufe;
  /** Die Handlungsanweisung. EIN Satz. Steht ganz oben. */
  handlung: string;
  /** Warum — in Alltagssprache, 1-3 Saetze. Rechtsbegriffe hier erlaubt. */
  begruendung: string;
  /** Fundstelle, z.B. "Art. 50 Abs. 4 KI-VO; Leitlinien Rz. 113". */
  rechtsgrundlage: string;
  /** Gesetzeswortlaut — wird eingeklappt ganz unten gezeigt. */
  wortlaut?: string;
  /** Fuehrt der Weg zum Bild-Kennzeichner? */
  zumKennzeichner?: boolean;
  /** Welches EU-Zeichen passt, wenn gekennzeichnet wird. */
  zeichen?: "generiert" | "bearbeitet";
  /** Zweite und dritte Ebene: Plattformregeln und Irrefuehrungsrecht gelten
   *  unabhaengig von der KI-VO. Bleiben dem Hauptergebnis untergeordnet. */
  weitereEbenen?: { titel: string; text: string }[];
}

/** Ein abgeschlossener Durchlauf — Grundlage des Nachweis-Protokolls. */
export interface Durchlauf {
  schritte: { frage: string; antwort: string; quelle: string }[];
  befunde: Partial<Befunde>;
  ergebnis: Ergebnis;
  /** ISO-Zeitstempel, im Browser gesetzt. */
  zeitpunkt: string;
  regelversion: string;
  /** Freitext des Nutzers: Datei- oder Asset-Bezeichnung. */
  asset?: string;
  /** Freitext des Nutzers: wer die Entscheidung getroffen hat. */
  verantwortlich?: string;
  /** Kam eine KI-Vorbelegung zum Einsatz? Gehoert in den Nachweis. */
  bildhilfeGenutzt?: boolean;
}
