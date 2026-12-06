import { createBrowserRouter } from "react-router-dom";
import Home from "../pages/Home.jsx";
import Layout from "../components/layout/Layout.jsx";
import EventDetail from "../pages/EventDetails.jsx";
import CreateEvent from "../pages/CreateEvent.jsx";
import Login from "../pages/Login.jsx";
import ProtectedRoute from "./protectRouter.jsx";
import NotFound from "../pages/NotFound.jsx";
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
        path: "/organizer",
        element: (
          <ProtectedRoute>
            <CreateEvent />
          </ProtectedRoute>
        ),
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

export default router;
