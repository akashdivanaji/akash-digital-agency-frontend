
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import API from "../api";
import Seo from "../components/Seo";
import "./ServiceDetail.css";

export default function ServiceDetail() {
  const { slug } = useParams();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadService = async () => {
      setLoading(true);
      setError("");
      setService(null);

      try {
        const response = await API.get(
          `/api/services/${encodeURIComponent(slug)}`
        );

        if (!active) return;

        setService(response.data);
      } catch (err) {
        if (!active) return;

        setError(
          err.response?.status === 404
            ? "This service could not be found or is no longer available."
            : "Unable to load service details. Please try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadService();

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="agency-service-detail-page">
        <div className="agency-service-detail-container">
          <div className="agency-service-loading">
            <div className="agency-service-loading-image" />
            <div className="agency-service-loading-line" />
            <div className="agency-service-loading-line short" />
            <p>Loading service details...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error || !service) {
    return (
      <main className="agency-service-detail-page">
        <Seo
          title="Service Not Found | Akash Digital Agency"
          description="The requested service could not be found."
          robots="noindex, nofollow"
        />

        <div className="agency-service-detail-container">
          <div className="agency-service-error">
            <span>404</span>
            <h1>Service not found</h1>
            <p>{error || "This service is not available."}</p>

            <Link to="/services" className="agency-service-error-button">
              ← Explore Our Services
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const features = Array.isArray(service.features)
    ? service.features
    : [];

  const description =
    service.shortDescription ||
    service.description?.slice(0, 155) ||
    `Explore ${service.title} from Akash Digital Agency.`;

  return (
    <main className="agency-service-detail-page">
      <Seo
        title={`${service.title} | Akash Digital Agency`}
        description={description}
        keywords={`${service.title}, digital marketing, Akash Digital Agency`}
        image={service.image}
        type="article"
      />

      {/* Hero */}
      <section className="agency-service-hero">
        <div className="agency-service-detail-container">
          <nav className="agency-service-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/services">Services</Link>
            <span>/</span>
            <span className="agency-service-breadcrumb-current">
              {service.title}
            </span>
          </nav>

          <div className="agency-service-hero-content">
            <div className="agency-service-hero-text">
              <span className="agency-service-eyebrow">
                AKASH DIGITAL AGENCY
              </span>

              <h1>{service.title}</h1>

              {service.shortDescription && (
                <p className="agency-service-short-description">
                  {service.shortDescription}
                </p>
              )}

              <p className="agency-service-hero-description">
                Discover how our services can help strengthen your brand,
                improve your digital presence and support your business goals.
              </p>

              <div className="agency-service-hero-actions">
                <Link to="/contact" className="agency-service-primary-button">
                  Enquire About This Service <span>→</span>
                </Link>

                <Link to="/services" className="agency-service-secondary-link">
                  Explore Other Services
                </Link>
              </div>
            </div>

            {service.image && (
              <div className="agency-service-hero-image">
                <img src={service.image} alt={service.title} />
                <div className="agency-service-image-decoration" />
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="agency-service-detail-container">
        {/* Overview */}
        <section className="agency-service-overview">
          <div className="agency-service-overview-heading">
            <span className="agency-service-section-label">
              SERVICE OVERVIEW
            </span>

            <h2>Let's build something meaningful.</h2>
          </div>

          <div className="agency-service-description">
            {service.description ? (
              service.description.split(/\n+/).map((paragraph, index) => (
                paragraph.trim() && (
                  <p key={index}>{paragraph.trim()}</p>
                )
              ))
            ) : (
              <p>{service.shortDescription}</p>
            )}
          </div>
        </section>

        {/* Features */}
        {features.length > 0 && (
          <section className="agency-service-features">
            <div className="agency-service-features-heading">
              <span className="agency-service-section-label">
                WHAT WE OFFER
              </span>

              <h2>What's included</h2>

              <p>
                Explore the key elements included in this service.
              </p>
            </div>

            <div className="agency-service-feature-grid">
              {features.map((feature, index) => (
                <div
                  className="agency-service-feature-card"
                  key={`${service._id || slug}-feature-${index}`}
                >
                  <div className="agency-service-feature-icon">
                    <span>✓</span>
                  </div>

                  <div>
                    <span className="agency-service-feature-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <h3>{feature}</h3>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="agency-service-cta">
          <div className="agency-service-cta-decoration" />

          <div className="agency-service-cta-content">
            <span>LET'S WORK TOGETHER</span>

            <h2>Ready to take your brand to the next level?</h2>

            <p>
              Tell us about your requirements. Our team would love to
              understand your goals and discuss the right approach.
            </p>

            <Link to="/contact">
              Get in Touch <span>→</span>
            </Link>
          </div>
        </section>

        {/* Back Link */}
        <div className="agency-service-back">
          <Link to="/services">← Back to All Services</Link>
        </div>
      </div>
    </main>
  );
}
