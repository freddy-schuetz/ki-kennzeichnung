import type { Durchlauf } from "./types";
import { RECHTSSTAND } from "./regelwerk";

/**
 * Nachweis-Protokoll — der eigentliche Wert des Werkzeugs.
 *
 * Im Streitfall zaehlt weniger, wie jemand entschieden hat, als dass die
 * Entscheidung nachvollziehbar getroffen und festgehalten wurde. Beides
 * entsteht komplett im Browser; es wird nichts uebertragen und nichts
 * gespeichert.
 */

function dateiname(durchlauf: Durchlauf, endung: string): string {
  const tag = durchlauf.zeitpunkt.slice(0, 10);
  const asset = (durchlauf.asset ?? "inhalt")
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[^a-z0-9äöüß\-_]+/gi, "-")
    .slice(0, 48);
  return `ki-kennzeichnung_${tag}_${asset}.${endung}`;
}

function deutschesDatum(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("de-DE", { dateStyle: "long", timeStyle: "short" });
}

function laden(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

const STUFENWORT: Record<string, string> = {
  pflicht: "Kennzeichnungspflicht bejaht",
  gelockert: "Kennzeichnungspflicht mit gelockerter Platzierung",
  strittig: "Rechtslage uneinheitlich — vorsorglich gekennzeichnet",
  keine: "Keine Kennzeichnungspflicht nach der KI-Verordnung",
};

export async function nachweisAlsPdf(durchlauf: Durchlauf) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  const rand = 20;
  const breite = 210 - rand * 2;
  let y = rand;

  const zeile = (text: string, groesse: number, stil: "normal" | "bold" = "normal", abstand = 5) => {
    doc.setFont("helvetica", stil);
    doc.setFontSize(groesse);
    const teile: string[] = doc.splitTextToSize(text, breite);
    for (const t of teile) {
      if (y > 275) {
        doc.addPage();
        y = rand;
      }
      doc.text(t, rand, y);
      y += abstand;
    }
  };

  zeile("Prüfprotokoll KI-Kennzeichnung", 17, "bold", 8);
  zeile(`Erstellt am ${deutschesDatum(durchlauf.zeitpunkt)}`, 10, "normal", 6);
  y += 3;

  zeile("Ergebnis", 12, "bold", 6);
  zeile(STUFENWORT[durchlauf.ergebnis.stufe] ?? durchlauf.ergebnis.stufe, 11, "bold", 6);
  zeile(durchlauf.ergebnis.handlung, 11, "normal", 5.5);
  y += 2;
  zeile(durchlauf.ergebnis.begruendung, 10, "normal", 5);
  y += 2;
  zeile(`Grundlage: ${durchlauf.ergebnis.rechtsgrundlage}`, 9, "normal", 5);
  y += 5;

  zeile("Geprüfter Inhalt", 12, "bold", 6);
  zeile(`Bezeichnung: ${durchlauf.asset ?? "nicht angegeben"}`, 10, "normal", 5);
  zeile(`Entscheidung getroffen von: ${durchlauf.verantwortlich ?? "nicht angegeben"}`, 10, "normal", 5);
  zeile(
    `Bildprüfung durch KI genutzt: ${durchlauf.bildhilfeGenutzt ? "ja, als Vorschlag" : "nein"}`,
    10,
    "normal",
    5,
  );
  y += 5;

  zeile("Beantwortete Fragen", 12, "bold", 6);
  durchlauf.schritte.forEach((s, i) => {
    zeile(`${i + 1}. ${s.frage}`, 10, "normal", 5);
    zeile(`    Antwort: ${s.antwort}`, 10, "bold", 5);
    zeile(`    Fundstelle: ${s.quelle}`, 8, "normal", 5);
    y += 1;
  });
  y += 4;

  zeile("Rechtsstand", 12, "bold", 6);
  zeile(RECHTSSTAND, 9, "normal", 4.5);
  zeile(`Regelstand des Werkzeugs: ${durchlauf.regelversion}`, 9, "normal", 6);

  y += 4;
  zeile(
    "Dieses Protokoll dokumentiert eine selbst getroffene Entscheidung. Es ist keine " +
      "Rechtsberatung und ersetzt keine anwaltliche Prüfung. Erstellt mit " +
      "ki-kennzeichnung.friedemann-schuetz.de",
    8,
    "normal",
    4,
  );

  doc.save(dateiname(durchlauf, "pdf"));
}

export function nachweisAlsCsv(durchlauf: Durchlauf) {
  const feld = (w: string) => `"${String(w).replace(/"/g, '""')}"`;
  const zeilen: string[][] = [
    ["Feld", "Wert"],
    ["Zeitpunkt", deutschesDatum(durchlauf.zeitpunkt)],
    ["Zeitpunkt (ISO)", durchlauf.zeitpunkt],
    ["Bezeichnung", durchlauf.asset ?? ""],
    ["Entscheidung getroffen von", durchlauf.verantwortlich ?? ""],
    ["Ergebnis", STUFENWORT[durchlauf.ergebnis.stufe] ?? durchlauf.ergebnis.stufe],
    ["Handlung", durchlauf.ergebnis.handlung],
    ["Begründung", durchlauf.ergebnis.begruendung],
    ["Rechtsgrundlage", durchlauf.ergebnis.rechtsgrundlage],
    ["Bildprüfung genutzt", durchlauf.bildhilfeGenutzt ? "ja" : "nein"],
    ["Regelstand", durchlauf.regelversion],
    ["Rechtsstand", RECHTSSTAND],
  ];
  durchlauf.schritte.forEach((s, i) => {
    zeilen.push([`Frage ${i + 1}`, s.frage]);
    zeilen.push([`Antwort ${i + 1}`, s.antwort]);
    zeilen.push([`Fundstelle ${i + 1}`, s.quelle]);
  });

  // BOM, damit Excel die Umlaute richtig liest.
  const csv = "﻿" + zeilen.map((z) => z.map(feld).join(";")).join("\r\n");
  laden(new Blob([csv], { type: "text/csv;charset=utf-8" }), dateiname(durchlauf, "csv"));
}
