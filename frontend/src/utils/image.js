import { CATEGORIE } from "./categories.js";

export function immagineEvento(event) {
  if (event?.image) return event.image;
  const esiste = CATEGORIE.some((c) => c.id === event?.category);
  return `/categorie/${esiste ? event.category : "altro"}.jpg`;
}
