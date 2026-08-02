"use client";

import Link from "next/link";
import { useState } from "react";
import { alsDurchlauf, type Zustand } from "@/lib/ablauf";
import { QUELLEN, RECHTSSTAND, zusatzhinweise } from "@/lib/regelwerk";
import type { Stufe } from "@/lib/types";
import { nachweisAlsCsv, nachweisAlsPdf } from "@/lib/nachweis";

const STIL: Record<Stufe, { rand: string; flaeche: string; schrift: string; wort: string }> = {
  pflicht: { rand: "border-pflicht/30", flaeche: "bg-pflicht-weich", schrift: "text-pflicht", wort: "Kennzeichnen" },
  gelockert: {
    rand: "border-gelockert/30",
    flaeche: "bg-gelockert-weich",
    schrift: "text-gelockert",
    wort: "Kennzeichnen, aber gelockert",
  },
  strittig: { rand: "border-strittig/30", flaeche: "bg-strittig-weich", schrift: "text-strittig", wort: "Uneinheitlich" },
  keine: { rand: "border-keine/30", flaeche: "bg-keine-weich", schrift: "text-keine", wort: "Keine Pflicht" },
};

export default function ErgebnisAnsicht({
  zustand,
  bild,
  aufNochmal,
}: {
  zustand: Zustand;
  bild: File | null;
  aufNochmal: () => void;
}) {
  const [asset, setAsset] = useState(bild?.name ?? "");
  const [verantwortlich, setVerantwortlich] = useState("");

  const ergebnis = zustand.ergebnis!;
  const stil = STIL[ergebnis.stufe];
  const extra = zusatzhinweise(zustand.befunde);

  function herunterladen(art: "pdf" | "csv") {
    const durchlauf = alsDurchlauf(zustand, {
      asset: asset.trim() || undefined,
      verantwortlich: verantwortlich.trim() || undefined,
    });
    if (!durchlauf) return;
    if (art === "pdf") nachweisAlsPdf(durchlauf);
    else nachweisAlsCsv(durchlauf);
  }

  return (
    <div>
      {/* Zuerst die Handlung. Alles Weitere ist Begruendung. */}
      <p className={`text-sm font-medium tracking-wide uppercase ${stil.schrift}`}>{stil.wort}</p>
      <h2 className="mt-2 font-display text-3xl leading-snug font-semibold sm:text-4xl">
        {ergebnis.handlung}
      </h2>

      <div className={`karte mt-7 border p-6 ${stil.rand} ${stil.flaeche}`}>
        <p className="leading-relaxed">{ergebnis.begruendung}</p>
      </div>

      {ergebnis.zumKennzeichner && (
        <div className="mt-6">
          <Link
            href={`/kennzeichnen?zeichen=${ergebnis.zeichen ?? "generiert"}`}
            className="inline-flex items-center gap-2 rounded-full bg-tinte px-6 py-3.5 font-medium text-flaeche transition hover:opacity-90"
          >
            Jetzt Kennzeichen aufs Bild setzen
            <span aria-hidden="true">→</span>
          </Link>
          <p className="mt-2 text-sm text-tinte-zart">
            Läuft in deinem Browser. Das Bild wird nicht hochgeladen.
          </p>
        </div>
      )}

      {extra.length > 0 && (
        <div className="mt-8 space-y-4">
          {extra.map((h) => (
            <div key={h.titel} className="karte border-linie-stark p-5">
              <p className="font-medium">{h.titel}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-tinte-weich">{h.text}</p>
            </div>
          ))}
        </div>
      )}

      {/* Zweite und dritte Ebene — untergeordnet, nicht gleichrangig. */}
      {ergebnis.weitereEbenen && ergebnis.weitereEbenen.length > 0 && (
        <section className="mt-10 border-t border-linie pt-7">
          <h3 className="text-base font-semibold">Damit ist es aber nicht erledigt</h3>
          <div className="mt-4 space-y-4">
            {ergebnis.weitereEbenen.map((e) => (
              <div key={e.titel}>
                <p className="text-sm font-medium">{e.titel}</p>
                <p className="mt-1 text-sm leading-relaxed text-tinte-weich">{e.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Nachweis. Der eigentliche Wert: dokumentiert, dass und wie entschieden wurde. */}
      <section className="karte mt-10 p-6">
        <h3 className="text-base font-semibold">Entscheidung festhalten</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-tinte-weich">
          Im Streitfall zählt weniger, wie du entschieden hast, als dass du es nachvollziehbar
          getan hast. Das Protokoll enthält deine Antworten, die Fundstellen, den Regelstand und den
          Zeitpunkt.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium">Um welchen Inhalt geht es?</span>
            <input
              value={asset}
              onChange={(e) => setAsset(e.target.value)}
              placeholder="z. B. hotel-suite-01.jpg"
              className="mt-1.5 w-full rounded-lg border border-linie bg-karte px-3 py-2.5"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium">Wer hat entschieden?</span>
            <input
              value={verantwortlich}
              onChange={(e) => setVerantwortlich(e.target.value)}
              placeholder="Name oder Funktion"
              className="mt-1.5 w-full rounded-lg border border-linie bg-karte px-3 py-2.5"
            />
          </label>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => herunterladen("pdf")}
            className="rounded-full border border-tinte px-5 py-2.5 text-sm font-medium transition hover:bg-tinte hover:text-flaeche"
          >
            Protokoll als PDF
          </button>
          <button
            type="button"
            onClick={() => herunterladen("csv")}
            className="rounded-full border border-linie-stark px-5 py-2.5 text-sm font-medium transition hover:border-tinte"
          >
            Als CSV für die Ablage
          </button>
        </div>
      </section>

      {/* Rechtliches ganz unten und eingeklappt — wer es braucht, findet es. */}
      <details className="mt-8 border-t border-linie pt-6">
        <summary className="cursor-pointer text-sm font-medium">
          Fundstelle und Gesetzeswortlaut
        </summary>
        <div className="mt-4 space-y-4 text-sm leading-relaxed text-tinte-weich">
          <p>
            <span className="font-medium text-tinte">Grundlage: </span>
            {ergebnis.rechtsgrundlage}
          </p>
          {ergebnis.wortlaut && <p className="border-l-2 border-linie-stark pl-4">{ergebnis.wortlaut}</p>}
          <p>
            <span className="font-medium text-tinte">Stand: </span>
            {RECHTSSTAND}
          </p>
          <ul className="space-y-1">
            {QUELLEN.map((q) => (
              <li key={q.url}>
                <a
                  href={q.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-tinte"
                >
                  {q.titel}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </details>

      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-medium">Dein Weg durch die Fragen</summary>
        <ol className="mt-4 space-y-3 text-sm">
          {zustand.schritte.map((s, i) => (
            <li key={i} className="border-l-2 border-linie pl-4">
              <p className="text-tinte-weich">{s.frage}</p>
              <p className="font-medium">{s.antwort}</p>
            </li>
          ))}
        </ol>
      </details>

      <button
        type="button"
        onClick={aufNochmal}
        className="mt-8 text-sm text-tinte-weich underline underline-offset-4 hover:text-tinte"
      >
        Nächsten Inhalt prüfen
      </button>
    </div>
  );
}
