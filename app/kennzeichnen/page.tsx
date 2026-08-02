import type { Metadata } from "next";
import Kennzeichner from "@/components/Kennzeichner";
import type { Zeichen } from "@/lib/kennzeichnen";

export const metadata: Metadata = {
  title: "Bild kennzeichnen — KI-Kennzeichnung",
  description:
    "KI-Bilder mit dem offiziellen EU-Zeichen und deutschem Klartext kennzeichnen. " +
    "Läuft vollständig im Browser, das Bild wird nicht hochgeladen.",
};

export default async function KennzeichnenSeite({
  searchParams,
}: {
  searchParams: Promise<{ zeichen?: string }>;
}) {
  const { zeichen } = await searchParams;
  const start: Zeichen | undefined =
    zeichen === "bearbeitet" ? "bearbeitet" : zeichen === "generiert" ? "generiert" : undefined;

  return (
    <div className="mx-auto max-w-5xl px-5 py-14">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">Bild kennzeichnen</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-tinte-weich">
        Das Kennzeichen wird fest ins Bild gerechnet — es überlebt damit auch das Herunterladen und
        Weiterschicken. Die Zeichen stammen von der Europäischen Kommission und werden unverändert
        eingesetzt; dazu kommt der deutsche Klartext, den die Wettbewerbszentrale für den deutschen
        Markt empfiehlt.
      </p>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-tinte-zart">
        Alles passiert in deinem Browser. Das Bild wird nicht hochgeladen und nirgends gespeichert.
      </p>

      <div className="mt-10">
        <Kennzeichner startZeichen={start} />
      </div>
    </div>
  );
}
