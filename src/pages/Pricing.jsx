
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import API from "../api";
import Seo from "../components/Seo";
import "./Pricing.css";

function formatPrice(value, currency = "INR") {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "—";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function Pricing() {
  const [plans, setPlans] = useState([]);
  const [cycle, setCycle] = useState("monthly");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    const loadPlans = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await API.get("/api/plans");

        if (!active) return;

        if (!Array.isArray(response.data)) {
          throw new Error("Invalid pricing response.");
        }

        setPlans(response.data);
      } catch (err) {
        if (!active) return;

        setError(
          err.response?.data?.message ||
          "Unable to load pricing plans. Please try again."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPlans();

    return () => {
      active = false;
    };
  }, []);

  const visiblePlans = useMemo(() => {
    return [...plans].sort(
      (a, b) => Number(a.order || 0) - Number(b.order || 0)
    );
  }, [plans]);

  const goCheckout = (plan) => {
    if (!plan?.slug) return;

    navigate(
      `/checkout/${encodeURIComponent(plan.slug)}?cycle=${cycle}`
    );
  };

  return (
    <main className="agency-pricing-page">
      <Seo
        title="Pricing & Packages | Akash Digital Agency"
        description="Explore digital marketing, social media management and brand promotion packages from Akash Digital Agency. Compare monthly and yearly pricing."
        keywords="digital marketing pricing, social media plans, brand promotion cost, marketing packages"
      />

      {/* Hero */}
      <section className="agency-pricing-hero">
        <div className="agency-pricing-hero-content">
          <span className="agency-pricing-eyebrow">
            SIMPLE & TRANSPARENT PRICING
          </span>

          <h1>
            Plans that help your
            <br />
            <span>business grow.</span>
          </h1>

          <p>
            Choose the right digital growth package for your business.
            Clear pricing, practical services and a team ready to help.
          </p>

          <div className="agency-pricing-hero-points">
            <span>✓ Clear pricing</span>
            <span>✓ Flexible billing</span>
            <span>✓ Growth-focused services</span>
          </div>
        </div>

        <div className="agency-pricing-hero-decoration one" />
        <div className="agency-pricing-hero-decoration two" />
      </section>

      <div className="agency-pricing-container">
        {/* Billing Switch */}
        <section className="agency-pricing-intro">
          <div>
            <span className="agency-pricing-section-label">
              OUR PACKAGES
            </span>

            <h2>Choose your growth plan</h2>

            <p>
              Compare our packages and select the one that matches your goals.
            </p>
          </div>

          <div
            className="agency-pricing-toggle"
            role="group"
            aria-label="Billing cycle"
          >
            <button
              type="button"
              className={cycle === "monthly" ? "active" : ""}
              onClick={() => setCycle("monthly")}
              aria-pressed={cycle === "monthly"}
            >
              Monthly
            </button>

            <button
              type="button"
              className={cycle === "yearly" ? "active" : ""}
              onClick={() => setCycle("yearly")}
              aria-pressed={cycle === "yearly"}
            >
              Yearly
              <span>Annual billing</span>
            </button>
          </div>
        </section>

        {/* Payment Information */}
        <div className="agency-pricing-payment-note">
          <div className="agency-pricing-payment-icon">✦</div>

          <div>
            <strong>Flexible advance payment</strong>
            <p>
              Pay the advance percentage shown on each plan to get started.
              The remaining amount is separate.
            </p>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="agency-pricing-grid">
            {[1, 2, 3].map((item) => (
              <div className="agency-pricing-skeleton" key={item}>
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
          <div className="agency-pricing-message error">
            <span>!</span>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Reload Plans
            </button>
          </div>
        )}

        {/* Plans */}
        {!loading && !error && visiblePlans.length > 0 && (
          <div className="agency-pricing-grid">
            {visiblePlans.map((plan) => {
              const price = Number(
                cycle === "yearly"
                  ? plan.yearlyPrice
                  : plan.monthlyPrice
              );

              const safePrice = Number.isFinite(price) ? price : 0;

              const advancePercent = Math.min(
                100,
                Math.max(0, Number(plan.advancePercent ?? 25))
              );

              const advance = Math.round(
                (safePrice * advancePercent) / 100
              );

              const remaining = Math.max(0, safePrice - advance);

              const features = Array.isArray(plan.features)
                ? plan.features
                : [];

              const currency = plan.currency || "INR";

              return (
                <article
                  className={`agency-pricing-card ${
                    plan.isPopular ? "popular" : ""
                  }`}
                  key={plan._id}
                >
                  {plan.isPopular && (
                    <div className="agency-pricing-popular">
                      MOST POPULAR
                    </div>
                  )}

                  <div className="agency-pricing-card-top">
                    <span className="agency-pricing-category">
                      {plan.category || "Digital Growth"}
                    </span>

                    <h3>{plan.name}</h3>

                    <p className="agency-pricing-description">
                      {plan.description}
                    </p>
                  </div>

                  <div className="agency-pricing-price">
                    <strong>
                      {formatPrice(safePrice, currency)}
                    </strong>

                    <span>
                      / {cycle === "yearly" ? "year" : "month"}
                    </span>
                  </div>

                  <div className="agency-pricing-divider" />

                  <div className="agency-pricing-advance">
                    <div>
                      <span>Advance payment</span>
                      <strong>
                        {formatPrice(advance, currency)}
                      </strong>
                    </div>

                    <span className="agency-pricing-percent">
                      {advancePercent}% advance
                    </span>
                  </div>

                  <div className="agency-pricing-remaining">
                    <span>Remaining balance</span>
                    <strong>
                      {formatPrice(remaining, currency)}
                    </strong>
                  </div>

                  {features.length > 0 && (
                    <div className="agency-pricing-features">
                      <h4>What's included</h4>

                      <ul>
                        {features.map((feature, index) => (
                          <li key={`${plan._id}-feature-${index}`}>
                            <span>✓</span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <button
                    type="button"
                    className="agency-pricing-button"
                    onClick={() => goCheckout(plan)}
                    disabled={!plan.slug || safePrice <= 0}
                  >
                    Choose This Plan <span>→</span>
                  </button>

                  <p className="agency-pricing-card-footer">
                    {cycle === "yearly"
                      ? "Yearly billing"
                      : "Monthly billing"}{" "}
                    · Secure checkout
                  </p>
                </article>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && visiblePlans.length === 0 && (
          <div className="agency-pricing-empty">
            <span>✦</span>
            <h3>Plans are coming soon</h3>
            <p>
              We're preparing our service packages. Please check back soon.
            </p>
          </div>
        )}

        {/* Bottom CTA */}
        <section className="agency-pricing-bottom">
          <div>
            <span>NEED HELP CHOOSING?</span>
            <h2>Let's find the right plan for your business.</h2>
            <p>
              Tell us about your goals and we'll help you choose a suitable
              package.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/contact")}
          >
            Talk to Our Team <span>→</span>
          </button>
        </section>
      </div>
    </main>
  );
}
