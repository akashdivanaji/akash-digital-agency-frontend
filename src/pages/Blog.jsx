
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import API from "../api";
import Seo from "../components/Seo";
import "./Blog.css";

function formatDate(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getCategory(post) {
  if (Array.isArray(post.tags) && post.tags.length > 0) {
    return post.tags[0];
  }

  return "Digital Marketing";
}

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadPosts = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await API.get("/api/posts");

        if (!active) return;

        setPosts(Array.isArray(data) ? data : []);
      } catch {
        if (active) {
          setError("Unable to load blog posts right now. Please try again later.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPosts();

    return () => {
      active = false;
    };
  }, []);

  const sortedPosts = useMemo(() => {
    return [...posts].sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();

      return dateB - dateA;
    });
  }, [posts]);

  const featuredPost = sortedPosts[0];
  const remainingPosts = sortedPosts.slice(1);

  return (
    <main className="agency-blog-page">
      <Seo
        title="Blog | Digital Marketing Insights — Akash Digital Agency"
        description="Explore digital marketing tips, social media strategies, branding guides and practical insights from Akash Digital Agency."
        keywords="digital marketing blog, social media tips, SEO insights, branding, content marketing"
      />

      {/* Hero */}
      <section className="agency-blog-hero">
        <div className="agency-blog-hero-content">
          <span className="agency-blog-eyebrow">
            INSIGHTS • IDEAS • STRATEGIES
          </span>

          <h1>
            Ideas that inspire.
            <br />
            <span>Insights that grow.</span>
          </h1>

          <p>
            Explore practical tips, creative ideas and digital marketing
            insights to help your business build a stronger online presence.
          </p>

          <a href="#blog-articles" className="agency-blog-hero-link">
            Explore articles <span>↓</span>
          </a>
        </div>

        <div className="agency-blog-hero-decoration agency-blog-decoration-one" />
        <div className="agency-blog-hero-decoration agency-blog-decoration-two" />
      </section>

      <div className="agency-blog-container">
        {/* Section Heading */}
        <section className="agency-blog-section" id="blog-articles">
          <div className="agency-blog-section-heading">
            <div>
              <span className="agency-blog-section-label">OUR BLOG</span>
              <h2>Latest Articles</h2>
              <p>
                Knowledge, creativity and strategies for your digital growth.
              </p>
            </div>

            {!loading && (
              <span className="agency-blog-count">
                {posts.length} {posts.length === 1 ? "Article" : "Articles"}
              </span>
            )}
          </div>

          {loading && (
            <div className="agency-blog-grid">
              {Array.from({ length: 6 }).map((_, index) => (
                <div className="agency-blog-skeleton-card" key={index}>
                  <div className="agency-blog-skeleton-image" />
                  <div className="agency-blog-skeleton-line short" />
                  <div className="agency-blog-skeleton-line" />
                  <div className="agency-blog-skeleton-line medium" />
                  <div className="agency-blog-skeleton-line small" />
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="agency-blog-message agency-blog-error">
              <span>⚠️</span>
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && featuredPost && (
            <>
              {/* Featured Article */}
              <article className="agency-blog-featured">
                <Link
                  to={`/blog/${featuredPost.slug}`}
                  className="agency-blog-featured-image"
                  aria-label={`Read ${featuredPost.title}`}
                >
                  {featuredPost.coverImage ? (
                    <img
                      src={featuredPost.coverImage}
                      alt={featuredPost.title}
                    />
                  ) : (
                    <div className="agency-blog-image-placeholder">
                      <span>✦</span>
                    </div>
                  )}

                  <span className="agency-blog-featured-badge">
                    FEATURED ARTICLE
                  </span>
                </Link>

                <div className="agency-blog-featured-content">
                  <div className="agency-blog-meta">
                    <span className="agency-blog-category">
                      {getCategory(featuredPost)}
                    </span>

                    {featuredPost.createdAt && (
                      <span>{formatDate(featuredPost.createdAt)}</span>
                    )}
                  </div>

                  <h3>
                    <Link to={`/blog/${featuredPost.slug}`}>
                      {featuredPost.title}
                    </Link>
                  </h3>

                  <p>
                    {featuredPost.excerpt ||
                      "Discover useful ideas and insights in this article."}
                  </p>

                  <div className="agency-blog-featured-footer">
                    <span>
                      {featuredPost.author || "Akash Digital Agency"}
                    </span>

                    <Link
                      to={`/blog/${featuredPost.slug}`}
                      className="agency-blog-read-link"
                    >
                      Read Article <span>→</span>
                    </Link>
                  </div>
                </div>
              </article>

              {/* Remaining Articles */}
              {remainingPosts.length > 0 && (
                <div className="agency-blog-grid">
                  {remainingPosts.map((post) => (
                    <article
                      className="agency-blog-card"
                      key={post._id}
                    >
                      <Link
                        to={`/blog/${post.slug}`}
                        className="agency-blog-card-image"
                        aria-label={`Read ${post.title}`}
                      >
                        {post.coverImage ? (
                          <img src={post.coverImage} alt={post.title} />
                        ) : (
                          <div className="agency-blog-image-placeholder">
                            <span>✦</span>
                          </div>
                        )}
                      </Link>

                      <div className="agency-blog-card-content">
                        <div className="agency-blog-meta">
                          <span className="agency-blog-category">
                            {getCategory(post)}
                          </span>

                          {post.createdAt && (
                            <span>{formatDate(post.createdAt)}</span>
                          )}
                        </div>

                        <h3>
                          <Link to={`/blog/${post.slug}`}>
                            {post.title}
                          </Link>
                        </h3>

                        <p>
                          {post.excerpt ||
                            "Explore this article for more information and insights."}
                        </p>

                        <div className="agency-blog-card-footer">
                          <span>
                            {post.author || "Akash Digital Agency"}
                          </span>

                          <Link
                            to={`/blog/${post.slug}`}
                            className="agency-blog-read-link"
                          >
                            Read More <span>→</span>
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {!loading && !error && posts.length === 0 && (
            <div className="agency-blog-empty">
              <div className="agency-blog-empty-icon">✍️</div>
              <h3>Articles coming soon</h3>
              <p>
                We're preparing useful insights and ideas for you. Check back
                soon for our latest articles.
              </p>
              <Link to="/contact" className="agency-blog-empty-link">
                Talk to Our Team <span>→</span>
              </Link>
            </div>
          )}
        </section>

        {/* CTA */}
        <section className="agency-blog-cta">
          <div>
            <span>LET'S GROW TOGETHER</span>
            <h2>Ready to grow your brand online?</h2>
            <p>
              Let's build a digital strategy that moves your business forward.
            </p>
          </div>

          <Link to="/contact" className="agency-blog-cta-button">
            Contact Us <span>→</span>
          </Link>
        </section>
      </div>
    </main>
  );
}
