import Events from "../components/events/EventCards.jsx";
import { useEffect, useState } from "react";
import { getEvents } from "../services/api.js";
import ErrorMessage from "../components/ui/ErrorMessage.jsx";
import Loader from "../components/ui/Loader.jsx";
function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getEvents();
        setEvents(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="mx-auto grid max-w-7xl gap-6 p-4 sm:grid-cols-2 lg:grid-cols-4">
      {events.map((event) => (
        <Events key={event._id} event={event} />
      ))}
    </div>
  );
}
export default Home;
