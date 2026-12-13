"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

export function LenisScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const mq = (q: string) =>
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia(q).matches;

    if (
      mq("(prefers-reduced-motion: reduce)") ||
      !mq("(hover: hover) and (pointer: fine)")
    ) {
      return;
    }

    const root = document.documentElement;
    document
      .querySelectorAll(".smap-stage, .chips, .cmp-wrap")
      .forEach((el) => el.setAttribute("data-lenis-prevent", ""));

    const lenis = new Lenis({
      lerp: 0.14,
      wheelMultiplier: 1,
      smoothWheel: true,
    });
    window.__lenis = lenis;

    let rafId = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    let stopped = false;
    const iv = window.setInterval(() => {
      const on = root.classList.contains("intro-on");
      if (on && !stopped) {
        lenis.stop();
        stopped = true;
      } else if (!on && stopped) {
        lenis.start();
        stopped = false;
      }
    }, 200);

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const a = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = (a.getAttribute("href") || "").slice(1);
      if (!id || id === "foodpanda" || id === "cake-order") return;
      const el = document.getElementById(id);
      if (el) {
        e.preventDefault();
        history.replaceState(null, "", "#" + id);
        lenis.scrollTo(el, { offset: -88 });
      }
    };
    document.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(iv);
      document.removeEventListener("click", onClick);
      lenis.destroy();
      if (window.__lenis === lenis) {
        delete window.__lenis;
      }
    };
  }, []);

  // Refresh data-lenis-prevent on route changes & scroll to top
  useEffect(() => {
    document
      .querySelectorAll(".smap-stage, .chips, .cmp-wrap")
      .forEach((el) => el.setAttribute("data-lenis-prevent", ""));
  }, [pathname]);

  return null;
}
