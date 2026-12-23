
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import API from "../../api";
import Seo from "../../components/Seo";
import "./AdminVideoFeedbacks.css";

const empty = {
  title: "",
  customerName: "",
  company: "",
  description: "",
  rating: 5,
  sourceType: "youtube",
  videoUrl: "",
  thumbnail: "",
  order: 0,
  isActive: true,
};

const getYoutubeId = (url = "") => {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      return parsed.pathname.split("/").filter(Boolean)[0] || "";
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      return (
        parsed.searchParams.get("v") ||
        parsed.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1] ||
        ""
      );
    }
  } catch {
    return "";
  }

  return "";
};

const getYoutubeThumbnail = (url) => {
  const id = getYoutubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : "";
};

export default function AdminVideoFeedbacks() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await API.get("/api/video-feedbacks?all=true");
      setItems(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        navigate("/admin/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to load customer video feedbacks."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (!localStorage.getItem("adminToken")) {
      navigate("/admin/login");
      return;
    }

    load();
  }, [load, navigate]);

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const startNew = () => {
    setEditing("new");
    setForm({ ...empty });
    setError("");
    setSuccess("");
  };

  const startEdit = (item) => {
    setEditing(item._id);
    setForm({
      ...empty,
      ...item,
      rating: Number(item.rating) || 5,
      order: Number(item.order) || 0,
    });
    setError("");
    setSuccess("");
  };

  const cancel = () => {
    setEditing(null);
    setForm({ ...empty });
    setError("");
  };

  const validateForm = () => {
    if (!form.title.trim()) return "Please enter a video title.";
    if (!form.customerName.trim()) return "Please enter the customer name.";
    if (!form.videoUrl.trim()) return "Please provide a video URL or upload a video.";

    if (form.sourceType === "youtube" && !getYoutubeId(form.videoUrl)) {
      return "Please enter a valid YouTube video URL.";
    }

    if (form.sourceType === "cloudinary" && !/^https?:\/\//i.test(form.videoUrl)) {
      return "Please upload a valid video.";
    }

    if (form.rating < 1 || form.rating > 5) {
      return "Rating must be between 1 and 5.";
    }

    return "";
  };

  const save = async () => {
    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        customerName: form.customerName.trim(),
        company: form.company.trim(),
        description: form.description.trim(),
        rating: Number(form.rating),
        order: Number(form.order),
      };

      if (editing === "new") {
        await API.post("/api/video-feedbacks", payload);
        setSuccess("Customer video feedback added successfully.");
      } else {
        await API.put(`/api/video-feedbacks/${editing}`, payload);
        setSuccess("Customer video feedback updated successfully.");
      }

      setEditing(null);
      setForm({ ...empty });
      await load();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save video feedback. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this video feedback?"
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      await API.delete(`/api/video-feedbacks/${id}`);
      setItems((current) => current.filter((item) => item._id !== id));
      setSuccess("Video feedback deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete video feedback."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const uploadVideo = async (file) => {
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      setError("Please select a valid video file.");
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      setError("Video size must not exceed 100MB.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    const fd = new FormData();
    fd.append("file", file);

    try {
      const { data } = await API.post("/api/upload/video", fd);

      if (!data?.url) {
        throw new Error("Upload response did not contain a video URL.");
      }

      setForm((current) => ({
        ...current,
        sourceType: "cloudinary",
        videoUrl: data.url,
      }));

      setSuccess("Video uploaded successfully.");
    } catch (err) {
      setError(
        "Video upload failed: " +
        (err.response?.data?.message || err.message)
      );
    } finally {
      setUploading(false);
    }
  };

  const uploadThumb = async (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Thumbnail size must not exceed 5MB.");
      return;
    }

    setUploadingThumb(true);
    setError("");

    const fd = new FormData();
    fd.append("file", file);

    try {
      const { data } = await API.post("/api/upload/image", fd);

      if (!data?.url) {
        throw new Error("Upload response did not contain an image URL.");
      }

      updateField("thumbnail", data.url);
      setSuccess("Thumbnail uploaded successfully.");
    } catch (err) {
      setError(
        "Thumbnail upload failed: " +
        (err.response?.data?.message || err.message)
      );
    } finally {
      setUploadingThumb(false);
    }
  };

  const filteredItems = items.filter((item) => {
    const term = search.toLowerCase();

    const matchesSearch =
      item.title?.toLowerCase().includes(term) ||
      item.customerName?.toLowerCase().includes(term) ||
      item.company?.toLowerCase().includes(term);

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && item.isActive) ||
      (filter === "hidden" && !item.isActive);

    return matchesSearch && matchesFilter;
  });

  const activeCount = items.filter((item) => item.isActive).length;
  const hiddenCount = items.length - activeCount;

  const thumbnailPreview =
    form.thumbnail ||
    (form.sourceType === "youtube"
      ? getYoutubeThumbnail(form.videoUrl)
      : "");

  return (
    <div className="admin-video-page">
      <Seo
        title="Manage Customer Video Feedbacks"
        description="Manage customer video testimonials and feedback."
        robots="noindex, nofollow"
      />

      <div className="admin-video-container">

        {/* Header */}
        <header className="admin-video-header">
          <div>
            <span className="admin-video-eyebrow">
              ADMINISTRATION / TESTIMONIALS
            </span>
            <h1>Customer Video Feedbacks</h1>
            <p>
              Manage customer experiences and showcase their video testimonials.
            </p>
          </div>

          <div className="admin-video-header-actions">
            <Link to="/admin" className="admin-video-btn admin-video-btn-light">
              <span>←</span> Dashboard
            </Link>

            <button
              type="button"
              className="admin-video-btn admin-video-btn-primary"
              onClick={startNew}
            >
              + Add New Video
            </button>
          </div>
        </header>

        {/* Alerts */}
        {error && (
          <div className="admin-video-alert admin-video-alert-error" role="alert">
            <span>{error}</span>
            <button type="button" onClick={() => setError("")}>×</button>
          </div>
        )}

        {success && (
          <div className="admin-video-alert admin-video-alert-success" role="status">
            <span>{success}</span>
            <button type="button" onClick={() => setSuccess("")}>×</button>
          </div>
        )}

        {/* Statistics */}
        <section className="admin-video-stats">
          <div className="admin-video-stat-card">
            <div className="admin-video-stat-icon purple">▶</div>
            <div>
              <span>Total Videos</span>
              <strong>{items.length}</strong>
            </div>
          </div>

          <div className="admin-video-stat-card">
            <div className="admin-video-stat-icon green">✓</div>
            <div>
              <span>Active Videos</span>
              <strong>{activeCount}</strong>
            </div>
          </div>

          <div className="admin-video-stat-card">
            <div className="admin-video-stat-icon orange">◷</div>
            <div>
              <span>Hidden Videos</span>
              <strong>{hiddenCount}</strong>
            </div>
          </div>
        </section>

        {/* Create / Edit form */}
        {editing !== null && (
          <section className="admin-video-editor">
            <div className="admin-video-editor-header">
              <div>
                <span className="admin-video-eyebrow">VIDEO INFORMATION</span>
                <h2>
                  {editing === "new"
                    ? "Add Customer Video"
                    : "Edit Customer Video"}
                </h2>
              </div>

              <button
                type="button"
                className="admin-video-close"
                onClick={cancel}
                aria-label="Close editor"
              >
                ×
              </button>
            </div>

            <div className="admin-video-form-grid">

              <div className="admin-video-field admin-video-full">
                <label htmlFor="video-source">Video Source *</label>
                <select
                  id="video-source"
                  value={form.sourceType}
                  onChange={(e) => {
                    updateField("sourceType", e.target.value);
                    updateField("videoUrl", "");
                  }}
                >
                  <option value="youtube">YouTube Video URL</option>
                  <option value="cloudinary">Upload Video to Cloudinary</option>
                </select>
              </div>

              {form.sourceType === "youtube" ? (
                <div className="admin-video-field admin-video-full">
                  <label htmlFor="video-url">YouTube Video URL *</label>
                  <input
                    id="video-url"
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={form.videoUrl}
                    onChange={(e) => updateField("videoUrl", e.target.value)}
                  />
                  <small>Paste the public or unlisted YouTube video URL.</small>
                </div>
              ) : (
                <div className="admin-video-field admin-video-full">
                  <label htmlFor="video-file">
                    Upload Video (MP4, WebM — maximum 100MB)
                  </label>

                  <input
                    id="video-file"
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    disabled={uploading}
                    onChange={(e) => {
                      uploadVideo(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />

                  {uploading && (
                    <div className="admin-video-upload-status">
                      <span className="admin-video-spinner" />
                      Uploading video to Cloudinary...
                    </div>
                  )}

                  {form.videoUrl && !uploading && (
                    <div className="admin-video-preview">
                      <video src={form.videoUrl} controls preload="metadata" />
                      <span>Video uploaded successfully</span>
                    </div>
                  )}
                </div>
              )}

              <div className="admin-video-field admin-video-full">
                <label htmlFor="video-thumbnail">
                  Thumbnail Image (Optional)
                </label>

                {thumbnailPreview && (
                  <div className="admin-video-thumbnail-preview">
                    <img src={thumbnailPreview} alt="Video thumbnail preview" />
                    {form.thumbnail && (
                      <button
                        type="button"
                        onClick={() => updateField("thumbnail", "")}
                      >
                        Remove custom thumbnail
                      </button>
                    )}
                  </div>
                )}

                <input
                  id="video-thumbnail"
                  type="file"
                  accept="image/*"
                  disabled={uploadingThumb}
                  onChange={(e) => {
                    uploadThumb(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />

                {uploadingThumb && (
                  <small>Uploading thumbnail...</small>
                )}
              </div>

              <div className="admin-video-field admin-video-full">
                <label htmlFor="video-title">Video Title *</label>
                <input
                  id="video-title"
                  type="text"
                  placeholder="Example: Amazing experience with Akash Digital Agency"
                  value={form.title}
                  maxLength={150}
                  onChange={(e) => updateField("title", e.target.value)}
                />
              </div>

              <div className="admin-video-field">
                <label htmlFor="customer-name">Customer Name *</label>
                <input
                  id="customer-name"
                  type="text"
                  placeholder="Customer name"
                  value={form.customerName}
                  maxLength={100}
                  onChange={(e) => updateField("customerName", e.target.value)}
                />
              </div>

              <div className="admin-video-field">
                <label htmlFor="customer-company">Company / Business</label>
                <input
                  id="customer-company"
                  type="text"
                  placeholder="Company name"
                  value={form.company}
                  maxLength={150}
                  onChange={(e) => updateField("company", e.target.value)}
                />
              </div>

              <div className="admin-video-field admin-video-full">
                <label htmlFor="video-description">Customer Feedback</label>
                <textarea
                  id="video-description"
                  rows={4}
                  placeholder="Write a short description of the customer's experience..."
                  value={form.description}
                  maxLength={1500}
                  onChange={(e) => updateField("description", e.target.value)}
                />
              </div>

              <div className="admin-video-field">
                <label htmlFor="video-rating">Customer Rating</label>
                <select
                  id="video-rating"
                  value={form.rating}
                  onChange={(e) => updateField("rating", Number(e.target.value))}
                >
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>
                      {rating} / 5 Stars
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-video-field">
                <label htmlFor="video-order">Display Order</label>
                <input
                  id="video-order"
                  type="number"
                  min="0"
                  value={form.order}
                  onChange={(e) => updateField("order", Number(e.target.value))}
                />
              </div>

              <div className="admin-video-field admin-video-full">
                <label className="admin-video-checkbox">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => updateField("isActive", e.target.checked)}
                  />
                  <span>
                    <strong>Publish this video</strong>
                    <small>Active videos can appear on the public website.</small>
                  </span>
                </label>
              </div>
            </div>

            <div className="admin-video-form-actions">
              <button
                type="button"
                className="admin-video-btn admin-video-btn-primary"
                onClick={save}
                disabled={saving || uploading || uploadingThumb}
              >
                {saving ? "Saving..." : editing === "new" ? "Save Video" : "Update Video"}
              </button>

              <button
                type="button"
                className="admin-video-btn admin-video-btn-light"
                onClick={cancel}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </section>
        )}

        {/* Search and filters */}
        <section className="admin-video-toolbar">
          <div className="admin-video-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search by title, customer or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="admin-video-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Filter videos"
          >
            <option value="all">All Videos</option>
            <option value="active">Active Videos</option>
            <option value="hidden">Hidden Videos</option>
          </select>
        </section>

        {/* Video listing */}
        <section className="admin-video-list-section">
          <div className="admin-video-list-heading">
            <div>
              <h2>All Customer Videos</h2>
              <p>Manage the videos displayed on your website.</p>
            </div>

            <span>{filteredItems.length} videos</span>
          </div>

          {loading ? (
            <div className="admin-video-loading">
              <span className="admin-video-spinner" />
              Loading customer videos...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="admin-video-empty">
              <div className="admin-video-empty-icon">▶</div>
              <h3>No customer videos found</h3>
              <p>
                {items.length === 0
                  ? "Start by adding your first customer video feedback."
                  : "Try changing your search or filter."}
              </p>

              {items.length === 0 && (
                <button
                  type="button"
                  className="admin-video-btn admin-video-btn-primary"
                  onClick={startNew}
                >
                  + Add First Video
                </button>
              )}
            </div>
          ) : (
            <div className="admin-video-grid">
              {filteredItems.map((video) => {
                const thumbnail =
                  video.thumbnail ||
                  (video.sourceType === "youtube"
                    ? getYoutubeThumbnail(video.videoUrl)
                    : "");

                return (
                  <article className="admin-video-card" key={video._id}>
                    <div className="admin-video-card-media">
                      {thumbnail ? (
                        <img src={thumbnail} alt={video.title} loading="lazy" />
                      ) : (
                        <div className="admin-video-card-placeholder">▶</div>
                      )}

                      <span className="admin-video-type">
                        {video.sourceType === "youtube"
                          ? "YouTube"
                          : "Cloudinary"}
                      </span>

                      <span
                        className={`admin-video-status ${
                          video.isActive ? "is-active" : "is-hidden"
                        }`}
                      >
                        {video.isActive ? "Active" : "Hidden"}
                      </span>
                    </div>

                    <div className="admin-video-card-content">
                      <h3>{video.title}</h3>

                      <p className="admin-video-customer">
                        {video.customerName}
                        {video.company ? ` · ${video.company}` : ""}
                      </p>

                      <p className="admin-video-description">
                        {video.description || "No feedback description added."}
                      </p>

                      <div className="admin-video-card-meta">
                        <span>{"★".repeat(Math.max(0, Math.min(5, Number(video.rating) || 0)))}</span>
                        <small>Display order: {video.order ?? 0}</small>
                      </div>

                      <div className="admin-video-card-actions">
                        <button
                          type="button"
                          className="admin-video-btn admin-video-btn-edit"
                          onClick={() => startEdit(video)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="admin-video-btn admin-video-btn-delete"
                          onClick={() => remove(video._id)}
                          disabled={deletingId === video._id}
                        >
                          {deletingId === video._id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
