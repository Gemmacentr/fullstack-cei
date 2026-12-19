import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";
import { calcolaData } from "./data.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const cartella = process.argv[2] ?? "test";
const dataPost = new Date(2026, 11, 17); // provvisoria: domani da Telegram
const PAUSA_MS = 13000;
const OUTPUT = "eventi.json";

// Se un modello finisce la quota giornaliera, passo al successivo
const MODELLI = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
];
let modello = 0;

const prompt = (n) => `
You receive ${n} event flyers from Bologna, numbered 1 to ${n} in the order you see them.
Each flyer shows a day at the top (e.g. "SABATO 19") followed by a list of events.

For EVERY event on EVERY flyer, return an object with these keys:
  immagine: flyer number (1 to ${n})
  locale, titolo, giorno, orario, prezzo, tessera: copy the text EXACTLY as written (in Italian)
  categoria: EXACTLY one of: concerti, feste, cinema, mostre, mercati, altro
             (djset / dance nights = feste; live music / bands = concerti)
  box: [ymin, xmin, ymax, xmax] of the event's block on its own flyer, values 0-1000.
       It must include the venue name, the title and the time/price line.

Rules:
- If a value is missing, use null. Never invent anything.
- If a flyer has no list of events, return nothing for it.
- Respond ONLY with a single JSON array containing all events.`;

const aspetta = (ms) => new Promise((r) => setTimeout(r, ms));

// Un gruppo di foto (un post) → array di eventi
async function estraiEventi(files) {
  const immagini = files.map((f) => ({
    inlineData: {
      mimeType: "image/jpeg",
      data: fs.readFileSync(f).toString("base64"),
    },
  }));
  const risposta = await ai.models.generateContent({
    model: MODELLI[modello],
    contents: [...immagini, { text: prompt(files.length) }],
    config: { responseMimeType: "application/json", temperature: 0 },
  });
  return JSON.parse(risposta.text).map(({ immagine, ...e }) => ({
    ...e,
    data: calcolaData(e.giorno, dataPost),
    fonte: path.basename(files[immagine - 1] ?? files[0]),
  }));
}

async function conRiprova(files, tentativi = 4) {
  for (let i = 1; i <= tentativi; i++) {
    try {
      return await estraiEventi(files);
    } catch (err) {
      // Quota GIORNALIERA finita → cambio modello (inutile aspettare)
      if (err.status === 429 && /per day/i.test(err.message)) {
        if (++modello >= MODELLI.length)
          throw new Error("Quota giornaliera finita su tutti i modelli");
        console.log(`   🔁 quota di oggi finita, passo a ${MODELLI[modello]}`);
        i--; // questo tentativo non conta
        continue;
      }
      const temporaneo =
        [429, 500, 503].includes(err.status) ||
        /fetch failed/i.test(err.message);
      if (!temporaneo) throw err;
      if (i === tentativi) {
        // il modello non risponde: provo con il prossimo della lista
        if (++modello >= MODELLI.length) throw err;
        console.log(
          `   🔁 ${MODELLI[modello - 1]} non risponde, passo a ${MODELLI[modello]}`,
        );
        i = 0;
        continue;
      }
      const attesa = err.status === 429 ? 60000 : 15000 * i;
      console.log(
        `   ⏳ errore temporaneo, riprovo tra ${attesa / 1000}s (tentativo ${i})`,
      );
      await aspetta(attesa);
    }
  }
}

// --- Programma principale ---
const files = fs
  .readdirSync(cartella)
  .filter((f) => f.toLowerCase().endsWith(".jpg"))
  .sort()
  .map((f) => path.join(cartella, f));

// Raggruppo per post: "sabato19_3di8.jpg" → gruppo "sabato19"
const gruppi = Object.groupBy(files, (f) => path.basename(f).split("_")[0]);

const tutti = fs.existsSync(OUTPUT)
  ? JSON.parse(fs.readFileSync(OUTPUT, "utf8"))
  : [];
const fatte = new Set(tutti.map((e) => e.fonte));

console.log(
  `📂 ${files.length} locandine in ${Object.keys(gruppi).length} post\n`,
);
console.time("⏱️ totale");

for (const [nome, gruppo] of Object.entries(gruppi)) {
  if (gruppo.every((f) => fatte.has(path.basename(f)))) {
    console.log(`⏭️  ${nome} → già fatto`);
    continue;
  }
  try {
    const eventi = await conRiprova(gruppo);
    tutti.push(...eventi);
    fs.writeFileSync(OUTPUT, JSON.stringify(tutti, null, 2));
    console.log(
      `✅ ${nome} (${gruppo.length} foto, ${MODELLI[modello]}) → ${eventi.length} eventi`,
    );
  } catch (err) {
    console.log(`❌ ${nome} → ${err.message}`);
  }
  await aspetta(PAUSA_MS);
}

console.log(`\n💾 ${tutti.length} eventi in ${OUTPUT}`);
console.timeEnd("⏱️ totale");
