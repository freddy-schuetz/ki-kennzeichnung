import type { Ergebnis, Frage } from "./types";

/* ============================================================================
 * REGELWERK — der EINZIGE Ort, an dem die rechtliche Bewertung definiert wird.
 *
 * Wer diese Datei ersetzt, ersetzt die Rechtslage. Kein anderer Code trifft
 * eine Wertung; die Oberflaeche stellt nur dar, was hier steht.
 *
 * Zwei Regeln, die beim Aendern gelten:
 *  1. In `text`, `hinweis` und `beispiel` steht KEIN Rechtsbegriff. Gefragt wird
 *     nur nach Tatsachen, die jemand ohne Vorbildung beantworten kann.
 *     tests/sprache.test.ts bricht den Build, wenn das verletzt wird.
 *  2. Wo die Rechtslage strittig ist, ist das Ergebnis `stufe: "strittig"` —
 *     nicht die bequemere der beiden Auffassungen.
 * ========================================================================== */

export const REGELVERSION = "2026-08-02";

export const RECHTSSTAND =
  "KI-VO (EU) 2024/1689 i. d. F. der VO (EU) 2026/1744; " +
  "Kommissions-Leitlinien C(2026) 5054 final vom 20.07.2026; " +
  "Code of Practice on Transparency of AI-generated Content vom 10.06.2026";

export const QUELLEN = [
  {
    titel: "KI-Verordnung (EU) 2024/1689, konsolidiert",
    url: "https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX%3A32024R1689",
  },
  {
    titel: "Änderungsverordnung (EU) 2026/1744 (Digital Omnibus)",
    url: "https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng",
  },
  {
    titel: "Leitlinien der Kommission zu Art. 50, C(2026) 5054 final",
    url: "https://digital-strategy.ec.europa.eu/en/policies/guidelines-transparency-ai-generated-content",
  },
  {
    titel: "EU-Zeichen zur Kennzeichnung",
    url: "https://digital-strategy.ec.europa.eu/en/policies/eu-icons-labelling-ai-generated-content",
  },
  {
    titel: "KI-Marktüberwachungs- und Innovationsförderungsgesetz (KI-MIG)",
    url: "https://www.gesetze-im-internet.de/ki-mig/",
  },
];

export const STARTFRAGE = "q_rolle";

/* -------------------------------------------------------------- Bausteine --
 * Zweite und dritte Ebene. Ein "nein" nach der KI-VO heisst nicht "muss nicht
 * gekennzeichnet werden" — Plattformregeln und Irrefuehrungsrecht gelten
 * unabhaengig davon. Bleiben dem Hauptergebnis untergeordnet. */

const EBENE_PLATTFORM = {
  titel: "Regeln der Plattformen gelten trotzdem",
  text:
    "Instagram, Facebook, YouTube, TikTok und LinkedIn verlangen in ihren eigenen " +
    "Bedingungen eine Angabe bei realistisch wirkenden KI-Inhalten — unabhängig " +
    "vom Gesetz. Dort gibt es dafür meist einen Schalter beim Hochladen.",
};

const EBENE_IRREFUEHRUNG = {
  titel: "Irreführend darf es trotzdem nicht sein",
  text:
    "Zeigt ein Bild die Leistung anders, als sie tatsächlich ist — ein Zimmer, das " +
    "es so nicht gibt, ein Gericht, das anders aussieht —, ist das nach § 5 UWG " +
    "irreführend. Das gilt unabhängig von der KI-Kennzeichnung, und ein Hinweis " +
    "auf KI heilt es nicht.",
};

/* ---------------------------------------------------------------- Fragen -- */

export const FRAGEN: Frage[] = [
  {
    id: "q_rolle",
    text: "Wie ist das KI-Werkzeug in dein Unternehmen gekommen?",
    hinweis:
      "Davon hängt fast alles ab. Wer ein fertiges Werkzeug benutzt, hat ganz andere Pflichten als wer eines baut.",
    quelle: "Art. 3 Nr. 3 und Nr. 4 KI-VO; Leitlinien Rz. 11, 15",
    optionen: [
      {
        text: "Ich benutze fertige Werkzeuge, die es zu kaufen oder kostenlos gibt",
        beispiel: "ChatGPT, Midjourney, Adobe Firefly, Canva, Gemini",
        weiter: "q_bot",
        setzt: { rolle: "nutzer" },
      },
      {
        text: "Ich habe selbst ein KI-Werkzeug entwickelt oder ein fremdes neu trainiert und biete es anderen an",
        weiter: "r_hersteller",
        setzt: { rolle: "anbieter" },
      },
      {
        text: "Nur privat, nicht beruflich und nicht für mein Unternehmen",
        weiter: "r_privat",
        setzt: { rolle: "privat" },
      },
    ],
  },

  {
    id: "q_bot",
    text: "Können Kundinnen und Kunden bei dir irgendwo direkt mit einer KI schreiben oder sprechen?",
    hinweis:
      "Gemeint ist alles, was antwortet: ein Chat auf der Website, ein Helfer im Konto, eine Stimme am Telefon.",
    quelle: "Art. 50 Abs. 1 KI-VO; Leitlinien Rz. 45",
    optionen: [
      {
        text: "Nein, so etwas haben wir nicht",
        weiter: "q_zeitpunkt",
        setzt: { eigenerBot: "keiner" },
      },
      {
        text: "Ja, wir haben ein fertiges Chat-Fenster eines fremden Dienstes eingebaut",
        beispiel: "ein zugekauftes Widget, das man nur einbindet",
        weiter: "q_zeitpunkt",
        setzt: { eigenerBot: "fremd-eingebunden" },
      },
      {
        text: "Ja, und wir haben ihn selbst zusammengebaut — er läuft unter unserem Namen",
        beispiel: "eigener Ablauf, eigene Anweisungen, selbst gebaut",
        weiter: "q_zeitpunkt",
        setzt: { eigenerBot: "selbst-gebaut", rolle: "beides" },
      },
    ],
  },

  {
    id: "q_zeitpunkt",
    text: "Seit wann gibt es den Inhalt, um den es geht?",
    hinweis: "Die Regeln gelten erst seit dem 2. August 2026 und wirken nicht rückwirkend.",
    quelle: "Leitlinien Rz. 154; Art. 111 KI-VO",
    optionen: [
      {
        text: "Er ist vor dem 2. August 2026 online gegangen und seitdem gleich geblieben",
        weiter: "r_bestand",
        setzt: { zeitpunkt: "vor-stichtag-veroeffentlicht" },
      },
      {
        text: "Er wurde vorher erstellt, aber ich veröffentliche ihn erst jetzt",
        weiter: "q_modalitaet",
        setzt: { zeitpunkt: "alt-aber-neu-veroeffentlicht" },
      },
      {
        text: "Er ist neu",
        weiter: "q_modalitaet",
        setzt: { zeitpunkt: "neu" },
      },
    ],
  },

  {
    id: "q_modalitaet",
    text: "Um was für einen Inhalt geht es?",
    quelle: "Art. 50 Abs. 3 und Abs. 4 KI-VO",
    optionen: [
      { text: "Ein Bild", beispiel: "Foto, Grafik, Illustration", weiter: "q_bild_entstehung", setzt: { modalitaet: "bild" } },
      { text: "Ein Video oder eine Tonaufnahme", weiter: "q_bild_entstehung", setzt: { modalitaet: "video-ton" } },
      { text: "Ein Text", weiter: "q_text_wo", setzt: { modalitaet: "text" } },
      {
        text: "Eine Kamera oder ein Mikrofon, das Menschen einschätzt",
        beispiel: "schätzt Alter, Geschlecht oder Stimmung, etwa beim Zählen von Gästen",
        weiter: "r_personenerkennung",
        setzt: { modalitaet: "personenerkennung" },
      },
    ],
  },

  /* --------------------------------------------------------- Bild / Video -- */

  {
    id: "q_bild_entstehung",
    text: "Wie ist der Inhalt entstanden?",
    quelle: "Leitlinien Rz. 113 (i), Rz. 116",
    optionen: [
      {
        text: "Vollständig von einer KI erzeugt — es gibt keine Aufnahme davon",
        weiter: "q_bild_gegenstand",
        setzt: { entstehung: "ki-erzeugt" },
      },
      {
        text: "Es ist eine echte Aufnahme, die ich mit KI bearbeitet habe",
        weiter: "q_bild_bearbeitung",
        setzt: { entstehung: "ki-bearbeitet" },
      },
      {
        text: "Eine echte Aufnahme, ganz ohne KI",
        weiter: "r_keine_ki",
        setzt: { entstehung: "ohne-ki" },
      },
    ],
  },

  {
    id: "q_bild_bearbeitung",
    text: "Was hat die KI an der echten Aufnahme gemacht?",
    hinweis: "Wähle das Stärkste, was zutrifft.",
    quelle: "Leitlinien Rz. 90 (Positivliste), Rz. 116 (Bagatellschwelle)",
    optionen: [
      {
        text: "Nur aufgehübscht",
        beispiel: "Licht, Farbe, Schärfe, Bildrauschen, Zuschnitt, störende Passanten entfernt",
        weiter: "r_bagatelle",
      },
      {
        text: "Den Hintergrund oder die Umgebung ausgetauscht — der eigentliche Gegenstand blieb echt",
        beispiel: "das echte Produkt vor einer erfundenen Kulisse",
        weiter: "r_kulisse",
      },
      {
        text: "Etwas Wesentliches eingefügt, entfernt oder ersetzt",
        beispiel: "ein Möbelstück, ein Gebäude, eine Person, ein ganzes Gericht auf dem Teller",
        weiter: "q_bild_gegenstand",
      },
    ],
  },

  {
    id: "q_bild_gegenstand",
    text: "Was ist auf dem Inhalt die Hauptsache — worum geht es?",
    hinweis: "Nicht der Hintergrund, sondern das, weswegen du den Inhalt zeigst.",
    quelle: "Leitlinien Rz. 113 (ii), (iii)",
    bildhilfe: "hauptgegenstand",
    optionen: [
      {
        text: "Ein Ding, ein Raum oder ein Gebäude, das es so geben könnte",
        beispiel: "ein Hotelzimmer, ein Restaurant, ein Gericht, ein Produkt",
        weiter: "q_bild_echtwirkung",
        setzt: { hauptgegenstand: "sache-oder-raum" },
      },
      {
        text: "Ein Mensch, den es geben könnte",
        beispiel: "ein Gast, ein Team-Foto, ein Gesicht",
        weiter: "q_bild_echtwirkung",
        setzt: { hauptgegenstand: "person" },
      },
      {
        text: "Eine Landschaft oder ein Ort, ohne bestimmtes Gebäude im Mittelpunkt",
        beispiel: "eine Stimmungsaufnahme von Bergen, Wald oder Küste",
        weiter: "q_bild_echtwirkung",
        setzt: { hauptgegenstand: "ort-landschaft" },
      },
      {
        text: "Etwas, das es so gar nicht geben kann",
        beispiel: "ein fliegendes Schloss, ein Tier mit fünf Beinen, eine erkennbare Fantasiewelt",
        weiter: "r_unmoeglich",
        setzt: { hauptgegenstand: "unmoeglich" },
      },
    ],
  },

  {
    id: "q_bild_echtwirkung",
    text: "Könnte jemand, der das sieht, es für eine echte Aufnahme halten?",
    hinweis:
      "Denk an dein Publikum, nicht an dich selbst — du weißt ja, wie es entstanden ist. Es kommt nicht darauf an, ob du täuschen willst.",
    quelle: "Leitlinien Rz. 113 (iv), Rz. 114, 115",
    bildhilfe: "wirktWieFoto",
    optionen: [
      {
        text: "Ja, das sieht aus wie ein Foto oder ein echtes Video",
        weiter: "q_kontext",
        setzt: { wirktWieFoto: true },
      },
      {
        text: "Nein, man erkennt sofort, dass es gezeichnet oder am Rechner gebaut ist",
        beispiel: "Comic, Zeichnung, gemaltes Bild",
        weiter: "r_erkennbar_gemacht",
        setzt: { wirktWieFoto: false },
      },
    ],
  },

  {
    id: "q_kontext",
    text: "Wo zeigst du den Inhalt?",
    quelle: "Art. 50 Abs. 4 UAbs. 1 Satz 2 KI-VO; Leitlinien Rz. 122, 123",
    optionen: [
      {
        text: "Ganz normal — Website, Social Media, Prospekt, Anzeige, Newsletter",
        weiter: "r_pflicht_bild",
        setzt: { kontext: "werblich-informativ" },
      },
      {
        text: "In einem Kunstwerk, einer Satire oder einer erfundenen Geschichte",
        beispiel: "ein Kunstprojekt, eine Persiflage, ein als Geschichte erzählter Film",
        weiter: "r_gelockert",
        setzt: { kontext: "kuenstlerisch" },
      },
    ],
  },

  /* ---------------------------------------------------------------- Text -- */

  {
    id: "q_text_wo",
    text: "Wer bekommt den Text zu lesen?",
    quelle: "Leitlinien Rz. 131 (a)",
    optionen: [
      {
        text: "Alle, die wollen — Website, Social Media, Presse, offener Newsletter",
        weiter: "q_text_zweck",
        setzt: { textOeffentlich: true },
      },
      {
        text: "Nur ein begrenzter Kreis",
        beispiel: "Intranet, E-Mail an einzelne Personen, geschlossene Gruppe",
        weiter: "r_text_intern",
        setzt: { textOeffentlich: false },
      },
    ],
  },

  {
    id: "q_text_zweck",
    text: "Wozu ist der Text da?",
    quelle: "Leitlinien Rz. 131 (b)",
    optionen: [
      {
        text: "Er soll etwas verkaufen, bewerben oder beschreiben",
        beispiel: "Produkttext, Angebot, Werbung, Stellenanzeige",
        weiter: "r_text_werbung",
        setzt: { textZweck: "werbend" },
      },
      {
        text: "Er soll die Leute über etwas informieren",
        weiter: "q_text_thema",
        setzt: { textZweck: "informierend" },
      },
    ],
  },

  {
    id: "q_text_thema",
    text: "Worüber informiert der Text?",
    quelle: "Leitlinien Rz. 131 (c)",
    optionen: [
      {
        text: "Über etwas, das die Allgemeinheit angeht",
        beispiel:
          "Politik, Verwaltung, Gerichte, Sicherheit, Gesundheit, Umwelt, Verbraucherschutz, Wissenschaft",
        weiter: "q_text_redaktion",
        setzt: { textThema: "oeffentliche-angelegenheit" },
      },
      {
        text: "Über unser eigenes Umfeld",
        beispiel: "unsere Firma, unsere Produkte, ein Fest, ein Ausflugstipp",
        weiter: "r_text_eigenes_umfeld",
        setzt: { textThema: "eigenes-umfeld" },
      },
    ],
  },

  {
    id: "q_text_redaktion",
    text: "Hat ein Mensch den Text vor der Veröffentlichung inhaltlich geprüft?",
    hinweis:
      "Gemeint ist echtes Nachprüfen der Aussagen, nicht Rechtschreibung. Und: Nach der Freigabe darf keine KI mehr daran gearbeitet haben.",
    quelle: "Art. 50 Abs. 4 UAbs. 2 Halbsatz 2 KI-VO; Leitlinien Rz. 133–136",
    optionen: [
      {
        text: "Ja — jemand hat die Aussagen nachgeprüft, steht mit Namen dafür ein, und danach lief keine KI mehr darüber",
        weiter: "r_text_redaktion",
        setzt: { redaktionellGeprueft: true },
      },
      {
        text: "Nein, oder nur die Sprache wurde durchgesehen",
        weiter: "r_pflicht_text",
        setzt: { redaktionellGeprueft: false },
      },
    ],
  },
];

/* -------------------------------------------------------------- Ergebnisse -- */

export const ERGEBNISSE: Ergebnis[] = [
  {
    id: "r_pflicht_bild",
    stufe: "pflicht",
    handlung: "Setz ein sichtbares Kennzeichen direkt auf den Inhalt.",
    begruendung:
      "Der Inhalt zeigt etwas, das es geben könnte, und wirkt echt. Damit ist er ein sogenanntes Deepfake im Sinne der KI-Verordnung — auch ohne jede Täuschungsabsicht. Als Betreiber musst du das offenlegen, und zwar so, dass man es ohne Hilfsmittel sieht: spätestens beim ersten Anschauen, im Inhalt selbst. Ein Hinweis im Impressum oder in den AGB genügt ausdrücklich nicht.",
    rechtsgrundlage: "Art. 50 Abs. 4 UAbs. 1, Abs. 5 KI-VO; Leitlinien Rz. 113, 117, 142",
    wortlaut:
      "Art. 50 Abs. 4 UAbs. 1 KI-VO: „Betreiber eines KI-Systems, das Bild-, Ton- oder Videoinhalte erzeugt oder manipuliert, die ein Deepfake sind, legen offen, dass die Inhalte künstlich erzeugt oder manipuliert wurden.“",
    zumKennzeichner: true,
    zeichen: "generiert",
    weitereEbenen: [EBENE_IRREFUEHRUNG, EBENE_PLATTFORM],
  },

  {
    id: "r_gelockert",
    stufe: "gelockert",
    handlung: "Kennzeichnen ja — aber du darfst es aus dem Bild heraushalten.",
    begruendung:
      "Weil der Inhalt erkennbar zu einem künstlerischen, satirischen oder erfundenen Werk gehört, verlangt das Gesetz nur, dass das Vorhandensein solcher Inhalte in geeigneter Weise offengelegt wird — ohne die Darbietung zu beeinträchtigen. Ein Hinweis im Abspann, in der Begleitinformation oder am Rand genügt. Vorsicht: Diese Ausnahme wird eng ausgelegt, und bei einer Mischung aus Kunst und Information setzt sich der informierende Teil durch.",
    rechtsgrundlage: "Art. 50 Abs. 4 UAbs. 1 Satz 2 KI-VO; Leitlinien Rz. 122, 123",
    zumKennzeichner: true,
    zeichen: "generiert",
    weitereEbenen: [EBENE_PLATTFORM],
  },

  {
    id: "r_bild_strittig",
    stufe: "strittig",
    handlung: "Hier ist die Rechtslage uneinheitlich — kennzeichnen ist der sichere Weg.",
    begruendung:
      "Bei erfundenen Landschaften und Ortsstimmungen gehen die Auffassungen auseinander. Die Kommission stellt KI-Hintergründe, Umgebungen und Kulissen in ihren Leitlinien ausdrücklich frei; die Wettbewerbszentrale hält jedes fotorealistische KI-Bild eines Ortes für kennzeichnungspflichtig. Eine Entscheidung dazu gibt es bisher nicht. Wir behaupten hier bewusst kein Ergebnis: Kennzeichnen kostet dich wenig, Nichtkennzeichnen kann eine Abmahnung kosten.",
    rechtsgrundlage: "Art. 50 Abs. 4 UAbs. 1 KI-VO; Leitlinien Rz. 113 gegen Leitfaden der Wettbewerbszentrale",
    zumKennzeichner: true,
    zeichen: "generiert",
    weitereEbenen: [EBENE_IRREFUEHRUNG, EBENE_PLATTFORM],
  },

  {
    id: "r_erkennbar_gemacht",
    stufe: "keine",
    handlung: "Nach der KI-Verordnung musst du hier nichts kennzeichnen.",
    begruendung:
      "Die Pflicht trifft nur Inhalte, die jemand fälschlich für echt halten könnte. Wenn auf den ersten Blick erkennbar ist, dass der Inhalt gezeichnet oder am Rechner gebaut wurde, fehlt genau diese Voraussetzung.",
    rechtsgrundlage: "Art. 50 Abs. 4 UAbs. 1 KI-VO; Leitlinien Rz. 113 (iv)",
    zumKennzeichner: true,
    zeichen: "generiert",
    weitereEbenen: [EBENE_PLATTFORM],
  },

  {
    id: "r_unmoeglich",
    stufe: "keine",
    handlung: "Nach der KI-Verordnung musst du hier nichts kennzeichnen.",
    begruendung:
      "Die Pflicht setzt voraus, dass der Inhalt etwas zeigt, das existiert oder plausibel existieren könnte. Was offensichtlich unmöglich ist, fällt schon deshalb heraus.",
    rechtsgrundlage: "Art. 50 Abs. 4 UAbs. 1 KI-VO; Leitlinien Rz. 113 (ii)",
    zumKennzeichner: true,
    zeichen: "generiert",
    weitereEbenen: [EBENE_PLATTFORM],
  },

  {
    id: "r_bagatelle",
    stufe: "keine",
    handlung: "Nach der KI-Verordnung musst du hier nichts kennzeichnen.",
    begruendung:
      "Übliche Bildbearbeitung macht aus einer echten Aufnahme keinen kennzeichnungspflichtigen Inhalt. Licht, Farbe, Schärfe, Zuschnitt, Bildrauschen und das Entfernen störender Nebensachen stehen ausdrücklich auf der Liste der unproblematischen Eingriffe. Bei journalistischen Bildern liegt die Schwelle allerdings deutlich niedriger.",
    rechtsgrundlage: "Art. 50 Abs. 2 Satz 2 KI-VO; Leitlinien Rz. 90, 116",
    weitereEbenen: [EBENE_IRREFUEHRUNG],
  },

  {
    id: "r_kulisse",
    stufe: "keine",
    handlung: "Nach der KI-Verordnung musst du hier nichts kennzeichnen.",
    begruendung:
      "Solange der eigentliche Gegenstand echt ist und nur die Umgebung von der KI stammt, liegt kein kennzeichnungspflichtiger Inhalt vor — die Leitlinien nennen genau diesen Fall als Gegenbeispiel. Kippen kann das, wenn die Kulisse selbst zur Aussage wird, etwa wenn sie einen Ort vorspiegelt, an dem es das Angebot gar nicht gibt.",
    rechtsgrundlage: "Art. 50 Abs. 4 UAbs. 1 KI-VO; Leitlinien Rz. 116",
    weitereEbenen: [EBENE_IRREFUEHRUNG, EBENE_PLATTFORM],
  },

  {
    id: "r_keine_ki",
    stufe: "keine",
    handlung: "Ohne KI musst du gar nichts kennzeichnen.",
    begruendung:
      "Die Transparenzpflichten der KI-Verordnung knüpfen an KI-erzeugte oder KI-veränderte Inhalte an. Eine gewöhnliche Aufnahme ohne KI-Beteiligung fällt nicht darunter.",
    rechtsgrundlage: "Art. 50 KI-VO",
  },

  {
    id: "r_pflicht_text",
    stufe: "pflicht",
    handlung: "Setz einen Hinweis an den Anfang des Textes.",
    begruendung:
      "Der Text wird veröffentlicht, soll informieren und behandelt eine Angelegenheit, die die Allgemeinheit betrifft — und niemand hat die Aussagen inhaltlich verantwortet. Damit ist offenzulegen, dass er von einer KI erzeugt oder verändert wurde. Der Hinweis gehört an den Anfang oder neben die Überschrift, nicht ins Impressum.",
    rechtsgrundlage: "Art. 50 Abs. 4 UAbs. 2, Abs. 5 KI-VO; Leitlinien Rz. 131, 142",
    wortlaut:
      "Art. 50 Abs. 4 UAbs. 2 KI-VO: „Betreiber eines KI-Systems, das Text erzeugt oder manipuliert, der veröffentlicht wird, um die Öffentlichkeit über Angelegenheiten von öffentlichem Interesse zu informieren, legen offen, dass der Text künstlich erzeugt oder manipuliert wurde.“ Das gilt nicht, wenn der Inhalt einer menschlichen Überprüfung oder redaktionellen Kontrolle unterzogen wurde und eine Person die redaktionelle Verantwortung trägt.",
    weitereEbenen: [EBENE_IRREFUEHRUNG],
  },

  {
    id: "r_text_werbung",
    stufe: "keine",
    handlung: "Nach der KI-Verordnung musst du hier nichts kennzeichnen.",
    begruendung:
      "Werbe- und Produkttexte werden in den Leitlinien ausdrücklich als Gegenbeispiel genannt — sie informieren nicht über eine Angelegenheit, die die Allgemeinheit betrifft. Anders kann es liegen, wenn der Text Aussagen zu Gesundheit, Verbrauchersicherheit oder Nachhaltigkeit trifft.",
    rechtsgrundlage: "Art. 50 Abs. 4 UAbs. 2 KI-VO; Leitlinien Rz. 131",
    weitereEbenen: [EBENE_IRREFUEHRUNG],
  },

  {
    id: "r_text_eigenes_umfeld",
    stufe: "keine",
    handlung: "Nach der KI-Verordnung musst du hier nichts kennzeichnen.",
    begruendung:
      "Der Text betrifft dein eigenes Umfeld und nicht eine Angelegenheit, die die Allgemeinheit angeht. Damit fehlt eine der drei Voraussetzungen, die zusammen vorliegen müssten.",
    rechtsgrundlage: "Art. 50 Abs. 4 UAbs. 2 KI-VO; Leitlinien Rz. 131 (c)",
  },

  {
    id: "r_text_intern",
    stufe: "keine",
    handlung: "Nach der KI-Verordnung musst du hier nichts kennzeichnen.",
    begruendung:
      "Die Pflicht gilt nur für veröffentlichte Texte, die sich an einen unbestimmten, hinreichend großen Kreis richten. Intranet, geschlossene Gruppen und Nachrichten an einzelne Personen fallen nicht darunter.",
    rechtsgrundlage: "Art. 50 Abs. 4 UAbs. 2 KI-VO; Leitlinien Rz. 131 (a)",
  },

  {
    id: "r_text_redaktion",
    stufe: "keine",
    handlung: "Nach der KI-Verordnung musst du hier nichts kennzeichnen.",
    begruendung:
      "Weil ein Mensch die Aussagen inhaltlich geprüft hat und namentlich dafür einsteht, greift die Ausnahme für redaktionelle Verantwortung. Halte fest, wer geprüft hat und wann — das ist der Nachweis, auf den es im Streitfall ankommt.",
    rechtsgrundlage: "Art. 50 Abs. 4 UAbs. 2 Halbsatz 2 KI-VO; Leitlinien Rz. 133–136",
    weitereEbenen: [EBENE_IRREFUEHRUNG],
  },

  {
    id: "r_personenerkennung",
    stufe: "pflicht",
    handlung: "Informiere die Menschen, die erfasst werden — bevor sie erfasst werden.",
    begruendung:
      "Systeme, die Gefühle erkennen oder Menschen anhand körperlicher Merkmale in Gruppen einteilen, lösen eine eigene Informationspflicht aus. Sie kommt zur Datenschutz-Grundverordnung hinzu, ersetzt sie nicht. Prüfe außerdem vorher, ob der Einsatz überhaupt erlaubt ist: Am Arbeitsplatz und in Bildungseinrichtungen ist Gefühlserkennung verboten.",
    rechtsgrundlage: "Art. 50 Abs. 3 KI-VO; Art. 5 Abs. 1 Buchst. f KI-VO",
  },

  {
    id: "r_hersteller",
    stufe: "pflicht",
    handlung: "Deine Pflichten sind andere — und weitergehend.",
    begruendung:
      "Wer ein KI-Werkzeug selbst entwickelt oder wesentlich verändert und unter eigenem Namen anbietet, muss die Ausgaben maschinenlesbar markieren und dafür sorgen, dass sie als KI-erzeugt erkennbar sind. Wer ein Werkzeug anbietet, mit dem Menschen direkt sprechen oder schreiben, muss außerdem offenlegen, dass es eine KI ist. Für Werkzeuge, die vor dem 2. August 2026 auf den Markt kamen, gilt für die maschinenlesbare Markierung eine Frist bis zum 2. Dezember 2026. Dieses Werkzeug hier bildet den anderen Fall ab — die Prüfung endet an dieser Stelle.",
    rechtsgrundlage: "Art. 50 Abs. 1, Abs. 2 KI-VO; Art. 111 Abs. 4 KI-VO i. d. F. VO (EU) 2026/1744",
  },

  {
    id: "r_bestand",
    stufe: "keine",
    handlung: "Was vorher schon online war, musst du nicht nachträglich kennzeichnen.",
    begruendung:
      "Die Transparenzpflichten gelten seit dem 2. August 2026 und wirken nicht zurück. Inhalte, die vorher veröffentlicht wurden und unverändert stehen bleiben, sind davon nicht erfasst. Sobald du sie aber neu veröffentlichst, erneut ausspielst oder überarbeitest, ist es ein neuer Fall — dann lohnt der Durchgang noch einmal.",
    rechtsgrundlage: "Art. 113 KI-VO; Leitlinien Rz. 154",
    weitereEbenen: [EBENE_IRREFUEHRUNG],
  },

  {
    id: "r_privat",
    stufe: "keine",
    handlung: "Privat und ohne beruflichen Bezug — die KI-Verordnung gilt hier nicht.",
    begruendung:
      "Die Pflichten treffen nur, wer ein KI-System im Rahmen einer beruflichen Tätigkeit einsetzt. Rein persönliche Nutzung fällt heraus.",
    rechtsgrundlage: "Art. 3 Nr. 4 KI-VO",
  },
];

/* ------------------------------------------------------------ Hilfsgriffe -- */

export function frageNach(id: string): Frage | undefined {
  return FRAGEN.find((f) => f.id === id);
}

export function ergebnisNach(id: string): Ergebnis | undefined {
  return ERGEBNISSE.find((e) => e.id === id);
}

export function istErgebnis(id: string): boolean {
  return id.startsWith("r_");
}

/**
 * Einziger Sonderfall im Ablauf: Die strittige Landschaft. Der Baum fuehrt sie
 * ueber dieselben Fragen wie die klaren Faelle, das Ergebnis weicht aber ab —
 * weil Kommission und Wettbewerbszentrale sich hier widersprechen.
 */
export function ergebnisFuer(zielId: string, hauptgegenstand?: string): string {
  if (zielId === "r_pflicht_bild" && hauptgegenstand === "ort-landschaft") {
    return "r_bild_strittig";
  }
  return zielId;
}

/**
 * Hinweise, die vom Zusammenspiel mehrerer Antworten abhaengen und deshalb an
 * keinem einzelnen Blatt haengen koennen. Gehoert hierher und nicht in die
 * Oberflaeche — sonst entstuende dort eine zweite, unkontrollierte Wertung.
 */
export function zusatzhinweise(
  befunde: { zeitpunkt?: string; modalitaet?: string; eigenerBot?: string; rolle?: string },
): { titel: string; text: string }[] {
  const raus: { titel: string; text: string }[] = [];

  if (
    befunde.zeitpunkt === "alt-aber-neu-veroeffentlicht" &&
    (befunde.modalitaet === "bild" || befunde.modalitaet === "video-ton")
  ) {
    raus.push({
      titel: "Älterer Inhalt, neu veröffentlicht — hier ist die Lage offen",
      text:
        "Für Texte sagen die Leitlinien ausdrücklich, dass eine Veröffentlichung nach dem " +
        "2. August 2026 die Pflicht auslöst. Für Bild, Ton und Video steht das nicht da. " +
        "Wir geben das bewusst als Vorsichtsmaßnahme aus und nicht als geltende Rechtslage: " +
        "Wer den Inhalt neu ausspielt, ist mit einer Kennzeichnung auf der sicheren Seite.",
    });
  }

  if (befunde.eigenerBot === "selbst-gebaut") {
    raus.push({
      titel: "Dein Chatbot braucht zusätzlich einen eigenen Hinweis",
      text:
        "Weil ihr den Bot selbst zusammengebaut habt und er unter eurem Namen läuft, gilt " +
        "für ihn eine eigene Pflicht: Wer mit ihm schreibt oder spricht, muss erfahren, dass " +
        "eine KI antwortet — spätestens beim ersten Kontakt. Ein Satz zu Beginn des Gesprächs " +
        "genügt; ein Hinweis im Impressum oder in den AGB reicht ausdrücklich nicht.",
    });
  }

  if (befunde.eigenerBot === "fremd-eingebunden") {
    raus.push({
      titel: "Beim zugekauften Chat-Fenster liegt die Pflicht beim Hersteller",
      text:
        "Wer einen fertigen Chat-Dienst nur einbindet, wird dadurch nicht selbst zum Hersteller " +
        "im Sinne der Verordnung. Die Offenlegung schuldet der Dienst. Prüfe trotzdem kurz, ob " +
        "sie tatsächlich erscheint — fehlt sie, fällt das im Zweifel auf deine Seite zurück.",
    });
  }

  return raus;
}
