import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import API from "../api";
import Seo from "../components/Seo";
import "./AdminDashboard.css";

const initialStats = {
  services: 0,
  cases: 0,
  posts: 0,
  contacts: 0,
  plans: 0,
  orders: 0,
  testimonials: 0,
  videos: 0,
};

const dashboardLinks = [
  {
    title: "Site Settings",
    description: "Manage your website name, logo, footer, contact details and social links.",
    path: "/admin/settings",
    icon: "⚙️",
    key: "settings",
    color: "purple",
  },
  {
    title: "Services",
    description: "Create, update and manage the services displayed on your website.",
    path: "/admin/services",
    icon: "🛠️",
    key: "services",
    color: "blue",
  },
  {
    title: "Case Studies",
    description: "Showcase client projects, business challenges and results.",
    path: "/admin/case-studies",
    icon: "📁",
    key: "cases",
    color: "orange",
  },
  {
    title: "Blog Posts",
    description: "Publish articles, manage drafts and update your blog content.",
    path: "/admin/posts",
    icon: "📝",
    key: "posts",
    color: "green",
  },
  {
    title: "Contact Messages",
    description: "View website enquiries and manage customer messages.",
    path: "/admin/contacts",
    icon: "📩",
    key: "contacts",
    color: "pink",
  },
  {
    title: "Plans & Pricing",
    description: "Manage your service packages, pricing and plan features.",
    path: "/admin/plans",
    icon: "💳",
    key: "plans",
    color: "cyan",
  },
  {
    title: "Orders & Payments",
    description: "Review customer orders and payment information.",
    path: "/admin/orders",
    icon: "💰",
    key: "orders",
    color: "yellow",
  },
  {
    title: "Testimonials",
    description: "Manage customer reviews, ratings and testimonials.",
    path: "/admin/testimonials",
    icon: "⭐",
    key: "testimonials",
    color: "violet",
  },
  {
    title: "Video Feedback",
    description: "Upload customer feedback videos or add YouTube links.",
    path: "/admin/video-feedbacks",
    icon: "🎬",
    key: "videos",
    color: "red",
  },
];

function getArrayLength(result) {
  if (Array.isArray(result?.data)) return result.data.length;
  return 0;
}

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("adminUser") || "null");
    } catch {
      return null;
    }
  });

  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    const requests = await Promise.allSettled([
      API.get("/api/services?all=true"),
      API.get("/api/case-studies?all=true"),
      API.get("/api/posts?all=true"),
      API.get("/api/contact"),
      API.get("/api/plans?all=true"),
      API.get("/api/payments/orders"),
      API.get("/api/testimonials?all=true"),
      API.get("/api/video-feedbacks?all=true"),
    ]);

    const nextStats = { ...initialStats };
    let failedRequests = 0;

    const keys = [
      "services",
      "cases",
      "posts",
      "contacts",
      "plans",
      "orders",
      "testimonials",
      "videos",
    ];

    requests.forEach((result, index) => {
      if (result.status === "fulfilled") {
        nextStats[keys[index]] = getArrayLength(result.value);
      } else {
        failedRequests += 1;
      }
    });

    setStats(nextStats);

    if (failedRequests === requests.length) {
      setError("Unable to load dashboard statistics. Please check your backend connection.");
    } else if (failedRequests > 0) {
      setError("Some statistics could not be loaded. You can still use the management sections.");
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      navigate("/admin/login", { replace: true });
      return;
    }
    loadDashboard();
  }, [navigate, loadDashboard]);

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    navigate("/admin/login", { replace: true });
  };

  const statCards = [
    { title: "Total Services", value: stats.services, icon: "🛠️", color: "blue", path: "/admin/services" },
    { title: "Case Studies", value: stats.cases, icon: "📁", color: "orange", path: "/admin/case-studies" },
    { title: "Blog Posts", value: stats.posts, icon: "📝", color: "green", path: "/admin/posts" },
    { title: "Contact Messages", value: stats.contacts, icon: "📩", color: "pink", path: "/admin/contacts" },
    { title: "Plans", value: stats.plans, icon: "💳", color: "cyan", path: "/admin/plans" },
    { title: "Orders", value: stats.orders, icon: "💰", color: "yellow", path: "/admin/orders" },
    { title: "Testimonials", value: stats.testimonials, icon: "⭐", color: "violet", path: "/admin/testimonials" },
    { title: "Video Feedback", value: stats.videos, icon: "🎬", color: "red", path: "/admin/video-feedbacks" },
  ];

  return (
    <div className="agency-dashboard">
      <Seo
        title="Admin Dashboard | Akash Digital Agency"
        description="Manage Akash Digital Agency website content and settings."
        robots="noindex, nofollow"
      />

      <div className="agency-dashboard-container">
        <header className="agency-dashboard-header">
          <div className="agency-dashboard-heading">
            <span className="agency-dashboard-eyebrow">AKASH DIGITAL AGENCY</span>
            <h1>Admin Dashboard</h1>
            <p>Welcome back, {user?.name || "Admin"}. Manage your website from one place.</p>
          </div>

          <div className="agency-dashboard-header-actions">
            <button
              type="button"
              className="agency-dashboard-refresh"
              onClick={loadDashboard}
              disabled={loading}
            >
              <span>{loading ? "⏳" : "↻"}</span>
              {loading ? "Refreshing..." : "Refresh"}
            </button>

            <button type="button" className="agency-dashboard-logout" onClick={logout}>
              <span>↪</span>
              Logout
            </button>
          </div>
        </header>

        <section className="agency-dashboard-section">
          <div className="agency-dashboard-section-heading">
            <div>
              <h2>Website Overview</h2>
              <p>Your website content at a glance.</p>
            </div>
            <span className="agency-dashboard-live">
              <span className="agency-dashboard-live-dot" />
              Admin Panel
            </span>
          </div>

          {error && (
            <div className="agency-dashboard-alert" role="alert">
              <span>⚠️</span>
              {error}
            </div>
          )}

          <div className="agency-dashboard-stats">
            {statCards.map((item) => (
              <Link to={item.path} className="agency-dashboard-stat-card" key={item.title}>
                <div className={`agency-dashboard-stat-icon ${item.color}`}>{item.icon}</div>
                <div className="agency-dashboard-stat-content">
                  <p>{item.title}</p>
                  <strong>
                    {loading ? <span className="agency-dashboard-skeleton" /> : item.value}
                  </strong>
                </div>
                <span className="agency-dashboard-stat-arrow">↗</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="agency-dashboard-section">
          <div className="agency-dashboard-section-heading">
            <div>
              <h2>Website Management</h2>
              <p>Select a section to manage your website.</p>
            </div>
          </div>

          <div className="agency-dashboard-grid">
            {dashboardLinks.map((item) => (
              <Link to={item.path} className="agency-dashboard-management-card" key={item.key}>
                <div className="agency-dashboard-card-top">
                  <div className={`agency-dashboard-management-icon ${item.color}`}>{item.icon}</div>
                  <span className="agency-dashboard-card-arrow">↗</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <span className="agency-dashboard-manage-link">
                  Manage section <span>→</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <footer className="agency-dashboard-footer">
          <span>© {new Date().getFullYear()} Akash Digital Agency</span>
          <span>Website Administration Panel</span>
        </footer>
      </div>
    </div>
  );
}