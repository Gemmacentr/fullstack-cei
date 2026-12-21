import { useLocation, useNavigate } from "react-router-dom";

const ErrorMessage = ({
  title = "Qualcosa è crollato",
  message,
  back = false,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const tornaIndietro = () => {
    // "default" = è la prima pagina aperta: non c'è un "indietro" nel sito
    if (location.key === "default") navigate("/");
    else navigate(-1);
  };

  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-6 px-4 py-20 text-center"
    >
      <div
        aria-hidden="true"
        className="flex items-end gap-2 border-b-4 border-dark px-2"
      >
        <span className="h-16 w-9 rounded-t-full border-4 border-b-0 border-dark bg-white" />
        <span className="h-16 w-9 rounded-t-full border-4 border-b-0 border-dark bg-white" />
        <span className="mx-3 h-16 w-9 origin-bottom-right rotate-[24deg] rounded-t-full border-4 border-dark bg-primary" />
        <span className="ml-4 h-16 w-9 rounded-t-full border-4 border-b-0 border-dark bg-white" />
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="font-display text-3xl uppercase text-dark">{title}</h2>
        {message && <p className="text-sm text-gray-600">{message}</p>}
      </div>

      <button
        type="button"
        onClick={back ? tornaIndietro : () => window.location.reload()}
        className="cursor-pointer bg-dark px-6 py-3 text-xs font-bold uppercase text-white hover:bg-primary"
      >
        {back ? "← Indietro" : "Riprova"}
      </button>
    </div>
  );
};

export default ErrorMessage;
