import "dotenv/config";
import fs from "node:fs";
import mongoose from "mongoose";

const CONFERMA = process.argv.includes("--conferma");
const ANCHE_AGENTE = process.argv.includes("--anche-agente"); // per ripartire da zero

await mongoose.connect(process.env.MONGO_URL, { dbName: "bologna_parvenza" });
const events = mongoose.connection.db.collection("events");

const filtro = ANCHE_AGENTE ? {} : { source: { $ne: "agente-telegram" } };
const daEliminare = await events.find(filtro).toArray();

console.log(`🗑️  ${daEliminare.length} eventi da eliminare:`);
daEliminare.forEach((e) =>
  console.log(`   - ${e.title} (${e.venue ?? e.address})`),
);

if (!CONFERMA) {
  console.log(
    "\n👀 Prova a vuoto: non ho cancellato niente. Rilancia con --conferma per eliminare.",
  );
} else if (daEliminare.length) {
  const backup = `backup-eventi-${Date.now()}.json`;
  fs.writeFileSync(backup, JSON.stringify(daEliminare, null, 2));
  const res = await events.deleteMany({
    _id: { $in: daEliminare.map((e) => e._id) },
  });
  console.log(
    `\n✅ Eliminati ${res.deletedCount} eventi · backup in ${backup}`,
  );
}

await mongoose.disconnect();
