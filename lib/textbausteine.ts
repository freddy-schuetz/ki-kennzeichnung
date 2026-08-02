/**
 * Fertige Formulierungen zum Kopieren.
 *
 * Ein Hinweis, der hier mehrfach auftaucht und wichtig ist: Bei Bildern reicht
 * eine Bildunterschrift NICHT. Der Code of Practice verlangt die sichtbare
 * Kennzeichnung im Inhalt selbst oder als Einblendung darueber. Die Textbausteine
 * ergaenzen das Kennzeichen — sie ersetzen es nicht.
 */

export interface Baustein {
  id: string;
  titel: string;
  wofuer: string;
  text: string;
  /** Warnung, wenn der Baustein allein nicht genuegt. */
  achtung?: string;
  grundlage?: string;
}

export const GRUPPEN: { name: string; einleitung: string; bausteine: Baustein[] }[] = [
  {
    name: "Auf der Website",
    einleitung:
      "Ein allgemeiner Hinweis ersetzt keine Kennzeichnung am einzelnen Inhalt — er schafft aber Klarheit und zeigt, dass ihr euch damit befasst habt.",
    bausteine: [
      {
        id: "website-allgemein",
        titel: "Hinweis auf der Website",
        wofuer: "Eigene Seite „KI-Einsatz“, Fußzeile oder Datenschutzbereich",
        text: `Einsatz von künstlicher Intelligenz

Für Teile unserer Inhalte setzen wir KI-Werkzeuge ein — etwa zur Erstellung oder Bearbeitung von Bildern und zur Vorbereitung von Texten.

Inhalte, die von einer KI erzeugt wurden und echt wirken könnten, kennzeichnen wir sichtbar am Inhalt selbst. Redaktionelle Texte prüfen wir vor der Veröffentlichung inhaltlich; die Verantwortung dafür liegt bei [Name, Funktion].

Stand: [Datum]`,
        achtung:
          "Dieser Hinweis allein genügt nicht. Bei kennzeichnungspflichtigen Bildern muss das Kennzeichen am Bild selbst stehen.",
        grundlage: "Art. 50 Abs. 5 KI-VO; Leitlinien Rz. 142",
      },
      {
        id: "bildunterschrift",
        titel: "Bildunterschrift",
        wofuer: "Zusätzlich zum Kennzeichen im Bild",
        text: `Dieses Bild wurde mit künstlicher Intelligenz erstellt.`,
        achtung:
          "Nur als Ergänzung verwenden. Eine Bildunterschrift ist ausdrücklich keine ausreichende Kennzeichnung — sie verschwindet, sobald jemand das Bild herunterlädt oder weiterschickt.",
        grundlage: "Code of Practice, Abschnitt 2",
      },
    ],
  },
  {
    name: "Bei Texten",
    einleitung:
      "Nur nötig, wenn ein veröffentlichter Text die Allgemeinheit über eine öffentliche Angelegenheit informiert und niemand ihn inhaltlich verantwortet.",
    bausteine: [
      {
        id: "text-hinweis",
        titel: "Hinweis über dem Artikel",
        wofuer: "Direkt unter der Überschrift, vor dem ersten Absatz",
        text: `Hinweis: Dieser Text wurde mit Unterstützung von künstlicher Intelligenz erstellt.`,
        grundlage: "Art. 50 Abs. 4 UAbs. 2, Abs. 5 KI-VO; Leitlinien Rz. 142",
      },
      {
        id: "text-redaktion",
        titel: "Vermerk bei redaktioneller Prüfung",
        wofuer: "Wenn ein Mensch die Aussagen geprüft hat — dann entfällt die Pflicht",
        text: `Erstellt mit Unterstützung von KI, inhaltlich geprüft und verantwortet von [Name, Funktion], [Datum].`,
        achtung:
          "Nur verwenden, wenn es stimmt: Es braucht eine echte inhaltliche Prüfung samt Faktencheck, eine benannte verantwortliche Person — und nach der Freigabe darf keine KI mehr am Text gearbeitet haben.",
        grundlage: "Art. 50 Abs. 4 UAbs. 2 Halbsatz 2 KI-VO; Leitlinien Rz. 133–136",
      },
    ],
  },
  {
    name: "Bei Chatbots und Telefon",
    einleitung:
      "Diese Pflicht trifft, wer ein System selbst bereitstellt — und sie wird oft übersehen. Ein Hinweis im Impressum oder in den AGB genügt ausdrücklich nicht.",
    bausteine: [
      {
        id: "chat-begruessung",
        titel: "Begrüßung im Chatfenster",
        wofuer: "Erste Nachricht, bevor der Mensch etwas schreibt",
        text: `Hallo! Ich bin ein KI-Assistent von [Unternehmen] — kein Mensch. Ich helfe gern bei Fragen zu [Thema]. Wenn du lieber mit einer Kollegin oder einem Kollegen sprechen möchtest, schreib einfach „Mensch“.`,
        grundlage: "Art. 50 Abs. 1, Abs. 5 KI-VO; Leitlinien Rz. 45, 142",
      },
      {
        id: "telefon-ansage",
        titel: "Ansage am Telefon",
        wofuer: "Zu Beginn des Gesprächs, vor der ersten Frage",
        text: `Guten Tag, hier ist der digitale Assistent von [Unternehmen]. Sie sprechen mit einem KI-System, nicht mit einer Person. Sagen Sie jederzeit „Mitarbeiter“, wenn Sie weiterverbunden werden möchten.`,
        grundlage: "Art. 50 Abs. 1, Abs. 5 KI-VO",
      },
    ],
  },
  {
    name: "Fürs Team",
    einleitung:
      "Der Code of Practice erwartet von Unterzeichnern eine schriftlich festgehaltene Vorgehensweise mit benannter verantwortlicher Person — ausdrücklich ohne Dokumentation jedes Einzelfalls.",
    bausteine: [
      {
        id: "richtlinie",
        titel: "Kurze KI-Richtlinie",
        wofuer: "Eine Seite fürs Handbuch oder das Intranet",
        text: `Umgang mit KI-Inhalten bei [Unternehmen]

1. Zuständig
Für die Kennzeichnung von KI-Inhalten ist [Name, Funktion] verantwortlich. Bei Zweifeln entscheidet diese Person.

2. Bilder und Videos
Wer ein Bild oder Video veröffentlicht, das ganz oder in wesentlichen Teilen von einer KI stammt und echt wirken könnte, setzt vorher ein sichtbares Kennzeichen ins Bild. Übliche Bildbearbeitung (Licht, Farbe, Zuschnitt, Entfernen störender Nebensachen) zählt nicht dazu.

3. Texte
KI-geschriebene Werbe- und Produkttexte brauchen keinen Hinweis. Texte, die die Allgemeinheit über öffentliche Angelegenheiten informieren, werden vor der Veröffentlichung von [Name] inhaltlich geprüft; danach wird keine KI mehr eingesetzt.

4. Plattformen
Beim Hochladen zu Instagram, Facebook, YouTube, TikTok und LinkedIn wird zusätzlich der dortige KI-Schalter gesetzt.

5. Festhalten
Die Entscheidung wird je Inhalt kurz dokumentiert (Datei, Ergebnis, Datum, Person) und [Ablageort] abgelegt.

Stand: [Datum] · nächste Überprüfung: [Datum]`,
        grundlage: "Code of Practice, Commitment 4",
      },
    ],
  },
  {
    name: "Die Schalter der Plattformen",
    einleitung:
      "Unabhängig vom Gesetz verlangen die großen Plattformen in ihren eigenen Bedingungen eine Angabe. Sie lesen außerdem eingebettete Herkunftsangaben aus und setzen dann automatisch ein eigenes Label.",
    bausteine: [
      {
        id: "plattformen",
        titel: "Wo der Schalter sitzt",
        wofuer: "Merkzettel fürs Team",
        text: `Instagram und Facebook: beim Erstellen des Beitrags unter „Weitere Optionen“ → „KI-Info“ bzw. „Mit KI erstellt“.

YouTube: im Upload-Dialog unter „Details“ → „Verändertes oder synthetisches Material“ → Ja.

TikTok: beim Posten unter „Mehr Optionen“ → „KI-generierte Inhalte kennzeichnen“.

LinkedIn: erkennt eingebettete Content Credentials automatisch und zeigt dann ein Hinweis-Symbol; einen manuellen Schalter gibt es nicht.

Merke: Die Plattform-Labels erscheinen nur dort. Wer das Bild anderswo verwendet — Website, Prospekt, Newsletter —, braucht das Kennzeichen im Bild.`,
      },
    ],
  },
];

export const ALLE_BAUSTEINE = GRUPPEN.flatMap((g) => g.bausteine);
