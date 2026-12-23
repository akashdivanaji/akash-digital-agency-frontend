
import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";

import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Layout() {
  const { pathname, hash } = useLocation();

  // Scroll to the top whenever the route changes.
  useEffect(() => {
    if (hash) {
      const element = document.getElementById(
        decodeURIComponent(hash.slice(1))
      );

      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [pathname, hash]);

  return (
    <div className="app-layout">
      <Navbar />

      <main className="page app-main">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
