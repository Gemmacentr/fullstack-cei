import { Link } from "react-router";
function Events({ event }) {
  return (
    <article>
      <h2>{event.title}</h2>
      <p>{event.category}</p>
      <p>{event.startDate}</p>
      <p>{event.address}</p>

      <Link to={`/event/${event._id}`}>Dettagli</Link>
    </article>
  );
}

export default Events;
