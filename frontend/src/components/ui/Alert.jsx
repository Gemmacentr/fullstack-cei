const STILI = {
  success: { box: "border-green-600 bg-green-50 text-green-800", icona: "✓" },
  error: { box: "border-red-600 bg-red-50 text-red-800", icona: "⚠" },
};
function Alert({ message, type = "success", onClose }) {
  if (!message) return null;
  const stile = STILI[type] ?? STILI.success;

  return (
    <div
      role="alert"
      className={`fixed right-4 top-20 z-[60] flex w-[calc(100%-2rem)] max-w-sm items-start gap-3 border-l-4 px-4 py-3 shadow-lg ${stile.box}`}
    >
      <span aria-hidden="true" className="font-bold">
        {stile.icona}
      </span>
      <p className="flex-1 text-sm font-semibold">{message}</p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi"
          className="opacity-60 hover:opacity-100"
        >
          ✕
        </button>
      )}
    </div>
  );
}

export default Alert;
