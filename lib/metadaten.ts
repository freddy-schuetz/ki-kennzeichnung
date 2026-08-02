import { DIGITAL_SOURCE_TYPE, detectFormat, readMetadata, writeMetadata } from "aeo-image";

/**
 * Eingebettete Herkunftsangabe — IPTC `Iptc4xmpExt:DigitalSourceType` im XMP.
 *
 * Wichtig fuer die Einordnung: Diese Angabe erfuellt KEINE Pflicht der Nutzer
 * dieses Werkzeugs. Die maschinenlesbare Markierung nach Art. 50 Abs. 2 schuldet
 * der Hersteller des KI-Systems, nicht wer damit arbeitet. Sie ist trotzdem
 * sinnvoll: Plattformen wie Instagram, YouTube und LinkedIn lesen sie aus und
 * setzen daraufhin ihr eigenes Label, und das Google Merchant Center verlangt
 * sie fuer KI-Produktbilder sogar ausdruecklich.
 *
 * Was sie nicht kann: den Weg durchs Netz ueberleben. Cloudflare Images, viele
 * CMS-Bildpipelines und die meisten Upload-Strecken werfen Metadaten weg.
 * Deshalb ist das sichtbare Kennzeichen die Hauptsache und dieses hier die Kuer.
 */

export type Herkunft = "voll-ki" | "ki-bearbeitet";

export interface Herkunftsangabe {
  herkunft: Herkunft;
  /** Alternativtext — ein eingebranntes Zeichen ist fuer Screenreader unsichtbar. */
  altText?: string;
  beschreibung?: string;
}

const QUELLTYP: Record<Herkunft, string> = {
  "voll-ki": DIGITAL_SOURCE_TYPE.trainedAlgorithmicMedia,
  "ki-bearbeitet": DIGITAL_SOURCE_TYPE.compositeWithTrainedAlgorithmicMedia,
};

export function formatVon(bytes: Uint8Array): string {
  try {
    return detectFormat(bytes);
  } catch {
    return "unknown";
  }
}

/**
 * Schreibt die Herkunft ins Bild. Reihenfolge ist zwingend: erst das Kennzeichen
 * einbrennen, dann diese Funktion — `canvas.toBlob()` verwirft jede Metadatenspur.
 */
export function schreibeHerkunft(bytes: Uint8Array, angabe: Herkunftsangabe): Uint8Array {
  return writeMetadata(bytes, {
    digitalSourceType: QUELLTYP[angabe.herkunft],
    ...(angabe.altText ? { altText: angabe.altText } : {}),
    ...(angabe.beschreibung ? { description: angabe.beschreibung } : {}),
    // Nach IPTC-Empfehlung bleibt `creator` bei vollstaendig KI-erzeugten
    // Bildern leer — wer den Prompt geschrieben hat, ist nicht der Urheber.
  });
}

export interface Befund {
  format: string;
  digitalSourceType?: string;
  altText?: string;
  beschreibung?: string;
  /** Sind Content Credentials (C2PA) im Container? Ohne Pruefung der Signatur. */
  c2paVorhanden: boolean;
}

export function liesBefund(bytes: Uint8Array): Befund {
  const format = formatVon(bytes);
  let gelesen: ReturnType<typeof readMetadata> | null = null;
  try {
    gelesen = readMetadata(bytes);
  } catch {
    gelesen = null;
  }

  return {
    format,
    digitalSourceType: gelesen?.digitalSourceType,
    altText: gelesen?.altText,
    beschreibung: gelesen?.description,
    c2paVorhanden: hatContentCredentials(bytes, format),
  };
}

/** Menschenlesbare Einordnung eines DigitalSourceType-Werts. */
export function quelltypInKlartext(wert?: string): string | null {
  if (!wert) return null;
  const kurz = wert.split("/").pop() ?? wert;
  const tabelle: Record<string, string> = {
    trainedAlgorithmicMedia: "vollständig von einer KI erzeugt",
    compositeWithTrainedAlgorithmicMedia: "mit KI bearbeitet oder zusammengesetzt",
    compositeSynthetic: "aus echten und erzeugten Teilen zusammengesetzt",
    algorithmicMedia: "von einem Programm erzeugt, ohne trainiertes Modell",
    digitalCapture: "mit einer Kamera aufgenommen",
    softwareImage: "in einem Grafikprogramm erstellt",
  };
  return tabelle[kurz] ?? kurz;
}

/* ------------------------------------------------------ Content Credentials --
 * Wir pruefen nur, OB ein C2PA-Block im Container liegt — nicht, ob seine
 * Signatur gueltig ist. Das ehrlich zu sagen ist wichtiger, als es zu koennen:
 * unabhaengige Untersuchungen zeigen, dass selbst etablierte C2PA-Validatoren
 * einander widersprechen. */

function textAn(bytes: Uint8Array, pos: number, laenge: number): string {
  let s = "";
  for (let i = pos; i < Math.min(pos + laenge, bytes.length); i++) {
    s += String.fromCharCode(bytes[i]);
  }
  return s;
}

function hatContentCredentials(bytes: Uint8Array, format: string): boolean {
  try {
    if (format === "png") return pngHatChunk(bytes, "caBX");
    if (format === "jpeg") return jpegHatApp11Jumbf(bytes);
    if (format === "webp") return riffHatChunk(bytes, "C2PA");
  } catch {
    return false;
  }
  return false;
}

function pngHatChunk(bytes: Uint8Array, typ: string): boolean {
  let pos = 8; // PNG-Signatur
  const sicht = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  while (pos + 8 <= bytes.length) {
    const laenge = sicht.getUint32(pos);
    if (textAn(bytes, pos + 4, 4) === typ) return true;
    pos += 12 + laenge;
  }
  return false;
}

function jpegHatApp11Jumbf(bytes: Uint8Array): boolean {
  let pos = 2; // SOI
  const sicht = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  while (pos + 4 <= bytes.length && bytes[pos] === 0xff) {
    const marker = bytes[pos + 1];
    if (marker === 0xda || marker === 0xd9) break; // ab hier Bilddaten
    const laenge = sicht.getUint16(pos + 2);
    if (marker === 0xeb) {
      // APP11 traegt JUMBF-Boxen; darin steht der C2PA-Manifest-Store.
      const kopf = textAn(bytes, pos + 4, Math.min(laenge, 64));
      if (kopf.includes("jumb") || kopf.includes("c2pa")) return true;
    }
    pos += 2 + laenge;
  }
  return false;
}

function riffHatChunk(bytes: Uint8Array, typ: string): boolean {
  let pos = 12; // "RIFF" + Groesse + "WEBP"
  const sicht = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  while (pos + 8 <= bytes.length) {
    const kennung = textAn(bytes, pos, 4);
    const laenge = sicht.getUint32(pos + 4, true);
    if (kennung === typ) return true;
    pos += 8 + laenge + (laenge % 2); // Chunks sind auf gerade Laenge gepolstert
  }
  return false;
}
