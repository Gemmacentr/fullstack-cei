const API_URL = import.meta.env.VITE_API_URL;

async function handleResponse(res) {
  if (!res.ok) {
    throw new Error(`Errore ${res.status}`);
  }
  return res.json();
}

// ── Eventi ────────────────────────────────────────────

export async function getEvents() {
  const res = await fetch(`${API_URL}/events?from=today`);
  return handleResponse(res);
}

export async function getEventDetails(id) {
  const res = await fetch(`${API_URL}/events/${id}`);
  return handleResponse(res);
}

export async function getMyEvents() {
  const res = await fetch(`${API_URL}/my-events`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  return handleResponse(res);
}

export async function createEvent(eventData) {
  const res = await fetch(`${API_URL}/event`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(eventData),
  });
  return handleResponse(res);
}

// ── Login ─────────────────────────────────────────────

export async function getLogin(credentials) {
  const res = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  return handleResponse(res);
}

// ── Sessione (localStorage) ───────────────────────────

export const getToken = () => localStorage.getItem("token");

export const setToken = (token) => localStorage.setItem("token", token);

export const removeToken = () => localStorage.removeItem("token");

export const getUserId = () => {
  const token = getToken();
  if (!token) return null;
  return JSON.parse(atob(token.split(".")[1])).id;
};

// Nome dell'utente loggato (arriva dal login insieme al token)
export const getUserName = () => {
  const nome = localStorage.getItem("nome");
  // protezione: ignora valori vuoti o salvati male ("undefined")
  if (!nome || nome === "undefined") return "Organizzatore";
  return nome;
};

export const setUserName = (nome) => {
  if (nome) localStorage.setItem("nome", nome); // salva solo se c'è davvero
};

// Logout: toglie token e nome insieme
export const removeSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("nome");
};
