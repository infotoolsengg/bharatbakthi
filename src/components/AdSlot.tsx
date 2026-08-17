import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSlotProps {
  /** AdSense ad-slot ID. Leave as-is to use the site default responsive unit. */
  slot?: string;
  format?: "auto" | "horizontal" | "rectangle" | "vertical";
  className?: string;
  label?: string;
  minHeight?: number;
}

/**
 * Google AdSense unit (publisher: ca-pub-4838376314333257).
 * While ads are loading / unfilled, a tasteful branded placeholder shows.
 */
export function AdSlot({
  slot = "1234567890",
  format = "auto",
  className = "",
  label = "Advertisement",
  minHeight = 100,
}: AdSlotProps) {
  const insRef = useRef<HTMLModElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* ad blockers / SSR — placeholder remains */
    }
    const t = setTimeout(() => {
      const el = insRef.current;
      if (el && el.getAttribute("data-ad-status") === "filled") setLoaded(true);
    }, 1800);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      className={`relative overflow-hidden rounded-lg border border-[hsl(43,60%,80%)] bg-[hsl(44,60%,97%)] ${className}`}
      style={{ minHeight }}
    >
      <span className="absolute left-2 top-1 z-10 text-[9px] font-semibold uppercase tracking-[0.2em] text-[hsl(30,40%,60%)]">
        {label}
      </span>
      {!loaded && (
        <div className="ad-loading absolute inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center gap-1 opacity-50">
            <span className="font-divine text-lg text-[hsl(8,60%,35%)]">ॐ</span>
            <span className="text-[10px] uppercase tracking-widest text-[hsl(30,40%,55%)]">
              Sponsored
            </span>
          </div>
        </div>
      )}
      <ins
        ref={insRef}
        className="adsbygoogle relative z-[1]"
        style={{ display: "block", minHeight }}
        data-ad-client="ca-pub-4838376314333257"
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
