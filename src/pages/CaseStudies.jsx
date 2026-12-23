
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import API from "../api";
import Seo from "../components/Seo";
import "./CaseStudies.css";

export default function CaseStudies() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadCaseStudies = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await API.get("/api/case-studies");

        if (!active) return;

        setItems(Array.isArray(data) ? data : []);
      } catch {
        if (active) {
          setError(
            "Unable to load case studies right now. Please try again later."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadCaseStudies();

    return () => {
      active = false;
    };
  }, []);

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      const orderA = Number(a.order ?? 0);
      const orderB = Number(b.order ?? 0);

      return orderA - orderB;
    });
  }, [items]);

  const featuredItem = sortedItems[0];
  const remainingItems = sortedItems.slice(1);

  return (
    <main className="agency-cases-page">
      <Seo
        title="Case Studies | Digital Marketing Results — Akash Digital Agency"
        description="Explore projects and case studies from Akash Digital Agency. Discover our approach to digital marketing, brand promotion and business growth."
        keywords="digital marketing case studies, brand growth, social media marketing projects, digital agency portfolio"
      />

      {/* Hero Section */}
      <section className="agency-cases-hero">
        <div className="agency-cases-hero-content">
          <span className="agency-cases-eyebrow">
            OUR WORK • OUR APPROACH • OUR IMPACT
          </span>

          <h1>
            Ideas into action.
            <br />
            <span>Strategy into impact.</span>
          </h1>

          <p>
            Explore selected projects and discover how creative thinking,
            strategic planning and digital execution come together to help
            brands move forward.
          </p>

          <a href="#case-studies-list" className="agency-cases-hero-link">
            Explore our work <span>↓</span>
          </a>
        </div>

        <div className="agency-cases-decoration agency-cases-decoration-one" />
        <div className="agency-cases-decoration agency-cases-decoration-two" />
      </section>

      <div className="agency-cases-container">
        {/* Projects Section */}
        <section className="agency-cases-section" id="case-studies-list">
          <div className="agency-cases-section-heading">
            <div>
              <span className="agency-cases-section-label">
                SELECTED PROJECTS
              </span>

              <h2>Our Case Studies</h2>

              <p>
                A closer look at the projects, ideas and strategies behind our
                work.
              </p>
            </div>

            {!loading && (
              <span className="agency-cases-count">
                {items.length} {items.length === 1 ? "Project" : "Projects"}
              </span>
            )}
          </div>

          {/* Loading */}
          {loading && (
            <div className="agency-cases-grid">
              {Array.from({ length: 6 }).map((_, index) => (
                <div className="agency-cases-skeleton" key={index}>
                  <div className="agency-cases-skeleton-image" />
                  <div className="agency-cases-skeleton-line short" />
                  <div className="agency-cases-skeleton-line" />
                  <div className="agency-cases-skeleton-line medium" />
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="agency-cases-message" role="alert">
              <span>⚠️</span>
              <p>{error}</p>
            </div>
          )}

          {/* Featured Case Study */}
          {!loading && !error && featuredItem && (
            <>
              <article className="agency-cases-featured">
                <Link
                  to={`/case-studies/${featuredItem.slug}`}
                  className="agency-cases-featured-image"
                  aria-label={`View ${featuredItem.title}`}
                >
                  {featuredItem.coverImage ? (
                    <img
                      src={featuredItem.coverImage}
                      alt={featuredItem.title}
                    />
                  ) : (
                    <div className="agency-cases-image-placeholder">
                      <span>✦</span>
                    </div>
                  )}

                  <span className="agency-cases-featured-badge">
                    FEATURED PROJECT
                  </span>
                </Link>

                <div className="agency-cases-featured-content">
                  <div className="agency-cases-meta">
                    <span className="agency-cases-industry">
                      {featuredItem.industry || "Digital Project"}
                    </span>

                    {featuredItem.client && (
                      <span>Client: {featuredItem.client}</span>
                    )}
                  </div>

                  <h3>
                    <Link to={`/case-studies/${featuredItem.slug}`}>
                      {featuredItem.title}
                    </Link>
                  </h3>

                  <p>
                    {featuredItem.challenge ||
                      featuredItem.solution ||
                      "Discover the strategy and execution behind this project."}
                  </p>

                  <div className="agency-cases-featured-footer">
                    <span>Akash Digital Agency</span>

                    <Link
                      to={`/case-studies/${featuredItem.slug}`}
                      className="agency-cases-read-link"
                    >
                      View Case Study <span>→</span>
                    </Link>
                  </div>
                </div>
              </article>

              {/* Other Projects */}
              {remainingItems.length > 0 && (
                <div className="agency-cases-grid">
                  {remainingItems.map((item) => (
                    <article
                      className="agency-cases-card"
                      key={item._id}
                    >
                      <Link
                        to={`/case-studies/${item.slug}`}
                        className="agency-cases-card-image"
                        aria-label={`View ${item.title}`}
                      >
                        {item.coverImage ? (
                          <img src={item.coverImage} alt={item.title} />
                        ) : (
                          <div className="agency-cases-image-placeholder">
                            <span>✦</span>
                          </div>
                        )}
                      </Link>

                      <div className="agency-cases-card-content">
                        <div className="agency-cases-meta">
                          <span className="agency-cases-industry">
                            {item.industry || "Digital Project"}
                          </span>
                        </div>

                        <h3>
                          <Link to={`/case-studies/${item.slug}`}>
                            {item.title}
                          </Link>
                        </h3>

                        {item.client && (
                          <span className="agency-cases-client">
                            Client: {item.client}
                          </span>
                        )}

                        <p>
                          {item.challenge ||
                            item.solution ||
                            "Explore the project and discover our approach."}
                        </p>

                        <div className="agency-cases-card-footer">
                          <Link
                            to={`/case-studies/${item.slug}`}
                            className="agency-cases-read-link"
                          >
                            View Project <span>→</span>
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Empty State */}
          {!loading && !error && items.length === 0 && (
            <div className="agency-cases-empty">
              <div className="agency-cases-empty-icon">📂</div>

              <h3>Projects coming soon</h3>

              <p>
                We're preparing our project showcases. Check back soon to
                explore our latest work and case studies.
              </p>

              <Link to="/contact" className="agency-cases-empty-link">
                Start a Project With Us <span>→</span>
              </Link>
            </div>
          )}
        </section>

        {/* CTA */}
        <section className="agency-cases-cta">
          <div>
            <span>HAVE A PROJECT IN MIND?</span>

            <h2>Let's create something meaningful.</h2>

            <p>
              Tell us about your business goals. Let's explore how digital
              strategy and creative execution can help.
            </p>
          </div>

          <Link to="/contact" className="agency-cases-cta-button">
            Discuss Your Project <span>→</span>
          </Link>
        </section>
      </div>
    </main>
  );
}
