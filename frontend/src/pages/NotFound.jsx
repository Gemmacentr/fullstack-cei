import { Link } from "react-router-dom";

function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <p className="font-display text-[120px] leading-none text-primary">404</p>
      <h1 className="mt-2 font-display text-3xl uppercase md:text-4xl">
        Ti sei perso sotto i portici?
      </h1>
      <p className="mt-3 text-gray-600">
        Questa pagina non esiste, o la balotta si è dispersa.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="bg-primary px-5 py-2.5 text-sm font-bold uppercase tracking-wider text-white hover:bg-dark"
        >
          Torna agli eventi
        </Link>
      </div>
    </section>
  );
}

export default NotFound;
