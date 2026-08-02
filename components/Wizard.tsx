"use client";

import { useRef, useState } from "react";
import { antworte, fortschritt, starte, zurueck, type Zustand } from "@/lib/ablauf";
import ErgebnisAnsicht from "./ErgebnisAnsicht";
import Bildhilfe from "./Bildhilfe";

/**
 * Der Pflicht-Test. Eine Frage pro Schirm, grosse Antwortflaechen, jederzeit
 * einen Schritt zurueck.
 *
 * Der Wizard trifft keine einzige Wertung — er stellt dar, was in regelwerk.ts
 * steht, und gibt weiter, was der Nutzer antwortet.
 */
export default function Wizard() {
  const [zustand, setZustand] = useState<Zustand>(starte);
  const [bild, setBild] = useState<File | null>(null);
  const [vorschlag, setVorschlag] = useState<{ optionIndex: number; text: string } | null>(null);
  const ueberschrift = useRef<HTMLHeadingElement>(null);

  function weiter(index: number, perBildhilfe = false) {
    setZustand((z) => antworte(z, index, perBildhilfe));
    setVorschlag(null);
    // Nach jedem Schritt zurueck an den Anfang der Frage — sonst steht ein
    // Screenreader-Nutzer mitten im neuen Inhalt.
    requestAnimationFrame(() => ueberschrift.current?.focus());
  }

  function schrittZurueck() {
    setZustand((z) => zurueck(z));
    setVorschlag(null);
    requestAnimationFrame(() => ueberschrift.current?.focus());
  }

  function nochmal() {
    setZustand(starte());
    setBild(null);
    setVorschlag(null);
  }

  if (zustand.ergebnis) {
    return <ErgebnisAnsicht zustand={zustand} bild={bild} aufNochmal={nochmal} />;
  }

  const frage = zustand.frage;
  if (!frage) return null;

  const { schritt, von } = fortschritt(zustand);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="text-sm text-tinte-zart" aria-live="polite">
          Frage {schritt} von etwa {von}
        </p>
        {zustand.schritte.length > 0 && (
          <button
            type="button"
            onClick={schrittZurueck}
            className="text-sm text-tinte-weich underline underline-offset-4 hover:text-tinte"
          >
            Einen Schritt zurück
          </button>
        )}
      </div>

      <div className="mb-7 h-1 w-full overflow-hidden rounded-full bg-linie" aria-hidden="true">
        <div
          className="h-full rounded-full bg-tinte transition-[width] duration-300"
          style={{ width: `${Math.round((schritt / Math.max(von, 1)) * 100)}%` }}
        />
      </div>

      <h2
        ref={ueberschrift}
        tabIndex={-1}
        className="font-display text-2xl leading-snug font-semibold sm:text-3xl"
      >
        {frage.text}
      </h2>

      {frage.hinweis && <p className="mt-3 text-tinte-weich">{frage.hinweis}</p>}

      {frage.bildhilfe && (
        <Bildhilfe
          feld={frage.bildhilfe}
          bild={bild}
          aufBild={setBild}
          optionen={frage.optionen}
          aufVorschlag={setVorschlag}
        />
      )}

      <ul className="mt-6 space-y-3">
        {frage.optionen.map((option, i) => {
          const empfohlen = vorschlag?.optionIndex === i;
          return (
            <li key={option.text}>
              <button
                type="button"
                onClick={() => weiter(i, empfohlen)}
                className={`antwort ${empfohlen ? "border-tinte ring-2 ring-tinte/15" : ""}`}
              >
                <span className="block font-medium">{option.text}</span>
                {option.beispiel && (
                  <span className="mt-1 block text-sm text-tinte-weich">
                    Zum Beispiel: {option.beispiel}
                  </span>
                )}
                {empfohlen && (
                  <span className="mt-2 block text-sm font-medium text-strittig">
                    Das schlägt die Bildprüfung vor — du entscheidest.
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
