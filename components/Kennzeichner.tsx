"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  VORGABE,
  TEXTVORSCHLAEGE,
  alsBlob,
  dateiAlsBild,
  endungFuer,
  kennzeichne,
  type Format,
  type Kennzeichnung,
  type Position,
  type Stil,
  type Zeichen,
} from "@/lib/kennzeichnen";
import { schreibeHerkunft } from "@/lib/metadaten";

const ZEICHEN: { wert: Zeichen; name: string; hinweis: string }[] = [
  { wert: "basis", name: "Grundzeichen", hinweis: "Kompakt — mit deutschem Text daneben" },
  { wert: "generiert", name: "AI GENERATED", hinweis: "Amtliches Zeichen für ganz von KI erzeugt" },
  { wert: "bearbeitet", name: "AI MODIFIED", hinweis: "Amtliches Zeichen für mit KI bearbeitet" },
];

const POSITIONEN: { wert: Position; name: string }[] = [
  { wert: "oben-rechts", name: "oben rechts" },
  { wert: "oben-links", name: "oben links" },
  { wert: "unten-rechts", name: "unten rechts" },
  { wert: "unten-links", name: "unten links" },
];

const STILE: { wert: Stil; name: string; hinweis: string }[] = [
  { wert: "plakette", name: "Mit Plakette", hinweis: "Sicherer Kontrast auf jedem Untergrund" },
  { wert: "nur-zeichen", name: "Nur das Zeichen", hinweis: "Am zurückhaltendsten" },
  { wert: "nur-text", name: "Nur Text", hinweis: "Ohne amtliches Zeichen" },
];

export default function Kennzeichner({ startZeichen }: { startZeichen?: Zeichen }) {
  const [datei, setDatei] = useState<File | null>(null);
  const [bild, setBild] = useState<HTMLImageElement | null>(null);
  const [einstellung, setEinstellung] = useState<Kennzeichnung>({
    ...VORGABE,
    zeichen: startZeichen ?? VORGABE.zeichen,
    text: startZeichen === "bearbeitet" ? "Mit KI bearbeitet" : VORGABE.text,
  });
  const [format, setFormat] = useState<Format>("image/jpeg");
  const [mitMetadaten, setMitMetadaten] = useState(true);
  const [kontrastwert, setKontrastwert] = useState<number | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [arbeitet, setArbeitet] = useState(false);

  const vorschau = useRef<HTMLDivElement>(null);
  const ergebnisCanvas = useRef<HTMLCanvasElement | null>(null);
  const dateiwahl = useRef<HTMLInputElement>(null);

  const zeichnen = useCallback(async () => {
    if (!bild) return;
    try {
      const { canvas, kontrastwert: k } = await kennzeichne(bild, einstellung);
      ergebnisCanvas.current = canvas;
      setKontrastwert(k);
      setFehler(null);

      const behaelter = vorschau.current;
      if (behaelter) {
        canvas.style.width = "100%";
        canvas.style.height = "auto";
        canvas.style.display = "block";
        behaelter.replaceChildren(canvas);
      }
    } catch (e) {
      setFehler(e instanceof Error ? e.message : "Das Kennzeichnen hat nicht geklappt.");
    }
  }, [bild, einstellung]);

  useEffect(() => {
    void zeichnen();
  }, [zeichnen]);

  async function annehmen(neu: File) {
    setFehler(null);
    if (!/^image\/(jpeg|png|webp)$/.test(neu.type)) {
      setFehler("Bitte ein JPEG, PNG oder WebP auswählen.");
      return;
    }
    try {
      const geladen = await dateiAlsBild(neu);
      setDatei(neu);
      setBild(geladen);
      setFormat(neu.type === "image/png" ? "image/png" : neu.type === "image/webp" ? "image/webp" : "image/jpeg");
    } catch (e) {
      setFehler(e instanceof Error ? e.message : "Das Bild konnte nicht gelesen werden.");
    }
  }

  async function herunterladen() {
    const canvas = ergebnisCanvas.current;
    if (!canvas || !datei) return;
    setArbeitet(true);
    try {
      const blob = await alsBlob(canvas, format);
      // Bewusst als ArrayBufferLike gehalten: aeo-image gibt einen neuen Puffer
      // zurueck, dessen Typ nicht auf ArrayBuffer verengt ist.
      let bytes: Uint8Array<ArrayBufferLike> = new Uint8Array(await blob.arrayBuffer());

      if (mitMetadaten) {
        try {
          bytes = schreibeHerkunft(bytes, {
            herkunft: einstellung.zeichen === "bearbeitet" ? "ki-bearbeitet" : "voll-ki",
            altText: einstellung.text || "Mit KI erstellt",
          });
        } catch {
          // Metadaten sind die Kuer. Wenn das Format sie nicht traegt, bleibt
          // das sichtbare Kennzeichen — und der Nutzer erfaehrt es.
          setFehler("Die Herkunftsangabe ließ sich nicht einbetten. Das sichtbare Kennzeichen ist gesetzt.");
        }
      }

      const basis = datei.name.replace(/\.[a-z0-9]+$/i, "");
      const url = URL.createObjectURL(new Blob([bytes as unknown as BlobPart], { type: format }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${basis}_gekennzeichnet.${endungFuer(format)}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setFehler(e instanceof Error ? e.message : "Der Export hat nicht geklappt.");
    } finally {
      setArbeitet(false);
    }
  }

  function aendern(teil: Partial<Kennzeichnung>) {
    setEinstellung((a) => ({ ...a, ...teil }));
  }

  if (!bild) {
    return (
      <div>
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) void annehmen(f);
          }}
          className="karte border-dashed border-linie-stark p-12 text-center"
        >
          <p className="font-display text-xl font-semibold">Bild hierher ziehen</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-tinte-weich">
            JPEG, PNG oder WebP. Das Bild bleibt auf deinem Gerät — es wird nicht hochgeladen,
            nicht gespeichert und nicht an uns übertragen.
          </p>
          <button
            type="button"
            onClick={() => dateiwahl.current?.click()}
            className="mt-6 rounded-full bg-tinte px-6 py-3 font-medium text-flaeche transition hover:opacity-90"
          >
            Bild auswählen
          </button>
          <input
            ref={dateiwahl}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-nur"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void annehmen(f);
            }}
          />
        </div>
        {fehler && <p className="mt-4 text-sm text-pflicht">{fehler}</p>}
      </div>
    );
  }

  const kontrastGut = (kontrastwert ?? 0) >= 4.5;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div>
        <div ref={vorschau} className="overflow-hidden rounded-xl border border-linie bg-karte" />
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-tinte-weich">
          <span>
            {bild.naturalWidth} × {bild.naturalHeight} Pixel — volle Auflösung bleibt erhalten
          </span>
          {kontrastwert !== null && (
            <span className={kontrastGut ? "text-keine" : "text-gelockert"}>
              Kontrast {kontrastwert.toFixed(1)} zu 1 {kontrastGut ? "— gut lesbar" : "— besser die Plakette nutzen"}
            </span>
          )}
        </div>
        {fehler && <p className="mt-3 text-sm text-pflicht">{fehler}</p>}
      </div>

      <div className="space-y-6">
        <Feld titel="Zeichen">
          <div className="space-y-2">
            {ZEICHEN.map((z) => (
              <Wahl
                key={z.wert}
                name="zeichen"
                gewaehlt={einstellung.zeichen === z.wert}
                aufWahl={() => aendern({ zeichen: z.wert })}
                titel={z.name}
                hinweis={z.hinweis}
              />
            ))}
          </div>
        </Feld>

        <Feld titel="Text daneben">
          <input
            value={einstellung.text}
            onChange={(e) => aendern({ text: e.target.value })}
            placeholder="leer lassen für kein Text"
            className="w-full rounded-lg border border-linie bg-karte px-3 py-2.5 text-sm"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {TEXTVORSCHLAEGE.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => aendern({ text: t })}
                className="rounded-full border border-linie px-2.5 py-1 text-xs transition hover:border-tinte"
              >
                {t}
              </button>
            ))}
          </div>
        </Feld>

        <Feld titel="Stil">
          <div className="space-y-2">
            {STILE.map((s) => (
              <Wahl
                key={s.wert}
                name="stil"
                gewaehlt={einstellung.stil === s.wert}
                aufWahl={() => aendern({ stil: s.wert })}
                titel={s.name}
                hinweis={s.hinweis}
              />
            ))}
          </div>
        </Feld>

        <Feld titel="Ecke">
          <div className="grid grid-cols-2 gap-2">
            {POSITIONEN.map((p) => (
              <button
                key={p.wert}
                type="button"
                onClick={() => aendern({ position: p.wert })}
                className={`rounded-lg border px-3 py-2 text-sm transition ${
                  einstellung.position === p.wert
                    ? "border-tinte bg-tinte text-flaeche"
                    : "border-linie hover:border-tinte"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </Feld>

        <Feld titel={`Größe: ${Math.round(einstellung.groesse * 100)} % der Bildhöhe`}>
          <input
            type="range"
            min={3}
            max={14}
            step={0.5}
            value={einstellung.groesse * 100}
            onChange={(e) => aendern({ groesse: Number(e.target.value) / 100 })}
            className="w-full"
            aria-label="Größe des Kennzeichens"
          />
        </Feld>

        <Feld titel="Format">
          <div className="flex gap-2">
            {(["image/jpeg", "image/png", "image/webp"] as Format[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFormat(f)}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm uppercase transition ${
                  format === f ? "border-tinte bg-tinte text-flaeche" : "border-linie hover:border-tinte"
                }`}
              >
                {endungFuer(f)}
              </button>
            ))}
          </div>
        </Feld>

        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={mitMetadaten}
            onChange={(e) => setMitMetadaten(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            <span className="font-medium">Herkunft zusätzlich unsichtbar eintragen</span>
            <span className="mt-0.5 block text-tinte-weich">
              Plattformen lesen das aus und setzen ihr eigenes Label. Erfüllt für sich genommen
              keine Pflicht und übersteht viele Upload-Wege nicht — schadet aber nie.
            </span>
          </span>
        </label>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => void herunterladen()}
            disabled={arbeitet}
            className="w-full rounded-full bg-tinte px-6 py-3.5 font-medium text-flaeche transition hover:opacity-90 disabled:opacity-50"
          >
            {arbeitet ? "Wird erstellt …" : "Gekennzeichnetes Bild herunterladen"}
          </button>
          <button
            type="button"
            onClick={() => dateiwahl.current?.click()}
            className="w-full text-sm text-tinte-weich underline underline-offset-4 hover:text-tinte"
          >
            Anderes Bild
          </button>
          <input
            ref={dateiwahl}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-nur"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void annehmen(f);
            }}
          />
        </div>

        <div className="karte p-4 text-sm">
          <p className="font-medium">Nicht vergessen: der Alternativtext</p>
          <p className="mt-1 leading-relaxed text-tinte-weich">
            Ein eingebranntes Zeichen ist für Screenreader unsichtbar. Übernimm den Hinweis auch in
            den Alt-Text deines Bildes:
          </p>
          <code className="mt-2 block rounded-lg bg-flaeche px-3 py-2 text-xs">
            {einstellung.text || "Mit KI erstellt"} — {"{deine Bildbeschreibung}"}
          </code>
        </div>
      </div>
    </div>
  );
}

function Feld({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium">{titel}</p>
      {children}
    </div>
  );
}

function Wahl({
  name,
  gewaehlt,
  aufWahl,
  titel,
  hinweis,
}: {
  name: string;
  gewaehlt: boolean;
  aufWahl: () => void;
  titel: string;
  hinweis: string;
}) {
  return (
    <label
      className={`flex cursor-pointer gap-3 rounded-lg border p-3 transition ${
        gewaehlt ? "border-tinte bg-karte" : "border-linie hover:border-linie-stark"
      }`}
    >
      <input type="radio" name={name} checked={gewaehlt} onChange={aufWahl} className="mt-1" />
      <span className="text-sm">
        <span className="block font-medium">{titel}</span>
        <span className="mt-0.5 block text-tinte-weich">{hinweis}</span>
      </span>
    </label>
  );
}
