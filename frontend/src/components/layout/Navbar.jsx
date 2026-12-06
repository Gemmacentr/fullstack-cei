import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import logo from "../../assets/bologna_parvenza.jpg";
const navClass = ({ isActive }) =>
  `rounded-full px-4 py-1.5 text-sm font-bold uppercase tracking-wider transition-colors ${
    isActive ? "bg-primary text-white" : "text-dark hover:text-primary"
  }`;

function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const isLogged = Boolean(localStorage.getItem("token"));

  function handleLogout() {
    localStorage.removeItem("token");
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

        {/* Navigazione desktop */}
        <nav
          className="hidden items-center gap-2 md:flex"
          aria-label="Principale"
        >
          <NavLink to="/" end className={navClass}>
            Eventi
          </NavLink>
          <NavLink to="/categorie" className={navClass}>
            Categorie
          </NavLink>
        </nav>

        <div className="hidden md:block">{authButton}</div>

        {/* Bottone menu mobile */}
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

      {/* Menu mobile */}
      {open && (
        <nav
          className="flex flex-col items-start gap-2 border-t border-gray-200 px-4 py-4 md:hidden"
          aria-label="Menu mobile"
        >
          <NavLink
            to="/"
            end
            className={navClass}
            onClick={() => setOpen(false)}
          >
            Eventi
          </NavLink>
          <NavLink
            to="/categorie"
            className={navClass}
            onClick={() => setOpen(false)}
          >
            Categorie
          </NavLink>
          {authButton}
        </nav>
      )}
    </header>
  );
}

export default Navbar;
