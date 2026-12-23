import { useEffect, useState } from "react";
import { Link } from "react-router";
import API from "../api";
import { useSite } from "../context/SiteContext";
import Seo from "../components/Seo";
import AdSlot from "../components/AdSlot";
import "./Home.css";

const currency = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  });

const toArray = (response) => {
  const data = response?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
};

const getYouTubeId = (video) => {
  if (video?.youtubeId) return video.youtubeId;

  const value = String(video?.videoUrl || "").trim();
  if (!value) return "";

  const match = value.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/))([\w-]{11})/
  );

  return match?.[1] || "";
};

const getInitial = (name) =>
  String(name || "C").trim().charAt(0).toUpperCase();

export default function Home() {
  const { settings } = useSite();

  const [services, setServices] = useState([]);
  const [cases, setCases] = useState([]);
  const [posts, setPosts] = useState([]);
  const [plans, setPlans] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [videos, setVideos] = useState([]);

  const [loading, setLoading] = useState(true);

  // ==========================================
  // LOAD HOMEPAGE DATA
  // ==========================================

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      try {
        const requests = await Promise.allSettled([
          API.get("/api/services"),
          API.get("/api/case-studies"),
          API.get("/api/posts"),
          API.get("/api/plans"),
          API.get("/api/testimonials"),
          API.get("/api/video-feedbacks"),
        ]);

        if (!active) return;

        const getResultArray = (result) =>
          result.status === "fulfilled" ? toArray(result.value) : [];

        setServices(getResultArray(requests[0]));
        setCases(getResultArray(requests[1]).slice(0, 3));
        setPosts(getResultArray(requests[2]).slice(0, 3));
        setPlans(getResultArray(requests[3]).slice(0, 3));
        setTestimonials(getResultArray(requests[4]).slice(0, 3));
        setVideos(
          getResultArray(requests[5])
            .filter((video) => video && video.isActive !== false)
            .slice(0, 3)
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, []);

  // ==========================================
  // HOMEPAGE SETTINGS
  // ==========================================

  const hero = settings?.homeHero || {};

  const seoTitle =
    settings?.seo?.metaTitle ||
    "Digital Marketing & Brand Promotion | Akash Digital Agency";

  const seoDescription =
    settings?.seo?.metaDescription ||
    "Grow your business with social media management, website development, brand promotion, SEO and digital marketing services.";

  // ==========================================
  // VIDEO THUMBNAIL HELPER
  // ==========================================

  const getVideoThumb = (video) => {
    if (video?.thumbnail) return video.thumbnail;

    const youtubeId = getYouTubeId(video);
    if (youtubeId) {
      return `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
    }

    return "";
  };

  const openVideo = (video) => {
    const youtubeId = getYouTubeId(video);
    const targetUrl = youtubeId
      ? `https://www.youtube.com/watch?v=${youtubeId}`
      : video?.videoUrl;

    if (!targetUrl) return;

    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <main className="home-page">
      <Seo
        title={seoTitle}
        description={seoDescription}
        keywords="digital marketing agency, social media management, website development, brand promotion, SEO, Vijayapura"
      />

      {/* ======================================
          HERO SECTION
      ====================================== */}

      <section className="home-hero">
        <div className="home-container home-hero-grid">
          <div className="home-hero-content">
            <span className="home-eyebrow">
              DIGITAL EXCELLENCE. CREATIVE IMPACT.
            </span>

            <h1>
              {hero.heading || (
                <>
                  We Grow Brands
                  <span> Digitally.</span>
                </>
              )}
            </h1>

            <p>
              {hero.subheading ||
                "Build your brand, reach more customers and grow your business with creative digital marketing solutions."}
            </p>

            <div className="home-hero-actions">
              <Link
                to={hero.ctaLink || "/contact"}
                className="home-btn home-btn-primary"
              >
                {hero.ctaText || "Get a Free Consultation"}
                <span>→</span>
              </Link>

              <Link to="/services" className="home-btn home-btn-outline">
                Explore Services
              </Link>
            </div>

            <div className="home-hero-note">
              <span className="home-note-dot"></span>
              Creative solutions for growing businesses
            </div>
          </div>

          <div className="home-hero-visual">
            {hero.heroImage ? (
              <img
                src={hero.heroImage}
                alt={hero.heading || "Akash Digital Agency"}
                className="home-hero-image"
              />
            ) : (
              <div className="home-hero-placeholder">
                <div className="home-placeholder-icon">A</div>
                <h3>Akash Digital Agency</h3>
                <p>Ideas into Digital Impact</p>
              </div>
            )}

            <div className="home-floating-card">
              <span>✦</span>
              <div>
                <strong>Grow Digitally</strong>
                <small>Build your online presence</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================
          ADVERTISEMENT
      ====================================== */}

      <div className="home-container home-ad">
        <AdSlot slot="1111111111" style={{ margin: "20px 0" }} />
      </div>

      {/* ======================================
          SERVICES
      ====================================== */}

      <section className="home-section">
        <div className="home-container">
          <div className="home-section-heading">
            <div>
              <span className="home-eyebrow">WHAT WE DO</span>
              <h2>Our Digital Services</h2>
              <p>
                Everything your business needs to establish, strengthen and grow
                its digital presence.
              </p>
            </div>

            <Link to="/services" className="home-text-link">
              View All Services →
            </Link>
          </div>

          {loading ? (
            <div className="home-empty">Loading services...</div>
          ) : services.length > 0 ? (
            <div className="home-grid home-grid-3">
              {services.map((service, index) => (
                <article className="home-service-card" key={service._id || service.slug || service.title || index}>
                  {service.image ? (
                    <img
                      src={service.image}
                      alt={service.title}
                      className="home-service-image"
                      loading="lazy"
                    />
                  ) : (
                    <div className="home-service-image-placeholder">
                      <span>0{index + 1}</span>
                    </div>
                  )}

                  <div className="home-service-content">
                    <span className="home-card-number">
                      SERVICE 0{index + 1}
                    </span>

                    <h3>{service.title}</h3>

                    <p>{service.shortDescription || service.description || "Explore how this service can help your business grow."}</p>

                    <Link
                      to={`/services/${service.slug}`}
                      className="home-card-link"
                    >
                      Learn More <span>→</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="home-empty">No services added yet.</div>
          )}
        </div>
      </section>

      {/* ======================================
          PRICING
      ====================================== */}

      <section className="home-section home-section-light">
        <div className="home-container">
          <div className="home-section-heading home-centered-heading">
            <div>
              <span className="home-eyebrow">SIMPLE & TRANSPARENT</span>
              <h2>Plans That Fit Your Goals</h2>
              <p>
                Flexible digital marketing packages designed for businesses at
                every stage.
              </p>
            </div>

            <Link to="/pricing" className="home-text-link">
              View All Plans →
            </Link>
          </div>

          {loading ? (
            <div className="home-empty">Loading plans...</div>
          ) : plans.length > 0 ? (
            <div className="home-grid home-grid-3">
              {plans.map((plan) => {
                const advancePercent = Number(plan.advancePercent ?? 25);

                const advanceAmount = Math.round(
                  (Number(plan.monthlyPrice) * advancePercent) / 100
                );

                return (
                  <article className="home-plan-card" key={plan._id || plan.slug || plan.name}>
                    <span className="home-plan-category">
                      {plan.category || "DIGITAL GROWTH"}
                    </span>

                    <h3>{plan.name || "Digital Growth Plan"}</h3>

                    <p className="home-plan-description">
                      {plan.description}
                    </p>

                    <div className="home-price">
                      <span>₹</span>
                      {currency(plan.monthlyPrice)}
                      <small>/ month</small>
                    </div>

                    <div className="home-plan-advance">
                      {advancePercent}% advance:
                      <strong>₹{currency(advanceAmount)}</strong>
                    </div>

                    <div className="home-plan-actions">
                      <Link
                        to={`/checkout/${plan.slug}?cycle=monthly`}
                        className="home-btn home-btn-primary"
                      >
                        Get Started →
                      </Link>

                      <Link to="/pricing" className="home-btn home-btn-outline">
                        Details
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="home-empty">
              No plans available yet.
              <Link to="/pricing"> Explore pricing →</Link>
            </div>
          )}

          <p className="home-pricing-note">
            Advance payment percentage is based on each package's configured
            pricing.
          </p>
        </div>
      </section>

      {/* ======================================
          CASE STUDIES
      ====================================== */}

      <section className="home-section">
        <div className="home-container">
          <div className="home-section-heading">
            <div>
              <span className="home-eyebrow">OUR WORK</span>
              <h2>Featured Case Studies</h2>
              <p>Explore selected projects and digital campaigns.</p>
            </div>

            <Link to="/case-studies" className="home-text-link">
              View All Projects →
            </Link>
          </div>

          {loading ? (
            <div className="home-empty">Loading case studies...</div>
          ) : cases.length > 0 ? (
            <div className="home-grid home-grid-3">
              {cases.map((item) => (
                <article className="home-case-card" key={item._id || item.slug || item.title}>
                  {item.coverImage ? (
                    <img
                      src={item.coverImage}
                      alt={item.title || "Featured Project"}
                      loading="lazy"
                    />
                  ) : (
                    <div className="home-case-placeholder">Project</div>
                  )}

                  <div className="home-case-content">
                    <span className="home-case-industry">
                      {item.industry || "PROJECT"}
                    </span>

                    <h3>{item.title || "Featured Project"}</h3>

                    <Link
                      to={`/case-studies/${item.slug}`}
                      className="home-card-link"
                    >
                      View Project →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="home-empty">No case studies added yet.</div>
          )}
        </div>
      </section>

      {/* ======================================
          SECOND ADVERTISEMENT
      ====================================== */}

      <div className="home-container home-ad">
        <AdSlot slot="2222222222" style={{ margin: "20px 0" }} />
      </div>

      {/* ======================================
          TESTIMONIALS
      ====================================== */}

      <section className="home-section home-section-dark">
        <div className="home-container">
          <div className="home-section-heading">
            <div>
              <span className="home-eyebrow">CLIENT EXPERIENCES</span>

              <h2>What Our Clients Say</h2>

              <p>Real feedback from customers about their experiences.</p>
            </div>

            <Link
              to="/testimonials"
              className="home-text-link home-link-light"
            >
              Read All Reviews →
            </Link>
          </div>

          {loading ? (
            <div className="home-empty home-empty-light">
              Loading testimonials...
            </div>
          ) : testimonials.length > 0 ? (
            <div className="home-grid home-grid-3">
              {testimonials.map((testimonial) => (
                <article
                  className="home-testimonial-card"
                  key={testimonial._id || testimonial.name}
                >
                  <div className="home-stars">
                    {"★".repeat(
                      Math.min(5, Math.max(0, Number(testimonial.rating) || 5))
                    )}
                    {"☆".repeat(
                      5 -
                        Math.min(
                          5,
                          Math.max(0, Number(testimonial.rating) || 5)
                        )
                    )}
                  </div>

                  <p className="home-testimonial-message">
                    “{testimonial.message || "Thank you for sharing your experience with us."}”
                  </p>

                  <div className="home-testimonial-person">
                    {testimonial.photo ? (
                      <img
                        src={testimonial.photo}
                        alt={testimonial.name || "Client"}
                        loading="lazy"
                      />
                    ) : (
                      <div className="home-testimonial-avatar">
                        {getInitial(testimonial.name)}
                      </div>
                    )}

                    <div>
                      <strong>{testimonial.name}</strong>

                      <span>
                        {[testimonial.role, testimonial.company]
                          .filter(Boolean)
                          .join(", ") || "Client"}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="home-empty home-empty-light">
              No testimonials available yet.
            </div>
          )}

          <div className="home-testimonial-bottom">
            <Link to="/testimonials" className="home-btn home-btn-white">
              Explore Client Reviews →
            </Link>
          </div>
        </div>
      </section>

      {/* ======================================
          VIDEO FEEDBACK
      ====================================== */}

      <section className="home-section">
        <div className="home-container">
          <div className="home-section-heading">
            <div>
              <span className="home-eyebrow">WATCH THEIR STORIES</span>
              <h2>Customer Feedback Videos</h2>
              <p>Hear directly from clients about their experience with us.</p>
            </div>

            <Link to="/reviews" className="home-text-link">
              View All Videos →
            </Link>
          </div>

          {loading ? (
            <div className="home-empty">Loading videos...</div>
          ) : videos.length > 0 ? (
            <div className="home-grid home-grid-3">
              {videos.map((video) => (
                <article className="home-video-card" key={video._id || video.videoUrl || video.title}>
                  <button
                    type="button"
                    className="home-video-thumb"
                    onClick={() => openVideo(video)}
                    aria-label={`Play ${video.title || "Customer Feedback"}`}
                  >
                    {getVideoThumb(video) ? (
                      <img
                        src={getVideoThumb(video)}
                        alt={video.title || "Customer Feedback"}
                        loading="lazy"
                      />
                    ) : (
                      <div className="home-video-placeholder">
                        Customer Feedback
                      </div>
                    )}

                    <span className="home-video-play">▶</span>
                  </button>

                  <div className="home-video-content">
                    <span className="home-video-source">
                      {video.sourceType === "youtube"
                        ? "YOUTUBE"
                        : "CUSTOMER VIDEO"}
                    </span>

                    <h3>{video.title || "Customer Feedback"}</h3>

                    <p>{video.description || "A customer shares their experience with our team."}</p>

                    <span className="home-video-person">
                      {[video.customerName, video.company]
                        .filter(Boolean)
                        .join(" · ") || "Verified Customer"}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="home-empty">No feedback videos yet.</div>
          )}

          <div className="home-testimonial-bottom">
            <Link to="/reviews" className="home-btn home-btn-outline">
              Watch All Feedback Videos →
            </Link>
          </div>
        </div>
      </section>

      {/* ======================================
          BLOG / INSIGHTS
      ====================================== */}

      <section className="home-section">
        <div className="home-container">
          <div className="home-section-heading">
            <div>
              <span className="home-eyebrow">KNOWLEDGE & IDEAS</span>

              <h2>Latest Insights</h2>

              <p>
                Discover ideas, strategies and digital marketing insights.
              </p>
            </div>

            <Link to="/blog" className="home-text-link">
              Explore All Articles →
            </Link>
          </div>

          {loading ? (
            <div className="home-empty">Loading articles...</div>
          ) : posts.length > 0 ? (
            <div className="home-grid home-grid-3">
              {posts.map((post) => (
                <article className="home-blog-card" key={post._id || post.slug || post.title}>
                  {post.coverImage ? (
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      loading="lazy"
                    />
                  ) : (
                    <div className="home-blog-placeholder">
                      AKASH DIGITAL AGENCY
                    </div>
                  )}

                  <div className="home-blog-content">
                    <span className="home-blog-category">
                      DIGITAL INSIGHTS
                    </span>

                    <h3>{post.title}</h3>

                    <p>{post.excerpt || "Read more insights, ideas and updates from our team."}</p>

                    <Link
                      to={`/blog/${post.slug}`}
                      className="home-card-link"
                    >
                      Read Article →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="home-empty">No articles published yet.</div>
          )}
        </div>
      </section>

      {/* ======================================
          FINAL CTA
      ====================================== */}

      <section className="home-cta-section">
        <div className="home-container">
          <div className="home-cta-content">
            <span className="home-eyebrow">
              LET'S BUILD SOMETHING GREAT
            </span>

            <h2>Ready to Grow Your Business?</h2>

            <p>
              Let's create a digital strategy that helps your brand stand out
              and reach the right audience.
            </p>

            <div className="home-hero-actions">
              <Link to="/contact" className="home-btn home-btn-white">
                Start Your Project →
              </Link>

              <Link to="/services" className="home-btn home-btn-cta-outline">
                Explore Our Services
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}