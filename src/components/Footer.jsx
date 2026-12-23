
import { Link } from "react-router-dom";
import { useSite } from "../context/SiteContext";
import "./Footer.css";

const COMPANY_NAME = "Nandi Softech Solutions";
const COMPANY_URL = "https://nandisofttechsolutions.in";

export default function Footer() {
  const { settings } = useSite();

  const social = settings?.socialLinks || {};
  const contact = settings?.contact || {};

  const currentYear = new Date().getFullYear();

  const socialLinks = [
    {
      name: "Facebook",
      url: social.facebook,
      icon: "f",
    },
    {
      name: "Instagram",
      url: social.instagram,
      icon: "◎",
    },
    {
      name: "Twitter",
      url: social.twitter,
      icon: "𝕏",
    },
    {
      name: "LinkedIn",
      url: social.linkedin,
      icon: "in",
    },
    {
      name: "YouTube",
      url: social.youtube,
      icon: "▶",
    },
  ].filter((item) => item.url);

  const quickLinks = [
    { label: "Home", path: "/" },
    { label: "About Us", path: "/about" },
    { label: "Services", path: "/services" },
    { label: "Pricing", path: "/pricing" },
    { label: "Case Studies", path: "/case-studies" },
    { label: "Our Blog", path: "/blog" },
    { label: "Testimonials", path: "/testimonials" },
    { label: "Contact Us", path: "/contact" },
  ];

  return (
    <footer className="agency-footer">

      {/* Main Footer */}
      <div className="footer-main">
        <div className="container">
          <div className="footer-grid">

            {/* Company Information */}
            <div className="footer-company">

              <Link to="/" className="footer-brand">
                {settings?.logo ? (
                  <img
                    src={settings.logo}
                    alt={settings?.siteName || "Agency Logo"}
                    className="footer-logo"
                  />
                ) : (
                  <span className="footer-logo-placeholder">
                    {(settings?.siteName || "D").charAt(0).toUpperCase()}
                  </span>
                )}

                <span className="footer-brand-name">
                  {settings?.siteName || "Akash Digital Agency"}
                </span>
              </Link>

              <p className="footer-description">
                {settings?.tagline ||
                  "We help businesses grow with creative ideas, innovative technology and powerful digital solutions."}
              </p>

              <p className="footer-company-message">
                Turning your vision into digital success.
              </p>

              {socialLinks.length > 0 && (
                <div className="footer-socials">
                  {socialLinks.map((item) => (
                    <a
                      key={item.name}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-social-link"
                      aria-label={`Visit us on ${item.name}`}
                      title={item.name}
                    >
                      {item.icon}
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Links */}
            <div className="footer-column">
              <h3 className="footer-heading">Quick Links</h3>
              <span className="footer-heading-line"></span>

              <ul className="footer-links">
                {quickLinks.map((item) => (
                  <li key={item.path}>
                    <Link to={item.path}>
                      <span className="footer-link-arrow">›</span>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Information */}
            <div className="footer-column">
              <h3 className="footer-heading">Get In Touch</h3>
              <span className="footer-heading-line"></span>

              <div className="footer-contact-list">

                {contact.phone && (
                  <a
                    href={`tel:${String(contact.phone).replace(/[^\d+]/g, "")}`}
                    className="footer-contact-item"
                  >
                    <span className="footer-contact-icon">☎</span>
                    <span>
                      <small>Call Us</small>
                      <strong>{contact.phone}</strong>
                    </span>
                  </a>
                )}

                {contact.email && (
                  <a
                    href={`mailto:${contact.email}`}
                    className="footer-contact-item"
                  >
                    <span className="footer-contact-icon">✉</span>
                    <span>
                      <small>Email Us</small>
                      <strong>{contact.email}</strong>
                    </span>
                  </a>
                )}

                {contact.address && (
                  <div className="footer-contact-item">
                    <span className="footer-contact-icon">⌖</span>
                    <span>
                      <small>Our Location</small>
                      <strong>{contact.address}</strong>
                    </span>
                  </div>
                )}

                {!contact.phone && !contact.email && !contact.address && (
                  <p className="footer-muted">
                    Contact information will be available soon.
                  </p>
                )}
              </div>
            </div>

            {/* Call to Action */}
            <div className="footer-cta-column">
              <h3 className="footer-heading">Let's Work Together</h3>
              <span className="footer-heading-line"></span>

              <p className="footer-cta-text">
                Have a project in mind? Let's discuss your ideas and create
                something amazing for your business.
              </p>

              <Link to="/contact" className="footer-cta-button">
                Start a Project
                <span>→</span>
              </Link>

              <p className="footer-cta-note">
                Your next big idea starts here.
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* Copyright and Legal Links */}
      <div className="footer-bottom-wrapper">
        <div className="container footer-bottom">

          <p className="footer-copyright">
            {settings?.footerText ||
              `© ${currentYear} ${settings?.siteName || "Akash Digital Agency"}. All rights reserved.`}
          </p>

          <div className="footer-bottom-links">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <span className="footer-bottom-separator"></span>
            <Link to="/terms">Terms & Conditions</Link>
          </div>

        </div>
      </div>

      {/* Developer Credit */}
      <div className="footer-developer">
        <p>
          Designed &amp; Developed by{" "}
          <a
            href={COMPANY_URL}
            target="_blank"
            rel="noopener noreferrer"
            title={`Visit ${COMPANY_NAME} website`}
          >
            {COMPANY_NAME}
            <span className="footer-developer-arrow">↗</span>
          </a>
        </p>
      </div>

    </footer>
  );
}
