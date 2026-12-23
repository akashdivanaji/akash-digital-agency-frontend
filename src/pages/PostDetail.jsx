
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import API from "../api";
import Seo from "../components/Seo";
import "./PostDetail.css";

function stripHtml(html = "") {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

// Allow common formatting tags while removing scripts, event handlers,
// unsafe URLs, embedded documents and other potentially dangerous markup.
function sanitizeHtml(html = "") {
  if (typeof window === "undefined") return "";

  const template = document.createElement("template");
  template.innerHTML = html;

  const allowedTags = new Set([
    "P", "BR", "H2", "H3", "H4",
    "STRONG", "B", "EM", "I", "U",
    "UL", "OL", "LI", "BLOCKQUOTE",
    "A", "HR", "PRE", "CODE"
  ]);

  const allowedAttributes = {
    A: ["href", "title", "target", "rel"]
  };

  const cleanNode = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.COMMENT_NODE) {
        child.remove();
        return;
      }

      if (child.nodeType !== Node.ELEMENT_NODE) return;

      if (!allowedTags.has(child.tagName)) {
        if (["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "SVG", "MATH"].includes(child.tagName)) {
          child.remove();
          return;
        }

        const parent = child.parentNode;
        while (child.firstChild) {
          parent.insertBefore(child.firstChild, child);
        }
        child.remove();
        return;
      }

      const allowed = allowedAttributes[child.tagName] || [];

      [...child.attributes].forEach((attribute) => {
        if (!allowed.includes(attribute.name.toLowerCase())) {
          child.removeAttribute(attribute.name);
        }
      });

      if (child.tagName === "A") {
        const href = child.getAttribute("href") || "";

        try {
          const parsed = new URL(href, window.location.origin);

          if (!["http:", "https:", "mailto:", "tel:"].includes(parsed.protocol)) {
            child.removeAttribute("href");
          }
        } catch {
          child.removeAttribute("href");
        }

        if (child.getAttribute("target") === "_blank") {
          child.setAttribute("rel", "noopener noreferrer");
        } else {
          child.removeAttribute("target");
          child.removeAttribute("rel");
        }
      }

      cleanNode(child);
    });
  };

  cleanNode(template.content);
  return template.innerHTML;
}

function formatDate(date) {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function PostDetail() {
  const { slug } = useParams();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadPost = async () => {
      setLoading(true);
      setError("");
      setPost(null);

      try {
        const response = await API.get(
          `/api/posts/${encodeURIComponent(slug)}`
        );

        if (!active) return;

        setPost(response.data);
      } catch (err) {
        if (!active) return;

        setError(
          err.response?.status === 404
            ? "This article could not be found. It may have been removed or unpublished."
            : "Unable to load this article. Please try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPost();

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="agency-post-detail-page">
        <div className="agency-post-detail-container">
          <div className="agency-post-loading">
            <div className="agency-post-loading-image" />
            <div className="agency-post-loading-line" />
            <div className="agency-post-loading-line short" />
            <p>Loading article...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="agency-post-detail-page">
        <Seo
          title="Article Not Found | Akash Digital Agency"
          description="The requested article could not be found."
          robots="noindex, nofollow"
        />

        <div className="agency-post-detail-container">
          <div className="agency-post-error">
            <span>404</span>
            <h1>Article not found</h1>
            <p>{error || "This article is not available."}</p>

            <Link to="/blog" className="agency-post-back-button">
              ← Back to Blog
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const description =
    post.excerpt ||
    stripHtml(post.content).slice(0, 155) ||
    "Read the latest insights from Akash Digital Agency.";

  const tags = Array.isArray(post.tags) ? post.tags : [];
  const contentHtml = sanitizeHtml(post.content || "");
  const publishedDate = formatDate(post.createdAt);

  return (
    <main className="agency-post-detail-page">
      <Seo
        title={`${post.title} | Akash Digital Agency`}
        description={description}
        keywords={tags.join(", ") || post.title}
        image={post.coverImage}
        type="article"
      />

      {/* Article Header */}
      <section className="agency-post-detail-hero">
        <div className="agency-post-detail-container">
          <nav className="agency-post-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/blog">Blog</Link>
            <span>/</span>
            <span className="agency-post-breadcrumb-current">
              Article
            </span>
          </nav>

          <div className="agency-post-detail-heading">
            <span className="agency-post-detail-label">
              INSIGHTS & IDEAS
            </span>

            <h1>{post.title}</h1>

            {post.excerpt && (
              <p className="agency-post-detail-excerpt">
                {post.excerpt}
              </p>
            )}

            <div className="agency-post-meta">
              {post.author && (
                <span>
                  <span className="agency-post-meta-icon">✍</span>
                  {post.author}
                </span>
              )}

              {publishedDate && (
                <span>
                  <span className="agency-post-meta-icon">◷</span>
                  {publishedDate}
                </span>
              )}

              {tags.length > 0 && (
                <span>
                  <span className="agency-post-meta-icon">#</span>
                  {tags.length} {tags.length === 1 ? "Topic" : "Topics"}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="agency-post-detail-container">
        {/* Cover Image */}
        {post.coverImage && (
          <div className="agency-post-cover">
            <img
              src={post.coverImage}
              alt={post.title}
              loading="eager"
              fetchPriority="high"
            />
          </div>
        )}

        {/* Article Body */}
        <div className="agency-post-content-layout">
          <article className="agency-post-article">
            <div
              className="agency-post-content"
              dangerouslySetInnerHTML={{ __html: contentHtml }}
            />

            {tags.length > 0 && (
              <div className="agency-post-tags">
                <strong>Topics:</strong>

                <div>
                  {tags.map((tag, index) => (
                    <span key={`${tag}-${index}`}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="agency-post-article-footer">
              <Link to="/blog" className="agency-post-back-link">
                ← Back to all articles
              </Link>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="agency-post-sidebar">
            <div className="agency-post-sidebar-card">
              <span>AKASH DIGITAL AGENCY</span>

              <h3>Ready to grow your brand?</h3>

              <p>
                Let's discuss your business goals and create a digital
                strategy that works for you.
              </p>

              <Link to="/contact">
                Let's Talk <span>→</span>
              </Link>
            </div>

            <div className="agency-post-sidebar-note">
              <span>✦</span>
              <p>
                Ideas become powerful when they are put into action.
                Keep learning, keep growing.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
