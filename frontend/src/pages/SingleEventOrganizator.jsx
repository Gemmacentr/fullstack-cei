import { useParams } from "react-router-dom";
function EventDetailsOrganizator({ event }) {
  const { id } = useParams();
  return <>details for organizer</>;
}
export default EventDetailsOrganizator;
