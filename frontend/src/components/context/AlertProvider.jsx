import Contexto from "./Contexto";
import { useState } from "react";
import Alert from "../ui/Alert.jsx";

function AlertProvider({ children }) {
  const [alert, setAlert] = useState({ message: "", type: "" });

  const showAlert = (message, type) => {
    setAlert({ message, type });
  };

  const hideAlert = () => {
    setAlert({ message: "", type: "" });
  };

  return (
    <Contexto.Provider value={{ alert, showAlert, hideAlert }}>
      <Alert message={alert.message} type={alert.type} onClose={hideAlert} />
      {children}
    </Contexto.Provider>
  );
}

export default AlertProvider;
