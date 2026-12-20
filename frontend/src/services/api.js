const API_URL = import.meta.env.VITE_API_URL;

async function handleResponse(res) {
  if (!res.ok) {
    throw new Error(`Errore ${res.status}`);
  }
  return res.json();
}

export async function getEvents() {
  const res = await fetch(`${API_URL}/events?from=today`);
  return handleResponse(res);
}

export async function getLogin(credentials) {
  const res = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });
  return handleResponse(res);
}

export async function getEventDetails(id) {
  const res = await fetch(`${API_URL}/events/${id}`);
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
export const getToken = () => {
  return localStorage.getItem("token");
};

export const setToken = (token) => {
  localStorage.setItem("token", token);
};

export const removeToken = () => {
  localStorage.removeItem("token");
};
export const getUserId = () => {
  const token = getToken();
  if (!token) return null;
  return JSON.parse(atob(token.split(".")[1])).id;
};
