
import { useState } from "react";
import API from "../api";
import { useSite } from "../context/SiteContext";
import Seo from "../components/Seo";
import "./Contact.css";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

export default function Contact() {
  const { settings } = useSite();

  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const contact = settings?.contact || {};

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const submit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setStatus(null);

    try {
      await API.post("/api/contact", {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });

      setStatus({
        type: "success",
        message: "Your message has been sent successfully! We'll get back to you soon.",
      });

      setForm(initialForm);
    } catch (err) {
      setStatus({
        type: "error",
        message:
          err.response?.data?.message ||
          "Unable to send your message right now. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const phoneHref = contact.phone
    ? `tel:${contact.phone.replace(/[^\d+]/g, "")}`
    : "";

  const emailHref = contact.email
    ? `mailto:${contact.email}`
    : "";

  return (
    <main className="agency-contact-page">
      <Seo
        title="Contact Us | Akash Digital Agency — Free Consultation"
        description="Contact Akash Digital Agency for social media management, brand promotion and digital marketing services. Tell us about your project and let's grow together."
        keywords="contact digital agency, marketing consultation, social media agency, brand promotion"
      />

      {/* Hero */}
      <section className="agency-contact-hero">
        <div className="agency-contact-hero-content">
          <span className="agency-contact-eyebrow">
            LET'S CONNECT
          </span>

          <h1>
            Let's talk about
            <br />
            <span>your next big idea.</span>
          </h1>

          <p>
            Have a project in mind or looking to grow your business online?
            We'd love to hear from you. Let's start a conversation.
          </p>
        </div>

        <div className="agency-contact-decoration agency-contact-decoration-one" />
        <div className="agency-contact-decoration agency-contact-decoration-two" />
      </section>

      <div className="agency-contact-container">
        <div className="agency-contact-layout">
          {/* Contact Information */}
          <section className="agency-contact-info">
            <span className="agency-contact-section-label">
              GET IN TOUCH
            </span>

            <h2>We'd love to hear from you.</h2>

            <p className="agency-contact-info-description">
              Whether you need help with digital marketing, social media,
              branding or a new project, our team is ready to listen.
            </p>

            <div className="agency-contact-info-list">
              {contact.phone && (
                <a
                  href={phoneHref}
                  className="agency-contact-info-card"
                >
                  <div className="agency-contact-info-icon purple">
                    ☎
                  </div>

                  <div>
                    <span>CALL US</span>
                    <strong>{contact.phone}</strong>
                    <small>Talk to our team</small>
                  </div>

                  <span className="agency-contact-info-arrow">↗</span>
                </a>
              )}

              {contact.email && (
                <a
                  href={emailHref}
                  className="agency-contact-info-card"
                >
                  <div className="agency-contact-info-icon blue">
                    ✉
                  </div>

                  <div>
                    <span>EMAIL US</span>
                    <strong>{contact.email}</strong>
                    <small>Send us your enquiry</small>
                  </div>

                  <span className="agency-contact-info-arrow">↗</span>
                </a>
              )}

              {contact.address && (
                <div className="agency-contact-info-card">
                  <div className="agency-contact-info-icon orange">
                    📍
                  </div>

                  <div>
                    <span>OUR ADDRESS</span>
                    <strong>{contact.address}</strong>
                    <small>Our business location</small>
                  </div>
                </div>
              )}

              {!contact.phone && !contact.email && !contact.address && (
                <div className="agency-contact-info-empty">
                  <span>ℹ</span>
                  <p>
                    Contact information will be available here soon. Please
                    use the enquiry form to reach us.
                  </p>
                </div>
              )}
            </div>

            <div className="agency-contact-note">
              <span className="agency-contact-note-icon">✦</span>

              <div>
                <h3>Have an exciting idea?</h3>
                <p>
                  Share your requirements with us. Let's explore how we can
                  help your business grow.
                </p>
              </div>
            </div>
          </section>

          {/* Contact Form */}
          <section className="agency-contact-form-panel">
            <div className="agency-contact-form-heading">
              <span className="agency-contact-section-label">
                SEND AN ENQUIRY
              </span>

              <h2>Tell us about your project.</h2>

              <p>
                Fill out the form below and our team will get in touch.
              </p>
            </div>

            <form
              onSubmit={submit}
              className="agency-contact-form"
            >
              <div className="agency-contact-form-row">
                <div className="agency-contact-field">
                  <label htmlFor="contact-name">Full Name *</label>

                  <input
                    id="contact-name"
                    type="text"
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={(e) => updateForm("name", e.target.value)}
                    autoComplete="name"
                    maxLength={100}
                    required
                    disabled={loading}
                  />
                </div>

                <div className="agency-contact-field">
                  <label htmlFor="contact-email">Email Address *</label>

                  <input
                    id="contact-email"
                    type="email"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={(e) => updateForm("email", e.target.value)}
                    autoComplete="email"
                    maxLength={150}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="agency-contact-form-row">
                <div className="agency-contact-field">
                  <label htmlFor="contact-phone">
                    Phone Number <span>(Optional)</span>
                  </label>

                  <input
                    id="contact-phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    value={form.phone}
                    onChange={(e) => updateForm("phone", e.target.value)}
                    autoComplete="tel"
                    maxLength={20}
                    disabled={loading}
                  />
                </div>

                <div className="agency-contact-field">
                  <label htmlFor="contact-subject">
                    Subject <span>(Optional)</span>
                  </label>

                  <input
                    id="contact-subject"
                    type="text"
                    placeholder="What is this about?"
                    value={form.subject}
                    onChange={(e) => updateForm("subject", e.target.value)}
                    maxLength={150}
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="agency-contact-field">
                <label htmlFor="contact-message">Your Message *</label>

                <textarea
                  id="contact-message"
                  placeholder="Tell us about your project, requirements or questions..."
                  rows={6}
                  value={form.message}
                  onChange={(e) => updateForm("message", e.target.value)}
                  maxLength={5000}
                  required
                  disabled={loading}
                />

                <span className="agency-contact-character-count">
                  {form.message.length}/5000 characters
                </span>
              </div>

              {status && (
                <div
                  className={`agency-contact-status ${status.type}`}
                  role={status.type === "error" ? "alert" : "status"}
                  aria-live="polite"
                >
                  <span>{status.type === "success" ? "✓" : "!"}</span>
                  <p>{status.message}</p>
                </div>
              )}

              <button
                type="submit"
                className="agency-contact-submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="agency-contact-spinner" />
                    Sending Message...
                  </>
                ) : (
                  <>
                    Send Your Message <span>→</span>
                  </>
                )}
              </button>

              <p className="agency-contact-form-note">
                Your enquiry will be submitted securely through our website.
              </p>
            </form>
          </section>
        </div>

        {/* Bottom CTA */}
        <section className="agency-contact-bottom">
          <div>
            <span>AKASH DIGITAL AGENCY</span>
            <h2>Good things start with a conversation.</h2>
            <p>Let's turn your ideas into meaningful digital experiences.</p>
          </div>

          {contact.email && (
            <a
              href={emailHref}
              className="agency-contact-bottom-button"
            >
              Email Our Team <span>→</span>
            </a>
          )}
        </section>
      </div>
    </main>
  );
}
