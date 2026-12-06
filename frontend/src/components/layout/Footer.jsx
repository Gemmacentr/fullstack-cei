import logo from "../../assets/bologna_parvenza.jpg";
function Footer() {
  return (
    <footer className="mt-16 bg-dark text-gray-200">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3 md:px-12">
        <div>
          <div className="flex items-center gap-2">
            <img
              src={logo}
              alt="Bologna Parvenza"
              className="h-9 w-9 rounded-lg object-cover"
            />
            <span className="font-display text-xl uppercase leading-none text-purple-300">
              Bologna Parvenza
            </span>
          </div>
          <p className="mt-3 text-sm opacity-80">
            112k parvenzati sotto i portici. Concerti, trash, balotte
            illegittime e survival guide al Pratello.
          </p>
        </div>

        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-white">
            Social & canali
          </p>
          <ul className="space-y-1 text-sm">
            <li>
              <a
                href="https://www.instagram.com/bologna_parvenza/"
                target="_blank"
                rel="noreferrer"
                className="hover:text-purple-300"
              >
                Instagram (@bologna_parvenza)
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-white">
            Contatti & supporto
          </p>
          <ul className="space-y-1 text-sm">
            <li>Pubblica i tuoi eventi</li>
            <li>Richiedi account organizzatore</li>
          </ul>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-white/10 px-4 py-5 text-xs md:flex-row md:justify-between md:px-12">
        <p className="opacity-70">
          © 2026 Bologna Parvenza. Nessun tortellino è stato maltrattato nella
          creazione di questo feed.
        </p>
        <p className="font-bold uppercase tracking-wider opacity-70">
          Disclaimer: si declina ogni responsabilità per serate degenerate in
          Piazza Verdi
        </p>
      </div>
    </footer>
  );
}

export default Footer;
