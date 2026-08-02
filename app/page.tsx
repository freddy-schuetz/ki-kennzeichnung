import Link from "next/link";
import Wizard from "@/components/Wizard";

export default function Startseite() {
  return (
    <div className="mx-auto max-w-3xl px-5">
      <section className="pt-16 pb-12 sm:pt-24">
        <p className="text-sm font-medium tracking-wide text-tinte-zart uppercase">
          Seit 2. August 2026
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight font-semibold sm:text-5xl">
          Muss ich das kennzeichnen?
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-tinte-weich">
          Ein paar Fragen in normaler Sprache — und du weißt, ob dein Bild, dein Text oder dein
          Video nach der KI-Verordnung einen Hinweis braucht. Danach kannst du ihn hier gleich
          setzen.
        </p>
        <p className="mt-4 max-w-xl leading-relaxed text-tinte-weich">
          Wir fragen nur nach Dingen, die du selbst weißt. Ob du „Anbieter" oder „Betreiber" bist,
          musst du nicht wissen — das sagen wir dir am Ende.
        </p>
      </section>

      <section className="karte p-6 sm:p-9">
        <Wizard />
      </section>

      <section className="mt-16 grid gap-6 sm:grid-cols-3">
        <Kachel
          titel="Bild kennzeichnen"
          text="Amtliches EU-Zeichen und deutscher Klartext direkt aufs Bild. Läuft in deinem Browser."
          href="/kennzeichnen"
        />
        <Kachel
          titel="Bild prüfen"
          text="Was steckt in einer Bilddatei? Herkunftsangabe und Content Credentials auslesen."
          href="/pruefen"
        />
        <Kachel
          titel="Textbausteine"
          text="Fertige Formulierungen für Website, Team-Richtlinie und die Schalter der Plattformen."
          href="/texte"
        />
      </section>

      <section className="mt-16 border-t border-linie pt-10">
        <h2 className="font-display text-2xl font-semibold">Was dieses Werkzeug ist — und was nicht</h2>
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="font-medium">Es ist eine Orientierung</p>
            <p className="mt-1.5 leading-relaxed text-tinte-weich">
              Der Ablauf folgt einem festen Fragenbaum, der aus dem Verordnungstext und den
              Leitlinien der EU-Kommission vom 20. Juli 2026 gebaut ist. Jede Frage nennt ihre
              Fundstelle, jedes Ergebnis seine Grundlage. Gleiche Antworten führen immer zum
              gleichen Ergebnis.
            </p>
          </div>
          <div>
            <p className="font-medium">Es ist keine Rechtsberatung</p>
            <p className="mt-1.5 leading-relaxed text-tinte-weich">
              Wir bewerten deinen Einzelfall nicht — du beantwortest Fragen, wir zeigen die Regel,
              die dazu passt, und halten deine Entscheidung fest. Wo die Rechtslage uneinheitlich
              ist, sagen wir das, statt uns auf eine Seite zu schlagen.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function Kachel({ titel, text, href }: { titel: string; text: string; href: string }) {
  return (
    <Link href={href} className="karte block p-5 transition hover:border-linie-stark">
      <p className="font-medium">{titel}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-tinte-weich">{text}</p>
      <p className="mt-3 text-sm text-tinte">
        Öffnen <span aria-hidden="true">→</span>
      </p>
    </Link>
  );
}
