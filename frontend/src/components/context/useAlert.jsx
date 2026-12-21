import { useContext } from "react";
import Contexto from "./Contexto.jsx";

export function useAlert() {
  return useContext(Contexto);
}
