
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import API from "../api";
import Seo from "../components/Seo";
import "./Services.css";

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    const loadServices = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await API.get("/api/services");

        if (!active) return;

        if (!Array.isArray(response.data)) {
          throw new Error("Invalid services response.");
        }

        setServices(response.data);
      } catch (err) {
        if (!active) return;

        setError(
          err.response?.data?.message ||
          "Unable to load our services. Please try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadServices();

    return () => {
      active = false;
    };
  }, []);

  const orderedServices = [...services].sort(
    (a, b) => Number(a.order || 0) - Number(b.order || 0)
  );

  return (
    <main className="agency-services-page">
      <Seo
        title="Our Services | Social Media, Brand Promotion & Digital Marketing"
        description="Explore Akash Digital Agency services including social media management, brand promotion, SEO, content marketing and paid advertising."
        keywords="social media management, brand promotion, SEO services, digital marketing services"
      />

      {/* Hero */}
      <section className="agency-services-hero">
        <div className="agency-services-hero-content">
          <span className="agency-services-eyebrow">
            WHAT WE DO
          </span>

          <h1>
            Digital solutions.
            <br />
            <span>Real business growth.</span>
          </h1>

          <p>
            We help brands build a stronger digital presence through
            creative strategies, engaging content and result-focused
            digital marketing services.
          </p>

          <div className="agency-services-hero-actions">
            <a href="#all-services" className="agency-services-primary-button">
              Explore Our Services <span>↓</span>
            </a>

            <Link to="/contact" className="agency-services-secondary-link">
              Talk to Our Team →
            </Link>
          </div>
        </div>

        <div className="agency-services-hero-decoration one" />
        <div className="agency-services-hero-decoration two" />
      </section>

      <div className="agency-services-container">
        {/* Introduction */}
        <section className="agency-services-intro" id="all-services">
          <div>
            <span className="agency-services-section-label">
              OUR EXPERTISE
            </span>

            <h2>Services designed around your growth.</h2>

            <p>
              Explore our services and discover how we can help your
              business connect with the right audience.
            </p>
          </div>

          <div className="agency-services-count">
            <strong>{services.length.toString().padStart(2, "0")}</strong>
            <span>Available Services</span>
          </div>
        </section>

        {/* Loading */}
        {loading && (
          <div className="agency-services-grid">
            {[1, 2, 3].map((item) => (
              <div className="agency-services-skeleton" key={item}>
                <div className="agency-services-skeleton-image" />
                <div className="agency-services-skeleton-line" />
                <div className="agency-services-skeleton-line short" />
                <div className="agency-services-skeleton-button" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="agency-services-message error">
            <span>!</span>
            <h3>Services couldn't be loaded</h3>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Services Grid */}
        {!loading && !error && orderedServices.length > 0 && (
          <div className="agency-services-grid">
            {orderedServices.map((service, index) => {
              const features = Array.isArray(service.features)
                ? service.features
                : [];

              return (
                <article
                  className="agency-services-card"
                  key={service._id}
                >
                  <Link
                    to={`/services/${encodeURIComponent(service.slug)}`}
                    className="agency-services-card-image"
                    aria-label={`View ${service.title} details`}
                  >
                    {service.image ? (
                      <img
                        src={service.image}
                        alt={service.title}
                        loading="lazy"
                      />
                    ) : (
                      <div className="agency-services-image-placeholder">
                        <span>✦</span>
                      </div>
                    )}

                    <span className="agency-services-card-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="agency-services-image-arrow">
                      ↗
                    </span>
                  </Link>

                  <div className="agency-services-card-content">
                    <span className="agency-services-card-label">
                      OUR SERVICE
                    </span>

                    <h3>{service.title}</h3>

                    <p>
                      {service.shortDescription ||
                        "Discover how this service can support your business growth."}
                    </p>

                    {features.length > 0 && (
                      <div className="agency-services-feature-preview">
                        {features.slice(0, 3).map((feature, featureIndex) => (
                          <span key={`${service._id}-${featureIndex}`}>
                            <span>✓</span>
                            {feature}
                          </span>
                        ))}

                        {features.length > 3 && (
                          <small>
                            +{features.length - 3} more included
                          </small>
                        )}
                      </div>
                    )}

                    <Link
                      to={`/services/${encodeURIComponent(service.slug)}`}
                      className="agency-services-details-link"
                    >
                      Explore Service <span>→</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && orderedServices.length === 0 && (
          <div className="agency-services-message">
            <span>✦</span>
            <h3>Our services are coming soon</h3>
            <p>
              We're preparing our digital solutions. Please check back soon.
            </p>
          </div>
        )}

        {/* Bottom CTA */}
        <section className="agency-services-cta">
          <div className="agency-services-cta-content">
            <span>HAVE A PROJECT IN MIND?</span>

            <h2>
              Let's create something great for your business.
            </h2>

            <p>
              Tell us what you're looking to achieve. We'll help you explore
              the right digital solutions for your brand.
            </p>

            <button
              type="button"
              onClick={() => navigate("/contact")}
            >
              Start a Conversation <span>→</span>
            </button>
          </div>

          <div className="agency-services-cta-decoration" />
        </section>
      </div>
    </main>
  );
}
