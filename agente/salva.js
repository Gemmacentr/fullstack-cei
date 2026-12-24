import "dotenv/config";
import fs from "node:fs";
import mongoose from "mongoose";
if (!process.env.ORGANIZER_ID) {
  console.error("❌ ORGANIZER_ID mancante nel .env");
  process.exit(1);
}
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

// 🆕 "Locomotiv Club" / "LOCOMOTIV  club:" → "locomotiv club"
const norm = (s = "") =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // via gli accenti
    .replace(/[^a-z0-9]+/g, " ") // via punteggiatura e spazi doppi
    .trim();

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
// 🆕 riceve anche la mappa "locale → organizzatore"
function versoMongo(e, organizzatoriPerLocale) {
  const { inizio, fine } = leggiOrari(e.orario ?? "");
  const locale = e.locale?.replace(/:\s*$/, "").trim(); // 🆕 "Sonora:" → "Sonora"
  if (!e.data || !inizio || !locale) return null;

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
    venue: locale,
    ...(e.image && { image: e.image }),
    address: `${locale}, Bologna`, // provvisorio: la locandina non ha l'indirizzo
    ...leggiPrezzo(e.prezzo ?? ""),
    // 🆕 il locale ha un account? → è suo. Altrimenti → Bologna Parvenza
    organizer:
      organizzatoriPerLocale.get(norm(locale)) ??
      new mongoose.Types.ObjectId(process.env.ORGANIZER_ID),
    source: "agente-telegram",
  };
}

const eventi = JSON.parse(fs.readFileSync("eventi.json", "utf8"));

await mongoose.connect(process.env.MONGO_URL, { dbName: "bologna_parvenza" });
console.log("✅ Connessa a:", mongoose.connection.name);
const db = mongoose.connection.db;
const events = db.collection("events");

// 🆕 Mappa "nome del locale" → _id dell'organizzatore
const organizzatori = await db
  .collection("users")
  .find({ role: "organizer" })
  .toArray();
const organizzatoriPerLocale = new Map();
for (const u of organizzatori) {
  for (const nome of [u.name, ...(u.venues ?? [])]) {
    organizzatoriPerLocale.set(norm(nome), u._id);
  }
}
console.log(
  `👤 ${organizzatoriPerLocale.size} nomi di locali collegati a un organizzatore`,
);

let nuovi = 0,
  giaPresenti = 0,
  assegnati = 0; // 🆕 quanti eventi sono andati a un organizzatore "vero"
const scartati = [];

for (const e of eventi) {
  if (e.data && e.data < new Date().toISOString().slice(0, 10)) continue;
  const doc = versoMongo(e, organizzatoriPerLocale); // 🆕 passo la mappa
  if (!doc) {
    scartati.push(`${e.locale} – ${e.titolo} (${e.orario ?? "senza orario"})`);
    continue;
  }
  if (!doc.organizer.equals(process.env.ORGANIZER_ID)) assegnati++; // 🆕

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
console.log(`👤 ${assegnati} eventi assegnati all'organizzatore del locale`); // 🆕
scartati.forEach((s) => console.log("   ⚠️", s));
