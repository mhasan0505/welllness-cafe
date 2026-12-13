"use client";

import { useEffect, useRef, useState } from "react";
import { useCms } from "@/lib/cms";

declare global {
  interface Window {
    __lenis?: {
      stop: () => void;
      start: () => void;
      scrollTo: (
        target: HTMLElement | number | string,
        opts?: { offset?: number }
      ) => void;
    };
  }
}

export function FoodpandaSheet() {
  const { fpOpen, closeFoodpanda, stores } = useCms();
  const [visible, setVisible] = useState(false);
  const [openClass, setOpenClass] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (fpOpen) {
      lastFocusRef.current = document.activeElement as HTMLElement | null;
      setVisible(true);
      document.documentElement.classList.add("ck-lock");
      window.__lenis?.stop();
      const raf = requestAnimationFrame(() => setOpenClass(true));
      const t = window.setTimeout(() => {
        const first = sheetRef.current?.querySelector<HTMLElement>(".fp-row");
        first?.focus();
      }, 40);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(t);
      };
    } else if (visible) {
      setOpenClass(false);
      document.documentElement.classList.remove("ck-lock");
      window.__lenis?.start();
      const t = window.setTimeout(() => {
        setVisible(false);
        lastFocusRef.current?.focus?.();
      }, 240);
      return () => clearTimeout(t);
    }
  }, [fpOpen, visible]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeFoodpanda();
        return;
      }
      if (e.key === "Tab" && sheetRef.current) {
        const focusables =
          sheetRef.current.querySelectorAll<HTMLElement>("a,button");
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [visible, closeFoodpanda]);

  const fpStores = stores.filter((s) => !!s.fp);
  const dhaka = fpStores.filter((s) => s.city === "Dhaka");
  const outside = fpStores.filter((s) => s.city !== "Dhaka");

  return (
    <>
      <div
        className={`fp-scrim${openClass ? " open" : ""}`}
        id="fpScrim"
        hidden={!visible}
        onClick={closeFoodpanda}
      />
      <div
        ref={sheetRef}
        className={`fp${openClass ? " open" : ""}`}
        id="fpSheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="fpT"
        hidden={!visible}
      >
        <div className="fp-head">
          <div>
            <p className="label">Order on foodpanda</p>
            <h2 id="fpT">
              Pick your <em>outlet.</em>
            </h2>
          </div>
          <button
            type="button"
            className="cd-x"
            data-fp-close
            aria-label="Close"
            onClick={closeFoodpanda}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="fp-body" data-lenis-prevent>
          {dhaka.length > 0 && (
            <>
              <p className="fp-g">Dhaka</p>
              <ul>
                {dhaka.map((s) => (
                  <li key={s.short}>
                    <a
                      className="fp-row"
                      href={s.fp}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="fp-n">
                        <b>{s.short}</b>
                        <small>{s.area}</small>
                      </span>
                      <span className="fp-go">
                        Order <span aria-hidden="true">↗</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
          {outside.length > 0 && (
            <>
              <p className="fp-g">Outside Dhaka</p>
              <ul>
                {outside.map((s) => (
                  <li key={s.short}>
                    <a
                      className="fp-row"
                      href={s.fp}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="fp-n">
                        <b>{s.short}</b>
                        <small>{s.area}</small>
                      </span>
                      <span className="fp-go">
                        Order <span aria-hidden="true">↗</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="fp-note">Opens the outlet’s page on foodpanda.</p>
        </div>
      </div>
    </>
  );
}
