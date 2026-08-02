# KI-Kennzeichnung

Kostenloses Werkzeug zur Kennzeichnungspflicht nach **Art. 50 KI-VO** (gilt seit 2.8.2026).
Zielgruppe sind Laien: Wer herkommt, weiß typischerweise nicht, ob er „Anbieter" oder
„Betreiber" ist — und muss es hier auch nicht wissen.

**Live:** https://ki-kennzeichnung.vercel.app
**Geplante Adresse:** `ki-kennzeichnung.friedemann-schuetz.de` (in Vercel hinterlegt, wartet auf den DNS-Eintrag)

| Teil | Was er tut |
|---|---|
| **Pflicht-Test** (`/`) | Fragenbaum in Alltagssprache → Pflicht / gelockert / strittig / keine |
| **Bild-Kennzeichner** (`/kennzeichnen`) | EU-Zeichen + deutscher Klartext ins Bild, rein im Browser |
| **Verifizierer** (`/pruefen`) | Liest IPTC-Herkunftsangabe und C2PA-Vorhandensein aus |
| **Textbausteine** (`/texte`) | Website-Passus, Artikel-Vermerk, Chatbot-Begrüßung, KI-Richtlinie |

---

## Das tragende Prinzip

> **Das Werkzeug stellt nie eine juristische Frage. Es fragt nur nach Tatsachen, die der
> Nutzer aus eigener Anschauung kennt. Rechtsvokabular steht in der Begründung, nie in der Frage.**

Der amtliche KI-Compliance-Kompass der Bundesnetzagentur scheitert für Laien an seiner
ersten Frage — „Sind Sie Anbieter und/oder Betreiber?" — und verlangt damit genau das
Wissen, das er liefern soll. Und diese Frage dreht das Ergebnis um: Anbieter schulden eine
**maschinenlesbare** Markierung (Art. 50 Abs. 1, 2), Betreiber eine **sichtbare** Offenlegung
(Art. 50 Abs. 4). Wer sich dort vertut, baut die falsche Kennzeichnung.

Zwei Tests halten das Prinzip fest, statt es der Disziplin zu überlassen
(`tests/sprache.test.ts`):

- **Sperrliste** — kein Fragetext enthält „Anbieter", „Betreiber", „Deepfake", „synthetisch", …
- **Verständlichkeit** — Wiener Sachtextformel über alle Texte zusammen (Zielstufe ≤ 9), dazu
  Satzlänge, Wortlänge und Silbendichte je Einzelfrage.

Die Formel taugt nur für Fließtext: Auf einen Vier-Wort-Satz angewandt liefert sie Unsinn
(„Worüber informiert der Text?" ergibt Stufe 14). Deshalb misst der Test sie über die Summe
aller Texte und prüft die Einzelfrage mit Maßen, die auch im Kurzen tragen.

---

## Wo die Rechtslage steckt

**Ausschließlich in `lib/regelwerk.ts`.** Wer diese Datei ersetzt, ersetzt die Rechtslage;
kein anderer Code trifft eine Wertung. Jede Frage trägt ihre Fundstelle, jedes Ergebnis
seine Rechtsgrundlage, und `REGELVERSION` + `RECHTSSTAND` landen im Nachweis-Protokoll.

Zwei Regeln beim Ändern:

1. In `text`, `hinweis` und `beispiel` steht kein Rechtsbegriff (der Test bricht den Build).
2. Wo die Rechtslage strittig ist, lautet die Stufe `"strittig"` — nicht die bequemere
   der beiden Auffassungen. Beispiel: das fotorealistische KI-Landschaftsbild, bei dem die
   Kommissions-Leitlinien (Kulissen frei) und die Wettbewerbszentrale (weit) auseinandergehen.

---

## Betrieb

```bash
npm install
npm run dev            # http://localhost:3000
npm test               # 382 Tests: Sprache, Fälle, Werbe-Schranke
npm run build          # muss vor jedem Push grün sein
node scripts/pruefen_ui.mjs   # Browser-Abnahme (Playwright aus ../dmo-demo)
```

**Deploy:** `git push origin main` (Vercel-Integration) — nicht `vercel deploy --prod`.

### Umgebungsvariablen

| Variable | Wofür | Pflicht |
|---|---|---|
| `ANTHROPIC_API_KEY` | nur die KI-Zweitmeinung (`/api/bildhilfe`) | nein — ohne läuft alles außer diesem einen Schritt |

> ⚠️ **Vor dem Livegang im Anthropic-Konto ein Ausgabelimit setzen.** Der Zähler in
> `lib/ratelimit.ts` lebt im Arbeitsspeicher einer Serverless-Instanz und ist damit keine
> harte Grenze — er dämpft Stoßverkehr, mehr nicht. Die einzige belastbare Kostenbremse
> ist das Limit in der Anthropic-Console.

---

## Was bewusst fehlt

- **C2PA-Signatur.** Trifft die Zielgruppe rechtlich gar nicht (Anbieterpflicht), die
  Interim Trust List ist seit 1.1.2026 eingefroren, und ein selbstsigniertes Manifest zeigt
  im offiziellen Prüfer „issuer couldn't be recognized" — für Laien liest sich das wie
  „gefälscht". Der Verifizierer meldet deshalb nur, **ob** ein C2PA-Block da ist, und prüft
  ausdrücklich keine Signatur.
- **Unsichtbare Wasserzeichen** — proprietär, für ein Selfservice-Werkzeug nicht seriös.
- **Batch-Verarbeitung** — ein Crawler kann KI-Erzeugung nicht feststellen; als „Erkennung"
  vermarktet wäre er eine Falschaussage.

## Werbe-Schranke

Bei *smartlaw* (BGH I ZR 113/20) war nicht der Generator die Rechtsverletzung, sondern die
**Werbung** dafür. `tests/werbung.test.ts` hält „rechtssicher", „AI-Act-konform",
„abmahnsicher", „garantiert" & Co. aus dem Quelltext heraus und prüft, dass „Orientierung"
und „keine Rechtsberatung" tatsächlich dastehen.

## Herkunft der Zeichen

Die drei EU-Zeichen (Basis, „Fully AI-Generated", „Partially AI-Modified") stammen von der
Europäischen Kommission und sind
[frei und ohne Namensnennung nutzbar](https://digital-strategy.ec.europa.eu/en/policies/eu-icons-labelling-ai-generated-content).
Sie dürfen **nicht verändert** werden — deshalb färbt `lib/kennzeichnen.ts` nie um, sondern
wählt anhand der Bildhelligkeit die passende amtliche Variante (schwarz oder weiß).
