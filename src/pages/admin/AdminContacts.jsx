
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import API from "../../api";
import Seo from "../../components/Seo";
import "./AdminContacts.css";

export default function AdminContacts() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [markingId, setMarkingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // =====================================
  // AUTHENTICATION
  // =====================================

  useEffect(() => {
    if (!localStorage.getItem("adminToken")) {
      navigate("/admin/login", { replace: true });
    }
  }, [navigate]);

  // =====================================
  // LOAD CONTACT SUBMISSIONS
  // =====================================

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await API.get("/api/contact");

      if (!Array.isArray(data)) {
        throw new Error("Invalid contact submissions response.");
      }

      setItems(data);
    } catch (err) {
      console.error("Contact submissions loading failed:", err);

      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");

        navigate("/admin/login", { replace: true });
        return;
      }

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load contact submissions."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (localStorage.getItem("adminToken")) {
      loadItems();
    }
  }, [loadItems]);

  // =====================================
  // STATISTICS
  // =====================================

  const totalCount = items.length;

  const unreadCount = items.filter(
    (item) => !item.isRead
  ).length;

  const readCount = totalCount - unreadCount;

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        const searchText = search.toLowerCase().trim();

        const matchesSearch =
          !searchText ||
          [
            item.name,
            item.email,
            item.phone,
            item.subject,
            item.message,
          ].some((value) =>
            String(value || "")
              .toLowerCase()
              .includes(searchText)
          );

        const matchesFilter =
          filter === "all" ||
          (filter === "unread" && !item.isRead) ||
          (filter === "read" && item.isRead);

        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => {
        // Show unread messages first, then newest messages.
        if (Boolean(a.isRead) !== Boolean(b.isRead)) {
          return a.isRead ? 1 : -1;
        }

        return (
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
        );
      });
  }, [items, search, filter]);

  // =====================================
  // MARK MESSAGE AS READ
  // =====================================

  const markRead = async (id) => {
    setMarkingId(id);
    setError("");
    setSuccess("");

    try {
      await API.put(`/api/contact/${id}/read`);

      setItems((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, isRead: true }
            : item
        )
      );

      setSuccess("Message marked as read.");
    } catch (err) {
      console.error("Mark as read failed:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update message status."
      );
    } finally {
      setMarkingId(null);
    }
  };

  // =====================================
  // DELETE MESSAGE
  // =====================================

  const remove = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this contact submission? This action cannot be undone."
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      await API.delete(`/api/contact/${id}`);

      setItems((previous) =>
        previous.filter((item) => item._id !== id)
      );

      setSuccess("Contact submission deleted successfully.");
    } catch (err) {
      console.error("Contact deletion failed:", err);

      setError(
        err.response?.data?.message ||
        "Unable to delete contact submission."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // =====================================
  // FORMAT DATE
  // =====================================

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // =====================================
  // RENDER
  // =====================================

  return (
    <main className="admin-contacts-page">
      <Seo
        title="Contact Submissions"
        description="Manage and respond to customer contact submissions."
        robots="noindex, nofollow"
      />

      <div className="admin-contacts-container">

        {/* PAGE HEADER */}

        <div className="admin-contacts-header">
          <div>
            <Link to="/admin" className="admin-contacts-back">
              <span>←</span> Back to Dashboard
            </Link>

            <div className="admin-contacts-title-row">
              <div className="admin-contacts-title-icon">
                ✉
              </div>

              <div>
                <h1>Contact Submissions</h1>
                <p>
                  View and manage messages received from your website visitors.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="admin-contacts-refresh"
            onClick={loadItems}
            disabled={loading}
          >
            <span className={loading ? "spinning" : ""}>↻</span>
            Refresh Messages
          </button>
        </div>

        {/* ALERTS */}

        {error && (
          <div className="admin-contacts-alert error" role="alert">
            <span>!</span>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="admin-contacts-alert success" role="status">
            <span>✓</span>
            <p>{success}</p>

            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        )}

        {/* STATISTICS */}

        <section className="admin-contacts-stats">

          <div className="admin-contacts-stat-card">
            <div className="admin-contacts-stat-icon blue">
              ✉
            </div>

            <div>
              <span>Total Messages</span>
              <strong>{totalCount}</strong>
            </div>
          </div>

          <div className="admin-contacts-stat-card">
            <div className="admin-contacts-stat-icon orange">
              ●
            </div>

            <div>
              <span>Unread Messages</span>
              <strong>{unreadCount}</strong>
            </div>
          </div>

          <div className="admin-contacts-stat-card">
            <div className="admin-contacts-stat-icon green">
              ✓
            </div>

            <div>
              <span>Read Messages</span>
              <strong>{readCount}</strong>
            </div>
          </div>

        </section>

        {/* MESSAGE INBOX */}

        <section className="admin-contacts-inbox">

          <div className="admin-contacts-inbox-header">
            <div>
              <h2>Website Inquiries</h2>
              <p>
                Customer messages and project inquiries.
              </p>
            </div>

            {unreadCount > 0 && (
              <span className="admin-contacts-unread-count">
                {unreadCount} New
              </span>
            )}
          </div>

          {/* SEARCH AND FILTER */}

          <div className="admin-contacts-toolbar">

            <div className="admin-contacts-search">
              <span>⌕</span>

              <input
                type="search"
                placeholder="Search name, email, phone or message..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search contact submissions"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>

            <div
              className="admin-contacts-filter"
              role="group"
              aria-label="Filter messages"
            >
              <button
                type="button"
                className={filter === "all" ? "active" : ""}
                onClick={() => setFilter("all")}
              >
                All
                <span>{totalCount}</span>
              </button>

              <button
                type="button"
                className={filter === "unread" ? "active" : ""}
                onClick={() => setFilter("unread")}
              >
                Unread
                <span>{unreadCount}</span>
              </button>

              <button
                type="button"
                className={filter === "read" ? "active" : ""}
                onClick={() => setFilter("read")}
              >
                Read
                <span>{readCount}</span>
              </button>
            </div>

          </div>

          {/* RESULTS COUNT */}

          {!loading && (
            <div className="admin-contacts-results-info">
              Showing <strong>{filteredItems.length}</strong> of{" "}
              <strong>{totalCount}</strong> messages
            </div>
          )}

          {/* LOADING */}

          {loading ? (
            <div className="admin-contacts-loading">
              <div className="admin-contacts-spinner"></div>
              <p>Loading contact submissions...</p>
            </div>
          ) : filteredItems.length > 0 ? (

            /* MESSAGE CARDS */

            <div className="admin-contacts-list">

              {filteredItems.map((item) => (
                <article
                  className={`admin-contact-card ${
                    item.isRead ? "read" : "unread"
                  }`}
                  key={item._id}
                >

                  {/* CARD HEADER */}

                  <div className="admin-contact-card-header">

                    <div className="admin-contact-person">

                      <div className="admin-contact-avatar">
                        {(item.name || "?")
                          .trim()
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="admin-contact-person-info">
                        <div className="admin-contact-name-row">
                          <h3>{item.name || "Unknown Sender"}</h3>

                          {!item.isRead && (
                            <span className="admin-contact-new-badge">
                              NEW
                            </span>
                          )}
                        </div>

                        <span className="admin-contact-date">
                          <span>◷</span>
                          {formatDate(item.createdAt)}
                        </span>
                      </div>

                    </div>

                    <span
                      className={`admin-contact-status ${
                        item.isRead ? "read" : "unread"
                      }`}
                    >
                      {item.isRead ? "Read" : "Unread"}
                    </span>

                  </div>

                  {/* CONTACT DETAILS */}

                  <div className="admin-contact-details">

                    {item.email && (
                      <a
                        href={`mailto:${item.email}`}
                        className="admin-contact-detail"
                      >
                        <span className="admin-contact-detail-icon">
                          ✉
                        </span>

                        <span>
                          <small>Email Address</small>
                          <strong>{item.email}</strong>
                        </span>
                      </a>
                    )}

                    {item.phone && (
                      <a
                        href={`tel:${item.phone.replace(/[^\d+]/g, "")}`}
                        className="admin-contact-detail"
                      >
                        <span className="admin-contact-detail-icon">
                          ☎
                        </span>

                        <span>
                          <small>Phone Number</small>
                          <strong>{item.phone}</strong>
                        </span>
                      </a>
                    )}

                  </div>

                  {/* MESSAGE CONTENT */}

                  <div className="admin-contact-message">

                    <span className="admin-contact-subject-label">
                      SUBJECT
                    </span>

                    <h4>
                      {item.subject || "No subject provided"}
                    </h4>

                    <p>{item.message || "No message content."}</p>

                  </div>

                  {/* CARD ACTIONS */}

                  <div className="admin-contact-actions">

                    <div className="admin-contact-actions-left">
                      {item.email && (
                        <a
                          href={`mailto:${item.email}?subject=${encodeURIComponent(
                            `Re: ${item.subject || "Your Inquiry"}`
                          )}`}
                          className="admin-contact-reply-btn"
                        >
                          <span>↗</span>
                          Reply by Email
                        </a>
                      )}
                    </div>

                    <div className="admin-contact-actions-right">

                      {!item.isRead && (
                        <button
                          type="button"
                          className="admin-contact-read-btn"
                          onClick={() => markRead(item._id)}
                          disabled={markingId === item._id}
                        >
                          <span>✓</span>
                          {markingId === item._id
                            ? "Updating..."
                            : "Mark as Read"}
                        </button>
                      )}

                      <button
                        type="button"
                        className="admin-contact-delete-btn"
                        onClick={() => remove(item._id)}
                        disabled={deletingId === item._id}
                      >
                        <span>⌫</span>
                        {deletingId === item._id
                          ? "Deleting..."
                          : "Delete"}
                      </button>

                    </div>

                  </div>

                </article>
              ))}

            </div>

          ) : (

            /* EMPTY STATE */

            <div className="admin-contacts-empty">

              <div className="admin-contacts-empty-icon">
                {search || filter !== "all" ? "⌕" : "✉"}
              </div>

              <h3>
                {search || filter !== "all"
                  ? "No matching messages"
                  : "No contact submissions yet"}
              </h3>

              <p>
                {search || filter !== "all"
                  ? "Try changing your search keyword or selected filter."
                  : "Messages submitted through your website contact form will appear here."}
              </p>

              {(search || filter !== "all") && (
                <button
                  type="button"
                  className="admin-contacts-clear-btn"
                  onClick={() => {
                    setSearch("");
                    setFilter("all");
                  }}
                >
                  Clear Filters
                </button>
              )}

            </div>

          )}

        </section>

        {/* FOOTER NOTE */}

        <div className="admin-contacts-footer-note">
          <span>🔒</span>

          <p>
            Contact submissions are private. Only authenticated administrators
            can manage these messages.
          </p>
        </div>

      </div>
    </main>
  );
}
