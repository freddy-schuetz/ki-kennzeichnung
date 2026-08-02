import type { Metadata } from "next";
import Pruefer from "@/components/Pruefer";

export const metadata: Metadata = {
  title: "Bild prüfen — KI-Kennzeichnung",
  description:
    "Auslesen, was in einer Bilddatei steckt: IPTC-Herkunftsangabe und Content Credentials. " +
    "Rein lesend, komplett im Browser.",
};

export default function PruefenSeite() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">Bild prüfen</h1>
      <p className="mt-4 leading-relaxed text-tinte-weich">
        Zieh ein Bild hier hinein, und du siehst, welche Herkunftsangaben darin stecken. Nützlich
        vor allem für zugelieferte Bilder — von der Agentur, aus einer Datenbank, von einem
        Dienstleister.
      </p>

      <div className="mt-10">
        <Pruefer />
      </div>
    </div>
  );
}
