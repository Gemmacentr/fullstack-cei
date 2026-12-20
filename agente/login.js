import "dotenv/config";
import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";
import input from "input";

const client = new TelegramClient(
  new StringSession(""),
  Number(process.env.TELEGRAM_API_ID),
  process.env.TELEGRAM_API_HASH,
  { connectionRetries: 5 },
);

await client.start({
  phoneNumber: () => input.text("+393803812167"),
  phoneCode: () => input.text("gNF099J_R-8"),
  password: () =>
    input.text("🔐 Password verifica in due passaggi (se ce l'hai): "),
  onError: (err) => console.log(err),
});

console.log("\n✅ Login riuscito. Copia questa riga nel .env:\n");
console.log(`TELEGRAM_SESSION=${client.session.save()}`);
await client.destroy();
