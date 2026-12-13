"use client";

import { useEffect, useRef } from "react";
import { ADMIN_BODY_HTML } from "@/data/adminMarkup";

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(s);
  });
}

export function AdminClient() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || el.dataset.adminInit === "1") return;
    el.dataset.adminInit = "1";

    let cancelled = false;
    (async () => {
      try {
        const w = window as unknown as Record<string, unknown>;
        if (!w.WC_ORDER_ENDPOINT && process.env.NEXT_PUBLIC_ORDER_ENDPOINT) {
          w.WC_ORDER_ENDPOINT = process.env.NEXT_PUBLIC_ORDER_ENDPOINT;
        }
        if (!w.WC_DEFAULT) await loadScript("/content.js");
        if (!w.WC_META) await loadScript("/cms-meta.js");
        if (!cancelled) {
          await loadScript(`/admin-app.js?v=${Date.now()}`);
        }
      } catch (err) {
        console.error(err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      dangerouslySetInnerHTML={{ __html: ADMIN_BODY_HTML }}
    />
  );
}
