import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet /> {/* qui compare Home, EventDetail, ecc. */}
      </main>
      <Footer />
    </div>
  );
}

export default Layout;
