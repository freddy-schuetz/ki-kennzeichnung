"use client";

import { useRef, useState } from "react";
import type { BildhilfeFeld, Option } from "@/lib/types";

/**
 * Die KI-Zweitmeinung — bewusst eng gefasst.
 *
 * Das Modell beantwortet ausschliesslich WAHRNEHMUNGSFRAGEN: Wirkt das wie ein
 * Foto? Was ist die Hauptsache im Bild? Es bekommt keinen Gesetzestext, faellt
 * kein Urteil und entscheidet nichts — es belegt eine Antwort vor, die der
 * Nutzer uebernehmen oder verwerfen kann. Die rechtliche Schlussfolgerung zieht
 * allein der Entscheidungsbaum.
 *
 * Das ist der EINZIGE Schritt im ganzen Werkzeug, bei dem etwas den Rechner
 * verlaesst. Deshalb steht der Hinweis genau hier und nicht im Kleingedruckten.
 */
export default function Bildhilfe({
  feld,
  bild,
  aufBild,
  optionen,
  aufVorschlag,
}: {
  feld: BildhilfeFeld;
  bild: File | null;
  aufBild: (f: File | null) => void;
  optionen: Option[];
  aufVorschlag: (v: { optionIndex: number; text: string } | null) => void;
}) {
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [gesagt, setGesagt] = useState<string | null>(null);
  const dateiwahl = useRef<HTMLInputElement>(null);

  async function pruefen(datei: File) {
    setLaeuft(true);
    setFehler(null);
    setGesagt(null);
    aufVorschlag(null);

    try {
      const koerper = new FormData();
      koerper.append("bild", datei);
      koerper.append("feld", feld);

      const antwort = await fetch("/api/bildhilfe", { method: "POST", body: koerper });
      const daten = await antwort.json();

      if (!antwort.ok) {
        setFehler(daten.fehler ?? "Das hat gerade nicht geklappt.");
        return;
      }

      // Die Antwort wird ueber die im Regelwerk hinterlegten Werte zugeordnet —
      // nicht ueber die Reihenfolge. Sonst verrutscht der Vorschlag still,
      // sobald jemand eine Option einfuegt.
      const index = optionen.findIndex(
        (o) => o.setzt && (o.setzt as Record<string, unknown>)[feld] === daten.wert,
      );
      setGesagt(daten.begruendung ?? null);
      if (index >= 0) aufVorschlag({ optionIndex: index, text: optionen[index].text });
      else setFehler("Die Bildprüfung war sich nicht sicher. Entscheide bitte selbst.");
    } catch {
      setFehler("Die Bildprüfung ist nicht erreichbar. Entscheide bitte selbst.");
    } finally {
      setLaeuft(false);
    }
  }

  return (
    <div className="mt-5 rounded-xl border border-dashed border-linie-stark bg-karte p-4">
      <p className="text-sm font-medium">Unsicher? Lass das Bild ansehen.</p>
      <p className="mt-1 text-sm leading-relaxed text-tinte-weich">
        Die Bildprüfung beurteilt nur, wie das Bild <em>wirkt</em> — sie entscheidet nichts und kennt
        das Gesetz nicht. Du wählst am Ende selbst.
      </p>

      <input
        ref={dateiwahl}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-nur"
        onChange={(e) => {
          const datei = e.target.files?.[0];
          if (!datei) return;
          aufBild(datei);
          void pruefen(datei);
        }}
      />

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={laeuft}
          onClick={() => (bild ? void pruefen(bild) : dateiwahl.current?.click())}
          className="rounded-full border border-linie-stark px-4 py-2 text-sm font-medium transition hover:border-tinte disabled:opacity-50"
        >
          {laeuft ? "Wird angesehen …" : bild ? `„${bild.name}“ ansehen lassen` : "Bild auswählen"}
        </button>
        {bild && (
          <button
            type="button"
            onClick={() => dateiwahl.current?.click()}
            className="text-sm text-tinte-weich underline underline-offset-4 hover:text-tinte"
          >
            anderes Bild
          </button>
        )}
      </div>

      {/* Ehrlichkeit an der Stelle, an der es passiert. */}
      <p className="mt-3 text-xs leading-relaxed text-tinte-zart">
        Für diesen Schritt — und nur für ihn — wird das Bild an unseren Server und von dort an das
        Sprachmodell übertragen. Es wird nicht gespeichert. Der Rest des Werkzeugs, auch das
        Kennzeichnen selbst, läuft vollständig in deinem Browser.
      </p>

      {gesagt && (
        <p className="mt-3 border-l-2 border-linie-stark pl-3 text-sm leading-relaxed text-tinte-weich">
          {gesagt}
        </p>
      )}
      {fehler && <p className="mt-3 text-sm text-pflicht">{fehler}</p>}
    </div>
  );
}
