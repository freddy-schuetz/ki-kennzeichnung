"use client";

import { useRef, useState } from "react";
import { liesBefund, quelltypInKlartext, type Befund } from "@/lib/metadaten";

/**
 * Der Verifizierer — bewusst nur lesend.
 *
 * Er zeigt, was in einer Bilddatei steckt. Er prueft KEINE Signaturen und faellt
 * kein Urteil darueber, ob ein Bild von einer KI stammt. Das ist keine Bequemlich-
 * keit, sondern der ehrliche Stand der Technik: Fehlende Content Credentials sind
 * kein Beweis gegen KI-Erzeugung, und unabhaengige Untersuchungen zeigen, dass
 * selbst etablierte C2PA-Pruefer einander widersprechen.
 */
export default function Pruefer() {
  const [name, setName] = useState<string | null>(null);
  const [befund, setBefund] = useState<Befund | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const dateiwahl = useRef<HTMLInputElement>(null);

  async function pruefen(datei: File) {
    setFehler(null);
    try {
      const bytes = new Uint8Array(await datei.arrayBuffer());
      setBefund(liesBefund(bytes));
      setName(datei.name);
    } catch {
      setFehler("Die Datei konnte nicht gelesen werden.");
    }
  }

  return (
    <div>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) void pruefen(f);
        }}
        className="karte border-dashed border-linie-stark p-10 text-center"
      >
        <p className="font-display text-lg font-semibold">Bild hierher ziehen</p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-tinte-weich">
          Wird nur in deinem Browser gelesen und nirgends hingeschickt.
        </p>
        <button
          type="button"
          onClick={() => dateiwahl.current?.click()}
          className="mt-5 rounded-full border border-tinte px-5 py-2.5 text-sm font-medium transition hover:bg-tinte hover:text-flaeche"
        >
          Bild auswählen
        </button>
        <input
          ref={dateiwahl}
          type="file"
          accept="image/*"
          className="sr-nur"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void pruefen(f);
          }}
        />
      </div>

      {fehler && <p className="mt-4 text-sm text-pflicht">{fehler}</p>}

      {befund && (
        <div className="mt-8">
          <p className="text-sm text-tinte-zart">{name}</p>

          <div className="karte mt-3 divide-y divide-linie">
            <Zeile
              titel="Herkunftsangabe im Bild"
              wert={
                befund.digitalSourceType
                  ? (quelltypInKlartext(befund.digitalSourceType) ?? befund.digitalSourceType)
                  : "keine eingetragen"
              }
              gut={!!befund.digitalSourceType}
            />
            <Zeile
              titel="Content Credentials"
              wert={befund.c2paVorhanden ? "vorhanden (Signatur nicht geprüft)" : "keine gefunden"}
              gut={befund.c2paVorhanden}
            />
            <Zeile titel="Alternativtext" wert={befund.altText || "keiner hinterlegt"} gut={!!befund.altText} />
            <Zeile titel="Dateiformat" wert={befund.format} />
          </div>

          <div className="karte mt-6 border-strittig/30 bg-strittig-weich p-5">
            <p className="font-medium">Was dieser Befund nicht sagt</p>
            <ul className="mt-2 space-y-1.5 text-sm leading-relaxed">
              <li>
                Fehlt eine Herkunftsangabe, heißt das <strong>nicht</strong>, dass das Bild echt ist.
                Die allermeisten Wege ins Netz löschen solche Angaben — CDN, Bildgrößen im
                Redaktionssystem, jeder Upload zu einem sozialen Netzwerk.
              </li>
              <li>
                Steht eine Angabe drin, ist sie eine <strong>Behauptung</strong>, kein Beweis. Wir
                prüfen keine Signaturen.
              </li>
              <li>
                Ein sichtbares Kennzeichen im Bild sehen wir hier nicht — dafür schau dir das Bild
                selbst an.
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function Zeile({ titel, wert, gut }: { titel: string; wert: string; gut?: boolean }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 p-4">
      <p className="text-sm font-medium">{titel}</p>
      <p className={`text-sm ${gut === undefined ? "text-tinte-weich" : gut ? "text-keine" : "text-tinte-weich"}`}>
        {wert}
      </p>
    </div>
  );
}
