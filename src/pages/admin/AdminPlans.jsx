
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import API from "../../api";
import Seo from "../../components/Seo";
import "./AdminPlans.css";

const empty = {
  name: "",
  slug: "",
  category: "General",
  description: "",
  features: [],
  monthlyPrice: 0,
  yearlyPrice: 0,
  advancePercent: 25,
  currency: "INR",
  image: "",
  order: 0,
  isActive: true,
};

const formatCurrency = (amount, currency = "INR") => {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));
  } catch {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  }
};

const createSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function AdminPlans() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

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
      const response = await API.get("/api/plans?all=true");

      if (!Array.isArray(response.data)) {
        throw new Error("Invalid plans response from server.");
      }

      setItems(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load plans."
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
    categories: new Set(items.map((item) => item.category).filter(Boolean)).size,
  }), [items]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "active" && item.isActive) ||
        (filter === "hidden" && !item.isActive);

      const searchableText = [
        item.name,
        item.slug,
        item.category,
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

  const handleNameChange = (value) => {
    setForm((previous) => ({
      ...previous,
      name: value,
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

    if (!form.name.trim()) {
      setError("Please enter a plan name.");
      return;
    }

    if (!form.slug.trim()) {
      setError("Please enter a plan slug.");
      return;
    }

    if (form.monthlyPrice < 0 || form.yearlyPrice < 0) {
      setError("Prices cannot be negative.");
      return;
    }

    if (form.advancePercent < 0 || form.advancePercent > 100) {
      setError("Advance percentage must be between 0 and 100.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        slug: form.slug.trim(),
        category: form.category.trim() || "General",
        description: form.description.trim(),
        currency: form.currency.trim().toUpperCase() || "INR",
        monthlyPrice: Number(form.monthlyPrice),
        yearlyPrice: Number(form.yearlyPrice),
        advancePercent: Number(form.advancePercent),
        order: Number(form.order),
        features: form.features,
      };

      if (editing === "new") {
        await API.post("/api/plans", payload);
        setSuccess("Plan created successfully.");
      } else {
        await API.put(`/api/plans/${editing}`, payload);
        setSuccess("Plan updated successfully.");
      }

      setEditing(null);
      setForm({ ...empty });
      setSlugManuallyEdited(false);

      await loadItems();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save plan. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this plan? This action cannot be undone."
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      await API.delete(`/api/plans/${id}`);

      setItems((previous) =>
        previous.filter((item) => item._id !== id)
      );

      setSuccess("Plan deleted successfully.");

      if (editing === id) {
        cancel();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete plan. Please try again."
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
      setError("Image size must be 5 MB or less.");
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
      setSuccess("Plan image uploaded successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="admin-plans-page">
      <Seo
        title="Manage Plans & Pricing | Admin"
        description="Create and manage agency pricing plans."
        robots="noindex, nofollow"
      />

      <div className="admin-plans-container">
        <header className="admin-plans-header">
          <div>
            <span className="admin-plans-eyebrow">
              BUSINESS MANAGEMENT
            </span>
            <h1>Plans & Pricing</h1>
            <p>
              Create, update and manage your services and pricing packages.
            </p>
          </div>

          <div className="admin-plans-header-actions">
            <button
              type="button"
              className="admin-plans-refresh"
              onClick={loadItems}
              disabled={loading}
            >
              <span>↻</span> Refresh
            </button>

            <Link to="/admin" className="admin-plans-back">
              ← Back to Dashboard
            </Link>

            <button
              type="button"
              className="admin-plans-new-button"
              onClick={startNew}
            >
              + New Plan
            </button>
          </div>
        </header>

        {error && (
          <div className="admin-plans-alert error">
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
          <div className="admin-plans-alert success">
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

        <section className="admin-plans-stats">
          <div className="admin-plans-stat-card">
            <div className="admin-plans-stat-icon total">▤</div>
            <div>
              <span>Total Plans</span>
              <strong>{stats.total}</strong>
              <small>All pricing packages</small>
            </div>
          </div>

          <div className="admin-plans-stat-card">
            <div className="admin-plans-stat-icon active">✓</div>
            <div>
              <span>Active Plans</span>
              <strong>{stats.active}</strong>
              <small>Visible to customers</small>
            </div>
          </div>

          <div className="admin-plans-stat-card">
            <div className="admin-plans-stat-icon hidden">◉</div>
            <div>
              <span>Hidden Plans</span>
              <strong>{stats.hidden}</strong>
              <small>Not publicly displayed</small>
            </div>
          </div>

          <div className="admin-plans-stat-card">
            <div className="admin-plans-stat-icon categories">▦</div>
            <div>
              <span>Categories</span>
              <strong>{stats.categories}</strong>
              <small>Distinct plan categories</small>
            </div>
          </div>
        </section>

        {editing && (
          <section className="admin-plans-editor">
            <div className="admin-plans-editor-header">
              <div>
                <span className="admin-plans-eyebrow">
                  PLAN CONFIGURATION
                </span>
                <h2>{editing === "new" ? "Create New Plan" : "Edit Plan"}</h2>
                <p>
                  Configure the plan details, pricing and customer features.
                </p>
              </div>

              <button
                type="button"
                className="admin-plans-close"
                onClick={cancel}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={save}>
              <div className="admin-plans-form-grid">
                <div className="admin-plans-field">
                  <label htmlFor="plan-name">Plan Name *</label>
                  <input
                    id="plan-name"
                    type="text"
                    placeholder="e.g. Starter Plan"
                    value={form.name}
                    onChange={(event) => handleNameChange(event.target.value)}
                    required
                  />
                </div>

                <div className="admin-plans-field">
                  <label htmlFor="plan-slug">Plan Slug *</label>
                  <input
                    id="plan-slug"
                    type="text"
                    placeholder="starter-plan"
                    value={form.slug}
                    onChange={(event) => {
                      setSlugManuallyEdited(true);
                      updateField("slug", createSlug(event.target.value));
                    }}
                    required
                  />
                  <small>Used to identify the plan in URLs and records.</small>
                </div>

                <div className="admin-plans-field">
                  <label htmlFor="plan-category">Category</label>
                  <input
                    id="plan-category"
                    type="text"
                    placeholder="Social Media, Branding, Advertising..."
                    value={form.category}
                    onChange={(event) =>
                      updateField("category", event.target.value)
                    }
                  />
                </div>

                <div className="admin-plans-field">
                  <label htmlFor="plan-currency">Currency</label>
                  <select
                    id="plan-currency"
                    value={form.currency}
                    onChange={(event) =>
                      updateField("currency", event.target.value)
                    }
                  >
                    <option value="INR">INR - Indian Rupee</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                  </select>
                </div>

                <div className="admin-plans-field full">
                  <label htmlFor="plan-description">Description</label>
                  <textarea
                    id="plan-description"
                    rows="4"
                    placeholder="Describe what this plan offers..."
                    value={form.description}
                    onChange={(event) =>
                      updateField("description", event.target.value)
                    }
                  />
                </div>

                <div className="admin-plans-field full">
                  <label htmlFor="plan-features">Plan Features</label>
                  <textarea
                    id="plan-features"
                    rows="3"
                    placeholder="Instagram management, 12 posts, Monthly reporting..."
                    value={form.features.join(", ")}
                    onChange={(event) =>
                      handleFeaturesChange(event.target.value)
                    }
                  />
                  <small>
                    Separate each feature with a comma.
                  </small>
                </div>
              </div>

              <div className="admin-plans-form-section">
                <h3>Pricing Configuration</h3>
                <p>Set the full monthly and yearly plan prices.</p>

                <div className="admin-plans-form-grid">
                  <div className="admin-plans-field">
                    <label htmlFor="plan-monthly">Monthly Price *</label>
                    <input
                      id="plan-monthly"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.monthlyPrice}
                      onChange={(event) =>
                        updateField("monthlyPrice", Number(event.target.value))
                      }
                      required
                    />
                  </div>

                  <div className="admin-plans-field">
                    <label htmlFor="plan-yearly">Yearly Price *</label>
                    <input
                      id="plan-yearly"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.yearlyPrice}
                      onChange={(event) =>
                        updateField("yearlyPrice", Number(event.target.value))
                      }
                      required
                    />
                  </div>

                  <div className="admin-plans-field">
                    <label htmlFor="plan-advance">Advance Percentage (%)</label>
                    <input
                      id="plan-advance"
                      type="number"
                      min="0"
                      max="100"
                      value={form.advancePercent}
                      onChange={(event) =>
                        updateField("advancePercent", Number(event.target.value))
                      }
                    />
                    <small>Percentage of the full amount collected upfront.</small>
                  </div>

                  <div className="admin-plans-field">
                    <label htmlFor="plan-order">Display Order</label>
                    <input
                      id="plan-order"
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
              </div>

              <div className="admin-plans-form-section">
                <h3>Plan Image</h3>
                <p>Upload an image to represent this pricing package.</p>

                <div className="admin-plans-image-upload">
                  <div className="admin-plans-image-preview">
                    {form.image ? (
                      <img src={form.image} alt="Plan preview" />
                    ) : (
                      <div>
                        <span>▧</span>
                        <small>No image selected</small>
                      </div>
                    )}
                  </div>

                  <div className="admin-plans-image-controls">
                    <label
                      htmlFor="plan-image"
                      className={`admin-plans-upload-button ${
                        uploading ? "disabled" : ""
                      }`}
                    >
                      {uploading ? "Uploading..." : "↑ Upload Image"}
                    </label>

                    <input
                      id="plan-image"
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
                        className="admin-plans-remove-image"
                        onClick={() => updateField("image", "")}
                      >
                        Remove Image
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="admin-plans-form-footer">
                <label className="admin-plans-active-toggle">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isActive)}
                    onChange={(event) =>
                      updateField("isActive", event.target.checked)
                    }
                  />
                  <span className="admin-plans-toggle-track" />
                  <span>
                    <strong>Active Plan</strong>
                    <small>Make this plan visible on the website.</small>
                  </span>
                </label>

                <div className="admin-plans-form-actions">
                  <button
                    type="button"
                    className="admin-plans-cancel"
                    onClick={cancel}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="admin-plans-save"
                    disabled={saving || uploading}
                  >
                    {saving
                      ? "Saving..."
                      : editing === "new"
                        ? "Create Plan"
                        : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>
          </section>
        )}

        <section className="admin-plans-list-section">
          <div className="admin-plans-list-heading">
            <div>
              <h2>Your Pricing Plans</h2>
              <p>Manage the packages displayed on your website.</p>
            </div>

            <span>{filteredItems.length} plans</span>
          </div>

          <div className="admin-plans-toolbar">
            <div className="admin-plans-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search by plan name, category or feature..."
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

            <div className="admin-plans-filters">
              {[
                { value: "all", label: "All Plans" },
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
            <div className="admin-plans-state">
              <div className="admin-plans-loader" />
              <h3>Loading plans...</h3>
              <p>Please wait while we retrieve your pricing packages.</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="admin-plans-state">
              <div className="admin-plans-empty-icon">▤</div>
              <h3>
                {items.length === 0
                  ? "No plans created yet"
                  : "No matching plans"}
              </h3>
              <p>
                {items.length === 0
                  ? "Create your first pricing plan to get started."
                  : "Try another search term or filter."}
              </p>

              {items.length === 0 ? (
                <button
                  type="button"
                  className="admin-plans-save"
                  onClick={startNew}
                >
                  + Create First Plan
                </button>
              ) : (
                <button
                  type="button"
                  className="admin-plans-clear"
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
            <div className="admin-plans-grid">
              {filteredItems.map((item) => (
                <article className="admin-plan-card" key={item._id}>
                  <div className="admin-plan-image">
                    {item.image ? (
                      <img src={item.image} alt={item.name || "Plan"} />
                    ) : (
                      <div className="admin-plan-image-placeholder">
                        <span>▧</span>
                        <small>No plan image</small>
                      </div>
                    )}

                    <span
                      className={`admin-plan-visibility ${
                        item.isActive ? "active" : "hidden"
                      }`}
                    >
                      {item.isActive ? "● Active" : "○ Hidden"}
                    </span>
                  </div>

                  <div className="admin-plan-content">
                    <div className="admin-plan-meta">
                      <span>{item.category || "General"}</span>
                      <small>Order: {item.order ?? 0}</small>
                    </div>

                    <h3>{item.name}</h3>

                    <p className="admin-plan-description">
                      {item.description || "No description added."}
                    </p>

                    <div className="admin-plan-prices">
                      <div>
                        <span>Monthly</span>
                        <strong>
                          {formatCurrency(item.monthlyPrice, item.currency)}
                        </strong>
                      </div>

                      <div>
                        <span>Yearly</span>
                        <strong>
                          {formatCurrency(item.yearlyPrice, item.currency)}
                        </strong>
                      </div>
                    </div>

                    <div className="admin-plan-advance">
                      <span>Advance Payment</span>
                      <strong>{Number(item.advancePercent ?? 25)}%</strong>
                    </div>

                    {Array.isArray(item.features) && item.features.length > 0 && (
                      <div className="admin-plan-features">
                        <span>Included Features</span>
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

                    <div className="admin-plan-actions">
                      <button
                        type="button"
                        className="admin-plan-edit"
                        onClick={() => startEdit(item)}
                      >
                        Edit Plan
                      </button>

                      <button
                        type="button"
                        className="admin-plan-delete"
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
