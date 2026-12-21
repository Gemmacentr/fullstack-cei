import "dotenv/config";
import mongoose from "mongoose";

await mongoose.connect(process.env.MONGO_URL, { dbName: "bologna_parvenza" });
const res = await mongoose.connection.db
  .collection("events")
  .updateMany(
    { source: "agente-telegram", status: "draft" },
    { $set: { status: "published" } },
  );
console.log(`✅ Pubblicati ${res.modifiedCount} eventi dell'agente`);
await mongoose.disconnect();
