import Events from "../components/Events.jsx";
import { useEffect, useState } from "react";
import { getEvents } from "../services/api.js";
function Home() {
  const [events, setEvents] = useState([]);
  useEffect(() => {
    async function fetchData() {
      const data = await getEvents();

      setEvents(data);
    }
    fetchData();
  }, []);

  return (
    <>
      {events.map((event) => (
        <Events key={event._id} event={event} />
      ))}
    </>
  );
}
export default Home;
