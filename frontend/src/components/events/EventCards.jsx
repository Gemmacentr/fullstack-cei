import { Link } from "react-router";

// Versione leggera dell'immagine Cloudinary: 600px, formato e qualità automatici
const miniatura = (url) =>
  url?.replace("/upload/", "/upload/w_600,f_auto,q_auto/");

function Events({ event }) {
  return (
    <article className="relative flex flex-col bg-white shadow-sm ring-1 ring-gray-200 transition-shadow hover:shadow-md">
      {/* Immagine / segnaposto */}
      <div className="relative aspect-[3/2] bg-gradient-to-br from-primary to-dark">
        {event.image && (
          <img
            src={miniatura(event.image)}
            alt={event.title}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-contain p-2"
          />
        )}
        {event.category && (
          <span className="absolute right-0 top-3 z-10 bg-dark px-2 py-1 text-xs font-bold uppercase text-white">
            {event.category}
          </span>
        )}
      </div>

      {/* Contenuto */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">
          {new Date(event.startDate).toLocaleDateString("it-IT")}
        </p>
        <h2 className="font-display text-xl uppercase leading-tight">
          {event.title}
        </h2>
        <p className="text-sm text-gray-600">{event.venue ?? event.address}</p>

        <Link
          to={`/event/${event._id}`}
          className="mt-auto flex justify-between bg-dark px-4 py-2 text-xs font-bold uppercase text-white hover:bg-primary after:absolute after:inset-0"
        >
          Vedi dettaglio <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

export default Events;
