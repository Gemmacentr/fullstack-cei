import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getEventDetails } from "../services/api.js";
import ErrorMessage from "../components/ui/ErrorMessage.jsx";
import Loader from "../components/ui/Loader.jsx";
import { immagineEvento } from "../utils/image.js";

const FUSO = "Europe/Rome";

// "lunedì 21 dicembre 2026"
const formattaData = (data) =>
  new Date(data).toLocaleDateString("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: FUSO,
  });

// "21:00"
const formattaOra = (data) =>
  new Date(data).toLocaleTimeString("it-IT", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: FUSO,
  });

const formattaPrezzo = ({ isFree, price }) => {
  if (isFree) return "Gratis";
  if (price == null) return "Prezzo non indicato";
  return price.toLocaleString("it-IT", { style: "currency", currency: "EUR" });
};

// Una riga del riquadro: etichetta piccola, valore grande, eventuali dettagli
function Info({ label, value, children }) {
  return (
    <div className="border-l-4 border-primary pl-4">
      <dt className="text-xs font-bold uppercase tracking-wider text-gray-500">
        {label}
      </dt>
      <dd>
        <p className="font-display text-xl uppercase">{value}</p>
        {children}
      </dd>
    </div>
  );
}

function EventDetail() {
  const [event, setEvent] = useState(null);
  const [error, setError] = useState(null);
  const { id } = useParams();

  useEffect(() => {
    async function fetchEventDetails() {
      try {
        const data = await getEventDetails(id);
        setEvent(data);
      } catch (error) {
        setError(error.message);
      }
    }
    fetchEventDetails();
  }, [id]);

  if (error)
    return <ErrorMessage back title="Evento non trovato" message={error} />;
  if (!event) return <Loader text="Caricamento evento…" />;

  const mappa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.address)}`;
  const mappaEmbed = `https://www.google.com/maps?q=${encodeURIComponent(event.address)}&output=embed`;
  return (
    <div className="mx-auto max-w-7xl p-4 lg:py-8">
      <Link
        to="/"
        className="mb-4 inline-block text-xs font-bold uppercase tracking-wider hover:text-primary"
      >
        ← Tutti gli eventi
      </Link>

      <article className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        {/* Colonna sinistra */}
        <div className="flex flex-col gap-6">
          <div className="relative aspect-[3/2] bg-dark">
            <img
              src={immagineEvento(event)}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            {event.category && (
              <span className="absolute left-0 top-4 bg-primary px-4 py-2 font-display text-lg uppercase text-white">
                {event.category}
              </span>
            )}
          </div>

          <iframe
            title={`Mappa: ${event.venue ?? event.address}`}
            src={mappaEmbed}
            loading="lazy"
            className="h-72 w-full border-4 border-dark"
          />
        </div>

        {/* Colonna destra */}
        <div className="flex flex-col gap-6">
          <section className="bg-white p-6 shadow-md">
            <div className="mb-4 h-1 w-10 bg-primary" />
            <h1 className="font-display text-4xl uppercase leading-tight break-words lg:text-5xl">
              {event.title}
            </h1>
            <p className="mt-4 whitespace-pre-line text-gray-600">
              {event.description}
            </p>
          </section>

          <section className="bg-white p-6 shadow-md">
            <dl className="flex flex-col gap-6">
              <Info label="Data e orario" value={formattaData(event.startDate)}>
                <p className="text-sm text-gray-600">
                  Ore {formattaOra(event.startDate)}
                  {event.endDate && ` – ${formattaOra(event.endDate)}`}
                </p>
              </Info>

              <Info label="Luogo" value={event.venue ?? event.address}>
                {event.venue && (
                  <p className="text-sm text-gray-600">{event.address}</p>
                )}
                {event.neighborhood && (
                  <p className="text-xs font-bold uppercase text-primary">
                    Quartiere {event.neighborhood}
                  </p>
                )}
              </Info>

              <Info label="Ingresso" value={formattaPrezzo(event)} />
            </dl>

            <a
              href={mappa}
              target="_blank"
              rel="noreferrer"
              className="mt-6 block bg-primary px-4 py-3 text-center text-sm font-bold uppercase text-white hover:bg-dark"
            >
              Come arrivare
            </a>
          </section>
        </div>
      </article>
    </div>
  );
}

export default EventDetail;
