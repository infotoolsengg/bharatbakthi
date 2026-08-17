import { useEffect } from "react";

interface SeoProps {
  title: string;
  description: string;
  image?: string;
  type?: string;
  jsonLd?: Record<string, unknown>;
}

/** Lightweight per-page SEO: updates document title + meta tags + JSON-LD. */
export function Seo({ title, description, image, type = "website", jsonLd }: SeoProps) {
  useEffect(() => {
    document.title = title;

    const set = (attr: "name" | "property", key: string, content: string) => {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    set("name", "description", description);
    set("property", "og:title", title);
    set("property", "og:description", description);
    set("property", "og:type", type);
    if (image) {
      set("property", "og:image", image);
      set("name", "twitter:image", image);
    }
    set("name", "twitter:title", title);
    set("name", "twitter:description", description);

    let ld: HTMLScriptElement | null = null;
    if (jsonLd) {
      ld = document.createElement("script");
      ld.type = "application/ld+json";
      ld.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(ld);
    }
    return () => {
      if (ld) document.head.removeChild(ld);
    };
  }, [title, description, image, type, jsonLd]);

  return null;
}
