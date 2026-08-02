/**
 * Der Bild-Kennzeichner. Laeuft vollstaendig im Browser — das Bild wird nie
 * uebertragen.
 *
 * Zur Lizenz der EU-Zeichen: Sie duerfen frei und ohne Namensnennung verwendet,
 * aber NICHT veraendert werden. Deshalb wird hier nie umgefaerbt, sondern die
 * passende der amtlichen Varianten (schwarz oder weiss) gewaehlt. Die Plakette
 * hinter dem Zeichen ist kein Eingriff in das Zeichen selbst.
 */

export type Zeichen = "basis" | "generiert" | "bearbeitet";
export type Position = "oben-rechts" | "oben-links" | "unten-rechts" | "unten-links";
export type Stil = "plakette" | "nur-zeichen" | "nur-text";

export interface Kennzeichnung {
  zeichen: Zeichen;
  position: Position;
  stil: Stil;
  /** Deutscher Klartext neben dem Zeichen. Leer heisst: kein Text. */
  text: string;
  /** Hoehe des Kennzeichens als Anteil der Bildhoehe. */
  groesse: number;
}

export const VORGABE: Kennzeichnung = {
  zeichen: "basis",
  position: "oben-rechts",
  stil: "plakette",
  text: "KI-generiert",
  groesse: 0.062,
};

/** Vorschlaege fuer den Klartext. Frei ueberschreibbar. */
export const TEXTVORSCHLAEGE = [
  "KI-generiert",
  "Mit KI erstellt",
  "Mit KI bearbeitet",
  "KI-generiert · AI-generated",
];

const DATEI: Record<Zeichen, { schwarz: string; weiss: string }> = {
  basis: { schwarz: "/eu-icons/basis-schwarz.svg", weiss: "/eu-icons/basis-weiss.svg" },
  generiert: { schwarz: "/eu-icons/generiert-schwarz.svg", weiss: "/eu-icons/generiert-weiss.svg" },
  bearbeitet: { schwarz: "/eu-icons/bearbeitet-schwarz.svg", weiss: "/eu-icons/bearbeitet-weiss.svg" },
};

/* ------------------------------------------------------------- Helligkeit -- */

/** Relative Leuchtdichte nach WCAG 2.2. */
function leuchtdichte(r: number, g: number, b: number): number {
  const f = (k: number) => {
    const v = k / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function kontrast(l1: number, l2: number): number {
  const hell = Math.max(l1, l2);
  const dunkel = Math.min(l1, l2);
  return (hell + 0.05) / (dunkel + 0.05);
}

/**
 * Mittlere Leuchtdichte eines Bildausschnitts. Wird stichprobenartig gelesen —
 * bei grossen Bildern waere Pixel fuer Pixel unnoetig teuer.
 */
function bereichsHelligkeit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  b: number,
  h: number,
): number {
  const bx = Math.max(0, Math.floor(x));
  const by = Math.max(0, Math.floor(y));
  const bb = Math.max(1, Math.floor(Math.min(b, ctx.canvas.width - bx)));
  const bh = Math.max(1, Math.floor(Math.min(h, ctx.canvas.height - by)));

  const daten = ctx.getImageData(bx, by, bb, bh).data;
  const schritt = Math.max(4, Math.floor(daten.length / 4 / 2000) * 4);

  let summe = 0;
  let anzahl = 0;
  for (let i = 0; i < daten.length; i += schritt) {
    summe += leuchtdichte(daten[i], daten[i + 1], daten[i + 2]);
    anzahl++;
  }
  return anzahl > 0 ? summe / anzahl : 1;
}

/* ------------------------------------------------------------------ Laden -- */

const zwischenlager = new Map<string, HTMLImageElement>();

function ladeBild(quelle: string): Promise<HTMLImageElement> {
  const schon = zwischenlager.get(quelle);
  if (schon?.complete) return Promise.resolve(schon);

  return new Promise((fertig, fehler) => {
    const bild = new Image();
    bild.onload = () => {
      zwischenlager.set(quelle, bild);
      fertig(bild);
    };
    bild.onerror = () => fehler(new Error(`Zeichen ${quelle} konnte nicht geladen werden`));
    bild.src = quelle;
  });
}

export function dateiAlsBild(datei: File): Promise<HTMLImageElement> {
  return new Promise((fertig, fehler) => {
    const url = URL.createObjectURL(datei);
    const bild = new Image();
    bild.onload = () => {
      URL.revokeObjectURL(url);
      fertig(bild);
    };
    bild.onerror = () => {
      URL.revokeObjectURL(url);
      fehler(new Error("Das Bild konnte nicht gelesen werden."));
    };
    bild.src = url;
  });
}

/* ---------------------------------------------------------------- Zeichnen -- */

export interface Ergebnisbild {
  canvas: HTMLCanvasElement;
  /** Erreichtes Kontrastverhaeltnis zwischen Kennzeichen und Untergrund. */
  kontrastwert: number;
  /** Wurde die helle oder die dunkle Variante des Zeichens genommen? */
  variante: "schwarz" | "weiss";
}

export async function kennzeichne(
  bild: HTMLImageElement,
  einstellung: Kennzeichnung,
): Promise<Ergebnisbild> {
  const canvas = document.createElement("canvas");
  canvas.width = bild.naturalWidth;
  canvas.height = bild.naturalHeight;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Der Browser stellt keine Zeichenfläche bereit.");
  ctx.drawImage(bild, 0, 0);

  const hoehe = Math.max(18, Math.round(canvas.height * einstellung.groesse));
  const rand = Math.round(hoehe * 0.5);
  const luecke = Math.round(hoehe * 0.32);
  const innen = Math.round(hoehe * 0.34);

  // Schrift zuerst vermessen, damit die Plakettenbreite feststeht.
  const schriftgroesse = Math.round(hoehe * 0.62);
  ctx.font = `600 ${schriftgroesse}px "Inter", ui-sans-serif, system-ui, sans-serif`;
  ctx.textBaseline = "middle";
  const textbreite = einstellung.text && einstellung.stil !== "nur-zeichen"
    ? ctx.measureText(einstellung.text).width
    : 0;

  const zeigeZeichen = einstellung.stil !== "nur-text";
  let zeichenbreite = 0;
  let zeichenbild: HTMLImageElement | null = null;

  // Zuerst mit der dunklen Variante messen; welche genommen wird, entscheidet
  // sich gleich anhand der Helligkeit an der Zielstelle.
  if (zeigeZeichen) {
    zeichenbild = await ladeBild(DATEI[einstellung.zeichen].schwarz);
    const seitenverhaeltnis =
      (zeichenbild.naturalWidth || 1) / (zeichenbild.naturalHeight || 1);
    zeichenbreite = Math.round(hoehe * seitenverhaeltnis);
  }

  const inhaltsbreite =
    zeichenbreite + (zeichenbreite && textbreite ? luecke : 0) + textbreite;
  const plakettenbreite = inhaltsbreite + (einstellung.stil === "plakette" ? innen * 2 : 0);
  const plakettenhoehe = hoehe + (einstellung.stil === "plakette" ? innen * 2 : 0);

  const links = einstellung.position.endsWith("links");
  const oben = einstellung.position.startsWith("oben");
  const x = links ? rand : canvas.width - rand - plakettenbreite;
  const y = oben ? rand : canvas.height - rand - plakettenhoehe;

  // Untergrund messen — daraus folgt, ob hell auf dunkel oder dunkel auf hell.
  const untergrund = bereichsHelligkeit(ctx, x, y, plakettenbreite, plakettenhoehe);
  const dunklerUntergrund = untergrund < 0.32;
  const variante: "schwarz" | "weiss" = dunklerUntergrund ? "weiss" : "schwarz";

  const vordergrund = variante === "weiss" ? 1 : 0; // Leuchtdichte von Weiss bzw. Schwarz
  let kontrastwert = kontrast(vordergrund, untergrund);

  if (einstellung.stil === "plakette") {
    // Die Plakette sichert den Kontrast, statt ihn dem Bild zu ueberlassen.
    const plakettenFarbe = dunklerUntergrund ? "rgba(14,14,16,0.82)" : "rgba(255,255,255,0.86)";
    const plakettenLeuchtdichte = dunklerUntergrund ? 0.02 : 0.9;
    kontrastwert = kontrast(vordergrund, plakettenLeuchtdichte);

    const radius = Math.round(plakettenhoehe * 0.28);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, plakettenbreite, plakettenhoehe, radius);
    ctx.fillStyle = plakettenFarbe;
    ctx.fill();
    // Feine Kante, damit die Plakette auf unruhigem Untergrund nicht ausfranst.
    ctx.lineWidth = Math.max(1, hoehe * 0.03);
    ctx.strokeStyle = dunklerUntergrund ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.14)";
    ctx.stroke();
    ctx.restore();
  }

  const inhaltX = x + (einstellung.stil === "plakette" ? innen : 0);
  const inhaltY = y + (einstellung.stil === "plakette" ? innen : 0);

  if (zeigeZeichen) {
    // Amtliches Zeichen, unveraendert — nur die passende Variante gewaehlt.
    const quelle = variante === "weiss" ? DATEI[einstellung.zeichen].weiss : DATEI[einstellung.zeichen].schwarz;
    const gewaehlt = await ladeBild(quelle);
    ctx.drawImage(gewaehlt, inhaltX, inhaltY, zeichenbreite, hoehe);
  }

  if (textbreite > 0) {
    ctx.font = `600 ${schriftgroesse}px "Inter", ui-sans-serif, system-ui, sans-serif`;
    ctx.textBaseline = "middle";
    ctx.fillStyle = variante === "weiss" ? "#ffffff" : "#111114";
    if (einstellung.stil !== "plakette") {
      // Ohne Plakette braucht die Schrift einen eigenen Halt.
      ctx.shadowColor = variante === "weiss" ? "rgba(0,0,0,0.55)" : "rgba(255,255,255,0.65)";
      ctx.shadowBlur = Math.max(2, hoehe * 0.18);
    }
    ctx.fillText(
      einstellung.text,
      inhaltX + zeichenbreite + (zeichenbreite ? luecke : 0),
      inhaltY + hoehe / 2,
    );
    ctx.shadowBlur = 0;
  }

  return { canvas, kontrastwert, variante };
}

/* ------------------------------------------------------------------ Export -- */

export type Format = "image/jpeg" | "image/png" | "image/webp";

export function alsBlob(canvas: HTMLCanvasElement, format: Format, guete = 0.92): Promise<Blob> {
  return new Promise((fertig, fehler) => {
    canvas.toBlob(
      (blob) => (blob ? fertig(blob) : fehler(new Error("Das Bild konnte nicht erzeugt werden."))),
      format,
      format === "image/png" ? undefined : guete,
    );
  });
}

export function endungFuer(format: Format): string {
  return format === "image/jpeg" ? "jpg" : format === "image/png" ? "png" : "webp";
}
