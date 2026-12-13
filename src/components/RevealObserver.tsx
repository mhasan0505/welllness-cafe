"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const items = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (!items.length) return;

    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in"));
      return;
    }

    document.documentElement.classList.add("js-reveal");

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );

    const vh = window.innerHeight;
    items.forEach((el) => {
      if (el.classList.contains("in")) return;
      if (el.getBoundingClientRect().top < vh * 0.92) {
        el.classList.add("in");
      } else {
        io.observe(el);
      }
    });

    const fallbackTimer = window.setTimeout(() => {
      items.forEach((el) => el.classList.add("in"));
    }, 4000);

    return () => {
      io.disconnect();
      clearTimeout(fallbackTimer);
    };
  }, [pathname]);

  return null;
}
