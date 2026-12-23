
import { useCallback, useEffect, useState } from "react";
import API from "../api";
import Seo from "../components/Seo";
import "./VideoFeedback.css";

const getYoutubeId = (url = "") => {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      return parsed.pathname.split("/").filter(Boolean)[0] || "";
    }

    if (
      ["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(host)
    ) {
      return (
        parsed.searchParams.get("v") ||
        parsed.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1] ||
        ""
      );
    }
  } catch {
    return "";
  }

  return "";
};

const getVideoId = (video) =>
  video.youtubeId || getYoutubeId(video.videoUrl);

const getThumbnail = (video) => {
  if (video.thumbnail) return video.thumbnail;

  if (video.sourceType === "youtube") {
    const id = getVideoId(video);
    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : "";
  }

  return "";
};

export default function VideoFeedback() {
  const [items, setItems] = useState([]);
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadVideos = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await API.get("/api/video-feedbacks");

      const videos = Array.isArray(data) ? data : [];

      setItems(
        videos
          .filter((video) => video.isActive !== false)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load customer feedback videos. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  useEffect(() => {
    if (!active) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setActive(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [active]);

  const openVideo = (video) => {
    if (!video.videoUrl) return;
    setActive(video);
  };

  const closeVideo = () => setActive(null);

  const activeYoutubeId = active ? getVideoId(active) : "";

  return (
    <main className="video-feedback-page">
      <Seo
        title="Customer Video Feedbacks | Akash Digital Agency"
        description="Watch real customer feedback, client experiences and success stories from brands we've helped grow."
        keywords="customer testimonials video, client feedback, video reviews, success stories, Akash Digital Agency"
      />

      <div className="video-feedback-container">

        {/* Hero */}
        <section className="video-feedback-hero">
          <span className="video-feedback-eyebrow">
            CUSTOMER EXPERIENCES
          </span>

          <h1>
            Real Stories. <span>Real Experiences.</span>
          </h1>

          <p>
            Don't just take our word for it. Hear directly from our customers
            about their experience working with Akash Digital Agency.
          </p>

          <div className="video-feedback-hero-line" />
        </section>

        {/* Video section */}
        <section className="video-feedback-content">
          <div className="video-feedback-section-heading">
            <div>
              <span className="video-feedback-small-label">
                WHAT OUR CLIENTS SAY
              </span>

              <h2>Customer Video Reviews</h2>

              <p>
                Watch genuine feedback and stories from our valued customers.
              </p>
            </div>

            {!loading && items.length > 0 && (
              <span className="video-feedback-count">
                {items.length} {items.length === 1 ? "Review" : "Reviews"}
              </span>
            )}
          </div>

          {/* Loading */}
          {loading && (
            <div className="video-feedback-grid">
              {Array.from({ length: 3 }).map((_, index) => (
                <div className="video-feedback-skeleton" key={index}>
                  <div className="video-feedback-skeleton-image" />
                  <div className="video-feedback-skeleton-line" />
                  <div className="video-feedback-skeleton-line short" />
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="video-feedback-message">
              <div className="video-feedback-message-icon">!</div>
              <h3>Something went wrong</h3>
              <p>{error}</p>

              <button
                type="button"
                className="video-feedback-retry"
                onClick={loadVideos}
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty */}
          {!loading && !error && items.length === 0 && (
            <div className="video-feedback-message">
              <div className="video-feedback-message-icon">▶</div>
              <h3>Customer stories coming soon!</h3>
              <p>
                We're looking forward to sharing video feedback from our
                customers here.
              </p>
            </div>
          )}

          {/* Cards */}
          {!loading && !error && items.length > 0 && (
            <div className="video-feedback-grid">
              {items.map((video) => {
                const thumbnail = getThumbnail(video);
                const rating = Math.max(
                  1,
                  Math.min(5, Number(video.rating) || 5)
                );

                return (
                  <article
                    className="video-feedback-card"
                    key={video._id}
                  >
                    <button
                      type="button"
                      className="video-feedback-thumbnail"
                      onClick={() => openVideo(video)}
                      aria-label={`Play video: ${video.title}`}
                    >
                      {thumbnail ? (
                        <img
                          src={thumbnail}
                          alt={`${video.title} thumbnail`}
                          loading="lazy"
                        />
                      ) : (
                        <div className="video-feedback-no-thumbnail">
                          <span>▶</span>
                          <small>Customer Video</small>
                        </div>
                      )}

                      <span className="video-feedback-play">
                        <span>▶</span>
                      </span>

                      <span className="video-feedback-watch-label">
                        WATCH VIDEO
                      </span>
                    </button>

                    <div className="video-feedback-card-body">
                      <div className="video-feedback-rating">
                        <span aria-label={`${rating} out of 5 stars`}>
                          {"★".repeat(rating)}
                          {"☆".repeat(5 - rating)}
                        </span>
                        <small>{rating}.0 / 5</small>
                      </div>

                      <h3>{video.title}</h3>

                      {video.description && (
                        <p className="video-feedback-description">
                          {video.description}
                        </p>
                      )}

                      <div className="video-feedback-customer">
                        <div className="video-feedback-avatar">
                          {video.customerName?.trim()?.charAt(0)?.toUpperCase() || "C"}
                        </div>

                        <div>
                          <strong>{video.customerName}</strong>
                          {video.company && <span>{video.company}</span>}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Bottom CTA */}
        <section className="video-feedback-cta">
          <div>
            <span>YOUR EXPERIENCE MATTERS</span>
            <h2>Let's create something great together.</h2>
            <p>
              Ready to take your business to the next level? Let's talk about
              your next project.
            </p>
          </div>

          <a href="/contact" className="video-feedback-cta-button">
            Start Your Project <span>→</span>
          </a>
        </section>
      </div>

      {/* Video modal */}
      {active && (
        <div
          className="video-feedback-modal"
          onClick={closeVideo}
          role="presentation"
        >
          <div
            className="video-feedback-modal-content"
            role="dialog"
            aria-modal="true"
            aria-label={active.title}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="video-feedback-modal-header">
              <div>
                <span> CUSTOMER VIDEO REVIEW </span>
                <h3>{active.title}</h3>
              </div>

              <button
                type="button"
                className="video-feedback-close"
                onClick={closeVideo}
                aria-label="Close video"
              >
                ×
              </button>
            </div>

            <div className="video-feedback-player">
              {active.sourceType === "youtube" && activeYoutubeId ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(activeYoutubeId)}?autoplay=1&rel=0`}
                  title={active.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : active.sourceType === "cloudinary" ? (
                <video
                  src={active.videoUrl}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                />
              ) : (
                <div className="video-feedback-player-error">
                  This video could not be played. Please check the video URL.
                </div>
              )}
            </div>

            <div className="video-feedback-modal-details">
              <div className="video-feedback-modal-rating">
                {"★".repeat(Math.max(1, Math.min(5, Number(active.rating) || 5)))}
              </div>

              {active.description && <p>{active.description}</p>}

              <div className="video-feedback-modal-customer">
                <strong>{active.customerName}</strong>
                {active.company && <span>{active.company}</span>}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
