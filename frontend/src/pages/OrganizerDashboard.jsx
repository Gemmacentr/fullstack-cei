import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyEvents, getUserName } from "../services/api"; // 🆕
import { immagineEvento } from "../utils/image"; // 🆕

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

// 🆕 "Bologna Parvenza" → "BP"
const iniziali = (nome) =>
  nome
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function OrganizerDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const nome = getUserName(); // 🆕

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getMyEvents(); // 🆕 arrivano già solo i miei
        setEvents(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // 🆕 niente più filtro: li ha già filtrati il backend. Restano ordinamento e conteggio
  const myEvents = [...events].sort(
    (a, b) => new Date(a.startDate) - new Date(b.startDate),
  );
  const adesso = new Date();
  const inProgramma = myEvents.filter((e) => new Date(e.startDate) >= adesso);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 md:px-12">
      {/* Intestazione organizzatore */}
      <div className="border-b-4 border-r-4 border-dark bg-white p-6 md:p-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center bg-dark font-display text-3xl text-white shadow-[4px_4px_0_0_var(--color-primary)]">
              {iniziali(nome)} {/* 🆕 */}
            </div>
            <div>
              <span className="bg-primary px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                ✓ Organizzatore verificato
              </span>
              <h1 className="mt-2 font-display text-3xl uppercase leading-none md:text-5xl">
                {nome} {/* 🆕 */}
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
                {loading ? "…" : inProgramma.length} {/* 🆕 solo i futuri */}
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
          const passato = new Date(evento.startDate) < adesso; // 🆕
          return (
            <li
              key={evento._id}
              className={`relative flex flex-col gap-4 border-b-4 border-r-4 border-dark bg-white p-5 sm:flex-row sm:items-center ${
                passato ? "opacity-60" : "" // 🆕 i passati più spenti
              }`}
            >
              {/* Box data / immagine */}
              <div className="relative flex h-28 w-full shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-primary to-dark sm:w-40">
                <img /* 🆕 */
                  src={immagineEvento(evento)}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <span className="absolute left-0 top-0 z-10 bg-primary px-2 py-1 font-display text-sm uppercase text-white">
                  {data.giorno} {data.mese}
                </span>
              </div>

              {/* Testo */}
              <div className="flex-1">
                <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
                  {/* 🆕 lo stato vero, non sempre "Pubblicato" */}
                  {passato ? (
                    <span className="bg-gray-200 px-2 py-0.5 text-gray-600">
                      Passato
                    </span>
                  ) : evento.status === "draft" ? (
                    <span className="bg-yellow-100 px-2 py-0.5 text-yellow-800">
                      Bozza
                    </span>
                  ) : (
                    <span className="bg-purple-100 px-2 py-0.5 text-primary">
                      Pubblicato
                    </span>
                  )}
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
                  {(evento.venue ?? evento.address) /* 🆕 */ && (
                    <> · {evento.venue ?? evento.address}</>
                  )}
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
