
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import API from "../../api";
import Seo from "../../components/Seo";
import "./AdminPosts.css";

const empty = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImage: "",
  tags: [],
  author: "Admin",
  published: false,
};

const createSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function AdminPosts() {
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
      const response = await API.get("/api/posts?all=true");

      if (!Array.isArray(response.data)) {
        throw new Error("Invalid blog posts response from server.");
      }

      setItems(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load blog posts."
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
    published: items.filter((item) => item.published).length,
    drafts: items.filter((item) => !item.published).length,
    tagged: items.filter(
      (item) => Array.isArray(item.tags) && item.tags.length > 0
    ).length,
  }), [items]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "published" && item.published) ||
        (filter === "draft" && !item.published);

      const searchableText = [
        item.title,
        item.slug,
        item.excerpt,
        item.content,
        item.author,
        ...(Array.isArray(item.tags) ? item.tags : []),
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
      tags: Array.isArray(item.tags) ? item.tags : [],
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

  const handleTagsChange = (value) => {
    updateField(
      "tags",
      value.split(",").map((tag) => tag.trim()).filter(Boolean)
    );
  };

  const save = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      setError("Please enter a blog post title.");
      return;
    }

    if (!form.slug.trim()) {
      setError("Please enter a valid post slug.");
      return;
    }

    if (!form.content.trim()) {
      setError("Please enter the blog post content.");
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
        excerpt: form.excerpt.trim(),
        content: form.content,
        author: form.author.trim() || "Admin",
        tags: form.tags,
      };

      if (editing === "new") {
        await API.post("/api/posts", payload);
        setSuccess("Blog post created successfully.");
      } else {
        await API.put(`/api/posts/${editing}`, payload);
        setSuccess("Blog post updated successfully.");
      }

      setEditing(null);
      setForm({ ...empty });
      setSlugManuallyEdited(false);

      await loadItems();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save blog post. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this blog post? This action cannot be undone."
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      await API.delete(`/api/posts/${id}`);

      setItems((previous) =>
        previous.filter((item) => item._id !== id)
      );

      setSuccess("Blog post deleted successfully.");

      if (editing === id) {
        cancel();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete blog post. Please try again."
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
      setError("Cover image must be 5 MB or less.");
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

      updateField("coverImage", data.url);
      setSuccess("Cover image uploaded successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Cover image upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="admin-posts-page">
      <Seo
        title="Manage Blog Posts | Admin"
        description="Create and manage website blog posts."
        robots="noindex, nofollow"
      />

      <div className="admin-posts-container">
        <header className="admin-posts-header">
          <div>
            <span className="admin-posts-eyebrow">
              CONTENT MANAGEMENT
            </span>
            <h1>Blog Posts</h1>
            <p>
              Create, edit and publish articles for your agency website.
            </p>
          </div>

          <div className="admin-posts-header-actions">
            <button
              type="button"
              className="admin-posts-refresh"
              onClick={loadItems}
              disabled={loading}
            >
              <span>↻</span> Refresh
            </button>

            <Link to="/admin" className="admin-posts-back">
              ← Back to Dashboard
            </Link>

            <button
              type="button"
              className="admin-posts-new-button"
              onClick={startNew}
            >
              + New Post
            </button>
          </div>
        </header>

        {error && (
          <div className="admin-posts-alert error">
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
          <div className="admin-posts-alert success">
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

        <section className="admin-posts-stats">
          <div className="admin-posts-stat-card">
            <div className="admin-posts-stat-icon total">▤</div>
            <div>
              <span>Total Posts</span>
              <strong>{stats.total}</strong>
              <small>All articles</small>
            </div>
          </div>

          <div className="admin-posts-stat-card">
            <div className="admin-posts-stat-icon published">✓</div>
            <div>
              <span>Published</span>
              <strong>{stats.published}</strong>
              <small>Publicly available</small>
            </div>
          </div>

          <div className="admin-posts-stat-card">
            <div className="admin-posts-stat-icon drafts">◷</div>
            <div>
              <span>Drafts</span>
              <strong>{stats.drafts}</strong>
              <small>Not yet published</small>
            </div>
          </div>

          <div className="admin-posts-stat-card">
            <div className="admin-posts-stat-icon tagged">#</div>
            <div>
              <span>Posts with Tags</span>
              <strong>{stats.tagged}</strong>
              <small>Articles with categories/tags</small>
            </div>
          </div>
        </section>

        {editing && (
          <section className="admin-posts-editor">
            <div className="admin-posts-editor-header">
              <div>
                <span className="admin-posts-eyebrow">
                  ARTICLE EDITOR
                </span>
                <h2>
                  {editing === "new" ? "Create New Post" : "Edit Blog Post"}
                </h2>
                <p>
                  Add your article details, cover image and content.
                </p>
              </div>

              <button
                type="button"
                className="admin-posts-close"
                onClick={cancel}
                aria-label="Close editor"
              >
                ×
              </button>
            </div>

            <form onSubmit={save}>
              <div className="admin-posts-form-grid">
                <div className="admin-posts-field full">
                  <label htmlFor="post-title">Post Title *</label>
                  <input
                    id="post-title"
                    type="text"
                    placeholder="Enter an engaging article title..."
                    value={form.title}
                    onChange={(event) =>
                      handleTitleChange(event.target.value)
                    }
                    required
                  />
                </div>

                <div className="admin-posts-field full">
                  <label htmlFor="post-slug">URL Slug *</label>
                  <input
                    id="post-slug"
                    type="text"
                    placeholder="your-article-url"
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

                <div className="admin-posts-field full">
                  <label htmlFor="post-excerpt">Short Excerpt</label>
                  <textarea
                    id="post-excerpt"
                    rows="3"
                    placeholder="Write a short summary that introduces your article..."
                    value={form.excerpt}
                    onChange={(event) =>
                      updateField("excerpt", event.target.value)
                    }
                  />
                  <small>
                    A concise description for blog cards and search previews.
                  </small>
                </div>

                <div className="admin-posts-field full">
                  <label htmlFor="post-content">Article Content *</label>
                  <textarea
                    id="post-content"
                    className="admin-posts-content-input"
                    rows="14"
                    placeholder="Write your complete blog article here. HTML is supported by your existing content field..."
                    value={form.content}
                    onChange={(event) =>
                      updateField("content", event.target.value)
                    }
                    required
                  />
                  <small>
                    Your existing content field is preserved. HTML content is
                    accepted by the editor, but only render trusted or sanitized
                    HTML on the public website.
                  </small>
                </div>

                <div className="admin-posts-field">
                  <label htmlFor="post-author">Author</label>
                  <input
                    id="post-author"
                    type="text"
                    placeholder="Admin"
                    value={form.author}
                    onChange={(event) =>
                      updateField("author", event.target.value)
                    }
                  />
                </div>

                <div className="admin-posts-field">
                  <label htmlFor="post-tags">Tags</label>
                  <input
                    id="post-tags"
                    type="text"
                    placeholder="Marketing, SEO, Technology"
                    value={form.tags.join(", ")}
                    onChange={(event) =>
                      handleTagsChange(event.target.value)
                    }
                  />
                  <small>Separate tags with commas.</small>
                </div>
              </div>

              <div className="admin-posts-form-section">
                <h3>Cover Image</h3>
                <p>
                  Choose an attractive image for your blog article.
                </p>

                <div className="admin-posts-image-upload">
                  <div className="admin-posts-image-preview">
                    {form.coverImage ? (
                      <img
                        src={form.coverImage}
                        alt="Blog cover preview"
                      />
                    ) : (
                      <div>
                        <span>▧</span>
                        <small>No cover image selected</small>
                      </div>
                    )}
                  </div>

                  <div className="admin-posts-image-controls">
                    <label
                      htmlFor="post-cover-image"
                      className={`admin-posts-upload-button ${
                        uploading ? "disabled" : ""
                      }`}
                    >
                      {uploading ? "Uploading..." : "↑ Upload Cover Image"}
                    </label>

                    <input
                      id="post-cover-image"
                      type="file"
                      accept="image/*"
                      disabled={uploading}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) upload(file);
                        event.target.value = "";
                      }}
                    />

                    <small>Image files up to 5 MB.</small>

                    {form.coverImage && (
                      <button
                        type="button"
                        className="admin-posts-remove-image"
                        onClick={() => updateField("coverImage", "")}
                      >
                        Remove Cover Image
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="admin-posts-form-footer">
                <label className="admin-posts-publish-toggle">
                  <input
                    type="checkbox"
                    checked={Boolean(form.published)}
                    onChange={(event) =>
                      updateField("published", event.target.checked)
                    }
                  />

                  <span className="admin-posts-toggle-track" />

                  <span>
                    <strong>Publish Article</strong>
                    <small>
                      Make this article available on your website.
                    </small>
                  </span>
                </label>

                <div className="admin-posts-form-actions">
                  <button
                    type="button"
                    className="admin-posts-cancel"
                    onClick={cancel}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="admin-posts-save"
                    disabled={saving || uploading}
                  >
                    {saving
                      ? "Saving..."
                      : editing === "new"
                        ? "Create Post"
                        : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>
          </section>
        )}

        <section className="admin-posts-list-section">
          <div className="admin-posts-list-heading">
            <div>
              <h2>All Blog Posts</h2>
              <p>Manage your published articles and saved drafts.</p>
            </div>

            <span>{filteredItems.length} posts</span>
          </div>

          <div className="admin-posts-toolbar">
            <div className="admin-posts-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search title, author, content or tags..."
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

            <div className="admin-posts-filters">
              {[
                { value: "all", label: "All Posts" },
                { value: "published", label: "Published" },
                { value: "draft", label: "Drafts" },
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
            <div className="admin-posts-state">
              <div className="admin-posts-loader" />
              <h3>Loading blog posts...</h3>
              <p>Please wait while we retrieve your articles.</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="admin-posts-state">
              <div className="admin-posts-empty-icon">▤</div>
              <h3>
                {items.length === 0
                  ? "No blog posts created yet"
                  : "No matching posts"}
              </h3>
              <p>
                {items.length === 0
                  ? "Create your first article to get started."
                  : "Try changing your search term or selected filter."}
              </p>

              {items.length === 0 ? (
                <button
                  type="button"
                  className="admin-posts-save"
                  onClick={startNew}
                >
                  + Create First Post
                </button>
              ) : (
                <button
                  type="button"
                  className="admin-posts-clear"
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
            <div className="admin-posts-grid">
              {filteredItems.map((item) => (
                <article className="admin-post-card" key={item._id}>
                  <div className="admin-post-image">
                    {item.coverImage ? (
                      <img
                        src={item.coverImage}
                        alt={item.title || "Blog cover"}
                      />
                    ) : (
                      <div className="admin-post-image-placeholder">
                        <span>▧</span>
                        <small>No cover image</small>
                      </div>
                    )}

                    <span
                      className={`admin-post-status ${
                        item.published ? "published" : "draft"
                      }`}
                    >
                      {item.published ? "● Published" : "○ Draft"}
                    </span>
                  </div>

                  <div className="admin-post-content">
                    <div className="admin-post-meta">
                      <span>{item.author || "Admin"}</span>
                      <small>{formatDate(item.updatedAt || item.createdAt)}</small>
                    </div>

                    <h3>{item.title || "Untitled Post"}</h3>

                    <p className="admin-post-excerpt">
                      {item.excerpt || "No excerpt added."}
                    </p>

                    {Array.isArray(item.tags) && item.tags.length > 0 && (
                      <div className="admin-post-tags">
                        {item.tags.slice(0, 4).map((tag, index) => (
                          <span key={`${item._id}-${index}`}>#{tag}</span>
                        ))}

                        {item.tags.length > 4 && (
                          <small>+{item.tags.length - 4}</small>
                        )}
                      </div>
                    )}

                    <div className="admin-post-actions">
                      <button
                        type="button"
                        className="admin-post-edit"
                        onClick={() => startEdit(item)}
                      >
                        Edit Post
                      </button>

                      <button
                        type="button"
                        className="admin-post-delete"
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
