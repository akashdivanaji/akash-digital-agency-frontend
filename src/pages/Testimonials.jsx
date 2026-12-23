
import { useEffect, useState } from "react";
import API from "../api";
import Seo from "../components/Seo";
import "./Testimonials.css";

function getInitial(name) {
  return name?.trim()?.charAt(0)?.toUpperCase() || "C";
}

function getRating(rating) {
  const value = Number(rating);

  if (!Number.isFinite(value)) return 5;

  return Math.max(1, Math.min(5, Math.round(value)));
}

export default function Testimonials() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadTestimonials = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await API.get("/api/testimonials");

        if (!active) return;

        if (!Array.isArray(response.data)) {
          throw new Error("Invalid testimonials response.");
        }

        setItems(response.data);
      } catch (err) {
        if (!active) return;

        setError(
          err.response?.data?.message ||
          "Unable to load testimonials. Please try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadTestimonials();

    return () => {
      active = false;
    };
  }, []);

  const averageRating = items.length
    ? (
        items.reduce((total, item) => total + getRating(item.rating), 0) /
        items.length
      ).toFixed(1)
    : "0.0";

  return (
    <main className="agency-testimonials-page">
      <Seo
        title="Client Testimonials | What Our Clients Say"
        description="Discover client feedback about Akash Digital Agency's social media management, brand promotion and digital marketing services."
        keywords="client testimonials, digital marketing reviews, agency reviews"
      />

      {/* Hero */}
      <section className="agency-testimonials-hero">
        <div className="agency-testimonials-hero-content">
          <span className="agency-testimonials-eyebrow">
            CLIENT EXPERIENCES
          </span>

          <h1>
            Their words.
            <br />
            <span>Our inspiration.</span>
          </h1>

          <p>
            Every collaboration tells a story. Explore the feedback
            shared by clients who have worked with our agency.
          </p>

          <div className="agency-testimonials-hero-highlight">
            <span>✦</span>
            Built on relationships. Driven by creativity.
          </div>
        </div>

        <div className="agency-testimonials-decoration one" />
        <div className="agency-testimonials-decoration two" />
      </section>

      <div className="agency-testimonials-container">
        {/* Section Intro */}
        <section className="agency-testimonials-intro">
          <div>
            <span className="agency-testimonials-section-label">
              WORDS FROM OUR CLIENTS
            </span>

            <h2>What our clients say</h2>

            <p>
              We value every partnership and appreciate the people
              who trust us with their brand journey.
            </p>
          </div>

          {!loading && !error && items.length > 0 && (
            <div className="agency-testimonials-rating-summary">
              <div className="agency-testimonials-rating-number">
                {averageRating}
              </div>

              <div>
                <div className="agency-testimonials-summary-stars">
                  {"★".repeat(Math.round(Number(averageRating)))}
                  {"☆".repeat(5 - Math.round(Number(averageRating)))}
                </div>

                <span>
                  Average rating from {items.length}{" "}
                  {items.length === 1 ? "review" : "reviews"}
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Loading */}
        {loading && (
          <div className="agency-testimonials-grid">
            {[1, 2, 3].map((item) => (
              <div
                className="agency-testimonial-skeleton"
                key={item}
              >
                <div />
                <div />
                <div />
                <div />
                <div />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="agency-testimonials-message error">
            <span>!</span>
            <h3>Testimonials couldn't be loaded</h3>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Testimonials */}
        {!loading && !error && items.length > 0 && (
          <div className="agency-testimonials-grid">
            {items.map((testimonial, index) => {
              const rating = getRating(testimonial.rating);

              return (
                <article
                  className="agency-testimonial-card"
                  key={testimonial._id}
                >
                  <div className="agency-testimonial-card-top">
                    <span className="agency-testimonial-quote">
                      “
                    </span>

                    <span className="agency-testimonial-card-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div
                    className="agency-testimonial-stars"
                    aria-label={`${rating} out of 5 stars`}
                  >
                    {"★".repeat(rating)}
                    {"☆".repeat(5 - rating)}
                  </div>

                  <blockquote className="agency-testimonial-message">
                    {testimonial.message}
                  </blockquote>

                  <div className="agency-testimonial-divider" />

                  <div className="agency-testimonial-person">
                    {testimonial.photo ? (
                      <img
                        src={testimonial.photo}
                        alt={testimonial.name || "Client"}
                        className="agency-testimonial-photo"
                        loading="lazy"
                      />
                    ) : (
                      <div className="agency-testimonial-avatar">
                        {getInitial(testimonial.name)}
                      </div>
                    )}

                    <div className="agency-testimonial-person-info">
                      <strong>
                        {testimonial.name || "Client"}
                      </strong>

                      {(testimonial.role || testimonial.company) && (
                        <p>
                          {testimonial.role}
                          {testimonial.role && testimonial.company
                            ? ", "
                            : ""}
                          {testimonial.company}
                        </p>
                      )}
                    </div>

                    <div className="agency-testimonial-verified">
                      ✦
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && items.length === 0 && (
          <div className="agency-testimonials-message">
            <span>✦</span>
            <h3>Client stories are coming soon</h3>
            <p>
              We're looking forward to sharing feedback from our
              clients here.
            </p>
          </div>
        )}

        {/* Bottom CTA */}
        <section className="agency-testimonials-cta">
          <div className="agency-testimonials-cta-content">
            <span>YOUR STORY COULD BE NEXT</span>

            <h2>Let's create something worth talking about.</h2>

            <p>
              Have a business or brand you want to grow?
              Let's start a conversation.
            </p>

            <a href="/contact">
              Work With Us <span>→</span>
            </a>
          </div>

          <div className="agency-testimonials-cta-decoration" />
        </section>
      </div>
    </main>
  );
}
