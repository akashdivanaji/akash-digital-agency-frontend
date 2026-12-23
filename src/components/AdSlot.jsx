
import { useEffect, useRef } from "react";
import "./AdSlot.css";

export default function AdSlot({
  slot,
  format = "auto",
  style = {},
  className = "",
  label = "Advertisement",
}) {
  const client = import.meta.env.VITE_ADSENSE_CLIENT;
  const adRef = useRef(null);

  const isConfigured = Boolean(
    client &&
    slot &&
    typeof window !== "undefined"
  );

  useEffect(() => {
    if (!isConfigured || !adRef.current) {
      return;
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      console.error("Google AdSense initialization error:", error);
    }
  }, [isConfigured, slot, format]);

  // Display placeholder until AdSense is configured.
  if (!isConfigured) {
    return (
      <div
        className={`agency-ad-placeholder ${className}`}
        style={style}
        aria-label="Advertisement placeholder"
      >
        <div className="agency-ad-placeholder-content">
          <span className="agency-ad-placeholder-icon">AD</span>
          <span className="agency-ad-placeholder-title">
            Advertisement
          </span>
          <span className="agency-ad-placeholder-text">
            Ad space available
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`agency-ad-container ${className}`}
      style={style}
      aria-label={label}
    >
      <span className="agency-ad-label">{label}</span>

      <ins
        ref={adRef}
        className="adsbygoogle agency-adsbygoogle"
        style={{
          display: "block",
          ...style,
        }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
