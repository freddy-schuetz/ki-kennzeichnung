/**
 * Browser-Abnahme: klickt den Pflicht-Test durch, kennzeichnet zwei Testbilder
 * (hell und dunkel, um die Variantenwahl zu pruefen) und laedt sie herunter.
 *
 *   node scripts/pruefen_ui.mjs [basis-url]
 */
import { mkdirSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

// Playwright liegt nur in frontends/dmo-demo/node_modules. NODE_PATH wirkt bei
// ESM nicht; createRequire mit dem fremden package.json als Anker loest es so
// auf, wie das Paket es erwartet. Gleiche Konstruktion wie in besucherpuls.
const { chromium } = createRequire(resolve("../dmo-demo/package.json"))("playwright");

const BASIS = process.env.BASIS ?? "http://localhost:3000";
const AUS = ".ui";
const BILDER = ".testbilder";

if (!existsSync(AUS)) mkdirSync(AUS, { recursive: true });

const notizen = [];
function notiz(zeile) {
  notizen.push(zeile);
  console.log(zeile);
}

const browser = await chromium.launch();

/* ------------------------------------------------- 1. Pflicht-Test klicken -- */
{
  const seite = await browser.newPage({ viewport: { width: 1200, height: 1000 } });
  await seite.goto(BASIS + "/", { waitUntil: "networkidle" });
  await seite.screenshot({ path: `${AUS}/1-start.png`, fullPage: false });

  // Fall: fotorealistisches KI-Bild eines Hotelzimmers -> Pflicht
  const weg = [
    "Ich benutze fertige",
    "Nein, so etwas",
    "Er ist neu",
    "Ein Bild",
    "Vollständig von einer KI",
    "Ein Ding, ein Raum",
    "Ja, das sieht aus wie ein Foto",
    "Ganz normal",
  ];

  for (const [i, anfang] of weg.entries()) {
    const knopf = seite.locator("button.antwort", { hasText: anfang }).first();
    await knopf.waitFor({ state: "visible", timeout: 5000 });
    await knopf.click();
    if (i === 0) await seite.screenshot({ path: `${AUS}/2-frage2.png` });
    await seite.waitForTimeout(120);
  }

  await seite.waitForTimeout(400);
  const ueberschrift = await seite.locator("h2").first().innerText();
  notiz(`Pflicht-Test Ergebnis: „${ueberschrift.trim()}“`);

  // Auf die Wizard-Karte einschraenken — die Hero-Zeile darueber ist ebenfalls
  // uppercase und wurde sonst faelschlich als Ergebnis-Stufe gelesen.
  const stufe = await seite.locator("section.karte p.uppercase").first().innerText();
  notiz(`Stufe: ${stufe.trim()}`);

  await seite.screenshot({ path: `${AUS}/3-ergebnis.png`, fullPage: true });

  // Zurueck-Weg pruefen
  await seite.goto(BASIS + "/", { waitUntil: "networkidle" });
  await seite.locator("button.antwort").first().click();
  await seite.waitForTimeout(200);
  const zurueck = seite.locator("button", { hasText: "Einen Schritt zurück" });
  const hatZurueck = await zurueck.isVisible();
  await zurueck.click();
  const ersteFrage = await seite.locator("h2").first().innerText();
  notiz(`Zurück-Weg sichtbar: ${hatZurueck}; danach wieder bei: „${ersteFrage.trim()}“`);

  // Tastaturbedienung: erste Antwort per Tab/Enter erreichbar?
  await seite.goto(BASIS + "/", { waitUntil: "networkidle" });
  for (let i = 0; i < 12; i++) {
    await seite.keyboard.press("Tab");
    const rolle = await seite.evaluate(() => {
      const a = document.activeElement;
      return a ? `${a.tagName}:${(a.className || "").split(" ")[0]}` : "keins";
    });
    if (rolle.startsWith("BUTTON:antwort")) {
      notiz(`Tastatur: Antwortfläche nach ${i + 1} Tabs fokussiert`);
      break;
    }
  }
  await seite.close();
}

/* ------------------------------------------------------ 2. Kennzeichner -- */
for (const [name, datei] of [
  ["hell", `${BILDER}/hell.jpg`],
  ["dunkel", `${BILDER}/dunkel.png`],
]) {
  const seite = await browser.newPage({ viewport: { width: 1400, height: 1100 } });
  const fehlerImLog = [];
  seite.on("console", (m) => {
    if (m.type() === "error") fehlerImLog.push(m.text());
  });
  seite.on("pageerror", (e) => fehlerImLog.push(String(e)));

  await seite.goto(BASIS + "/kennzeichnen", { waitUntil: "networkidle" });
  await seite.locator('input[type="file"]').first().setInputFiles(datei);
  await seite.waitForSelector("canvas", { timeout: 15000 });
  await seite.waitForTimeout(900);

  const infos = await seite.locator("div.mt-3.flex.flex-wrap").first().innerText();
  notiz(`[${name}] ${infos.replace(/\n/g, " | ")}`);

  const groesse = await seite.evaluate(() => {
    const c = document.querySelector("canvas");
    return c ? `${c.width}x${c.height}` : "kein Canvas";
  });
  notiz(`[${name}] Canvas: ${groesse}`);

  await seite.screenshot({ path: `${AUS}/kennzeichner-${name}.png`, fullPage: false });

  const [download] = await Promise.all([
    seite.waitForEvent("download", { timeout: 20000 }),
    seite.locator("button", { hasText: "herunterladen" }).first().click(),
  ]);
  const ziel = `${AUS}/ausgabe-${name}.${download.suggestedFilename().split(".").pop()}`;
  await download.saveAs(ziel);
  notiz(`[${name}] heruntergeladen: ${download.suggestedFilename()} -> ${ziel}`);

  if (fehlerImLog.length) notiz(`[${name}] KONSOLENFEHLER: ${fehlerImLog.join(" ;; ")}`);
  else notiz(`[${name}] keine Konsolenfehler`);

  await seite.close();
}

/* ------------------------------------------------------- 3. Mobil-Ansicht -- */
{
  const seite = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  await seite.goto(BASIS + "/", { waitUntil: "networkidle" });
  await seite.screenshot({ path: `${AUS}/mobil-start.png`, fullPage: false });

  // Jede Seite einzeln — der Kopfbereich ist auf allen gleich, Inhalte nicht.
  for (const pfad of ["/", "/kennzeichnen", "/pruefen", "/texte"]) {
    await seite.goto(BASIS + pfad, { waitUntil: "networkidle" });
    const ueberlauf = await seite.evaluate(() => ({
      client: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
    }));
    const laeuftUeber = ueberlauf.scroll > ueberlauf.client + 1;
    notiz(`Mobil 390px ${pfad}: Überlauf = ${laeuftUeber} (scroll ${ueberlauf.scroll})`);
  }
  await seite.goto(BASIS + "/", { waitUntil: "networkidle" });

  // Trefferflaeche der Antwortknoepfe
  const hoehe = await seite.locator("button.antwort").first().evaluate((el) => el.getBoundingClientRect().height);
  notiz(`Mobil: Höhe der ersten Antwortfläche = ${Math.round(hoehe)} px`);
  await seite.close();
}

await browser.close();
console.log("\n--- Zusammenfassung ---");
notizen.forEach((z) => console.log(z));
