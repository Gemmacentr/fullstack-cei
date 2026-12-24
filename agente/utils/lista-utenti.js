import "dotenv/config";
import mongoose from "mongoose";

await mongoose.connect(process.env.MONGO_URL, { dbName: "bologna_parvenza" });
const utenti = await mongoose.connection.db
  .collection("users")
  .find({}, { projection: { name: 1, role: 1 } }) // niente email né password
  .toArray();
console.table(
  utenti.map((u) => ({ id: u._id.toString(), nome: u.name, ruolo: u.role })),
);
await mongoose.disconnect();
