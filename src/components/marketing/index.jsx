import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Building2 } from "lucide-react";

/* ------------------------------------------------------------------ */
/* usePageMeta — per-route <title>, description and canonical (SEO)    */
/* ------------------------------------------------------------------ */
const SITE = "Leanport HR";

const setMeta = (selector, attr, key, content) => {
  if (!content) return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

export const usePageMeta = ({ title, description } = {}) => {
  useEffect(() => {
    const previous = document.title;
    const fullTitle = !title ? SITE : title.includes(SITE) ? title : `${title} · ${SITE}`;
    document.title = fullTitle;
    setMeta('meta[name="description"]', "name", "description", description);
    setMeta('meta[property="og:title"]', "property", "og:title", fullTitle);
    setMeta('meta[property="og:description"]', "property", "og:description", description);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", window.location.origin + window.location.pathname);

    return () => {
      document.title = previous;
    };
  }, [title, description]);
};

/* ------------------------------------------------------------------ */
/* Reveal — fade-up on scroll, respects prefers-reduced-motion         */
/* ------------------------------------------------------------------ */
export const Reveal = ({ as: Tag = "div", delay = 0, className = "", children, ...rest }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`mk-reveal ${visible ? "is-visible" : ""} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
};

/* ------------------------------------------------------------------ */
/* Brand                                                               */
/* ------------------------------------------------------------------ */
export const BrandMark = ({ to = "/company", inverted = false, className = "" }) => (
  <Link
    to={to}
    className={`mk-focus inline-flex items-center gap-2 rounded-md ${className}`}
    aria-label="Leanport HR home"
  >
    <span
      className={`inline-flex h-8 w-8 items-center justify-center rounded-md ${
        inverted ? "bg-white text-lp-primary" : "bg-lp-primary text-white"
      }`}
    >
      <Building2 className="h-4 w-4" aria-hidden="true" />
    </span>
    <span
      className={`text-[17px] font-semibold tracking-[-0.02em] ${
        inverted ? "text-white" : "text-lp-ink"
      }`}
    >
      Leanport{" "}
      <span className={inverted ? "text-sky-300" : "text-lp-primary"}>HR</span>
    </span>
  </Link>
);

/* ------------------------------------------------------------------ */
/* Section heading                                                     */
/* ------------------------------------------------------------------ */
export const SectionHeading = ({ eyebrow, title, description, align = "center", className = "" }) => (
  <div
    className={`${align === "center" ? "mx-auto text-center" : ""} max-w-[720px] ${className}`}
  >
    {eyebrow && <p className="mk-eyebrow">{eyebrow}</p>}
    <h2 className="mk-h2 mt-3">{title}</h2>
    {description && <p className="mk-lead mt-4">{description}</p>}
  </div>
);
