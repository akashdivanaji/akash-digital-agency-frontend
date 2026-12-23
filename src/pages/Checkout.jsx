
import { useEffect, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router";
import API from "../api";
import Seo from "../components/Seo";
import "./Checkout.css";

function formatPrice(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });
}

export default function Checkout() {
  const { slug } = useParams();
  const [search] = useSearchParams();
  const navigate = useNavigate();

  const cycle = search.get("cycle") === "yearly" ? "yearly" : "monthly";

  const [plan, setPlan] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [loading, setLoading] = useState(false);
  const [planLoading, setPlanLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState(null);

  const paymentLock = useRef(false);

  // Load selected plan
  useEffect(() => {
    let active = true;

    const loadPlan = async () => {
      try {
        setPlanLoading(true);
        setError("");

        const { data } = await API.get(
          `/api/plans/${encodeURIComponent(slug)}`
        );

        if (active) {
          setPlan(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.status === 404
              ? "This pricing plan could not be found."
              : "Unable to load this plan. Please try again later."
          );
        }
      } finally {
        if (active) setPlanLoading(false);
      }
    };

    if (slug) {
      loadPlan();
    } else {
      setError("Invalid pricing plan.");
      setPlanLoading(false);
    }

    return () => {
      active = false;
    };
  }, [slug]);

  const fullAmount = Number(
    cycle === "yearly" ? plan?.yearlyPrice : plan?.monthlyPrice
  ) || 0;

  const advancePercent = Number(plan?.advancePercent) || 25;

  const advanceAmount = Math.round(
    (fullAmount * advancePercent) / 100
  );

  const remainingAmount = Math.max(0, fullAmount - advanceAmount);

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const pay = async (e) => {
    e.preventDefault();

    if (loading || paymentLock.current) return;

    setError("");
    setStatus(null);

    if (!window.Razorpay) {
      setError(
        "Payment service is not available. Please refresh the page and try again."
      );
      return;
    }

    if (!plan || fullAmount <= 0 || advanceAmount <= 0) {
      setError("This plan does not have a valid payment amount.");
      return;
    }

    paymentLock.current = true;
    setLoading(true);

    try {
      // Create payment order on backend
      const { data } = await API.post("/api/payments/create-order", {
        planId: plan._id,
        billingCycle: cycle,
        customerName: form.name.trim(),
        customerEmail: form.email.trim(),
        customerPhone: form.phone.trim(),
      });

      if (
        !data?.keyId ||
        !data?.razorpayOrderId ||
        !data?.orderId
      ) {
        throw new Error("Invalid payment order response from server.");
      }

      const options = {
        key: data.keyId,
        amount: Number(data.amount) * 100,
        currency: data.currency || "INR",
        name: "Akash Digital Agency",
        description: `${data.planName || plan.name} (${cycle}) - ${data.advancePercent ?? advancePercent}% advance`,
        order_id: data.razorpayOrderId,

        prefill: {
          name: form.name.trim(),
          email: form.email.trim(),
          contact: form.phone.trim(),
        },

        notes: {
          planId: plan._id,
          billingCycle: cycle,
        },

        theme: {
          color: "#7052c8",
        },

        handler: async (response) => {
          setStatus({
            type: "processing",
            message: "Payment received. Verifying your transaction...",
          });

          try {
            await API.post("/api/payments/verify", {
              orderId: data.orderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            setStatus({
              type: "success",
              message:
                "Payment successful! Your payment has been verified. Our team will contact you shortly.",
            });
          } catch (err) {
            setStatus({
              type: "error",
              message:
                err.response?.data?.message ||
                "Payment was received, but verification could not be completed. Please contact support with your payment ID.",
              paymentId: response.razorpay_payment_id,
            });
          }
        },

        modal: {
          ondismiss: () => {
            setStatus((previous) => {
              if (previous?.type === "processing") return previous;

              return {
                type: "info",
                message: "Payment window closed. You can try again whenever you're ready.",
              };
            });
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        setStatus({
          type: "error",
          message:
            response.error?.description ||
            "Payment failed or was cancelled. Please try again.",
        });
      });

      razorpay.open();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Could not start payment. Please try again."
      );
    } finally {
      paymentLock.current = false;
      setLoading(false);
    }
  };

  if (planLoading) {
    return (
      <main className="agency-checkout-page">
        <div className="agency-checkout-loading">
          <div className="agency-checkout-spinner" />
          <p>Loading your selected plan...</p>
        </div>
      </main>
    );
  }

  if (error && !plan) {
    return (
      <main className="agency-checkout-page">
        <Seo
          title="Checkout | Akash Digital Agency"
          robots="noindex, nofollow"
        />

        <div className="agency-checkout-error">
          <div className="agency-checkout-error-icon">⚠️</div>
          <h1>Unable to Open Checkout</h1>
          <p>{error}</p>
          <Link to="/plans" className="agency-checkout-back-button">
            ← Back to Plans
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="agency-checkout-page">
      <Seo
        title={`Checkout — ${plan.name} | Akash Digital Agency`}
        description="Complete your secure plan advance payment."
        robots="noindex, nofollow"
      />

      {/* Header */}
      <section className="agency-checkout-header">
        <div className="agency-checkout-container">
          <Link to="/" className="agency-checkout-brand">
            <span className="agency-checkout-brand-mark">A</span>
            <span>AKASH DIGITAL AGENCY</span>
          </Link>

          <div className="agency-checkout-secure">
            <span>🔒</span>
            Secure Checkout
          </div>
        </div>
      </section>

      <div className="agency-checkout-container">
        {/* Page Heading */}
        <div className="agency-checkout-heading">
          <span>COMPLETE YOUR ORDER</span>
          <h1>Checkout</h1>
          <p>Enter your details and proceed with your advance payment.</p>
        </div>

        <div className="agency-checkout-layout">
          {/* Customer Form */}
          <section className="agency-checkout-form-panel">
            <div className="agency-checkout-panel-heading">
              <span className="agency-checkout-step">01</span>
              <div>
                <h2>Customer Details</h2>
                <p>Tell us how we can reach you.</p>
              </div>
            </div>

            <form onSubmit={pay} className="agency-checkout-form">
              <div className="agency-checkout-field">
                <label htmlFor="checkout-name">Full Name</label>
                <input
                  id="checkout-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={(e) => updateForm("name", e.target.value)}
                  autoComplete="name"
                  maxLength={100}
                  required
                  disabled={loading}
                />
              </div>

              <div className="agency-checkout-field">
                <label htmlFor="checkout-email">Email Address</label>
                <input
                  id="checkout-email"
                  type="email"
                  placeholder="Enter your email address"
                  value={form.email}
                  onChange={(e) => updateForm("email", e.target.value)}
                  autoComplete="email"
                  maxLength={150}
                  required
                  disabled={loading}
                />
              </div>

              <div className="agency-checkout-field">
                <label htmlFor="checkout-phone">
                  Phone Number <span>(Optional)</span>
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={form.phone}
                  onChange={(e) => updateForm("phone", e.target.value)}
                  autoComplete="tel"
                  maxLength={20}
                  disabled={loading}
                />
              </div>

              {error && (
                <div className="agency-checkout-message error" role="alert">
                  <span>!</span>
                  {error}
                </div>
              )}

              {status && (
                <div
                  className={`agency-checkout-message ${status.type}`}
                  role="status"
                  aria-live="polite"
                >
                  <span>
                    {status.type === "success"
                      ? "✓"
                      : status.type === "processing"
                        ? "…"
                        : status.type === "error"
                          ? "!"
                          : "i"}
                  </span>

                  <div>
                    <p>{status.message}</p>

                    {status.paymentId && (
                      <small>Payment ID: {status.paymentId}</small>
                    )}
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="agency-checkout-pay-button"
                disabled={loading || status?.type === "success"}
              >
                {loading ? (
                  <>
                    <span className="agency-checkout-button-spinner" />
                    Preparing Payment...
                  </>
                ) : status?.type === "success" ? (
                  <>
                    Payment Verified <span>✓</span>
                  </>
                ) : (
                  <>
                    Pay ₹{formatPrice(advanceAmount)} Advance
                    <span>→</span>
                  </>
                )}
              </button>

              <p className="agency-checkout-payment-note">
                🔒 Your payment is processed securely through Razorpay.
              </p>
            </form>
          </section>

          {/* Order Summary */}
          <aside className="agency-checkout-summary">
            <div className="agency-checkout-summary-heading">
              <span className="agency-checkout-step">02</span>
              <div>
                <h2>Order Summary</h2>
                <p>Review your selected plan.</p>
              </div>
            </div>

            <div className="agency-checkout-plan">
              <div className="agency-checkout-plan-icon">✦</div>

              <div>
                <span>SELECTED PLAN</span>
                <h3>{plan.name}</h3>
                <p>
                  {cycle === "yearly" ? "Yearly Subscription" : "Monthly Subscription"}
                </p>
              </div>
            </div>

            {plan.description && (
              <p className="agency-checkout-plan-description">
                {plan.description}
              </p>
            )}

            {Array.isArray(plan.features) && plan.features.length > 0 && (
              <div className="agency-checkout-features">
                <h4>Included Features</h4>

                {plan.features.map((feature, index) => (
                  <div key={`${index}-${feature}`}>
                    <span>✓</span>
                    {feature}
                  </div>
                ))}
              </div>
            )}

            <div className="agency-checkout-divider" />

            <div className="agency-checkout-price-row">
              <span>Full Plan Amount</span>
              <strong>₹{formatPrice(fullAmount)}</strong>
            </div>

            <div className="agency-checkout-price-row">
              <span>Billing Cycle</span>
              <strong>{cycle === "yearly" ? "Yearly" : "Monthly"}</strong>
            </div>

            <div className="agency-checkout-price-row">
              <span>Advance Percentage</span>
              <strong>{advancePercent}%</strong>
            </div>

            <div className="agency-checkout-advance">
              <div>
                <span>Pay Now</span>
                <small>Advance Payment</small>
              </div>

              <strong>₹{formatPrice(advanceAmount)}</strong>
            </div>

            <div className="agency-checkout-price-row agency-checkout-remaining">
              <span>Remaining Balance</span>
              <strong>₹{formatPrice(remainingAmount)}</strong>
            </div>

            <p className="agency-checkout-summary-note">
              The advance is calculated from the selected plan price. The
              remaining balance is not charged in this transaction.
            </p>
          </aside>
        </div>

        <div className="agency-checkout-footer">
          <Link to="/plans">← Back to Plans</Link>
          <span>Akash Digital Agency · Secure Payment</span>
        </div>
      </div>
    </main>
  );
}
