"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  WC_DEFAULT,
  SiteContent,
  OutletItem,
  resolveAsset,
} from "@/data/content";

export interface StoreEntry {
  short: string;
  name: string;
  tag: string;
  city: string;
  area: string;
  address: string;
  hours: string;
  phone: string;
  h24: boolean;
  lat: number;
  lon: number;
  thana: string;
  map: string;
  fp: string;
}

export interface LightboxItem {
  src: string;
  alt: string;
  name: string;
  price: string;
  desc: string;
  cat: string;
}

interface CmsContextValue {
  content: SiteContent;
  stores: StoreEntry[];
  endpoint: string;
  textHtml: (key: string, fallback: string) => string;
  imgSrc: (key: string, fallback: string) => string;
  fpOpen: boolean;
  openFoodpanda: () => void;
  closeFoodpanda: () => void;
  lightboxItems: LightboxItem[];
  lightboxIndex: number;
  lightboxOpen: boolean;
  openLightbox: (items: LightboxItem[], index: number) => void;
  closeLightbox: () => void;
  setLightboxIndex: (index: number) => void;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function isObj(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === "object" && !Array.isArray(x);
}

function mergeDeep<T>(base: T, over: unknown): T {
  if (!isObj(over) || !isObj(base)) return (over ?? base) as T;
  const r: Record<string, unknown> = { ...base };
  for (const k of Object.keys(over)) {
    const ov = over[k];
    const bv = (base as Record<string, unknown>)[k];
    r[k] = isObj(ov) && isObj(bv) ? mergeDeep(bv, ov) : ov;
  }
  return r as T;
}

function lsGet(k: string): Record<string, unknown> | null {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : null;
  } catch {
    return null;
  }
}

function lsSet(k: string, v: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    // ignore
  }
}

export function formatTaka(n: number): string {
  return "৳" + Number(n).toLocaleString("en-US");
}

export function mapUrlForOutlet(o: OutletItem): string {
  return (
    o.map ||
    "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent("Wellness Cafe " + o.short + " " + (o.address || ""))
  );
}

export function mdToHtml(s: string): string {
  const esc = String(s == null ? "" : s).replace(/[&<>"']/g, (c) => {
    const map: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return map[c] || c;
  });
  return esc.replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/\n/g, "<br>");
}

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<SiteContent>(WC_DEFAULT);
  const [endpoint, setEndpoint] = useState<string>(
    process.env.NEXT_PUBLIC_ORDER_ENDPOINT || "/api/backend"
  );
  const [fpOpen, setFpOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxItems, setLightboxItems] = useState<LightboxItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  useEffect(() => {
    const winEp =
      typeof window !== "undefined"
        ? (window as unknown as { WC_ORDER_ENDPOINT?: string })
            .WC_ORDER_ENDPOINT || ""
        : "";
    const ep =
      winEp || process.env.NEXT_PUBLIC_ORDER_ENDPOINT || "/api/backend";
    if (ep) setEndpoint(ep);

    const preview = /[?&]preview=1/.test(window.location.search);
    const local = lsGet("wc_cms_local");
    const cache = ep ? lsGet("wc_cms_cache") : null;
    const pv = preview ? lsGet("wc_cms_preview") : null;

    if (pv && pv.data) {
      setContent(mergeDeep(WC_DEFAULT, pv.data));
    } else if (local && !ep) {
      setContent(mergeDeep(WC_DEFAULT, local.data || local));
    } else if (cache && cache.data) {
      setContent(mergeDeep(WC_DEFAULT, cache.data));
    }

    if (ep && !preview) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);
      fetch(ep + (ep.indexOf("?") < 0 ? "?" : "&") + "action=content&t=" + Date.now(), {
        signal: controller.signal,
      })
        .then((r) => r.json())
        .then((d) => {
          if (d && d.ok && d.content) {
            lsSet("wc_cms_cache", { t: Date.now(), data: d.content });
            setContent(mergeDeep(WC_DEFAULT, d.content));
          }
        })
        .catch(() => {})
        .finally(() => clearTimeout(timeout));
    }
  }, []);

  const stores = useMemo<StoreEntry[]>(() => {
    return (content.outlets || [])
      .filter((o) => o && !o.off)
      .map((o) => ({
        short: o.short,
        name: "Wellness Cafe " + o.short,
        tag: o.h24 ? "Open 24 hours" : "Outlet",
        city: o.city || "",
        area: o.area || "",
        address: o.address || "",
        hours: o.h24 ? o.hours || "Open 24 hours, every day" : o.hours || "",
        phone: o.phone || "",
        h24: !!o.h24,
        lat: Number(o.lat),
        lon: Number(o.lon),
        thana: o.thana || "",
        map: mapUrlForOutlet(o),
        fp: o.fp || "",
      }));
  }, [content.outlets]);

  const textHtml = useCallback(
    (key: string, fallback: string) => {
      const v = content.text?.[key];
      return v != null ? v : fallback;
    },
    [content.text]
  );

  const imgSrc = useCallback(
    (key: string, fallback: string) => {
      const v = content.img?.[key];
      return resolveAsset(v || fallback);
    },
    [content.img]
  );

  const openFoodpanda = useCallback(() => setFpOpen(true), []);
  const closeFoodpanda = useCallback(() => setFpOpen(false), []);

  const openLightbox = useCallback((items: LightboxItem[], index: number) => {
    setLightboxItems(items);
    setLightboxIndex(Math.max(0, Math.min(index, items.length - 1)));
    setLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => setLightboxOpen(false), []);

  const value = useMemo<CmsContextValue>(
    () => ({
      content,
      stores,
      endpoint,
      textHtml,
      imgSrc,
      fpOpen,
      openFoodpanda,
      closeFoodpanda,
      lightboxItems,
      lightboxIndex,
      lightboxOpen,
      openLightbox,
      closeLightbox,
      setLightboxIndex,
    }),
    [
      content,
      stores,
      endpoint,
      textHtml,
      imgSrc,
      fpOpen,
      openFoodpanda,
      closeFoodpanda,
      lightboxItems,
      lightboxIndex,
      lightboxOpen,
      openLightbox,
      closeLightbox,
    ]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error("useCms must be used within CmsProvider");
  }
  return ctx;
}
