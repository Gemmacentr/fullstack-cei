import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { v2 as cloudinary } from "cloudinary"; // legge CLOUDINARY_URL dal .env da solo

const CARTELLA_FOTO = "test";
const CARTELLA_RITAGLI = "ritagli";
const MARGINE = 15; // millesimi in più intorno al riquadro, per non tagliare il testo

fs.mkdirSync(CARTELLA_RITAGLI, { recursive: true });
const eventi = JSON.parse(fs.readFileSync("eventi.json", "utf8"));

// "Eretica Bolognina" + "2026-12-19" → "2026-12-19_eretica-bolognina"
const slug = (e) =>
  `${e.data}_${e.locale}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-|-$/g, "");

let ok = 0;
for (const e of eventi) {
  if (e.image || !Array.isArray(e.box) || !e.fonte) continue; // già fatto o senza riquadro

  const file = path.join(CARTELLA_FOTO, e.fonte);
  const { width, height } = await sharp(file).metadata();

  // da millesimi a pixel, con margine e senza uscire dall'immagine
  const [y1, x1, y2, x2] = e.box;
  const px = (v, max) =>
    Math.round((Math.min(1000, Math.max(0, v)) / 1000) * max);
  const left = px(x1 - MARGINE, width),
    top = px(y1 - MARGINE, height);
  const area = {
    left,
    top,
    width: px(x2 + MARGINE, width) - left,
    height: px(y2 + MARGINE, height) - top,
  };
  if (area.width < 50 || area.height < 30) {
    console.log("⚠️ riquadro troppo piccolo:", e.locale);
    continue;
  }

  const nome = slug(e);
  const ritaglio = path.join(CARTELLA_RITAGLI, `${nome}.jpg`);
  await sharp(file).extract(area).jpeg({ quality: 85 }).toFile(ritaglio);

  const up = await cloudinary.uploader.upload(ritaglio, {
    folder: "bologna-parvenza",
    public_id: nome,
    overwrite: true,
  });
  e.image = up.secure_url;
  ok++;
  console.log(`✂️  ${nome}`);
}

fs.writeFileSync("eventi.json", JSON.stringify(eventi, null, 2));
console.log(`\n✅ ${ok} ritagli caricati`);
