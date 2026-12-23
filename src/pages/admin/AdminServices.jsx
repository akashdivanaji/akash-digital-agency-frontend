
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import API from "../../api";
import Seo from "../../components/Seo";
import "./AdminServices.css";

const empty = {
  title: "",
  slug: "",
  shortDescription: "",
  description: "",
  features: [],
  image: "",
  order: 0,
  isActive: true,
};

const createSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function AdminServices() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...empty });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await API.get("/api/services?all=true");

      if (!Array.isArray(response.data)) {
        throw new Error("Invalid services response from server.");
      }

      setItems(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load services."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("adminToken")) {
      navigate("/admin/login");
      return;
    }

    loadItems();
  }, [navigate, loadItems]);

  const stats = useMemo(() => ({
    total: items.length,
    active: items.filter((item) => item.isActive).length,
    hidden: items.filter((item) => !item.isActive).length,
    featured: items.filter(
      (item) => Array.isArray(item.features) && item.features.length > 0
    ).length,
  }), [items]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "active" && item.isActive) ||
        (filter === "hidden" && !item.isActive);

      const searchableText = [
        item.title,
        item.slug,
        item.shortDescription,
        item.description,
        ...(Array.isArray(item.features) ? item.features : []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesFilter && searchableText.includes(query);
    });
  }, [items, search, filter]);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const startNew = () => {
    setForm({ ...empty });
    setEditing("new");
    setSlugManuallyEdited(false);
    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startEdit = (item) => {
    setForm({
      ...empty,
      ...item,
      features: Array.isArray(item.features) ? item.features : [],
    });

    setEditing(item._id);
    setSlugManuallyEdited(true);
    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancel = () => {
    setEditing(null);
    setForm({ ...empty });
    setSlugManuallyEdited(false);
    setError("");
  };

  const handleTitleChange = (value) => {
    setForm((previous) => ({
      ...previous,
      title: value,
      ...(!slugManuallyEdited ? { slug: createSlug(value) } : {}),
    }));
  };

  const handleFeaturesChange = (value) => {
    updateField(
      "features",
      value.split(",").map((feature) => feature.trim()).filter(Boolean)
    );
  };

  const save = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      setError("Please enter a service title.");
      return;
    }

    if (!form.slug.trim()) {
      setError("Please enter a service slug.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        slug: form.slug.trim(),
        shortDescription: form.shortDescription.trim(),
        description: form.description.trim(),
        features: form.features,
        order: Number(form.order),
      };

      if (editing === "new") {
        await API.post("/api/services", payload);
        setSuccess("Service created successfully.");
      } else {
        await API.put(`/api/services/${editing}`, payload);
        setSuccess("Service updated successfully.");
      }

      setEditing(null);
      setForm({ ...empty });
      setSlugManuallyEdited(false);

      await loadItems();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save service. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service? This action cannot be undone."
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      await API.delete(`/api/services/${id}`);

      setItems((previous) =>
        previous.filter((item) => item._id !== id)
      );

      setSuccess("Service deleted successfully.");

      if (editing === id) {
        cancel();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete service. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const upload = async (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Service image must be 5 MB or less.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const fd = new FormData();
      fd.append("file", file);

      const { data } = await API.post("/api/upload/image", fd);

      if (!data?.url) {
        throw new Error("Image upload did not return an image URL.");
      }

      updateField("image", data.url);
      setSuccess("Service image uploaded successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Service image upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="admin-services-page">
      <Seo
        title="Manage Services | Admin"
        description="Create and manage agency services."
        robots="noindex, nofollow"
      />

      <div className="admin-services-container">
        <header className="admin-services-header">
          <div>
            <span className="admin-services-eyebrow">
              BUSINESS MANAGEMENT
            </span>
            <h1>Services</h1>
            <p>
              Manage your agency services and the information displayed
              on your website.
            </p>
          </div>

          <div className="admin-services-header-actions">
            <button
              type="button"
              className="admin-services-refresh"
              onClick={loadItems}
              disabled={loading}
            >
              <span>↻</span> Refresh
            </button>

            <Link to="/admin" className="admin-services-back">
              ← Back to Dashboard
            </Link>

            <button
              type="button"
              className="admin-services-new-button"
              onClick={startNew}
            >
              + New Service
            </button>
          </div>
        </header>

        {error && (
          <div className="admin-services-alert error">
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
          <div className="admin-services-alert success">
            <span>✓</span>
            <p>{success}</p>
            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss success"
            >
              ×
            </button>
          </div>
        )}

        <section className="admin-services-stats">
          <div className="admin-services-stat-card">
            <div className="admin-services-stat-icon total">▤</div>
            <div>
              <span>Total Services</span>
              <strong>{stats.total}</strong>
              <small>All agency services</small>
            </div>
          </div>

          <div className="admin-services-stat-card">
            <div className="admin-services-stat-icon active">✓</div>
            <div>
              <span>Active Services</span>
              <strong>{stats.active}</strong>
              <small>Visible on your website</small>
            </div>
          </div>

          <div className="admin-services-stat-card">
            <div className="admin-services-stat-icon hidden">◉</div>
            <div>
              <span>Hidden Services</span>
              <strong>{stats.hidden}</strong>
              <small>Currently unpublished</small>
            </div>
          </div>

          <div className="admin-services-stat-card">
            <div className="admin-services-stat-icon features">✦</div>
            <div>
              <span>With Features</span>
              <strong>{stats.featured}</strong>
              <small>Services with feature lists</small>
            </div>
          </div>
        </section>

        {editing && (
          <section className="admin-services-editor">
            <div className="admin-services-editor-header">
              <div>
                <span className="admin-services-eyebrow">
                  SERVICE CONFIGURATION
                </span>
                <h2>
                  {editing === "new" ? "Create New Service" : "Edit Service"}
                </h2>
                <p>
                  Add service information, features and a representative image.
                </p>
              </div>

              <button
                type="button"
                className="admin-services-close"
                onClick={cancel}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={save}>
              <div className="admin-services-form-grid">
                <div className="admin-services-field">
                  <label htmlFor="service-title">Service Title *</label>
                  <input
                    id="service-title"
                    type="text"
                    placeholder="e.g. Social Media Marketing"
                    value={form.title}
                    onChange={(event) =>
                      handleTitleChange(event.target.value)
                    }
                    required
                  />
                </div>

                <div className="admin-services-field">
                  <label htmlFor="service-slug">Service Slug *</label>
                  <input
                    id="service-slug"
                    type="text"
                    placeholder="social-media-marketing"
                    value={form.slug}
                    onChange={(event) => {
                      setSlugManuallyEdited(true);
                      updateField("slug", createSlug(event.target.value));
                    }}
                    required
                  />
                  <small>
                    Automatically generated from the title. You can edit it.
                  </small>
                </div>

                <div className="admin-services-field full">
                  <label htmlFor="service-short-description">
                    Short Description
                  </label>
                  <input
                    id="service-short-description"
                    type="text"
                    placeholder="A short introduction to your service..."
                    value={form.shortDescription}
                    onChange={(event) =>
                      updateField("shortDescription", event.target.value)
                    }
                  />
                  <small>
                    Keep this concise for service cards and previews.
                  </small>
                </div>

                <div className="admin-services-field full">
                  <label htmlFor="service-description">
                    Full Description
                  </label>
                  <textarea
                    id="service-description"
                    rows="5"
                    placeholder="Explain your service, its benefits and how it helps clients..."
                    value={form.description}
                    onChange={(event) =>
                      updateField("description", event.target.value)
                    }
                  />
                </div>

                <div className="admin-services-field full">
                  <label htmlFor="service-features">Service Features</label>
                  <textarea
                    id="service-features"
                    rows="4"
                    placeholder="Content creation, Campaign management, Analytics, Monthly reports..."
                    value={form.features.join(", ")}
                    onChange={(event) =>
                      handleFeaturesChange(event.target.value)
                    }
                  />
                  <small>
                    Separate each feature with a comma.
                  </small>
                </div>

                <div className="admin-services-field">
                  <label htmlFor="service-order">Display Order</label>
                  <input
                    id="service-order"
                    type="number"
                    min="0"
                    value={form.order}
                    onChange={(event) =>
                      updateField("order", Number(event.target.value))
                    }
                  />
                  <small>Lower numbers appear first when sorted by order.</small>
                </div>
              </div>

              <div className="admin-services-form-section">
                <h3>Service Image</h3>
                <p>
                  Upload an image to represent this service.
                </p>

                <div className="admin-services-image-upload">
                  <div className="admin-services-image-preview">
                    {form.image ? (
                      <img src={form.image} alt="Service preview" />
                    ) : (
                      <div>
                        <span>▧</span>
                        <small>No image selected</small>
                      </div>
                    )}
                  </div>

                  <div className="admin-services-image-controls">
                    <label
                      htmlFor="service-image"
                      className={`admin-services-upload-button ${
                        uploading ? "disabled" : ""
                      }`}
                    >
                      {uploading ? "Uploading..." : "↑ Upload Image"}
                    </label>

                    <input
                      id="service-image"
                      type="file"
                      accept="image/*"
                      disabled={uploading}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) upload(file);
                        event.target.value = "";
                      }}
                    />

                    <small>Supported image files up to 5 MB.</small>

                    {form.image && (
                      <button
                        type="button"
                        className="admin-services-remove-image"
                        onClick={() => updateField("image", "")}
                      >
                        Remove Image
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="admin-services-form-footer">
                <label className="admin-services-active-toggle">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isActive)}
                    onChange={(event) =>
                      updateField("isActive", event.target.checked)
                    }
                  />

                  <span className="admin-services-toggle-track" />

                  <span>
                    <strong>Active Service</strong>
                    <small>
                      Make this service visible on your website.
                    </small>
                  </span>
                </label>

                <div className="admin-services-form-actions">
                  <button
                    type="button"
                    className="admin-services-cancel"
                    onClick={cancel}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="admin-services-save"
                    disabled={saving || uploading}
                  >
                    {saving
                      ? "Saving..."
                      : editing === "new"
                        ? "Create Service"
                        : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>
          </section>
        )}

        <section className="admin-services-list-section">
          <div className="admin-services-list-heading">
            <div>
              <h2>All Services</h2>
              <p>Manage the services displayed on your agency website.</p>
            </div>

            <span>{filteredItems.length} services</span>
          </div>

          <div className="admin-services-toolbar">
            <div className="admin-services-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search service name, description or feature..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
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

            <div className="admin-services-filters">
              {[
                { value: "all", label: "All Services" },
                { value: "active", label: "Active" },
                { value: "hidden", label: "Hidden" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={filter === option.value ? "active" : ""}
                  onClick={() => setFilter(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="admin-services-state">
              <div className="admin-services-loader" />
              <h3>Loading services...</h3>
              <p>Please wait while we retrieve your agency services.</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="admin-services-state">
              <div className="admin-services-empty-icon">▤</div>
              <h3>
                {items.length === 0
                  ? "No services created yet"
                  : "No matching services"}
              </h3>
              <p>
                {items.length === 0
                  ? "Create your first service to get started."
                  : "Try changing your search term or selected filter."}
              </p>

              {items.length === 0 ? (
                <button
                  type="button"
                  className="admin-services-save"
                  onClick={startNew}
                >
                  + Create First Service
                </button>
              ) : (
                <button
                  type="button"
                  className="admin-services-clear"
                  onClick={() => {
                    setSearch("");
                    setFilter("all");
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="admin-services-grid">
              {filteredItems.map((item) => (
                <article className="admin-service-card" key={item._id}>
                  <div className="admin-service-image">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title || "Service"}
                      />
                    ) : (
                      <div className="admin-service-image-placeholder">
                        <span>▧</span>
                        <small>No service image</small>
                      </div>
                    )}

                    <span
                      className={`admin-service-visibility ${
                        item.isActive ? "active" : "hidden"
                      }`}
                    >
                      {item.isActive ? "● Active" : "○ Hidden"}
                    </span>
                  </div>

                  <div className="admin-service-content">
                    <div className="admin-service-meta">
                      <span>/{item.slug || "no-slug"}</span>
                      <small>Order: {item.order ?? 0}</small>
                    </div>

                    <h3>{item.title || "Untitled Service"}</h3>

                    <p className="admin-service-short-description">
                      {item.shortDescription || "No short description added."}
                    </p>

                    {item.description && (
                      <p className="admin-service-description">
                        {item.description}
                      </p>
                    )}

                    {Array.isArray(item.features) && item.features.length > 0 && (
                      <div className="admin-service-features">
                        <span>Service Features</span>

                        <ul>
                          {item.features.slice(0, 4).map((feature, index) => (
                            <li key={`${item._id}-${index}`}>{feature}</li>
                          ))}
                        </ul>

                        {item.features.length > 4 && (
                          <small>
                            +{item.features.length - 4} more features
                          </small>
                        )}
                      </div>
                    )}

                    <div className="admin-service-actions">
                      <button
                        type="button"
                        className="admin-service-edit"
                        onClick={() => startEdit(item)}
                      >
                        Edit Service
                      </button>

                      <button
                        type="button"
                        className="admin-service-delete"
                        onClick={() => remove(item._id)}
                        disabled={deletingId === item._id}
                      >
                        {deletingId === item._id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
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
