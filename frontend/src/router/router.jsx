import { createBrowserRouter } from "react-router-dom";
import Home from "../pages/Home.jsx";
import Layout from "../components/layout/Layout.jsx";
import EventDetail from "../pages/EventDetails.jsx";
import CreateEvent from "../pages/CreateEvent.jsx";
import Login from "../pages/Login.jsx";
import ProtectedRoute from "./protectRouter.jsx";
import NotFound from "../pages/NotFound.jsx";
import SingleEventOrganizator from "../pages/SingleEventOrganizator.jsx";
import OrganizerDashboard from "../pages/OrganizerDashboard.jsx";
const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <h1>Qualcosa è andato storto</h1>,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "/event/:id",
        element: <EventDetail />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/organizer/create-event",
        element: (
          <ProtectedRoute>
            <CreateEvent />
          </ProtectedRoute>
        ),
      },
      {
        path: "/organizer/events",
        element: (
          <ProtectedRoute>
            <OrganizerDashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: "/organizer/event/:id",
        element: (
          <ProtectedRoute>
            <SingleEventOrganizator />
          </ProtectedRoute>
        ),
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

export default router;
