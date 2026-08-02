"use client";

import { useState } from "react";
import type { Baustein } from "@/lib/textbausteine";

export default function BausteinKarte({ baustein }: { baustein: Baustein }) {
  const [kopiert, setKopiert] = useState(false);

  async function kopieren() {
    try {
      await navigator.clipboard.writeText(baustein.text);
      setKopiert(true);
      setTimeout(() => setKopiert(false), 2000);
    } catch {
      setKopiert(false);
    }
  }

  return (
    <article className="karte p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold">{baustein.titel}</h3>
          <p className="mt-1 text-sm text-tinte-weich">{baustein.wofuer}</p>
        </div>
        <button
          type="button"
          onClick={() => void kopieren()}
          className="shrink-0 rounded-full border border-linie-stark px-4 py-2 text-sm font-medium transition hover:border-tinte"
        >
          {kopiert ? "Kopiert" : "Kopieren"}
        </button>
      </div>

      <pre className="mt-4 overflow-x-auto rounded-lg bg-flaeche p-4 text-sm leading-relaxed whitespace-pre-wrap">
        {baustein.text}
      </pre>

      {baustein.achtung && (
        <p className="mt-4 border-l-2 border-gelockert pl-3 text-sm leading-relaxed text-tinte-weich">
          <strong className="font-medium text-gelockert">Achtung: </strong>
          {baustein.achtung}
        </p>
      )}

      {baustein.grundlage && (
        <p className="mt-3 text-xs text-tinte-zart">Grundlage: {baustein.grundlage}</p>
      )}
    </article>
  );
}
