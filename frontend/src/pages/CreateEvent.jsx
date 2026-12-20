import { useState } from "react";
import { Link } from "react-router-dom";
import { createEvent } from "../services/api";
import { useNavigate } from "react-router-dom";
import { useAlert } from "../components/context/AlertProvider.jsx";
const CATEGORIE = ["concerti", "feste", "cinema", "mostre", "mercati", "altro"];

const inputClass =
  "w-full bg-gray-100 px-4 py-3 outline-none focus:ring-2 focus:ring-primary";
const labelClass = "mb-1.5 block text-sm font-bold uppercase tracking-wide";

function CreateEvent() {
  const [event, setEvent] = useState({
    title: "",
    category: "",
    description: "",
    startDate: "",
    address: "",
  });
  const { showAlert } = useAlert();
  const navigate = useNavigate();
  const handleChange = (e) => {
    setEvent({ ...event, [e.target.name]: e.target.value });
  };
  const isValid = Object.values(event).every((valore) => valore.trim() !== "");
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createEvent({
        ...event,
        startDate: new Date(event.startDate).toISOString(),
      });
      showAlert("Evento creato con successo!", "success");
      navigate("/organizer/events");
    } catch (error) {
      console.error("Errore durante la creazione dell'evento:", error);
      showAlert("Errore durante la creazione dell'evento.", "error");
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 md:px-12">
      {/* Intestazione */}
      <Link
        to="/organizer"
        className="text-sm font-bold uppercase tracking-wider text-primary hover:underline"
      >
        ← Torna ai miei eventi
      </Link>
      <h1 className="mt-3 font-display text-4xl uppercase leading-none md:text-6xl">
        Crea un nuovo evento
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-gray-600">
        Inserisci i dettagli della serata o balotta per apparire nel feed
        ufficiale di Bologna Parvenza.
      </p>

      <form onSubmit={handleSubmit} className="mt-10 grid gap-8 lg:grid-cols-2">
        {/* 01 / Scheda base */}
        <fieldset className="relative bg-white p-6 pt-9 shadow-sm">
          <legend className="absolute -top-3 left-6 bg-dark px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">
            01 / Scheda base
          </legend>

          <div className="flex flex-col gap-5">
            <div>
              <label htmlFor="title" className={labelClass}>
                Titolo evento *
              </label>
              <input
                id="title"
                name="title"
                type="text"
                placeholder="es. Serata Tortellini & Techno"
                className={inputClass}
                value={event.title}
                onChange={handleChange}
              />
            </div>

            <div>
              <label htmlFor="description" className={labelClass}>
                Descrizione & lineup *
              </label>
              <textarea
                id="description"
                name="description"
                rows={6}
                placeholder="Spiega perché conviene scendere di casa alle 23:45…"
                className={`${inputClass} resize-y`}
                value={event.description}
                onChange={handleChange}
              />
            </div>

            <div>
              <p className={labelClass}>Categoria *</p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIE.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setEvent({ ...event, category: cat })}
                    className={`rounded-full px-4 py-1.5 text-sm font-bold uppercase tracking-wider transition-colors ${
                      event.category === cat
                        ? "bg-primary text-white"
                        : "bg-purple-100 hover:bg-purple-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </fieldset>

        {/* 02 / Quando e dove */}
        <fieldset className="relative self-start bg-white p-6 pt-9 shadow-sm">
          <legend className="absolute -top-3 left-6 bg-dark px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">
            02 / Quando e dove
          </legend>

          <div className="flex flex-col gap-5">
            <div>
              <label htmlFor="startDate" className={labelClass}>
                Data e ora di inizio *
              </label>
              <input
                id="startDate"
                name="startDate"
                type="datetime-local"
                className={inputClass}
                value={event.startDate}
                onChange={handleChange}
              />
            </div>

            <div>
              <label htmlFor="address" className={labelClass}>
                Indirizzo esatto *
              </label>
              <input
                id="address"
                name="address"
                type="text"
                placeholder="Via Sebastiano Serlio 25/2, Bologna"
                className={inputClass}
                value={event.address}
                onChange={handleChange}
              />
            </div>
          </div>
        </fieldset>

        {/* Bottoni */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end lg:col-span-2">
          <Link
            to="/organizer"
            className="border border-gray-300 px-6 py-3 text-center text-sm font-bold uppercase tracking-wider hover:border-primary hover:text-primary"
          >
            Annulla
          </Link>
          <button
            type="submit"
            className="bg-primary px-8 py-3 font-display text-lg uppercase tracking-wider text-white hover:bg-dark disabled:cursor-not-allowed disabled:opacity-40"
            disabled={!isValid}
          >
            Pubblica evento →
          </button>
        </div>
      </form>
    </section>
  );
}

export default CreateEvent;
