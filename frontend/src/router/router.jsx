import { createBrowserRouter } from "react-router-dom";
import Home from "../pages/Home.jsx";
import Layout from "../components/layout/Layout.jsx";
import EventDetail from "../pages/EventDetails.jsx";
import Login from "../pages/Login.jsx";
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
    ],
  },
]);

export default router;
