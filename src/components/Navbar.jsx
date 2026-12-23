import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { useSite } from "../context/SiteContext";
import TopBar from "./TopBar";
import "./Navbar.css";

export default function Navbar() {
  const { settings } = useSite();
  const navigate = useNavigate();
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => !!localStorage.getItem("adminToken")
  );

  // Close the mobile menu and refresh login state after navigation.
  useEffect(() => {
    setOpen(false);
    setIsLoggedIn(!!localStorage.getItem("adminToken"));
  }, [location.pathname]);

  // Close mobile menu when the screen becomes desktop-sized.
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 900) {
        setOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Close menu when Escape is pressed.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");

    setIsLoggedIn(false);
    setOpen(false);

    navigate("/");
  };

  const closeMenu = () => {
    setOpen(false);
  };

  const isActive = (path) => {
    if (path === "/") {
      return location.pathname === "/";
    }

    if (path === "/reviews") {
      return (
        location.pathname === "/reviews" ||
        location.pathname === "/video-feedback" ||
        location.pathname.startsWith("/reviews/")
      );
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

  const navItems = [
    { label: "Home", path: "/" },
    { label: "Services", path: "/services" },
    { label: "Pricing", path: "/pricing" },
    { label: "Case Studies", path: "/case-studies" },
    { label: "Reviews", path: "/reviews" },
    { label: "Testimonials", path: "/testimonials" },
    { label: "Blog", path: "/blog" },
    { label: "About", path: "/about" },
    { label: "Contact", path: "/contact" },
  ];

  return (
    <>
      <TopBar />

      <header className="site-navbar">
        <div className="site-navbar-container">

          {/* Brand / Logo */}
          <Link
            to="/"
            className="site-navbar-brand"
            onClick={closeMenu}
            aria-label="Go to homepage"
          >
            {settings?.logo ? (
              <img
                src={settings.logo}
                alt={settings?.siteName || "Agency Logo"}
                className="site-navbar-logo"
              />
            ) : (
              <span className="site-navbar-logo-placeholder">
                {(settings?.siteName || "D").charAt(0).toUpperCase()}
              </span>
            )}

            <span className="site-navbar-brand-name">
              {settings?.siteName || "Digital Agency"}
            </span>
          </Link>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className={`site-navbar-toggle ${open ? "active" : ""}`}
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="site-navigation"
            onClick={() => setOpen((previous) => !previous)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          {/* Navigation */}
          <nav
            id="site-navigation"
            className={`site-navbar-navigation ${open ? "open" : ""}`}
            aria-label="Main navigation"
          >
            <div className="site-navbar-links">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={closeMenu}
                  className={`site-navbar-link ${
                    isActive(item.path) ? "active" : ""
                  }`}
                  aria-current={isActive(item.path) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {/* Admin Actions */}
            <div className="site-navbar-actions">
              {isLoggedIn ? (
                <>
                  <Link
                    to="/admin"
                    className={`site-navbar-admin ${
                      isActive("/admin") ? "active" : ""
                    }`}
                    onClick={closeMenu}
                  >
                    <span className="site-navbar-admin-icon">▦</span>
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    className="site-navbar-logout"
                    onClick={logout}
                  >
                    <span>↪</span>
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/admin/login"
                  className={`site-navbar-login ${
                    isActive("/admin/login") ? "active" : ""
                  }`}
                  onClick={closeMenu}
                >
                  Admin Login
                  <span className="site-navbar-login-arrow">→</span>
                </Link>
              )}
            </div>
          </nav>
        </div>

        {/* Mobile menu backdrop */}
        <button
          type="button"
          className={`site-navbar-backdrop ${open ? "visible" : ""}`}
          aria-label="Close navigation menu"
          tabIndex={open ? 0 : -1}
          onClick={closeMenu}
        />
      </header>
    </>
  );
}