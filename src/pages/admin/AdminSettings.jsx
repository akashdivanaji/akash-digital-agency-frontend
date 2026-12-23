
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import API from "../../api";
import Seo from "../../components/Seo";
import "./AdminSettings.css";

const defaultSettings = {
  siteName: "",
  tagline: "",
  logo: "",
  footerText: "",
  contact: {
    phone: "",
    email: "",
    address: "",
  },
  socialLinks: {
    facebook: "",
    instagram: "",
    twitter: "",
    linkedin: "",
    youtube: "",
  },
  homeHero: {
    heading: "",
    subheading: "",
    ctaText: "",
    ctaLink: "",
    heroImage: "",
  },
  seo: {
    metaTitle: "",
    metaDescription: "",
  },
};

export default function AdminSettings() {
  const navigate = useNavigate();

  const [s, setS] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState("");
  const [loading, setLoading] = useState(true);

  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState("");
  const [activeSection, setActiveSection] = useState("brand");

  const loadSettings = useCallback(async () => {
    setLoading(true);

    try {
      const { data } = await API.get("/api/settings");

      setS({
        ...defaultSettings,
        ...data,
        contact: {
          ...defaultSettings.contact,
          ...(data.contact || {}),
        },
        socialLinks: {
          ...defaultSettings.socialLinks,
          ...(data.socialLinks || {}),
        },
        homeHero: {
          ...defaultSettings.homeHero,
          ...(data.homeHero || {}),
        },
        seo: {
          ...defaultSettings.seo,
          ...(data.seo || {}),
        },
      });
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        navigate("/admin/login");
      } else {
        setMsg(
          err.response?.data?.message ||
            "Unable to load site settings."
        );
        setMsgType("error");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (!localStorage.getItem("adminToken")) {
      navigate("/admin/login");
      return;
    }

    loadSettings();
  }, [navigate, loadSettings]);

  const update = (path, value) => {
    setS((previous) => {
      if (!previous) return previous;

      const next = { ...previous };
      const keys = path.split(".");
      let obj = next;

      for (let i = 0; i < keys.length - 1; i++) {
        obj[keys[i]] = { ...(obj[keys[i]] || {}) };
        obj = obj[keys[i]];
      }

      obj[keys[keys.length - 1]] = value;

      return next;
    });

    setMsg("");
  };

  const upload = async (file, fieldPath) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMsg("Please select a valid image file.");
      setMsgType("error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMsg("Image size must be 5 MB or less.");
      setMsgType("error");
      return;
    }

    setUploadingField(fieldPath);
    setMsg("");

    try {
      const fd = new FormData();
      fd.append("file", file);

      const { data } = await API.post("/api/upload/image", fd);

      if (!data?.url) {
        throw new Error("Image upload did not return an image URL.");
      }

      update(fieldPath, data.url);
      setMsg("Image uploaded successfully. Save changes to apply it.");
      setMsgType("success");
    } catch (err) {
      if (err.response?.status === 401) {
        setMsg("Your session has expired. Please log in again.");
        setMsgType("error");
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        navigate("/admin/login");
      } else {
        setMsg(
          err.response?.data?.message ||
            err.message ||
            "Image upload failed."
        );
        setMsgType("error");
      }
    } finally {
      setUploadingField("");
    }
  };

  const save = async (event) => {
    event.preventDefault();

    if (!s.siteName.trim()) {
      setMsg("Please enter your website name.");
      setMsgType("error");
      setActiveSection("brand");
      return;
    }

    setSaving(true);
    setMsg("");

    try {
      await API.put("/api/settings", s);

      setMsg("All site settings saved successfully.");
      setMsgType("success");
    } catch (err) {
      if (err.response?.status === 401) {
        setMsg("Your session has expired. Please log in again.");
        setMsgType("error");
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        navigate("/admin/login");
      } else {
        setMsg(
          err.response?.data?.message ||
            "Unable to save settings. Please try again."
        );
        setMsgType("error");
      }
    } finally {
      setSaving(false);
    }
  };

  const sections = [
    { id: "brand", label: "Brand Identity", icon: "◈" },
    { id: "footer", label: "Footer", icon: "▤" },
    { id: "contact", label: "Contact Details", icon: "☎" },
    { id: "social", label: "Social Media", icon: "◎" },
    { id: "hero", label: "Homepage Hero", icon: "✦" },
    { id: "seo", label: "SEO Settings", icon: "⌕" },
  ];

  if (loading) {
    return (
      <div className="admin-settings-page">
        <div className="admin-settings-loading">
          <div className="admin-settings-loader" />
          <h3>Loading site settings...</h3>
          <p>Please wait while we retrieve your configuration.</p>
        </div>
      </div>
    );
  }

  if (!s) {
    return (
      <div className="admin-settings-page">
        <div className="admin-settings-loading">
          <h3>Unable to load settings</h3>
          <p>{msg || "Please try again."}</p>
          <button
            type="button"
            className="admin-settings-save"
            onClick={loadSettings}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-settings-page">
      <Seo
        title="Site Settings | Admin"
        description="Manage website configuration."
        robots="noindex, nofollow"
      />

      <div className="admin-settings-container">
        <header className="admin-settings-header">
          <div>
            <span className="admin-settings-eyebrow">
              WEBSITE CONFIGURATION
            </span>
            <h1>Site Settings</h1>
            <p>
              Manage your agency identity, contact information and website
              configuration.
            </p>
          </div>

          <div className="admin-settings-header-actions">
            <button
              type="button"
              className="admin-settings-refresh"
              onClick={loadSettings}
              disabled={saving || Boolean(uploadingField)}
            >
              ↻ Refresh
            </button>

            <Link to="/admin" className="admin-settings-back">
              ← Back to Dashboard
            </Link>
          </div>
        </header>

        {msg && (
          <div className={`admin-settings-alert ${msgType}`}>
            <span>{msgType === "success" ? "✓" : "!"}</span>
            <p>{msg}</p>
            <button
              type="button"
              onClick={() => setMsg("")}
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

        <form onSubmit={save}>
          <div className="admin-settings-layout">
            <aside className="admin-settings-sidebar">
              <div className="admin-settings-sidebar-heading">
                <span>SETTINGS MENU</span>
              </div>

              <nav className="admin-settings-nav">
                {sections.map((section) => (
                  <button
                    type="button"
                    key={section.id}
                    className={
                      activeSection === section.id ? "active" : ""
                    }
                    onClick={() => setActiveSection(section.id)}
                  >
                    <span className="admin-settings-nav-icon">
                      {section.icon}
                    </span>
                    <span>{section.label}</span>
                    <span className="admin-settings-nav-arrow">›</span>
                  </button>
                ))}
              </nav>

              <div className="admin-settings-sidebar-note">
                <span>ⓘ</span>
                <p>
                  Remember to save your changes after updating your website
                  configuration.
                </p>
              </div>
            </aside>

            <main className="admin-settings-main">
              {activeSection === "brand" && (
                <section className="admin-settings-panel">
                  <div className="admin-settings-panel-heading">
                    <div className="admin-settings-panel-icon">◈</div>
                    <div>
                      <h2>Brand Identity</h2>
                      <p>
                        Configure your agency name, tagline and brand logo.
                      </p>
                    </div>
                  </div>

                  <div className="admin-settings-fields">
                    <div className="admin-settings-field">
                      <label htmlFor="settings-site-name">
                        Website Name *
                      </label>
                      <input
                        id="settings-site-name"
                        type="text"
                        placeholder="Akash Digital Agency"
                        value={s.siteName || ""}
                        onChange={(e) =>
                          update("siteName", e.target.value)
                        }
                        required
                      />
                    </div>

                    <div className="admin-settings-field">
                      <label htmlFor="settings-tagline">
                        Brand Tagline
                      </label>
                      <input
                        id="settings-tagline"
                        type="text"
                        placeholder="Your digital growth partner"
                        value={s.tagline || ""}
                        onChange={(e) =>
                          update("tagline", e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div className="admin-settings-divider" />

                  <div className="admin-settings-section-title">
                    <h3>Website Logo</h3>
                    <p>
                      Upload the logo used in your website navigation and
                      footer.
                    </p>
                  </div>

                  <div className="admin-settings-image-area">
                    <div className="admin-settings-logo-preview">
                      {s.logo ? (
                        <img src={s.logo} alt="Website logo preview" />
                      ) : (
                        <div>
                          <span>◈</span>
                          <small>No logo uploaded</small>
                        </div>
                      )}
                    </div>

                    <div className="admin-settings-image-controls">
                      <label
                        htmlFor="settings-logo"
                        className={`admin-settings-upload ${
                          uploadingField === "logo" ? "disabled" : ""
                        }`}
                      >
                        {uploadingField === "logo"
                          ? "Uploading..."
                          : "↑ Upload Logo"}
                      </label>

                      <input
                        id="settings-logo"
                        type="file"
                        accept="image/*"
                        disabled={Boolean(uploadingField)}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) upload(file, "logo");
                          e.target.value = "";
                        }}
                      />

                      <small>Recommended: transparent PNG or WebP.</small>

                      {s.logo && (
                        <button
                          type="button"
                          className="admin-settings-remove"
                          onClick={() => update("logo", "")}
                        >
                          Remove Logo
                        </button>
                      )}
                    </div>
                  </div>
                </section>
              )}

              {activeSection === "footer" && (
                <section className="admin-settings-panel">
                  <div className="admin-settings-panel-heading">
                    <div className="admin-settings-panel-icon">▤</div>
                    <div>
                      <h2>Footer Configuration</h2>
                      <p>
                        Manage the text displayed in your website footer.
                      </p>
                    </div>
                  </div>

                  <div className="admin-settings-field">
                    <label htmlFor="settings-footer">
                      Footer Description
                    </label>
                    <textarea
                      id="settings-footer"
                      rows="5"
                      placeholder="Write a short description about your agency..."
                      value={s.footerText || ""}
                      onChange={(e) =>
                        update("footerText", e.target.value)
                      }
                    />
                    <small>
                      This text is displayed in the footer section of your
                      website.
                    </small>
                  </div>
                </section>
              )}

              {activeSection === "contact" && (
                <section className="admin-settings-panel">
                  <div className="admin-settings-panel-heading">
                    <div className="admin-settings-panel-icon">☎</div>
                    <div>
                      <h2>Contact Information</h2>
                      <p>
                        Keep your business contact information up to date.
                      </p>
                    </div>
                  </div>

                  <div className="admin-settings-fields">
                    <div className="admin-settings-field">
                      <label htmlFor="settings-phone">Phone Number</label>
                      <input
                        id="settings-phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={s.contact?.phone || ""}
                        onChange={(e) =>
                          update("contact.phone", e.target.value)
                        }
                      />
                    </div>

                    <div className="admin-settings-field">
                      <label htmlFor="settings-email">Email Address</label>
                      <input
                        id="settings-email"
                        type="email"
                        placeholder="hello@example.com"
                        value={s.contact?.email || ""}
                        onChange={(e) =>
                          update("contact.email", e.target.value)
                        }
                      />
                    </div>

                    <div className="admin-settings-field full">
                      <label htmlFor="settings-address">
                        Business Address
                      </label>
                      <textarea
                        id="settings-address"
                        rows="3"
                        placeholder="Enter your business address..."
                        value={s.contact?.address || ""}
                        onChange={(e) =>
                          update("contact.address", e.target.value)
                        }
                      />
                    </div>
                  </div>
                </section>
              )}

              {activeSection === "social" && (
                <section className="admin-settings-panel">
                  <div className="admin-settings-panel-heading">
                    <div className="admin-settings-panel-icon">◎</div>
                    <div>
                      <h2>Social Media Links</h2>
                      <p>
                        Add your official social media profile URLs.
                      </p>
                    </div>
                  </div>

                  <div className="admin-settings-social-list">
                    {[
                      {
                        id: "facebook",
                        label: "Facebook",
                        placeholder: "https://facebook.com/yourpage",
                        icon: "f",
                      },
                      {
                        id: "instagram",
                        label: "Instagram",
                        placeholder: "https://instagram.com/yourprofile",
                        icon: "◎",
                      },
                      {
                        id: "twitter",
                        label: "Twitter / X",
                        placeholder: "https://x.com/yourprofile",
                        icon: "𝕏",
                      },
                      {
                        id: "linkedin",
                        label: "LinkedIn",
                        placeholder: "https://linkedin.com/company/yourcompany",
                        icon: "in",
                      },
                      {
                        id: "youtube",
                        label: "YouTube",
                        placeholder: "https://youtube.com/@yourchannel",
                        icon: "▶",
                      },
                    ].map((social) => (
                      <div
                        className="admin-settings-social-item"
                        key={social.id}
                      >
                        <div className={`admin-settings-social-icon ${social.id}`}>
                          {social.icon}
                        </div>

                        <div className="admin-settings-field">
                          <label htmlFor={`social-${social.id}`}>
                            {social.label}
                          </label>
                          <input
                            id={`social-${social.id}`}
                            type="url"
                            placeholder={social.placeholder}
                            value={s.socialLinks?.[social.id] || ""}
                            onChange={(e) =>
                              update(
                                `socialLinks.${social.id}`,
                                e.target.value
                              )
                            }
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {activeSection === "hero" && (
                <section className="admin-settings-panel">
                  <div className="admin-settings-panel-heading">
                    <div className="admin-settings-panel-icon">✦</div>
                    <div>
                      <h2>Homepage Hero</h2>
                      <p>
                        Configure the main banner visitors see when they open
                        your website.
                      </p>
                    </div>
                  </div>

                  <div className="admin-settings-fields">
                    <div className="admin-settings-field full">
                      <label htmlFor="hero-heading">Hero Heading</label>
                      <input
                        id="hero-heading"
                        type="text"
                        placeholder="Grow Your Business With Digital Marketing"
                        value={s.homeHero?.heading || ""}
                        onChange={(e) =>
                          update("homeHero.heading", e.target.value)
                        }
                      />
                    </div>

                    <div className="admin-settings-field full">
                      <label htmlFor="hero-subheading">
                        Hero Subheading
                      </label>
                      <textarea
                        id="hero-subheading"
                        rows="4"
                        placeholder="Write your homepage introduction..."
                        value={s.homeHero?.subheading || ""}
                        onChange={(e) =>
                          update("homeHero.subheading", e.target.value)
                        }
                      />
                    </div>

                    <div className="admin-settings-field">
                      <label htmlFor="hero-cta-text">CTA Button Text</label>
                      <input
                        id="hero-cta-text"
                        type="text"
                        placeholder="Get Started"
                        value={s.homeHero?.ctaText || ""}
                        onChange={(e) =>
                          update("homeHero.ctaText", e.target.value)
                        }
                      />
                    </div>

                    <div className="admin-settings-field">
                      <label htmlFor="hero-cta-link">CTA Button Link</label>
                      <input
                        id="hero-cta-link"
                        type="text"
                        placeholder="/contact"
                        value={s.homeHero?.ctaLink || ""}
                        onChange={(e) =>
                          update("homeHero.ctaLink", e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div className="admin-settings-divider" />

                  <div className="admin-settings-section-title">
                    <h3>Hero Background Image</h3>
                    <p>
                      Upload the main visual for your homepage banner.
                    </p>
                  </div>

                  <div className="admin-settings-hero-preview">
                    {s.homeHero?.heroImage ? (
                      <img
                        src={s.homeHero.heroImage}
                        alt="Homepage hero preview"
                      />
                    ) : (
                      <div>
                        <span>✦</span>
                        <small>No hero image uploaded</small>
                      </div>
                    )}
                  </div>

                  <div className="admin-settings-image-controls">
                    <label
                      htmlFor="settings-hero-image"
                      className={`admin-settings-upload ${
                        uploadingField === "homeHero.heroImage"
                          ? "disabled"
                          : ""
                      }`}
                    >
                      {uploadingField === "homeHero.heroImage"
                        ? "Uploading..."
                        : "↑ Upload Hero Image"}
                    </label>

                    <input
                      id="settings-hero-image"
                      type="file"
                      accept="image/*"
                      disabled={Boolean(uploadingField)}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) upload(file, "homeHero.heroImage");
                        e.target.value = "";
                      }}
                    />

                    <small>Choose a high-quality landscape image.</small>

                    {s.homeHero?.heroImage && (
                      <button
                        type="button"
                        className="admin-settings-remove"
                        onClick={() => update("homeHero.heroImage", "")}
                      >
                        Remove Hero Image
                      </button>
                    )}
                  </div>
                </section>
              )}

              {activeSection === "seo" && (
                <section className="admin-settings-panel">
                  <div className="admin-settings-panel-heading">
                    <div className="admin-settings-panel-icon">⌕</div>
                    <div>
                      <h2>SEO Configuration</h2>
                      <p>
                        Configure default search engine metadata for your
                        website.
                      </p>
                    </div>
                  </div>

                  <div className="admin-settings-fields">
                    <div className="admin-settings-field full">
                      <label htmlFor="seo-title">Default Meta Title</label>
                      <input
                        id="seo-title"
                        type="text"
                        maxLength={70}
                        placeholder="Akash Digital Agency | Digital Marketing"
                        value={s.seo?.metaTitle || ""}
                        onChange={(e) =>
                          update("seo.metaTitle", e.target.value)
                        }
                      />
                      <small>
                        {(s.seo?.metaTitle || "").length}/70 characters.
                        Keep it descriptive and relevant.
                      </small>
                    </div>

                    <div className="admin-settings-field full">
                      <label htmlFor="seo-description">
                        Default Meta Description
                      </label>
                      <textarea
                        id="seo-description"
                        rows="5"
                        maxLength={200}
                        placeholder="Describe your agency and the services you provide..."
                        value={s.seo?.metaDescription || ""}
                        onChange={(e) =>
                          update("seo.metaDescription", e.target.value)
                        }
                      />
                      <small>
                        {(s.seo?.metaDescription || "").length}/200 characters.
                      </small>
                    </div>
                  </div>

                  <div className="admin-settings-seo-preview">
                    <span>SEARCH RESULT PREVIEW</span>
                    <h3>
                      {s.seo?.metaTitle ||
                        s.siteName ||
                        "Your Website Title"}
                    </h3>
                    <p>
                      {s.seo?.metaDescription ||
                        "Your website description will appear here."}
                    </p>
                  </div>
                </section>
              )}

              <div className="admin-settings-save-bar">
                <div>
                  <strong>Website Configuration</strong>
                  <small>
                    Save your changes to update your website settings.
                  </small>
                </div>

                <button
                  type="submit"
                  className="admin-settings-save"
                  disabled={saving || Boolean(uploadingField)}
                >
                  {saving ? "Saving Changes..." : "✓ Save All Changes"}
                </button>
              </div>
            </main>
          </div>
        </form>
      </div>
    </div>
  );
}
