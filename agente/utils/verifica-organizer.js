import "dotenv/config";
import mongoose from "mongoose";

await mongoose.connect(process.env.MONGO_URL, { dbName: "bologna_parvenza" });

const risultato = await mongoose.connection.db
  .collection("events")
  .aggregate([
    { $match: { source: "agente-telegram" } }, // solo gli eventi dell'agente
    { $group: { _id: "$organizer", totale: { $sum: 1 } } }, // contali per organizzatore
    {
      $lookup: {
        // "JOIN" con la collezione users
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "utente",
      },
    },
    { $project: { totale: 1, nome: { $first: "$utente.name" } } },
  ])
  .toArray();

console.table(risultato);
await mongoose.disconnect();
