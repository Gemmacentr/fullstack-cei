import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";

const NOME_CANALE = "Bologna Parvenza";
const GIORNI = 7; // guardo solo i post degli ultimi 7 giorni
const CARTELLA = "post";

const client = new TelegramClient(
  new StringSession(process.env.TELEGRAM_SESSION),
  Number(process.env.TELEGRAM_API_ID),
  process.env.TELEGRAM_API_HASH,
  { connectionRetries: 5 },
);
client.setLogLevel("error"); // niente righe [INFO] nel terminale
await client.connect();

// 1. Trovo il canale tra le mie chat (è privato, quindi lo cerco per nome)
const dialoghi = await client.getDialogs({});
const canale = dialoghi.find((d) => d.title === NOME_CANALE);
if (!canale) {
  console.error(`Canale "${NOME_CANALE}" non trovato tra le tue chat`);
  process.exit(1);
}

// 2. Prendo gli ultimi messaggi e tengo solo quelli recenti con una foto
const limite = Date.now() - GIORNI * 24 * 60 * 60 * 1000;
const messaggi = await client.getMessages(canale.entity, { limit: 100 });
const conFoto = messaggi.filter((m) => m.photo && m.date * 1000 >= limite);

// 3. Raggruppo per album: stesso groupedId = stesso post
const gruppi = Object.groupBy(conFoto, (m) => String(m.groupedId ?? m.id));
console.log(
  `📬 ${Object.keys(gruppi).length} post con foto negli ultimi ${GIORNI} giorni\n`,
);

// 4. Per ogni post: cartella con le foto + post.json
for (const msgs of Object.values(gruppi)) {
  msgs.sort((a, b) => a.id - b.id); // ordine delle foto nell'album
  const primo = msgs[0];
  const data = new Date(primo.date * 1000); // Telegram usa i secondi
  const giorno = data.toISOString().slice(0, 10);
  const dir = path.join(CARTELLA, `${giorno}_${primo.id}`);

  if (fs.existsSync(dir)) {
    console.log(`⏭️  ${dir} → già scaricato`);
    continue;
  }
  fs.mkdirSync(dir, { recursive: true });

  for (const [i, m] of msgs.entries()) {
    const buffer = await client.downloadMedia(m, {});
    fs.writeFileSync(path.join(dir, `${i + 1}.jpg`), buffer);
  }

  const testo = msgs
    .map((m) => m.message)
    .filter(Boolean)
    .join("\n");
  fs.writeFileSync(
    path.join(dir, "post.json"),
    JSON.stringify(
      { id: primo.id, data: data.toISOString(), testo, foto: msgs.length },
      null,
      2,
    ),
  );
  console.log(`📥 ${dir} → ${msgs.length} foto · "${testo.slice(0, 40)}"`);
}

await client.destroy();
