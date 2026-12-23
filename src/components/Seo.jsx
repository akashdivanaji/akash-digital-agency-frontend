
import { useEffect } from "react";

const DEFAULT_SITE_NAME = "Akash Digital Agency";
const DEFAULT_DESCRIPTION =
  "Akash Digital Agency provides professional digital marketing, website development, branding and creative digital solutions to help businesses grow.";

const DEFAULT_IMAGE = "/og-image.jpg";

export default function Seo({
  title,
  description,
  keywords,
  image,
  url,
  type = "website",
  robots = "index, follow",
  siteName = DEFAULT_SITE_NAME,
  author = DEFAULT_SITE_NAME,
}) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | ${siteName}`
      : siteName;

    const metaDescription = description || DEFAULT_DESCRIPTION;

    const canonicalUrl = url
      ? new URL(url, window.location.origin).href
      : window.location.href.split("#")[0];

    const imageUrl = image
      ? new URL(image, window.location.origin).href
      : new URL(DEFAULT_IMAGE, window.location.origin).href;

    // Update document title
    document.title = fullTitle;

    // Create or update meta tags
    const setMeta = (name, content, attribute = "name") => {
      if (content === undefined || content === null || content === "") {
        return;
      }

      let element = document.head.querySelector(
        `meta[${attribute}="${name}"]`
      );

      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, name);
        document.head.appendChild(element);
      }

      element.setAttribute("content", String(content));
    };

    // Basic SEO
    setMeta("description", metaDescription);
    setMeta("keywords", keywords);
    setMeta("author", author);
    setMeta("robots", robots);
    setMeta("googlebot", robots);
    setMeta("viewport", "width=device-width, initial-scale=1.0");

    // Open Graph metadata
    setMeta("og:type", type, "property");
    setMeta("og:title", fullTitle, "property");
    setMeta("og:description", metaDescription, "property");
    setMeta("og:url", canonicalUrl, "property");
    setMeta("og:site_name", siteName, "property");
    setMeta("og:image", imageUrl, "property");
    setMeta("og:image:alt", fullTitle, "property");

    // Twitter Card metadata
    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", fullTitle);
    setMeta("twitter:description", metaDescription);
    setMeta("twitter:image", imageUrl);
    setMeta("twitter:image:alt", fullTitle);

    // Canonical URL
    let canonical = document.head.querySelector(
      'link[rel="canonical"]'
    );

    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }

    canonical.setAttribute("href", canonicalUrl);

  }, [
    title,
    description,
    keywords,
    image,
    url,
    type,
    robots,
    siteName,
    author,
  ]);

  return null;
}
