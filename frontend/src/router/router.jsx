import { createBrowserRouter } from "react-router-dom";
import Home from "../pages/Home.jsx";
import EventDetail from "../components/EventDetails.jsx";
const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
    errorElement: <h1>not found 404...</h1>,
  },

  {
    path: "/event/:id",
    element: <EventDetail />,
  },
]);

export default router;
