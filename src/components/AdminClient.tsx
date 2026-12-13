"use client";

import { useEffect, useRef } from "react";
import { ADMIN_BODY_HTML } from "@/data/adminMarkup";

const scriptPromises = new Map<string, Promise<void>>();

function loadScriptOnce(src: string): Promise<void> {
  const existing = scriptPromises.get(src);
  if (existing) return existing;

  const promise = new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromises.delete(src);
      reject(new Error(`Failed to load ${src}`));
    };
    document.body.appendChild(s);
  });

  scriptPromises.set(src, promise);
  return promise;
}

function loadScriptFresh(src: string): Promise<void> {
  return new Promise<void>((resolve, reject) => {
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
    if (!el || el.dataset.adminLoaded === "1") return;

    let cancelled = false;
    (async () => {
      try {
        const w = window as unknown as Record<string, unknown>;
        if (!w.WC_ORDER_ENDPOINT) {
          w.WC_ORDER_ENDPOINT =
            process.env.NEXT_PUBLIC_ORDER_ENDPOINT || "/api/backend";
        }
        if (!w.WC_DEFAULT) await loadScriptOnce("/content.js");
        if (!w.WC_META) await loadScriptOnce("/cms-meta.js");
        if (cancelled || el.dataset.adminLoaded === "1") return;
        el.dataset.adminLoaded = "1";
        await loadScriptFresh(`/admin-app.js?v=${Date.now()}`);
      } catch (err) {
        if (el) delete el.dataset.adminLoaded;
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
