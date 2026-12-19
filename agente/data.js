// Trasforma "SABATO 19" + data del post → "2026-12-19"
export function calcolaData(giornoTesto, dataPost) {
  // 1. Estraggo il numero dalla locandina: "SABATO 19" → 19
  const trovato = giornoTesto?.match(/\d+/);
  if (!trovato) return null;
  const giorno = Number(trovato[0]);

  // 2. Prendo anno e mese dal post (mese: 0 = gennaio, 11 = dicembre)
  const anno = dataPost.getFullYear();
  let mese = dataPost.getMonth();

  // 3. Se il giorno è "prima" del giorno del post → è il mese dopo
  if (giorno < dataPost.getDate()) mese = mese + 1;

  // 4. Date sistema da sola i "mesi 12": dicembre + 1 → gennaio dell'anno dopo
  const d = new Date(anno, mese, giorno);

  // 5. Costruisco "AAAA-MM-GG" (il mese +1, e lo zero davanti: 1 → "01")
  const aa = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const gg = String(d.getDate()).padStart(2, "0");
  return `${aa}-${mm}-${gg}`;
}

// Test: si eseguono solo se lanci "node data.js" direttamente
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(calcolaData("SABATO 19", new Date(2026, 11, 17))); // 2026-12-19
  console.log(calcolaData("GIOVEDÌ 31", new Date(2026, 11, 17))); // 2026-12-31
  console.log(calcolaData("GIOVEDÌ 1", new Date(2026, 11, 28))); // 2027-01-01
  console.log(calcolaData("SABATO", new Date(2026, 11, 17))); // null
}
