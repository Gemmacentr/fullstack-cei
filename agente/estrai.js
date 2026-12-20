import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";
import { calcolaData } from "./data.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const CARTELLA = process.argv[2] ?? "post";
const PAUSA_MS = 13000;
const OUTPUT = "eventi.json";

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
  categoria: EXACTLY one of the values below

Categories:
  - concerti: live music, bands, acoustic sets, jam sessions, open mic for musicians
  - feste: djsets, dance nights, club nights, parties, release parties
  - comedy: stand-up comedy, comedy open mic
  - giochi: quiz nights, board games, tombola, game or Pokémon nights
  - karaoke: any karaoke night (even with a djset afterwards)
  - cinema: film screenings, cineforum
  - mostre: exhibitions, art shows
  - mercati: markets, swap parties, stalls, Christmas markets
  - altro: talks, book presentations, meetings, anything that fits none of the above

Rules:
- Choose the MOST specific category: karaoke beats feste, comedy beats altro.
- If a value is missing, use null. Never invent anything.
- Images that are NOT a list of events (covers, ads, announcements, memes): return nothing for them.
- Respond ONLY with a single JSON array containing all events.`;

const aspetta = (ms) => new Promise((r) => setTimeout(r, ms));

// Un post (cartella) → array di eventi
async function estraiEventi(files, dataPost) {
  const immagini = files.map((f) => ({
    inlineData: {
      mimeType: "image/jpeg",
      data: fs.readFileSync(f).toString("base64"),
    },
  }));
  console.log(`   📤 ${files.length} immagini → ${MODELLI[modello]}...`);
  const risposta = await ai.models.generateContent({
    model: MODELLI[modello],
    contents: [...immagini, { text: prompt(files.length) }],
    config: { responseMimeType: "application/json", temperature: 0 },
  });
  return JSON.parse(risposta.text).map(({ immagine, ...e }) => ({
    ...e,
    data: calcolaData(e.giorno, dataPost),
    fonte: files[immagine - 1] ?? files[0], // percorso completo: post/.../3.jpg
  }));
}

async function conRiprova(files, dataPost, tentativi = 4) {
  for (let i = 1; i <= tentativi; i++) {
    try {
      return await estraiEventi(files, dataPost);
    } catch (err) {
      if (err.status === 429 && /per day/i.test(err.message)) {
        if (++modello >= MODELLI.length)
          throw new Error("Quota giornaliera finita su tutti i modelli");
        console.log(`   🔁 quota di oggi finita, passo a ${MODELLI[modello]}`);
        i--;
        continue;
      }
      const temporaneo =
        [429, 500, 503].includes(err.status) ||
        /fetch failed/i.test(err.message);
      if (!temporaneo) throw err;
      if (i === tentativi) {
        if (++modello >= MODELLI.length) throw err;
        console.log(
          `   🔁 ${MODELLI[modello - 1]} non risponde, passo a ${MODELLI[modello]}`,
        );
        i = 0;
        continue;
      }
      const attesa = err.status === 429 ? 60000 : 15000 * i;
      console.log(
        `   ⏳ ${err.status ?? "rete"} – riprovo tra ${attesa / 1000}s (tentativo ${i})`,
      );
      await aspetta(attesa);
    }
  }
}

// --- Programma principale ---
const cartellePost = fs
  .readdirSync(CARTELLA)
  .map((d) => path.join(CARTELLA, d))
  .filter((d) => fs.existsSync(path.join(d, "post.json")))
  .sort();

const tutti = fs.existsSync(OUTPUT)
  ? JSON.parse(fs.readFileSync(OUTPUT, "utf8"))
  : [];
const fatti = new Set(
  JSON.parse(
    fs.existsSync("post-fatti.json")
      ? fs.readFileSync("post-fatti.json", "utf8")
      : "[]",
  ),
);

console.log(
  `📂 ${cartellePost.length} post in ${CARTELLA}/ (${fatti.size} già fatti)\n`,
);
console.time("⏱️ totale");

for (const dir of cartellePost) {
  if (fatti.has(dir)) {
    console.log(`⏭️  ${dir} → già fatto`);
    continue;
  }

  const info = JSON.parse(fs.readFileSync(path.join(dir, "post.json"), "utf8"));
  const dataPost = new Date(info.data); // ⭐ la data VERA del post
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".jpg"))
    .sort((a, b) => parseInt(a) - parseInt(b)) // 1, 2, ... 10 (non 1, 10, 2)
    .map((f) => path.join(dir, f));

  try {
    const eventi = await conRiprova(files, dataPost);
    tutti.push(...eventi);
    fatti.add(dir);
    fs.writeFileSync(OUTPUT, JSON.stringify(tutti, null, 2));
    fs.writeFileSync("post-fatti.json", JSON.stringify([...fatti], null, 2));
    console.log(
      `✅ ${dir} "${info.testo.slice(0, 30)}" → ${eventi.length} eventi`,
    );
  } catch (err) {
    console.log(`❌ ${dir} → ${err.message}`);
  }
  await aspetta(PAUSA_MS);
}

console.log(`\n💾 ${tutti.length} eventi in ${OUTPUT}`);
console.timeEnd("⏱️ totale");
