import "dotenv/config";
import mongoose from "mongoose";

await mongoose.connect(process.env.MONGO_URL, { dbName: "bologna_parvenza" });
const res = await mongoose.connection.db
  .collection("events")
  .updateMany({ source: "agente-telegram" }, { $unset: { image: "" } });
console.log(`✅ Tolta l'immagine da ${res.modifiedCount} eventi dell'agente`);
await mongoose.disconnect();
