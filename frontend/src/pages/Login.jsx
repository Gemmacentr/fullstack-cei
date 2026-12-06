import { useState } from "react";
import { getLogin, setToken } from "../services/api.js";
import { useNavigate } from "react-router-dom";
function Login() {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await getLogin(credentials);
      setToken(data.token);
      navigate("/organizer");
      console.log(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  {
    loading ? "Accesso in corso…" : "Accedi";
  }
  return (
    <section className="mx-auto w-full max-w-xl px-4 py-12">
      {/* Intestazione */}
      <div className="mb-8 text-center">
        <span className="inline-block bg-purple-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
          Area riservata promoter & spazi
        </span>
        <h1 className="mt-3 font-display text-4xl uppercase leading-none md:text-5xl">
          Accedi come organizzatore
        </h1>
        <p className="mt-3 text-gray-600">
          Gestisci le tue serate, i tuoi eventi e le tue balotte sotto le due
          torri.
        </p>
      </div>

      {/* Card del form */}
      <div className="border-t-4 border-primary bg-white p-6 shadow-md md:p-9">
        <form
          /* onSubmit={handleSubmit} */ noValidate
          className="flex flex-col gap-5"
        >
          {/* TODO: qui il messaggio d'errore, se c'è */}
          {error && (
            <p className="rounded bg-red-100 px-4 py-3 text-sm font-bold text-red-700">
              Problemi di autenticazione: {error}. Contatta il team di Bologna
              Parvenza.
            </p>
          )}

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-bold uppercase tracking-wide"
            >
              Email organizzatore
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="es. covo@bolognaparvenza.it"
              className="w-full bg-gray-100 px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
              value={credentials.email}
              onChange={handleChange}
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-bold uppercase tracking-wide"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              className="w-full bg-gray-100 px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
              value={credentials.password}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            className="mt-2 flex items-center justify-center gap-2 bg-primary py-3.5 font-display text-lg uppercase tracking-wider text-white transition-colors hover:bg-dark disabled:opacity-60"
            disabled={loading}
            onClick={handleSubmit}
          >
            Accedi
          </button>
        </form>
      </div>

      {/* Box informativo */}
      <div className="mt-8 bg-purple-100 p-6 md:p-9">
        <h2 className="font-display text-xl uppercase">
          Nessuna registrazione pubblica
        </h2>
        <p className="mt-2 text-gray-700">
          Gli account vengono rilasciati e verificati direttamente dal team di{" "}
          <strong>Bologna Parvenza</strong> per garantire solo eventi e balotte
          di autentica qualità. Nessuno spam, nessun cartellone fuffa.
        </p>

        <div className="mt-5 flex flex-col gap-4 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide">
              Vuoi promuovere la tua serata?
            </p>
            <p className="text-sm text-gray-600">
              Scrivici su Instagram e chiedi il tuo account.
            </p>
          </div>
          <a
            href="https://www.instagram.com/bologna_parvenza/"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 bg-dark px-4 py-2.5 text-center text-sm font-bold uppercase tracking-wider text-white hover:bg-primary"
          >
            Richiedi account ↗
          </a>
        </div>
      </div>

      {/* Numeri */}
      <ul className="mt-8 grid grid-cols-3 gap-2 text-center">
        {[
          { valore: "112K", testo: "Parvenzati attivi" },
          { valore: "<3 min", testo: "Moderazione lineup" },
          { valore: "100%", testo: "Spirito bolognese" },
        ].map((item) => (
          <li key={item.testo} className="bg-gray-100 px-2 py-4">
            <p className="font-display text-2xl uppercase text-primary md:text-3xl">
              {item.valore}
            </p>
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-600">
              {item.testo}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Login;
