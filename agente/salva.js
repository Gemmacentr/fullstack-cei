import "dotenv/config";
import fs from "node:fs";
import mongoose from "mongoose";

process.env.TZ = "Europe/Rome"; // gli orari sono di Bologna, ovunque giri lo script

const CATEGORIE = [
  "concerti",
  "feste",
  "comedy",
  "giochi",
  "karaoke",
  "cinema",
  "mostre",
  "mercati",
  "altro",
];
const STATO = process.argv.includes("--pubblica") ? "published" : "draft";

// "22.00 - 02.00" → { inizio: [22,0], fine: [2,0] }  ·  "dalle 21.00" → { inizio: [21,0] }
function leggiOrari(testo = "") {
  const ore = [...testo.matchAll(/(\d{1,2})[.:](\d{2})/g)].map((m) => [
    Number(m[1]),
    Number(m[2]),
  ]);
  const intervallo = /\d[.:]\d{2}\s*-\s*\d{1,2}[.:]\d{2}/.test(testo);
  return { inizio: ore[0], fine: intervallo ? ore[1] : undefined };
}

// "10€" → 10 · "prev 20€ | door 25€" → 20 · "12,65€" → 12.65 · "free" → 0
function leggiPrezzo(testo = "") {
  if (/free|gratis|gratuito/i.test(testo)) return { price: 0, isFree: true };
  const m = testo.match(/(\d+(?:[.,]\d+)?)\s*€/);
  return m
    ? { price: Number(m[1].replace(",", ".")), isFree: false }
    : { isFree: false };
}

// Un evento di Gemini → un documento del tuo schema "events"
function versoMongo(e) {
  const { inizio, fine } = leggiOrari(e.orario ?? "");
  if (!e.data || !inizio || !e.locale) return null;

  const [a, m, g] = e.data.split("-").map(Number);
  const startDate = new Date(a, m - 1, g, ...inizio);
  let endDate;
  if (fine) {
    const giornoFine = fine[0] < inizio[0] ? g + 1 : g; // 22:00 → 02:00 = giorno dopo
    endDate = new Date(a, m - 1, giornoFine, ...fine);
  }

  const titolo = e.titolo ?? "Evento";
  return {
    title: titolo.length > 80 ? titolo.slice(0, 77) + "…" : titolo,
    description: [
      titolo,
      e.orario && `Orario: ${e.orario}`,
      e.prezzo && `Ingresso: ${e.prezzo}`,
      e.tessera && `Tessera: ${e.tessera}`,
      "Fonte: Bologna Parvenza",
    ]
      .filter(Boolean)
      .join("\n")
      .slice(0, 600),
    category: CATEGORIE.includes(e.categoria) ? e.categoria : "altro",
    startDate,
    ...(endDate && { endDate }),
    venue: e.locale,
    ...(e.image && { image: e.image }),
    address: `${e.locale}, Bologna`, // provvisorio: la locandina non ha l'indirizzo
    ...leggiPrezzo(e.prezzo ?? ""),
    organizer: new mongoose.Types.ObjectId(process.env.ORGANIZER_ID),
    source: "agente-telegram",
  };
}

const eventi = JSON.parse(fs.readFileSync("eventi.json", "utf8"));

await mongoose.connect(process.env.MONGO_URL, { dbName: "bologna_parvenza" });
console.log("✅ Connessa a:", mongoose.connection.name);
const events = mongoose.connection.db.collection("events");

let nuovi = 0,
  giaPresenti = 0;
const scartati = [];

for (const e of eventi) {
  if (e.data && e.data < new Date().toISOString().slice(0, 10)) continue;
  const doc = versoMongo(e);
  if (!doc) {
    scartati.push(`${e.locale} – ${e.titolo} (${e.orario ?? "senza orario"})`);
    continue;
  }
  const ora = new Date();
  const res = await events.updateOne(
    { venue: doc.venue, startDate: doc.startDate, title: doc.title }, // chiave "unica"
    {
      $set: { ...doc, updatedAt: ora },
      $setOnInsert: { createdAt: ora, status: STATO, interestedCount: 0 },
    },
    { upsert: true },
  );
  res.upsertedCount ? nuovi++ : giaPresenti++;
}

await mongoose.disconnect();

console.log(
  `✅ ${nuovi} nuovi · ♻️ ${giaPresenti} già presenti · ⚠️ ${scartati.length} scartati (${STATO})`,
);
scartati.forEach((s) => console.log("   ⚠️", s));
