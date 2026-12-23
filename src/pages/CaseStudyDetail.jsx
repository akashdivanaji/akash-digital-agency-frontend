
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import API from "../api";
import Seo from "../components/Seo";
import "./CaseStudyDetail.css";

export default function CaseStudyDetail() {
  const { slug } = useParams();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadCaseStudy = async () => {
      try {
        setLoading(true);
        setError("");
        setItem(null);

        const { data } = await API.get(
          `/api/case-studies/${encodeURIComponent(slug)}`
        );

        if (active) {
          setItem(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.status === 404
              ? "The case study you're looking for could not be found."
              : "Unable to load this case study. Please try again later."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (slug) {
      loadCaseStudy();
    } else {
      setLoading(false);
      setError("Invalid case study URL.");
    }

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="agency-case-detail-page">
        <div className="agency-case-detail-container">
          <div className="agency-case-detail-loading">
            <div className="agency-case-detail-loader" />
            <p>Loading case study...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error || !item) {
    return (
      <main className="agency-case-detail-page">
        <Seo
          title="Case Study Not Found | Akash Digital Agency"
          description="The requested case study could not be found."
          robots="noindex, nofollow"
        />

        <div className="agency-case-detail-container">
          <div className="agency-case-detail-error">
            <div className="agency-case-detail-error-icon">📂</div>
            <h1>Case Study Not Found</h1>
            <p>{error || "This project is currently unavailable."}</p>

            <Link
              to="/case-studies"
              className="agency-case-detail-button"
            >
              ← Back to Case Studies
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const description =
    item.challenge?.slice(0, 155) ||
    item.solution?.slice(0, 155) ||
    `Explore the ${item.title} project by Akash Digital Agency.`;

  const results = Array.isArray(item.results)
    ? item.results.filter(
        (result) => typeof result === "string" && result.trim()
      )
    : [];

  return (
    <main className="agency-case-detail-page">
      <Seo
        title={`${item.title} — Case Study | Akash Digital Agency`}
        description={description}
        keywords={`${item.industry || "Digital Marketing"}, ${item.title}, case study, Akash Digital Agency`}
        image={item.coverImage || undefined}
        type="article"
      />

      {/* Breadcrumb */}
      <div className="agency-case-detail-breadcrumb">
        <div className="agency-case-detail-container">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/case-studies">Case Studies</Link>
          <span>/</span>
          <strong>{item.title}</strong>
        </div>
      </div>

      {/* Project Hero */}
      <section className="agency-case-detail-hero">
        <div className="agency-case-detail-container">
          <div className="agency-case-detail-hero-content">
            <span className="agency-case-detail-eyebrow">
              PROJECT SHOWCASE
            </span>

            <h1>{item.title}</h1>

            <p>
              Explore the thinking, strategy and execution behind this
              project by Akash Digital Agency.
            </p>

            <div className="agency-case-detail-info">
              {item.client && (
                <div>
                  <span>CLIENT</span>
                  <strong>{item.client}</strong>
                </div>
              )}

              {item.industry && (
                <div>
                  <span>INDUSTRY</span>
                  <strong>{item.industry}</strong>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="agency-case-detail-container">
        {/* Cover Image */}
        {item.coverImage && (
          <section className="agency-case-detail-cover">
            <img src={item.coverImage} alt={item.title} />
          </section>
        )}

        {/* Project Introduction */}
        <section className="agency-case-detail-intro">
          <span className="agency-case-detail-section-label">
            THE PROJECT
          </span>

          <h2>Understanding the journey</h2>

          <p>
            Every project starts with a goal. Explore the challenge,
            approach and outcomes of this project.
          </p>
        </section>

        {/* Challenge */}
        {item.challenge && (
          <section className="agency-case-detail-block">
            <div className="agency-case-detail-block-icon challenge">
              01
            </div>

            <div className="agency-case-detail-block-content">
              <span className="agency-case-detail-section-label">
                THE CHALLENGE
              </span>

              <h2>What needed to be solved?</h2>

              <p>{item.challenge}</p>
            </div>
          </section>
        )}

        {/* Solution */}
        {item.solution && (
          <section className="agency-case-detail-block">
            <div className="agency-case-detail-block-icon solution">
              02
            </div>

            <div className="agency-case-detail-block-content">
              <span className="agency-case-detail-section-label">
                OUR APPROACH
              </span>

              <h2>The solution</h2>

              <p>{item.solution}</p>
            </div>
          </section>
        )}

        {/* Results */}
        {results.length > 0 && (
          <section className="agency-case-detail-results">
            <div className="agency-case-detail-results-heading">
              <span className="agency-case-detail-section-label">
                PROJECT OUTCOMES
              </span>

              <h2>Results & Highlights</h2>

              <p>
                Key outcomes and highlights recorded for this project.
              </p>
            </div>

            <div className="agency-case-detail-results-grid">
              {results.map((result, index) => (
                <div
                  className="agency-case-detail-result-card"
                  key={`${index}-${result}`}
                >
                  <span className="agency-case-detail-result-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <p>{result}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="agency-case-detail-cta">
          <div>
            <span>YOUR NEXT PROJECT STARTS HERE</span>

            <h2>Let's create your success story.</h2>

            <p>
              Have a business goal or project in mind? Let's discuss how we
              can help bring your ideas to life.
            </p>
          </div>

          <Link
            to="/contact"
            className="agency-case-detail-cta-button"
          >
            Start a Conversation <span>→</span>
          </Link>
        </section>

        {/* Back Link */}
        <div className="agency-case-detail-back">
          <Link to="/case-studies">
            ← Explore More Case Studies
          </Link>
        </div>
      </div>
    </main>
  );
}
