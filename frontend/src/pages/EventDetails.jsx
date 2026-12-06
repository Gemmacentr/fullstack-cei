import { getEventDetails } from "../services/api.js";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
function EventDetail() {
  const [event, setEvent] = useState(null);
  const { id } = useParams();
  useEffect(() => {
    async function fetchEventDetails() {
      const data = await getEventDetails(id);
      setEvent(data);
    }
    fetchEventDetails();
  }, [id]);

  if (!event) {
    return <p>Loading...</p>;
  }
  return <article>{event.title}</article>;
}

export default EventDetail;
