import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import logo from "../../assets/bologna_parvenza.jpg";
import { getUserName, removeSession } from "../../services/api";

const navClass = ({ isActive }) =>
  `rounded-full px-4 py-1.5 text-sm font-bold uppercase tracking-wider transition-colors ${
    isActive ? "bg-primary text-white" : "text-dark hover:text-primary"
  }`;

// "Bologna Parvenza" → "BP"
function calcolaIniziali(nome) {
  return nome
    .split(" ")
    .map((parola) => parola[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const isLogged = Boolean(localStorage.getItem("token"));

  const nome = getUserName() ?? "Organizzatore";
  const iniziali = calcolaIniziali(nome);

  function handleLogout() {
    removeSession();
    setOpen(false);
    navigate("/");
  }

  const authButton = isLogged ? (
    <button
      type="button"
      onClick={handleLogout}
      className="rounded-full bg-gray-100 px-4 py-1.5 text-xs font-bold uppercase tracking-wider hover:text-primary"
    >
      Logout
    </button>
  ) : (
    <Link
      to="/login"
      onClick={() => setOpen(false)}
      className="rounded-full bg-gray-100 px-4 py-1.5 text-xs font-bold uppercase tracking-wider hover:text-primary"
    >
      Accedi
    </Link>
  );

  // Centro della navbar: cambia in base al login
  const centro = isLogged ? (
    <Link
      to="/organizer/events"
      onClick={() => setOpen(false)}
      className="flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2 text-sm font-bold uppercase tracking-wider hover:bg-gray-200"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-dark text-xs text-white">
        {iniziali}
      </span>
      {nome}
    </Link>
  ) : (
    <>
      <NavLink to="/" end className={navClass} onClick={() => setOpen(false)}>
        Eventi
      </NavLink>
      <NavLink
        to="/categories"
        className={navClass}
        onClick={() => setOpen(false)}
      >
        Categorie
      </NavLink>
    </>
  );

  return (
    <header className="sticky top-0 z-50 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-12">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <img
            src={logo}
            alt="Bologna Parvenza"
            className="h-11 w-11 rounded-lg object-cover"
          />
          <span className="font-display text-lg uppercase leading-none tracking-wider">
            Bologna
            <br />
            Parvenza
          </span>
        </Link>

        <nav
          className="hidden items-center gap-2 md:flex"
          aria-label="Principale"
        >
          {centro}
        </nav>

        <div className="hidden md:block">{authButton}</div>

        <button
          type="button"
          className="text-2xl md:hidden"
          aria-label={open ? "Chiudi menu" : "Apri menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "✕" : "☰"}
        </button>
      </div>

      {open && (
        <nav
          className="flex flex-col items-start gap-2 border-t border-gray-200 px-4 py-4 md:hidden"
          aria-label="Menu mobile"
        >
          {centro}
          {authButton}
        </nav>
      )}
    </header>
  );
}

export default Navbar;
