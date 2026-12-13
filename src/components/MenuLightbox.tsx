"use client";

import { useEffect, useRef, useState } from "react";
import { useCms } from "@/lib/cms";

const PHOTO_RE = /(orange\.|green-apple|pineapple|watermelon)/;

export function MenuLightbox() {
  const {
    lightboxOpen,
    lightboxItems,
    lightboxIndex,
    closeLightbox,
    setLightboxIndex,
  } = useCms();

  const [visible, setVisible] = useState(false);
  const [onClass, setOnClass] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("");
  const [imgOpacity, setImgOpacity] = useState(1);
  const [isTouchHint, setIsTouchHint] = useState(false);

  const lbRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const pointerState = useRef({
    down: false,
    moved: false,
    sx: 0,
    sy: 0,
    lastTap: 0,
    ptype: "mouse",
  });

  useEffect(() => {
    setIsTouchHint(
      !(
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(hover:hover)").matches
      )
    );
  }, []);

  useEffect(() => {
    if (lightboxOpen) {
      lastFocusRef.current = document.activeElement as HTMLElement | null;
      setVisible(true);
      setZoomed(false);
      setOrigin("");
      document.documentElement.style.overflow = "hidden";
      const raf = requestAnimationFrame(() => {
        setOnClass(true);
        lbRef.current
          ?.querySelector<HTMLButtonElement>(".lb-x")
          ?.focus({ preventScroll: true });
      });
      return () => cancelAnimationFrame(raf);
    } else if (visible) {
      setOnClass(false);
      document.documentElement.style.overflow = "";
      const t = window.setTimeout(() => {
        setVisible(false);
        setZoomed(false);
        lastFocusRef.current?.focus?.({ preventScroll: true });
      }, 280);
      return () => clearTimeout(t);
    }
  }, [lightboxOpen, visible]);

  const item = lightboxItems[lightboxIndex];

  useEffect(() => {
    if (!item || !visible) return;
    setZoomed(false);
    setOrigin("");
    setImgOpacity(0);
    const img = new Image();
    img.onload = img.onerror = () => setImgOpacity(1);
    img.src = item.src;
  }, [item, visible]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowRight") {
        if (lightboxIndex < lightboxItems.length - 1) {
          setLightboxIndex(lightboxIndex + 1);
        }
      } else if (e.key === "ArrowLeft") {
        if (lightboxIndex > 0) {
          setLightboxIndex(lightboxIndex - 1);
        }
      } else if (e.key === "Tab" && lbRef.current) {
        const focusables = Array.from(
          lbRef.current.querySelectorAll<HTMLButtonElement>(
            "button:not([disabled])"
          )
        );
        const i = focusables.indexOf(
          document.activeElement as HTMLButtonElement
        );
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          focusables[focusables.length - 1]?.focus();
        } else if (!e.shiftKey && i === focusables.length - 1) {
          e.preventDefault();
          focusables[0]?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [visible, lightboxIndex, lightboxItems.length, closeLightbox, setLightboxIndex]);

  const zoomAt = (x: number, y: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    if (zoomed) {
      setZoomed(false);
      setOrigin("");
      return;
    }
    const r = stage.getBoundingClientRect();
    setOrigin(
      `${((x - r.left) / r.width) * 100}% ${((y - r.top) / r.height) * 100}%`
    );
    setZoomed(true);
  };

  if (!visible || !item) return null;

  return (
    <div
      ref={lbRef}
      className={`lb${onClass ? " on" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
      data-lenis-prevent=""
    >
      <div className="lb-bg" onClick={closeLightbox} />
      <figure className="lb-card">
        <div
          ref={stageRef}
          className={`lb-stage${zoomed ? " z" : ""}`}
          onPointerDown={(e) => {
            pointerState.current.ptype = e.pointerType;
            if ((e.target as HTMLElement).closest("button")) return;
            pointerState.current.down = true;
            pointerState.current.moved = false;
            pointerState.current.sx = e.clientX;
            pointerState.current.sy = e.clientY;
          }}
          onPointerMove={(e) => {
            if (!pointerState.current.down) return;
            if (
              Math.abs(e.clientX - pointerState.current.sx) > 8 ||
              Math.abs(e.clientY - pointerState.current.sy) > 8
            ) {
              pointerState.current.moved = true;
            }
            if (zoomed && stageRef.current) {
              const r = stageRef.current.getBoundingClientRect();
              const ox = Math.max(
                0,
                Math.min(100, ((e.clientX - r.left) / r.width) * 100)
              );
              const oy = Math.max(
                0,
                Math.min(100, ((e.clientY - r.top) / r.height) * 100)
              );
              setOrigin(`${ox}% ${oy}%`);
            }
          }}
          onPointerUp={(e) => {
            if (!pointerState.current.down) return;
            pointerState.current.down = false;
            const dx = e.clientX - pointerState.current.sx;
            const dy = e.clientY - pointerState.current.sy;
            if (
              !zoomed &&
              Math.abs(dx) > 50 &&
              Math.abs(dx) > Math.abs(dy) * 1.3
            ) {
              const next = lightboxIndex + (dx < 0 ? 1 : -1);
              if (next >= 0 && next < lightboxItems.length) {
                setLightboxIndex(next);
              }
              return;
            }
            if (!pointerState.current.moved && e.pointerType !== "mouse") {
              const now = Date.now();
              if (now - pointerState.current.lastTap < 320) {
                zoomAt(e.clientX, e.clientY);
                pointerState.current.lastTap = 0;
              } else {
                pointerState.current.lastTap = now;
              }
            }
          }}
          onPointerCancel={() => {
            pointerState.current.down = false;
          }}
        >
          <img
            src={item.src}
            alt={item.alt}
            className={PHOTO_RE.test(item.src) ? "ph" : undefined}
            style={{
              opacity: imgOpacity,
              transformOrigin: origin || undefined,
            }}
            onDoubleClick={(e) => {
              e.preventDefault();
              if (pointerState.current.ptype === "mouse") {
                zoomAt(e.clientX, e.clientY);
              }
            }}
          />
          <span className="lb-hint">
            {isTouchHint ? "Double-tap to zoom" : "Double-click to zoom"}
          </span>
          <button
            className="lb-nav lb-prev"
            type="button"
            aria-label="Previous item"
            disabled={lightboxIndex === 0}
            onClick={() => setLightboxIndex(Math.max(0, lightboxIndex - 1))}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button
            className="lb-nav lb-next"
            type="button"
            aria-label="Next item"
            disabled={lightboxIndex === lightboxItems.length - 1}
            onClick={() =>
              setLightboxIndex(
                Math.min(lightboxItems.length - 1, lightboxIndex + 1)
              )
            }
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <button
            className="lb-x"
            type="button"
            aria-label="Close"
            onClick={closeLightbox}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <figcaption className="lb-cap">
          <div>
            <h3>{item.name}</h3>
            {item.desc ? <p className="lb-d">{item.desc}</p> : null}
          </div>
          <div className="lb-r">
            <span className="lb-p">{item.price}</span>
            <span className="lb-n">
              {lightboxItems.length > 1
                ? `${lightboxIndex + 1} / ${lightboxItems.length}`
                : ""}
            </span>
          </div>
        </figcaption>
      </figure>
    </div>
  );
}
