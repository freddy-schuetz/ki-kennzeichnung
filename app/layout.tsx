import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import HinterDemTool from "@/components/HinterDemTool";
import { RECHTSSTAND, REGELVERSION } from "@/lib/regelwerk";

const display = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--schrift-display",
  display: "swap",
});
const text = Inter({
  subsets: ["latin"],
  variable: "--schrift-text",
  display: "swap",
});

export const metadata: Metadata = {
  title: "KI-Kennzeichnung — muss ich das kennzeichnen?",
  description:
    "Kostenlose Orientierung zur Kennzeichnung von KI-Inhalten nach Art. 50 KI-Verordnung: " +
    "sieben Fragen in Alltagssprache, Kennzeichnen von Bildern mit den offiziellen EU-Zeichen " +
    "direkt im Browser, und ein Protokoll der eigenen Entscheidung.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${display.variable} ${text.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <header className="nicht-drucken border-b border-linie bg-karte">
          {/* Umbruch statt fester Zeile: Logo und drei Links passen auf 390 px
              nicht nebeneinander und schoben die Seite sonst seitlich raus. */}
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4">
            <Link href="/" className="font-display text-lg font-semibold tracking-tight">
              KI-Kennzeichnung
            </Link>
            <nav className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-tinte-weich">
              <Link href="/kennzeichnen" className="underline-offset-4 hover:text-tinte hover:underline">
                Bild kennzeichnen
              </Link>
              <Link href="/pruefen" className="underline-offset-4 hover:text-tinte hover:underline">
                Bild prüfen
              </Link>
              <Link href="/texte" className="underline-offset-4 hover:text-tinte hover:underline">
                Textbausteine
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <HinterDemTool />

        <footer className="nicht-drucken border-t border-linie bg-karte">
          <div className="mx-auto max-w-3xl px-5 py-10 text-sm leading-relaxed text-tinte-weich">
            <p className="font-medium text-tinte">Keine Rechtsberatung</p>
            <p className="mt-1.5 max-w-2xl">
              Dieses Werkzeug gibt eine Orientierung und dokumentiert deine eigene Entscheidung. Es
              ersetzt keine anwaltliche Prüfung. Jede Aussage nennt die Fundstelle, auf die sie sich
              stützt — bei strittigen Fragen sagen wir das ausdrücklich, statt ein Ergebnis zu
              behaupten.
            </p>

            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
              <p>
                <span className="block font-medium text-tinte">Rechtsstand</span>
                <span className="mt-1 block max-w-md">{RECHTSSTAND}</span>
                <span className="mt-1 block text-tinte-zart">Regelstand {REGELVERSION}</span>
              </p>
              <p>
                <span className="block font-medium text-tinte">Kontakt</span>
                <a
                  href="https://friedemann-schuetz.de"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 block underline-offset-4 hover:text-tinte hover:underline"
                >
                  friedemann-schuetz.de
                </a>
                <a
                  href="mailto:f.schuetz@posteo.de"
                  className="block underline-offset-4 hover:text-tinte hover:underline"
                >
                  f.schuetz@posteo.de
                </a>
                <a
                  href="https://friedemann-schuetz.de/impressum.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block underline-offset-4 hover:text-tinte hover:underline"
                >
                  Impressum
                </a>
              </p>
            </div>

            <p className="mt-6 text-tinte-zart">
              Die Kennzeichen stammen von der Europäischen Kommission und dürfen frei und ohne
              Namensnennung verwendet werden. Sie werden unverändert eingesetzt.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
