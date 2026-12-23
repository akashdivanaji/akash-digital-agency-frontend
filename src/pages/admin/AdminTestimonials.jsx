
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import API from "../../api";
import Seo from "../../components/Seo";
import "./AdminTestimonials.css";

const empty = {
  name: "",
  role: "",
  company: "",
  message: "",
  rating: 5,
  photo: "",
  order: 0,
  isActive: true,
};

export default function AdminTestimonials() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...empty });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const getAuthConfig = useCallback(() => {
    const token = localStorage.getItem("adminToken");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }, []);

  const loadTestimonials = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/api/testimonials?all=true",
        getAuthConfig()
      );

      if (!Array.isArray(response.data)) {
        throw new Error("Invalid testimonials API response.");
      }

      setItems(response.data);
    } catch (err) {
      console.error("Testimonials loading error:", err);

      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        navigate("/admin/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load testimonials."
      );
    } finally {
      setLoading(false);
    }
  }, [getAuthConfig, navigate]);

  useEffect(() => {
    if (!localStorage.getItem("adminToken")) {
      navigate("/admin/login");
      return;
    }

    loadTestimonials();
  }, [navigate, loadTestimonials]);

  const stats = useMemo(() => {
    const active = items.filter((item) => item.isActive).length;
    const hidden = items.length - active;

    const average =
      items.length > 0
        ? (
            items.reduce(
              (total, item) => total + Number(item.rating || 0),
              0
            ) / items.length
          ).toFixed(1)
        : "0.0";

    return {
      total: items.length,
      active,
      hidden,
      average,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesSearch =
        !query ||
        [
          item.name,
          item.role,
          item.company,
          item.message,
        ]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));

      const matchesFilter =
        filter === "all" ||
        (filter === "active" && item.isActive) ||
        (filter === "hidden" && !item.isActive);

      return matchesSearch && matchesFilter;
    });
  }, [items, search, filter]);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const startNew = () => {
    setError("");
    setSuccess("");
    setEditing("new");
    setForm({ ...empty });
  };

  const startEdit = (item) => {
    setError("");
    setSuccess("");
    setEditing(item._id);

    setForm({
      ...empty,
      ...item,
    });
  };

  const cancel = () => {
    setEditing(null);
    setForm({ ...empty });
    setError("");
  };

  const validateForm = () => {
    if (!form.name.trim()) {
      setError("Please enter the customer's name.");
      return false;
    }

    if (!form.message.trim()) {
      setError("Please enter the testimonial message.");
      return false;
    }

    if (
      !Number.isInteger(Number(form.rating)) ||
      Number(form.rating) < 1 ||
      Number(form.rating) > 5
    ) {
      setError("Rating must be between 1 and 5.");
      return false;
    }

    return true;
  };

  const save = async (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name: form.name.trim(),
        role: form.role.trim(),
        company: form.company.trim(),
        message: form.message.trim(),
        rating: Number(form.rating),
        photo: form.photo,
        order: Number(form.order) || 0,
        isActive: Boolean(form.isActive),
      };

      if (editing === "new") {
        await API.post(
          "/api/testimonials",
          payload,
          getAuthConfig()
        );

        setSuccess("Testimonial created successfully.");
      } else {
        await API.put(
          `/api/testimonials/${editing}`,
          payload,
          getAuthConfig()
        );

        setSuccess("Testimonial updated successfully.");
      }

      setEditing(null);
      setForm({ ...empty });

      await loadTestimonials();
    } catch (err) {
      console.error("Saving testimonial error:", err);

      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        navigate("/admin/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to save testimonial. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this testimonial?"
    );

    if (!confirmed) return;

    try {
      setDeleting(id);
      setError("");
      setSuccess("");

      await API.delete(
        `/api/testimonials/${id}`,
        getAuthConfig()
      );

      setSuccess("Testimonial deleted successfully.");

      await loadTestimonials();
    } catch (err) {
      console.error("Deleting testimonial error:", err);

      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        navigate("/admin/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to delete testimonial."
      );
    } finally {
      setDeleting(null);
    }
  };

  const upload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      event.target.value = "";
      return;
    }

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const fd = new FormData();
      fd.append("file", file);

      const { data } = await API.post(
        "/api/upload/image",
        fd,
        getAuthConfig()
      );

      if (!data?.url) {
        throw new Error("Image upload did not return an image URL.");
      }

      updateField("photo", data.url);
      setSuccess("Customer photo uploaded successfully.");
    } catch (err) {
      console.error("Image upload error:", err);

      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        navigate("/admin/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          err.message ||
          "Image upload failed."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const renderStars = (rating) => {
    const value = Math.min(5, Math.max(0, Number(rating) || 0));

    return (
      <span className="admin-testimonials-stars" aria-label={`${value} out of 5 stars`}>
        {"★".repeat(value)}
        <span>{"☆".repeat(5 - value)}</span>
      </span>
    );
  };

  return (
    <div className="admin-testimonials-page">
      <Seo
        title="Manage Testimonials"
        description="Add, edit and manage customer testimonials."
        robots="noindex, nofollow"
      />

      <div className="admin-testimonials-container">
        {/* HEADER */}

        <header className="admin-testimonials-header">
          <div>
            <span className="admin-testimonials-eyebrow">
              CONTENT MANAGEMENT
            </span>

            <h1>Testimonials</h1>

            <p>
              Manage customer reviews and display genuine feedback on your
              website.
            </p>
          </div>

          <div className="admin-testimonials-header-actions">
            <button
              type="button"
              className="admin-testimonials-refresh"
              onClick={loadTestimonials}
              disabled={loading || saving}
            >
              ↻ Refresh
            </button>

            <Link to="/admin" className="admin-testimonials-back">
              ← Dashboard
            </Link>

            <button
              type="button"
              className="admin-testimonials-primary"
              onClick={startNew}
              disabled={editing !== null}
            >
              + Add Testimonial
            </button>
          </div>
        </header>

        {/* ALERTS */}

        {success && (
          <div className="admin-testimonials-alert success" role="status">
            <span>✓</span>
            <p>{success}</p>
            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss success message"
            >
              ×
            </button>
          </div>
        )}

        {error && (
          <div className="admin-testimonials-alert error" role="alert">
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

        {/* STATISTICS */}

        <section className="admin-testimonials-stats">
          <div className="admin-testimonials-stat-card">
            <div className="admin-testimonials-stat-icon purple">▤</div>
            <div>
              <span>Total Testimonials</span>
              <strong>{stats.total}</strong>
            </div>
          </div>

          <div className="admin-testimonials-stat-card">
            <div className="admin-testimonials-stat-icon green">✓</div>
            <div>
              <span>Published</span>
              <strong>{stats.active}</strong>
            </div>
          </div>

          <div className="admin-testimonials-stat-card">
            <div className="admin-testimonials-stat-icon orange">◷</div>
            <div>
              <span>Hidden</span>
              <strong>{stats.hidden}</strong>
            </div>
          </div>

          <div className="admin-testimonials-stat-card">
            <div className="admin-testimonials-stat-icon yellow">★</div>
            <div>
              <span>Average Rating</span>
              <strong>{stats.average}<small>/ 5</small></strong>
            </div>
          </div>
        </section>

        {/* CREATE / EDIT FORM */}

        {editing !== null && (
          <form
            className="admin-testimonials-form-panel"
            onSubmit={save}
          >
            <div className="admin-testimonials-form-heading">
              <div>
                <span className="admin-testimonials-eyebrow">
                  TESTIMONIAL DETAILS
                </span>

                <h2>
                  {editing === "new"
                    ? "Create New Testimonial"
                    : "Edit Testimonial"}
                </h2>

                <p>
                  Enter the customer's information and feedback below.
                </p>
              </div>

              <button
                type="button"
                className="admin-testimonials-close"
                onClick={cancel}
                disabled={saving || uploading}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <div className="admin-testimonials-form-grid">
              <div className="admin-testimonials-field">
                <label htmlFor="testimonial-name">
                  Customer Name *
                </label>
                <input
                  id="testimonial-name"
                  type="text"
                  placeholder="Enter customer name"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  required
                />
              </div>

              <div className="admin-testimonials-field">
                <label htmlFor="testimonial-role">Role / Designation</label>
                <input
                  id="testimonial-role"
                  type="text"
                  placeholder="Example: Business Owner"
                  value={form.role}
                  onChange={(e) => updateField("role", e.target.value)}
                />
              </div>

              <div className="admin-testimonials-field full">
                <label htmlFor="testimonial-company">Company</label>
                <input
                  id="testimonial-company"
                  type="text"
                  placeholder="Enter company name"
                  value={form.company}
                  onChange={(e) => updateField("company", e.target.value)}
                />
              </div>

              <div className="admin-testimonials-field full">
                <label htmlFor="testimonial-message">
                  Customer Feedback *
                </label>
                <textarea
                  id="testimonial-message"
                  placeholder="Enter the customer's testimonial..."
                  rows="5"
                  value={form.message}
                  onChange={(e) => updateField("message", e.target.value)}
                  required
                />
              </div>

              <div className="admin-testimonials-field">
                <label htmlFor="testimonial-rating">
                  Customer Rating
                </label>
                <select
                  id="testimonial-rating"
                  value={form.rating}
                  onChange={(e) =>
                    updateField("rating", Number(e.target.value))
                  }
                >
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option value={rating} key={rating}>
                      {rating} Star{rating > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
                {renderStars(Number(form.rating))}
              </div>

              <div className="admin-testimonials-field">
                <label htmlFor="testimonial-order">Display Order</label>
                <input
                  id="testimonial-order"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={form.order}
                  onChange={(e) => updateField("order", e.target.value)}
                />
                <small>Lower numbers appear first if your website sorts by order.</small>
              </div>
            </div>

            {/* PHOTO UPLOAD */}

            <div className="admin-testimonials-photo-section">
              <div>
                <h3>Customer Photo</h3>
                <p>Upload a profile image for this testimonial.</p>
              </div>

              <div className="admin-testimonials-photo-content">
                <div className="admin-testimonials-photo-preview">
                  {form.photo ? (
                    <img src={form.photo} alt="Customer preview" />
                  ) : (
                    <div className="admin-testimonials-photo-placeholder">
                      <span>♙</span>
                      <small>No photo</small>
                    </div>
                  )}
                </div>

                <div className="admin-testimonials-photo-actions">
                  <label
                    htmlFor="testimonial-photo"
                    className={`admin-testimonials-upload ${
                      uploading ? "disabled" : ""
                    }`}
                  >
                    {uploading ? "Uploading..." : "↑ Upload Photo"}
                  </label>

                  <input
                    id="testimonial-photo"
                    type="file"
                    accept="image/*"
                    onChange={upload}
                    disabled={uploading}
                  />

                  <small>JPG, PNG or WebP. Maximum size: 5 MB.</small>

                  {form.photo && (
                    <button
                      type="button"
                      className="admin-testimonials-remove-photo"
                      onClick={() => updateField("photo", "")}
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* VISIBILITY */}

            <label className="admin-testimonials-toggle">
              <input
                type="checkbox"
                checked={Boolean(form.isActive)}
                onChange={(e) =>
                  updateField("isActive", e.target.checked)
                }
              />

              <span className="admin-testimonials-toggle-track" />

              <span>
                <strong>Publish Testimonial</strong>
                <small>
                  Active testimonials can be displayed on your public website.
                </small>
              </span>
            </label>

            {/* FORM ACTIONS */}

            <div className="admin-testimonials-form-actions">
              <button
                type="button"
                className="admin-testimonials-cancel"
                onClick={cancel}
                disabled={saving || uploading}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="admin-testimonials-primary"
                disabled={saving || uploading}
              >
                {saving
                  ? "Saving..."
                  : editing === "new"
                    ? "✓ Create Testimonial"
                    : "✓ Update Testimonial"}
              </button>
            </div>
          </form>
        )}

        {/* TESTIMONIAL LIST */}

        <section className="admin-testimonials-list-section">
          <div className="admin-testimonials-list-heading">
            <div>
              <h2>All Testimonials</h2>
              <p>
                Showing {filteredItems.length} of {items.length} testimonials.
              </p>
            </div>
          </div>

          {/* SEARCH AND FILTER */}

          <div className="admin-testimonials-toolbar">
            <div className="admin-testimonials-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search by name, company or feedback..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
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

            <div className="admin-testimonials-filters">
              {[
                { value: "all", label: "All" },
                { value: "active", label: "Published" },
                { value: "hidden", label: "Hidden" },
              ].map((option) => (
                <button
                  type="button"
                  key={option.value}
                  className={filter === option.value ? "active" : ""}
                  onClick={() => setFilter(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* LOADING */}

          {loading ? (
            <div className="admin-testimonials-empty">
              <div className="admin-testimonials-loader" />
              <h3>Loading testimonials...</h3>
              <p>Please wait while your testimonials are retrieved.</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="admin-testimonials-empty">
              <div className="admin-testimonials-empty-icon">☆</div>
              <h3>
                {items.length === 0
                  ? "No testimonials yet"
                  : "No matching testimonials"}
              </h3>
              <p>
                {items.length === 0
                  ? "Add your first customer testimonial to get started."
                  : "Try changing your search or filter."}
              </p>

              {items.length === 0 && editing === null && (
                <button
                  type="button"
                  className="admin-testimonials-primary"
                  onClick={startNew}
                >
                  + Add First Testimonial
                </button>
              )}
            </div>
          ) : (
            <div className="admin-testimonials-grid">
              {filteredItems.map((item) => (
                <article
                  className="admin-testimonials-card"
                  key={item._id}
                >
                  <div className="admin-testimonials-card-top">
                    <span
                      className={`admin-testimonials-status ${
                        item.isActive ? "published" : "hidden"
                      }`}
                    >
                      <span />
                      {item.isActive ? "Published" : "Hidden"}
                    </span>

                    <span className="admin-testimonials-order">
                      Order #{item.order ?? 0}
                    </span>
                  </div>

                  <div className="admin-testimonials-customer">
                    {item.photo ? (
                      <img
                        src={item.photo}
                        alt={item.name}
                        className="admin-testimonials-avatar"
                      />
                    ) : (
                      <div className="admin-testimonials-avatar-placeholder">
                        {(item.name || "?").charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div>
                      <h3>{item.name}</h3>
                      <p>
                        {item.role || "Customer"}
                        {item.company ? ` · ${item.company}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="admin-testimonials-card-rating">
                    {renderStars(item.rating || 5)}
                    <span>{item.rating || 5}.0 / 5</span>
                  </div>

                  <blockquote className="admin-testimonials-quote">
                    “{item.message}”
                  </blockquote>

                  <div className="admin-testimonials-card-footer">
                    <button
                      type="button"
                      className="admin-testimonials-edit"
                      onClick={() => startEdit(item)}
                      disabled={editing !== null || deleting !== null}
                    >
                      ✎ Edit
                    </button>

                    <button
                      type="button"
                      className="admin-testimonials-delete"
                      onClick={() => remove(item._id)}
                      disabled={deleting !== null || editing !== null}
                    >
                      {deleting === item._id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
