import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Events from "../components/events/EventCards.jsx";
import { getEvents } from "../services/api.js";
import ErrorMessage from "../components/ui/ErrorMessage.jsx";
import Loader from "../components/ui/Loader.jsx";

function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchParams] = useSearchParams();
  const categoria = searchParams.get("categoria");
  const LIMIT = 12;
  const [limit, setLimit] = useState(LIMIT);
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

  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} />;

  const visibili = categoria
    ? events.filter((event) => event.category === categoria)
    : events;

  return (
    <div className="mx-auto max-w-7xl p-4">
      {categoria && (
        <div className="mb-6 flex items-end justify-between gap-4">
          <h1 className="font-display text-4xl uppercase">{categoria}</h1>
          <Link
            to="/"
            className="text-xs font-bold uppercase tracking-wider hover:text-primary"
          >
            ✕ Togli filtro
          </Link>
        </div>
      )}

      {visibili.length === 0 && (
        <p className="py-20 text-center text-gray-600">
          Nessun evento in programma.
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
  );
}

export default Home;
