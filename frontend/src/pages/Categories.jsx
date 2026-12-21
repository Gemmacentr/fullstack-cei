import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getEvents } from "../services/api.js";
import { CATEGORIE } from "../utils/categories.js";

function Categories() {
  const [events, setEvents] = useState(null);

  useEffect(() => {
    getEvents()
      .then(setEvents)
      .catch(() => setEvents(null));
  }, []);

  const conta = (id) => events.filter((e) => e.category === id).length;

  return (
    <div className="mx-auto max-w-7xl p-4 lg:py-8">
      <h1 className="font-display text-5xl uppercase leading-none lg:text-7xl">
        Cosa ti va <br /> di fare?
      </h1>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIE.map((categoria) => (
          <Link
            key={categoria.id}
            to={`/?categoria=${categoria.id}`}
            className="group flex flex-col border-2 border-dark bg-white p-4 hover:border-primary"
          >
            <img
              src={`/categorie/${categoria.id}.jpg`}
              alt=""
              loading="lazy"
              className="aspect-[3/2] w-full object-cover"
            />
            <h2 className="mt-4 font-display text-3xl uppercase group-hover:text-primary">
              {categoria.id}
            </h2>
            {events && (
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                {conta(categoria.id)} in programma
              </p>
            )}
            <p className="mt-2 text-gray-600">{categoria.descrizione}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Categories;
