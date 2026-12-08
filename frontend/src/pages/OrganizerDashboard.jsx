import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getEvents, getUserId } from "../services/api";

function formatData(data) {
  const d = new Date(data);
  if (Number.isNaN(d.getTime()))
    return { giorno: "--", mese: "", completa: "Data da definire" };
  return {
    giorno: d.toLocaleDateString("it-IT", { day: "2-digit" }),
    mese: d.toLocaleDateString("it-IT", { month: "short" }).toUpperCase(),
    completa: d.toLocaleString("it-IT", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

function OrganizerDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getEvents();
        setEvents(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Solo i miei eventi (i più vecchi usano ancora il campo "event")
  const userId = getUserId();
  const myEvents = events
    .filter((e) => (e.organizer ?? e.event) === userId)
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 md:px-12">
      {/* Intestazione organizzatore */}
      <div className="border-b-4 border-r-4 border-dark bg-white p-6 md:p-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center bg-dark font-display text-3xl text-white shadow-[4px_4px_0_0_var(--color-primary)]">
              LC
            </div>
            <div>
              <span className="bg-primary px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                ✓ Organizzatore verificato
              </span>
              <h1 className="mt-2 font-display text-3xl uppercase leading-none md:text-5xl">
                Locomotiv Club Bologna
              </h1>
              <p className="mt-1 text-gray-600">
                In balotta fissa con{" "}
                <strong className="text-primary">Parvenza Crew</strong>
              </p>
            </div>
          </div>

          <Link
            to={"/organizer/create-event"}
            className="self-start bg-primary px-6 py-3 text-sm font-bold uppercase tracking-wider text-white shadow-[4px_4px_0_0_var(--color-dark)] hover:bg-dark md:self-auto"
          >
            + Nuovo evento
          </Link>
        </div>

        {/* Statistica */}
        <div className="mt-8 bg-gray-100 p-4">
          <div className="bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-600">
              Eventi in programmazione
            </p>
            <p className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-4xl">
                {loading ? "…" : myEvents.length}
              </span>
              <span className="text-xs font-bold uppercase text-primary">
                attivi e live
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Lista eventi */}
      <h2 className="mb-4 mt-12 font-display text-2xl uppercase">
        I miei eventi
      </h2>

      {loading && (
        <p className="py-10 text-center text-gray-600">
          Caricamento dei tuoi eventi…
        </p>
      )}

      {error && (
        <p className="border-l-4 border-red-600 bg-red-50 px-4 py-3 font-semibold text-red-800">
          ⚠ Errore: {error}
        </p>
      )}

      {!loading && !error && myEvents.length === 0 && (
        <div className="bg-white p-10 text-center shadow-sm">
          <p className="mb-4 text-gray-600">
            Non hai ancora pubblicato nessun evento.
          </p>
          <Link
            to={"/organizer/create-event"}
            className="bg-primary px-5 py-2.5 text-sm font-bold uppercase text-white"
          >
            Crea il primo evento
          </Link>
        </div>
      )}

      <ul className="flex flex-col gap-5">
        {myEvents.map((evento) => {
          const data = formatData(evento.startDate);
          return (
            <li
              key={evento._id}
              className="relative flex flex-col gap-4 border-b-4 border-r-4 border-dark bg-white p-5 sm:flex-row sm:items-center"
            >
              {/* Box data / immagine */}
              <div className="relative flex h-28 w-full shrink-0 items-center justify-center bg-gradient-to-br from-primary to-dark sm:w-40">
                <span className="absolute left-0 top-0 bg-primary px-2 py-1 font-display text-sm uppercase text-white">
                  {data.giorno} {data.mese}
                </span>
              </div>

              {/* Testo */}
              <div className="flex-1">
                <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
                  <span className="bg-purple-100 px-2 py-0.5 text-primary">
                    Pubblicato
                  </span>
                  {evento.category && (
                    <span className="text-gray-600">{evento.category}</span>
                  )}
                </p>
                <h3 className="mt-1 font-display text-xl uppercase leading-tight md:text-2xl">
                  <Link
                    to={"/organizer/event/" + evento._id}
                    className="hover:text-primary after:absolute after:inset-0"
                  >
                    {evento.title}
                  </Link>
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  🕒 {data.completa}
                  {evento.address && <> · {evento.address}</>}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default OrganizerDashboard;
