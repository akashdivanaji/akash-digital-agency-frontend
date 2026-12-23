
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import API from "../api";
import Seo from "../components/Seo";
import "./AdminLogin.css";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("adminToken")) {
      navigate("/admin", { replace: true });
    }
  }, [navigate]);

  const submit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const { data } = await API.post("/api/auth/login", {
        email: email.trim(),
        password,
      });

      if (!data?.token) {
        throw new Error("Login response did not contain an authentication token.");
      }

      localStorage.setItem("adminToken", data.token);
      localStorage.setItem("adminUser", JSON.stringify(data.user || {}));

      navigate("/admin", { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        (err.response?.status === 401
          ? "Invalid email or password. Please try again."
          : err.response?.status === 404
            ? "Login service was not found. Please check your backend API."
            : err.code === "ERR_NETWORK"
              ? "Unable to connect to the server. Please check your internet or backend connection."
              : err.message || "Login failed. Please try again.");

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="agency-login-page">
      <Seo
        title="Admin Login | Akash Digital Agency"
        description="Secure administrator login for Akash Digital Agency."
        robots="noindex, nofollow"
      />

      <div className="agency-login-wrapper">
        {/* Branding Panel */}
        <section className="agency-login-brand">
          <div className="agency-login-brand-content">
            <div className="agency-login-logo">
              <span className="agency-login-logo-mark">A</span>
              <span>AKASH DIGITAL AGENCY</span>
            </div>

            <div className="agency-login-brand-message">
              <span className="agency-login-label">ADMINISTRATION PORTAL</span>

              <h1>
                Manage your
                <br />
                digital world<span>.</span>
              </h1>

              <p>
                One secure place to manage your website, services, projects,
                content, customer enquiries and business operations.
              </p>

              <div className="agency-login-features">
                <div>
                  <span>✓</span>
                  Website content management
                </div>
                <div>
                  <span>✓</span>
                  Customer enquiry management
                </div>
                <div>
                  <span>✓</span>
                  Orders and payment overview
                </div>
              </div>
            </div>

            <div className="agency-login-brand-footer">
              © {new Date().getFullYear()} Akash Digital Agency. All rights reserved.
            </div>
          </div>

          <div className="agency-login-decoration agency-login-decoration-one" />
          <div className="agency-login-decoration agency-login-decoration-two" />
          <div className="agency-login-decoration agency-login-decoration-three" />
        </section>

        {/* Login Form */}
        <section className="agency-login-form-panel">
          <div className="agency-login-form-container">
            <div className="agency-login-mobile-logo">
              <span className="agency-login-logo-mark">A</span>
              <span>AKASH DIGITAL AGENCY</span>
            </div>

            <div className="agency-login-form-heading">
              <span className="agency-login-welcome">WELCOME BACK</span>
              <h2>Admin Login</h2>
              <p>Enter your administrator credentials to continue.</p>
            </div>

            <form onSubmit={submit} className="agency-login-form">
              <div className="agency-login-field">
                <label htmlFor="admin-email">Email Address</label>

                <div className="agency-login-input-wrap">
                  <span className="agency-login-input-icon">✉</span>

                  <input
                    id="admin-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your admin email"
                    autoComplete="username"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="agency-login-field">
                <label htmlFor="admin-password">Password</label>

                <div className="agency-login-input-wrap">
                  <span className="agency-login-input-icon">♙</span>

                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    disabled={loading}
                  />

                  <button
                    type="button"
                    className="agency-login-password-toggle"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    disabled={loading}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error && (
                <div className="agency-login-error" role="alert">
                  <span>!</span>
                  <p>{error}</p>
                </div>
              )}

              <button
                type="submit"
                className="agency-login-submit"
                disabled={loading || !email.trim() || !password}
              >
                {loading ? (
                  <>
                    <span className="agency-login-spinner" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In to Dashboard
                    <span>→</span>
                  </>
                )}
              </button>
            </form>

            <div className="agency-login-security">
              <span>🔒</span>
              Secure administrator access
            </div>

            <p className="agency-login-bottom">
              Akash Digital Agency · Admin Portal
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
