
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import API from "../../api";
import Seo from "../../components/Seo";
import "./AdminCaseStudies.css";

const emptyForm = {
  title: "",
  slug: "",
  client: "",
  industry: "",
  challenge: "",
  solution: "",
  results: [],
  coverImage: "",
  order: 0,
  isActive: true,
};

const createSlug = (value = "") => {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

export default function AdminCaseStudies() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  // =====================================
  // AUTHENTICATION
  // =====================================

  useEffect(() => {
    if (!localStorage.getItem("adminToken")) {
      navigate("/admin/login", { replace: true });
    }
  }, [navigate]);

  // =====================================
  // LOAD CASE STUDIES
  // =====================================

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await API.get("/api/case-studies?all=true");

      if (!Array.isArray(data)) {
        throw new Error("Invalid case studies response from server.");
      }

      setItems(data);
    } catch (err) {
      console.error("Case studies loading failed:", err);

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
        "Unable to load case studies."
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
  // FORM HANDLERS
  // =====================================

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const startNew = () => {
    setForm({ ...emptyForm });
    setEditing("new");
    setSlugManuallyEdited(false);
    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const startEdit = (item) => {
    setForm({
      ...emptyForm,
      ...item,
      results: Array.isArray(item.results) ? item.results : [],
    });

    setEditing(item._id);
    setSlugManuallyEdited(true);
    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const cancel = () => {
    setEditing(null);
    setForm({ ...emptyForm });
    setSlugManuallyEdited(false);
    setError("");
  };

  const handleTitleChange = (value) => {
    setForm((previous) => ({
      ...previous,
      title: value,
      slug: slugManuallyEdited
        ? previous.slug
        : createSlug(value),
    }));
  };

  const handleSlugChange = (value) => {
    setSlugManuallyEdited(true);

    updateField("slug", createSlug(value));
  };

  // =====================================
  // RESULTS HANDLER
  // =====================================

  const handleResultsChange = (value) => {
    updateField(
      "results",
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    );
  };

  // =====================================
  // IMAGE UPLOAD
  // =====================================

  const uploadImage = async (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const { data } = await API.post(
        "/api/upload/image",
        formData
      );

      if (!data?.url) {
        throw new Error("Image URL was not returned by the server.");
      }

      updateField("coverImage", data.url);
      setSuccess("Image uploaded successfully.");
    } catch (err) {
      console.error("Image upload failed:", err);

      setError(
        err.response?.data?.message ||
        "Image upload failed. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  // =====================================
  // SAVE CASE STUDY
  // =====================================

  const save = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      setError("Please enter a case study title.");
      return;
    }

    if (!form.slug.trim()) {
      setError("Please enter a valid slug.");
      return;
    }

    if (!form.challenge.trim()) {
      setError("Please enter the project challenge.");
      return;
    }

    if (!form.solution.trim()) {
      setError("Please enter the project solution.");
      return;
    }

    if (uploading) {
      setError("Please wait until the image upload finishes.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      client: form.client.trim(),
      industry: form.industry.trim(),
      challenge: form.challenge.trim(),
      solution: form.solution.trim(),
      results: form.results,
      coverImage: form.coverImage,
      order: Number(form.order) || 0,
      isActive: Boolean(form.isActive),
    };

    try {
      if (editing === "new") {
        await API.post("/api/case-studies", payload);
        setSuccess("Case study created successfully.");
      } else {
        await API.put(
          `/api/case-studies/${editing}`,
          payload
        );
        setSuccess("Case study updated successfully.");
      }

      setEditing(null);
      setForm({ ...emptyForm });
      setSlugManuallyEdited(false);

      await loadItems();

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      console.error("Case study save failed:", err);

      setError(
        err.response?.data?.message ||
        "Unable to save case study. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // DELETE CASE STUDY
  // =====================================

  const remove = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this case study? This action cannot be undone."
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      await API.delete(`/api/case-studies/${id}`);

      setItems((previous) =>
        previous.filter((item) => item._id !== id)
      );

      setSuccess("Case study deleted successfully.");

      if (editing === id) {
        cancel();
      }
    } catch (err) {
      console.error("Case study deletion failed:", err);

      setError(
        err.response?.data?.message ||
        "Unable to delete case study."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        [
          item.title,
          item.client,
          item.industry,
          item.slug,
        ].some((value) =>
          String(value || "").toLowerCase().includes(searchText)
        );

      const matchesFilter =
        filter === "all" ||
        (filter === "active" && item.isActive) ||
        (filter === "inactive" && !item.isActive);

      return matchesSearch && matchesFilter;
    });
  }, [items, search, filter]);

  const activeCount = items.filter((item) => item.isActive).length;
  const inactiveCount = items.length - activeCount;

  // =====================================
  // RENDER
  // =====================================

  return (
    <main className="admin-cases-page">
      <Seo
        title="Manage Case Studies"
        description="Manage, create and update your agency case studies."
        robots="noindex, nofollow"
      />

      <div className="admin-cases-container">

        {/* PAGE HEADER */}

        <div className="admin-cases-header">
          <div className="admin-cases-header-content">
            <Link to="/admin" className="admin-cases-back">
              <span>←</span> Back to Dashboard
            </Link>

            <div className="admin-cases-title-row">
              <div className="admin-cases-title-icon">▤</div>

              <div>
                <h1>Case Studies</h1>
                <p>
                  Manage your portfolio, projects and client success stories.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="admin-cases-primary-btn"
            onClick={startNew}
            disabled={Boolean(editing)}
          >
            <span>＋</span> New Case Study
          </button>
        </div>

        {/* NOTIFICATIONS */}

        {error && (
          <div className="admin-cases-alert error" role="alert">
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
          <div className="admin-cases-alert success" role="status">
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

        {/* STATISTICS */}

        <section className="admin-cases-stats">
          <div className="admin-cases-stat-card">
            <div className="admin-cases-stat-icon blue">▤</div>
            <div>
              <span>Total Projects</span>
              <strong>{items.length}</strong>
            </div>
          </div>

          <div className="admin-cases-stat-card">
            <div className="admin-cases-stat-icon green">✓</div>
            <div>
              <span>Published</span>
              <strong>{activeCount}</strong>
            </div>
          </div>

          <div className="admin-cases-stat-card">
            <div className="admin-cases-stat-icon orange">◷</div>
            <div>
              <span>Draft / Inactive</span>
              <strong>{inactiveCount}</strong>
            </div>
          </div>
        </section>

        {/* CREATE / EDIT FORM */}

        {editing && (
          <section className="admin-cases-form-section">
            <div className="admin-cases-form-header">
              <div>
                <span className="admin-cases-eyebrow">
                  PORTFOLIO MANAGEMENT
                </span>

                <h2>
                  {editing === "new"
                    ? "Create New Case Study"
                    : "Edit Case Study"}
                </h2>

                <p>
                  Add the project details and showcase your results.
                </p>
              </div>

              <button
                type="button"
                className="admin-cases-close"
                onClick={cancel}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form
              className="admin-cases-form"
              onSubmit={save}
            >
              {/* BASIC INFORMATION */}

              <div className="admin-cases-form-group">
                <div className="admin-cases-section-heading">
                  <span>01</span>
                  <div>
                    <h3>Project Information</h3>
                    <p>Basic details about the project.</p>
                  </div>
                </div>

                <div className="admin-cases-fields">
                  <div className="admin-cases-field full">
                    <label htmlFor="case-title">
                      Project Title <span>*</span>
                    </label>

                    <input
                      id="case-title"
                      type="text"
                      placeholder="Example: E-commerce Website Development"
                      value={form.title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      maxLength={150}
                      required
                    />
                  </div>

                  <div className="admin-cases-field full">
                    <label htmlFor="case-slug">
                      URL Slug <span>*</span>
                    </label>

                    <input
                      id="case-slug"
                      type="text"
                      placeholder="e-commerce-website-development"
                      value={form.slug}
                      onChange={(e) => handleSlugChange(e.target.value)}
                      required
                    />

                    <small>
                      Used in your project URL. You can edit it manually.
                    </small>
                  </div>

                  <div className="admin-cases-field">
                    <label htmlFor="case-client">Client Name</label>

                    <input
                      id="case-client"
                      type="text"
                      placeholder="Client or company name"
                      value={form.client}
                      onChange={(e) => updateField("client", e.target.value)}
                      maxLength={120}
                    />
                  </div>

                  <div className="admin-cases-field">
                    <label htmlFor="case-industry">Industry</label>

                    <input
                      id="case-industry"
                      type="text"
                      placeholder="Example: Education, Healthcare"
                      value={form.industry}
                      onChange={(e) => updateField("industry", e.target.value)}
                      maxLength={120}
                    />
                  </div>
                </div>
              </div>

              {/* PROJECT DETAILS */}

              <div className="admin-cases-form-group">
                <div className="admin-cases-section-heading">
                  <span>02</span>
                  <div>
                    <h3>Project Details</h3>
                    <p>Explain the problem and your solution.</p>
                  </div>
                </div>

                <div className="admin-cases-fields">
                  <div className="admin-cases-field full">
                    <label htmlFor="case-challenge">
                      The Challenge <span>*</span>
                    </label>

                    <textarea
                      id="case-challenge"
                      rows="5"
                      placeholder="Describe the client's problem or business challenge..."
                      value={form.challenge}
                      onChange={(e) => updateField("challenge", e.target.value)}
                      required
                    />
                  </div>

                  <div className="admin-cases-field full">
                    <label htmlFor="case-solution">
                      Our Solution <span>*</span>
                    </label>

                    <textarea
                      id="case-solution"
                      rows="5"
                      placeholder="Explain how your agency solved the problem..."
                      value={form.solution}
                      onChange={(e) => updateField("solution", e.target.value)}
                      required
                    />
                  </div>

                  <div className="admin-cases-field full">
                    <label htmlFor="case-results">
                      Project Results
                    </label>

                    <textarea
                      id="case-results"
                      rows="3"
                      placeholder="Example: Increased leads by 40%, Improved website speed, Better engagement"
                      value={(form.results || []).join(", ")}
                      onChange={(e) => handleResultsChange(e.target.value)}
                    />

                    <small>
                      Separate individual results using commas.
                    </small>
                  </div>
                </div>
              </div>

              {/* COVER IMAGE */}

              <div className="admin-cases-form-group">
                <div className="admin-cases-section-heading">
                  <span>03</span>
                  <div>
                    <h3>Project Cover Image</h3>
                    <p>Upload a representative project image.</p>
                  </div>
                </div>

                <div className="admin-cases-upload-area">
                  {form.coverImage ? (
                    <div className="admin-cases-image-preview">
                      <img
                        src={form.coverImage}
                        alt="Case study cover preview"
                      />

                      <button
                        type="button"
                        className="admin-cases-remove-image"
                        onClick={() => updateField("coverImage", "")}
                      >
                        Remove Image
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="case-image"
                      className="admin-cases-upload-box"
                    >
                      <span className="admin-cases-upload-icon">↑</span>
                      <strong>
                        {uploading ? "Uploading image..." : "Upload cover image"}
                      </strong>
                      <span>Click to select an image</span>
                      <small>PNG, JPG or WEBP · Maximum 5 MB</small>
                    </label>
                  )}

                  <input
                    id="case-image"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="admin-cases-file-input"
                    disabled={uploading}
                    onChange={(e) => {
                      const file = e.target.files?.[0];

                      if (file) uploadImage(file);

                      e.target.value = "";
                    }}
                  />

                  {uploading && (
                    <div className="admin-cases-upload-progress">
                      Uploading your image...
                    </div>
                  )}
                </div>
              </div>

              {/* PUBLISH SETTINGS */}

              <div className="admin-cases-form-group">
                <div className="admin-cases-section-heading">
                  <span>04</span>
                  <div>
                    <h3>Publishing Settings</h3>
                    <p>Control the visibility and display order.</p>
                  </div>
                </div>

                <div className="admin-cases-fields">
                  <div className="admin-cases-field">
                    <label htmlFor="case-order">Display Order</label>

                    <input
                      id="case-order"
                      type="number"
                      value={form.order}
                      onChange={(e) =>
                        updateField("order", Number(e.target.value))
                      }
                    />

                    <small>Lower numbers appear first if your API sorts by order.</small>
                  </div>

                  <div className="admin-cases-field admin-cases-status-field">
                    <label>Publication Status</label>

                    <label className="admin-cases-switch">
                      <input
                        type="checkbox"
                        checked={Boolean(form.isActive)}
                        onChange={(e) =>
                          updateField("isActive", e.target.checked)
                        }
                      />

                      <span className="admin-cases-switch-slider"></span>

                      <span className="admin-cases-switch-text">
                        {form.isActive ? "Published" : "Inactive"}
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* FORM ACTIONS */}

              <div className="admin-cases-form-actions">
                <button
                  type="button"
                  className="admin-cases-secondary-btn"
                  onClick={cancel}
                  disabled={saving || uploading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-cases-primary-btn"
                  disabled={saving || uploading}
                >
                  {saving
                    ? "Saving..."
                    : editing === "new"
                      ? "Create Case Study"
                      : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* CASE STUDY LIST */}

        <section className="admin-cases-list-section">
          <div className="admin-cases-list-header">
            <div>
              <h2>All Case Studies</h2>
              <p>Manage and organize your portfolio projects.</p>
            </div>

            <button
              type="button"
              className="admin-cases-refresh"
              onClick={loadItems}
              disabled={loading}
              title="Refresh case studies"
            >
              <span className={loading ? "spinning" : ""}>↻</span>
              Refresh
            </button>
          </div>

          {/* SEARCH AND FILTER */}

          <div className="admin-cases-toolbar">
            <div className="admin-cases-search">
              <span>⌕</span>

              <input
                type="search"
                placeholder="Search title, client or industry..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter case studies"
              className="admin-cases-filter"
            >
              <option value="all">All Projects</option>
              <option value="active">Published</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* LOADING */}

          {loading ? (
            <div className="admin-cases-loading">
              <div className="admin-cases-spinner"></div>
              <p>Loading case studies...</p>
            </div>
          ) : filteredItems.length > 0 ? (
            <div className="admin-cases-grid">
              {filteredItems.map((item) => (
                <article
                  className="admin-cases-card"
                  key={item._id}
                >
                  <div className="admin-cases-card-image">
                    {item.coverImage ? (
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        loading="lazy"
                      />
                    ) : (
                      <div className="admin-cases-no-image">
                        <span>▤</span>
                        <p>No Cover Image</p>
                      </div>
                    )}

                    <span
                      className={`admin-cases-status ${
                        item.isActive ? "published" : "inactive"
                      }`}
                    >
                      {item.isActive ? "Published" : "Inactive"}
                    </span>
                  </div>

                  <div className="admin-cases-card-body">
                    <span className="admin-cases-industry">
                      {item.industry || "Uncategorized"}
                    </span>

                    <h3>{item.title}</h3>

                    <p className="admin-cases-client">
                      <span>Client:</span>{" "}
                      {item.client || "Not specified"}
                    </p>

                    <p className="admin-cases-card-description">
                      {item.challenge || "No project description available."}
                    </p>

                    {Array.isArray(item.results) &&
                      item.results.length > 0 && (
                        <div className="admin-cases-results">
                          {item.results.slice(0, 2).map((result, index) => (
                            <span key={`${item._id}-${index}`}>
                              ✓ {result}
                            </span>
                          ))}
                        </div>
                      )}

                    <div className="admin-cases-card-footer">
                      <span className="admin-cases-order">
                        Order: {item.order ?? 0}
                      </span>

                      <div className="admin-cases-card-actions">
                        <button
                          type="button"
                          className="admin-cases-edit-btn"
                          onClick={() => startEdit(item)}
                          disabled={Boolean(editing)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="admin-cases-delete-btn"
                          onClick={() => remove(item._id)}
                          disabled={
                            deletingId === item._id || Boolean(editing)
                          }
                        >
                          {deletingId === item._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="admin-cases-empty">
              <div className="admin-cases-empty-icon">▤</div>

              <h3>
                {search || filter !== "all"
                  ? "No matching case studies"
                  : "No case studies yet"}
              </h3>

              <p>
                {search || filter !== "all"
                  ? "Try changing your search or filter."
                  : "Start building your portfolio by adding your first project."}
              </p>

              {!search && filter === "all" && (
                <button
                  type="button"
                  className="admin-cases-primary-btn"
                  onClick={startNew}
                >
                  ＋ Create First Case Study
                </button>
              )}
            </div>
          )}
        </section>

        {/* FOOTER NOTE */}

        <div className="admin-cases-footer-note">
          <span>🔒</span>
          <p>
            Case study management is available only to authenticated administrators.
          </p>
        </div>

      </div>
    </main>
  );
}
