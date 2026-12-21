const ARCHI = [0, 1, 2, 3, 4];

const Loader = ({ text = "Caricamento eventi…" }) => {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-6 py-20"
    >
      <div
        aria-hidden="true"
        className="flex gap-2 border-b-4 border-dark px-2"
      >
        {ARCHI.map((i) => (
          <span
            key={i}
            style={{ animationDelay: `${i * 0.15}s` }}
            className="h-16 w-9 origin-bottom animate-portico rounded-t-full border-4 border-b-0 border-dark bg-primary motion-reduce:animate-none"
          />
        ))}
      </div>
      <p className="font-display text-xl uppercase tracking-wide text-dark">
        {text}
      </p>
    </div>
  );
};

export default Loader;
