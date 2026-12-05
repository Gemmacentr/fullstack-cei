const API_URL = import.meta.env.VITE_API_URL;

async function handleResponse(res) {
  if (!res.ok) {
    throw new Error(`Errore ${res.status}`);
  }
  return res.json();
}

export async function getEvents() {
  const res = await fetch(`${API_URL}/events`);
  return handleResponse(res);
}

export async function getEventDetails(id) {
  const res = await fetch(`${API_URL}/events/${id}`);
  return handleResponse(res);
}
