const CATEGORIE = [
  "concerti",
  "feste",
  "comedy",
  "giochi",
  "karaoke",
  "cinema",
  "mostre",
  "mercati",
  "altro",
];

// L'immagine dell'evento se c'è, altrimenti quella fissa della sua categoria
export function immagineEvento(event) {
  if (event?.image) return event.image;
  const categoria = CATEGORIE.includes(event?.category)
    ? event.category
    : "altro";
  return `/categorie/${categoria}.jpg`;
}
