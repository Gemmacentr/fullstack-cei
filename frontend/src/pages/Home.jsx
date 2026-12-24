import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Events from "../components/events/EventCards.jsx";
import { getEvents } from "../services/api.js";
import ErrorMessage from "../components/ui/ErrorMessage.jsx";
import Loader from "../components/ui/Loader.jsx";

const LIMIT = 12;
const FUSO = "Europe/Rome";

const chiaveGiorno = (data) =>
  new Date(data).toLocaleDateString("sv-SE", { timeZone: FUSO });

function Home() {
  // --- Tutti gli hook in cima, prima di qualsiasi return ---
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [limit, setLimit] = useState(LIMIT);
  const [searchParams, setSearchParams] = useSearchParams();
  const categoria = searchParams.get("categoria");
  const giorno = searchParams.get("giorno");
  const gratis = searchParams.get("gratis") === "1";

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getEvents();
        setEvents(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Qualunque filtro cambi → si riparte dai primi 12
  useEffect(() => {
    setLimit(LIMIT);
  }, [categoria, giorno, gratis]);

  // --- Da qui in poi possono esserci i return anticipati ---
  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} />;

  const tra7giorni = new Date();
  tra7giorni.setDate(tra7giorni.getDate() + 7);
  const settimana = events.filter((e) => new Date(e.startDate) < tra7giorni);
  const gratuite = settimana.filter((e) => e.isFree);

  const numeri = [
    { valore: settimana.length, label: "Serate", sotto: "Prossimi 7 giorni" },
    {
      valore: gratuite.length,
      label: "Gratuite",
      sotto: "Salva il portafogli",
    },
    {
      valore: new Set(settimana.map((e) => e.venue)).size,
      label: "Locali",
      sotto: "Pratello & Bolognina",
    },
    { valore: 0, label: "Parvenze", sotto: "Solo veri degradi" },
  ];

  // Le categorie che hanno almeno un evento questa settimana
  const categoriePresenti = [...new Set(settimana.map((e) => e.category))];

  // Una funzione per tutti i filtri nell'URL: valore null = togli il filtro
  function aggiornaFiltro(nome, valore) {
    const nuovi = new URLSearchParams(searchParams); // tiene gli altri filtri
    if (valore === null) nuovi.delete(nome);
    else nuovi.set(nome, valore);
    setSearchParams(nuovi);
  }

  // Clic su un giorno: lo sceglie; clic sullo stesso giorno: lo toglie
  const scegliGiorno = (chiave) =>
    aggiornaFiltro("giorno", giorno === chiave ? null : chiave);

  // --- La catena dei filtri: categoria → gratis → (giorni contati qui) → giorno ---
  const filtrati = settimana
    .filter((e) => !categoria || e.category === categoria)
    .filter((e) => !gratis || e.isFree);

  const giorni = Array.from({ length: 7 }, (_, i) => {
    const data = new Date();
    data.setDate(data.getDate() + i);
    const chiave = chiaveGiorno(data);
    return {
      chiave,
      data,
      conteggio: filtrati.filter((e) => chiaveGiorno(e.startDate) === chiave)
        .length,
    };
  });

  const visibili = giorno
    ? filtrati.filter((e) => chiaveGiorno(e.startDate) === giorno)
    : filtrati;

  // Stile dei chip: attivo / non attivo
  const chip = (attivo) =>
    `cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
      attivo
        ? "bg-primary text-white"
        : "bg-primary/10 text-dark hover:bg-primary/20"
    }`;

  return (
    <>
      <section className="bg-primary text-white">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <p className="inline-block bg-dark px-2 py-1 text-xs font-bold uppercase tracking-wider">
            Feed ufficiale balotte & serate
          </p>
          <h1 className="mt-3 font-display text-5xl uppercase leading-none lg:text-7xl">
            Questa settimana a Bologna
          </h1>
          <p className="mt-4 max-w-2xl text-white/90">
            Concerti, meme e trash party per non rimanere a fissare il soffitto
            in San Donato.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {numeri.map((n) => (
              <div key={n.label} className="bg-white/10 p-4">
                <p className="font-display text-2xl uppercase">
                  {n.valore} {n.label}
                </p>
                <p className="text-xs uppercase text-white/80">{n.sotto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl p-4">
        {/* Giorni */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {giorni.map((g, i) => (
            <button
              key={g.chiave}
              type="button"
              disabled={g.conteggio === 0}
              onClick={() => scegliGiorno(g.chiave)}
              aria-pressed={g.chiave === giorno}
              className={`min-w-24 flex-1 cursor-pointer border-2 p-3 text-center disabled:opacity-40 ${
                g.chiave === giorno
                  ? "border-dark bg-dark text-white"
                  : "border-gray-200 bg-white hover:border-primary"
              }`}
            >
              <p className="text-xs font-bold uppercase">
                {i === 0
                  ? "Stasera"
                  : i === 1
                    ? "Domani"
                    : g.data.toLocaleDateString("it-IT", {
                        weekday: "short",
                        timeZone: FUSO,
                      })}
              </p>
              <p className="font-display text-xl uppercase">
                {g.data.toLocaleDateString("it-IT", {
                  day: "numeric",
                  month: "short",
                  timeZone: FUSO,
                })}
              </p>
              <p className="text-xs opacity-70">{g.conteggio} eventi</p>
            </button>
          ))}
        </div>

        {/* 🆕 Filtri: categorie + gratis */}
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => aggiornaFiltro("categoria", null)}
            aria-pressed={!categoria}
            className={chip(!categoria)}
          >
            Tutti {!categoria && "✓"}
          </button>
          {categoriePresenti.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() =>
                aggiornaFiltro("categoria", categoria === c ? null : c)
              }
              aria-pressed={categoria === c}
              className={chip(categoria === c)}
            >
              {c}
            </button>
          ))}
          <button
            type="button"
            onClick={() => aggiornaFiltro("gratis", gratis ? null : "1")}
            aria-pressed={gratis}
            className={chip(gratis)}
          >
            🎟️ Gratis
          </button>

          <p className="ml-auto text-xs text-gray-600">
            {visibili.length} eventi
          </p>
        </div>

        {visibili.length === 0 && (
          <p className="py-20 text-center text-gray-600">
            Nessun evento con questi filtri.
          </p>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visibili.slice(0, limit).map((event) => (
            <Events key={event._id} event={event} />
          ))}
        </div>

        {limit < visibili.length && (
          <button
            type="button"
            onClick={() => setLimit(limit + LIMIT)}
            className="mx-auto mt-8 block cursor-pointer bg-dark px-8 py-3 text-sm font-bold uppercase text-white hover:bg-primary"
          >
            Carica altri
          </button>
        )}
      </div>
    </>
  );
}

export default Home;
