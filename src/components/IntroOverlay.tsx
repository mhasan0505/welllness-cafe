"use client";

import { useEffect, useRef } from "react";

export function IntroOverlay() {
  const elRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = elRef.current;
    const v = videoRef.current;
    const root = document.documentElement;
    if (!el || !v) return;

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let done = true;
    let started = false;
    let timers: number[] = [];

    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    const finish = () => {
      if (done) return;
      done = true;
      timers.forEach((t) => clearTimeout(t));
      timers = [];
      try {
        localStorage.setItem("wc_intro_v1", "1");
      } catch {
        // ignore
      }
      el.classList.add("out");
      root.classList.remove("intro-on");
      root.classList.add("intro-done");
      window.setTimeout(() => {
        root.classList.remove("intro-done");
      }, 1200);
      window.setTimeout(() => {
        el.classList.remove("out", "play", "fb", "still");
        try {
          v.pause();
        } catch {
          // ignore
        }
      }, 900);
    };

    const fallback = (still: boolean) => {
      if (started || done) return;
      started = true;
      el.classList.add("fb");
      if (still) el.classList.add("still");
      later(finish, still ? 900 : 2000);
    };

    const matchBg = () => {
      try {
        const c = document.createElement("canvas");
        c.width = c.height = 8;
        const g = c.getContext("2d");
        if (!g) return;
        g.drawImage(v, 0, 0, 40, 40, 0, 0, 8, 8);
        const d = g.getImageData(2, 2, 1, 1).data;
        if (d[3] === 255 && d[1] > 120) {
          el.style.background = `rgb(${d[0]},${d[1]},${d[2]})`;
        }
      } catch {
        // ignore
      }
    };

    const onPlaying = () => {
      try {
        v.playbackRate = 1.6;
      } catch {
        // ignore
      }
      if (done || el.classList.contains("fb")) return;
      started = true;
      el.classList.add("play");
      matchBg();
      later(matchBg, 250);
    };

    const onTimeUpdate = () => {
      if (!done && el.classList.contains("play") && v.currentTime >= 4.2) {
        finish();
      }
    };

    const onError = () => fallback(false);

    const run = () => {
      done = false;
      started = false;
      el.style.background = "";
      if (reduce) {
        fallback(true);
        return;
      }
      try {
        v.preload = "auto";
        v.load();
        v.currentTime = 0.45;
        v.defaultPlaybackRate = 1.6;
        v.playbackRate = 1.6;
      } catch {
        // ignore
      }
      try {
        const p = v.play();
        if (p && p.catch) p.catch(() => fallback(false));
      } catch {
        fallback(false);
      }
      later(() => {
        if (!el.classList.contains("play")) fallback(false);
      }, 1200);
      later(finish, 4500);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        !done &&
        (e.key === "Escape" || e.key === "Enter" || e.key === " ")
      ) {
        finish();
      }
    };

    v.addEventListener("playing", onPlaying);
    v.addEventListener("timeupdate", onTimeUpdate);
    v.addEventListener("ended", finish);
    const srcEl = v.querySelector("source");
    if (srcEl) srcEl.addEventListener("error", onError);
    el.addEventListener("click", finish);
    window.addEventListener("keydown", onKeyDown);

    if (root.classList.contains("intro-on")) {
      run();
    }

    return () => {
      timers.forEach((t) => clearTimeout(t));
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("timeupdate", onTimeUpdate);
      v.removeEventListener("ended", finish);
      if (srcEl) srcEl.removeEventListener("error", onError);
      el.removeEventListener("click", finish);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div
      className="intro"
      id="intro"
      ref={elRef}
      role="img"
      aria-label="Wellness Cafe"
    >
      <video ref={videoRef} muted playsInline preload="none" aria-hidden="true">
        <source id="introData" src="/intro.mp4" type="video/mp4" />
      </video>
      <div className="intro-fb" aria-hidden="true">
        <svg className="logo" viewBox="302.7 154.3 234.5 195.1">
          <g className="fb-icon">
            <use href="#lg-icon" />
          </g>
          <g className="fb-well">
            <use href="#lg-well" />
          </g>
          <g className="fb-cafe">
            <use href="#lg-cafe" />
          </g>
        </svg>
      </div>
    </div>
  );
}
