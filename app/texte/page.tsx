import type { Metadata } from "next";
import BausteinKarte from "@/components/BausteinKarte";
import { GRUPPEN } from "@/lib/textbausteine";

export const metadata: Metadata = {
  title: "Textbausteine — KI-Kennzeichnung",
  description:
    "Fertige Formulierungen zum Kopieren: Hinweis auf der Website, Vermerk über Artikeln, " +
    "Begrüßung im Chatbot, Telefonansage und eine kurze KI-Richtlinie fürs Team.",
};

export default function TexteSeite() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">Textbausteine</h1>
      <p className="mt-4 leading-relaxed text-tinte-weich">
        Zum Kopieren und Anpassen. Die eckigen Klammern sind Platzhalter — trag dort ein, was bei
        euch stimmt.
      </p>

      <div className="mt-12 space-y-14">
        {GRUPPEN.map((gruppe) => (
          <section key={gruppe.name}>
            <h2 className="font-display text-2xl font-semibold">{gruppe.name}</h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-tinte-weich">{gruppe.einleitung}</p>
            <div className="mt-6 space-y-6">
              {gruppe.bausteine.map((b) => (
                <BausteinKarte key={b.id} baustein={b} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
