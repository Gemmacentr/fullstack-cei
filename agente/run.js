import { execSync } from "node:child_process";

const passi = ["telegram.js", "estrai.js", "salva.js"];

console.log(`\n🕐 Giro del ${new Date().toLocaleString("it-IT")}`);
for (const script of passi) {
  console.log(`\n▶️  ${script}`);
  execSync(`node ${script}`, { stdio: "inherit" }); // se uno fallisce, si ferma tutto
}
console.log("\n🏁 Giro completato");
