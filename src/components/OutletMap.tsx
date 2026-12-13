"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useCms, StoreEntry } from "@/lib/cms";
import { MapSvgDefs } from "@/components/MapSvgDefs";

interface OutletMapProps {
  heading: string;
  lede: string;
  showAllLink?: boolean;
}

const CP = {
  s: 10070.691467346065,
  tx: -15379.546727384233,
  ty: 4879.682113180462,
};
const MP = {
  s: 194738.71211357505,
  tx: -306856.3513069869,
  ty: 83744.35932007058,
};
const CITIES: Record<string, [number, number]> = {
  Dhaka: [512, 568.7],
  Chattogram: [752.9, 846.4],
  Sylhet: [767.9, 359.4],
  Rajshahi: [194.1, 460.1],
  Khulna: [358.7, 753.3],
  Barishal: [501.6, 780.9],
  Rangpur: [312.1, 194.3],
  Mymensingh: [513.3, 388.1],
};
const THANAS: Record<string, [number, number]> = {
  Uttara: [376.8, 150.3],
  Mirpur: [268.7, 444.5],
  Gulshan: [438, 458.8],
  Dhanmondi: [306.9, 623.1],
  Malibagh: [468.5, 568.9],
  Motijheel: [471.3, 663.9],
  Cantonment: [400.3, 368.5],
  Narayanganj: [690.6, 984.1],
  Mohammadpur: [252.5, 573.9],
  Jatrabari: [573.4, 742.6],
  Badda: [564.1, 429.5],
};
const THANA_IDS: Record<string, string> = {
  Dhanmondi: "mT0",
  Gulshan: "mT1",
  Rampura: "mT2",
  Mirpur: "mT3",
  Uttara: "mT4",
  "Narayanganj Sadar": "mT5",
};
const NS = "http://www.w3.org/2000/svg";
const TOUR_MS = 3800;
const BASE_RZ = -14;
const BASE_TILT = 56;

function raw(
  P: { s: number; tx: number; ty: number },
  lon: number,
  lat: number
): [number, number] {
  return [
    (P.s * lon * Math.PI) / 180 + P.tx,
    P.ty - P.s * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)),
  ];
}

function proj(
  P: { s: number; tx: number; ty: number },
  lon: number,
  lat: number
): [number, number] {
  const r = raw(P, lon, lat);
  return [r[0] / 10, r[1] / 12];
}

function inMetro(st: StoreEntry): boolean {
  return st.lon > 90.32 && st.lon < 90.54 && st.lat > 23.54 && st.lat < 23.91;
}

function esc(s: string): string {
  return String(s).replace(/[&<>"]/g, (c) => {
    const m: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
    };
    return m[c] || c;
  });
}

function pinSVG(kind: "flag" | "cluster" | "pin", n: string | number): string {
  if (kind === "flag") {
    return '<svg viewBox="0 0 58 76" aria-hidden="true"><path d="M29 75C29 75 3 46 3 28a26 26 0 1 1 52 0c0 18-26 47-26 47z" fill="#1F2421"/><path d="M29 75C29 75 55 46 55 28a26 26 0 0 0-26-26" fill="#1F2421"/><circle cx="29" cy="28" r="17" fill="#FFFFFF"/><text x="29" y="33" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="14" fill="#1F2421">24/7</text></svg>';
  }
  if (kind === "cluster") {
    return (
      '<svg viewBox="0 0 58 76" aria-hidden="true"><path d="M29 75C29 75 3 46 3 28a26 26 0 1 1 52 0c0 18-26 47-26 47z" fill="#1F2421"/><path d="M29 75C29 75 55 46 55 28a26 26 0 0 0-26-26" fill="#1F2421"/><circle cx="29" cy="28" r="17" fill="#FFFFFF"/><text x="29" y="34" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="18" fill="#1F2421">' +
      n +
      "</text></svg>"
    );
  }
  return '<svg viewBox="0 0 42 56" aria-hidden="true"><path d="M21 55C21 55 2 34 2 21a19 19 0 1 1 38 0c0 13-19 34-19 34z" fill="#556B4E"/><path d="M21 55C21 55 40 34 40 21A19 19 0 0 0 21 2" fill="#1F2421" opacity=".22"/><circle cx="21" cy="21" r="14" fill="#FFFFFF"/><use href="#lg-icon" fill="#556B4E" stroke="#556B4E" stroke-width="5" transform="translate(10.6 12.9) scale(.184) translate(-364.4 -154.3)"/></svg>';
}

function arcPath(a: [number, number], b: [number, number]): string {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const k = 0.16;
  const c1: [number, number] = [mx - dy * k, my + dx * k];
  const c2: [number, number] = [mx + dy * k, my - dx * k];
  const far = (q: [number, number]) =>
    Math.pow(q[0] - 560, 2) + Math.pow(q[1] - 560, 2);
  const c = far(c1) < far(c2) ? c1 : c2;
  return `M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${c[0].toFixed(1)} ${c[1].toFixed(
    1
  )} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
}

export function OutletMap({
  heading,
  lede,
  showAllLink = false,
}: OutletMapProps) {
  const { stores } = useCms();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !stores.length) return;

    const stage = root.querySelector<HTMLElement>(".smap-stage");
    const country = root.querySelector<HTMLElement>(".zoomer.country");
    const metro = root.querySelector<HTMLElement>(".zoomer.metro");
    const mtop = metro?.querySelector<SVGSVGElement>(".land.top");
    const ctop = country?.querySelector<SVGSVGElement>(".land.top");
    const list = root.querySelector<HTMLUListElement>(".slist");
    const card = root.querySelector<HTMLElement>(".smap-card");

    if (!stage || !country || !metro || !mtop || !ctop || !list || !card) {
      return;
    }

    // Reset dynamic DOM before mounting (handles StrictMode & store updates)
    root.classList.remove("live", "landed", "free", "zoomed", "uzoomed");
    list.innerHTML = "";
    list.classList.remove("is-dhaka");
    card.hidden = true;
    card.innerHTML = "";
    country
      .querySelectorAll(".city,.pshadow,.pring,.pin")
      .forEach((n) => n.remove());
    metro
      .querySelectorAll(".city,.pshadow,.pring,.pin")
      .forEach((n) => n.remove());
    mtop.querySelectorAll(".hlx,.arcs").forEach((n) => n.remove());
    ctop.querySelectorAll(".arcs").forEach((n) => n.remove());
    stage.querySelectorAll(".smap-zoom").forEach((n) => n.remove());

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const DK: [number, number] = [90.415, 23.76];
    const dk = proj(CP, DK[0], DK[1]);
    root.style.setProperty("--ox", dk[0] + "%");
    root.style.setProperty("--oy", dk[1] + "%");

    const addLabel = (
      layer: HTMLElement,
      txt: string,
      x: number,
      y: number,
      cls: string
    ) => {
      const el = document.createElement("span");
      el.className = "city" + (cls ? " " + cls : "");
      el.textContent = txt;
      el.style.left = x + "%";
      el.style.top = y + "%";
      layer.appendChild(el);
    };

    const makePin = (
      layer: HTMLElement,
      x: number,
      y: number,
      kind: "flag" | "cluster" | "pin",
      label: string,
      tag: string,
      n: string | number,
      d: string
    ) => {
      const sh = document.createElement("span");
      sh.className = "pshadow";
      sh.style.left = x + "%";
      sh.style.top = y + "%";
      sh.style.setProperty("--d", d);
      sh.innerHTML = "<i></i>";

      const ring = document.createElement("span");
      ring.className = "pring" + (kind !== "pin" ? " on" : "");
      ring.style.left = x + "%";
      ring.style.top = y + "%";
      ring.style.setProperty("--d", d);
      ring.innerHTML = "<i></i>";

      const pin = document.createElement("span");
      pin.className = "pin" + (kind !== "pin" ? " flag" : "");
      pin.style.left = x + "%";
      pin.style.top = y + "%";
      pin.style.setProperty("--d", d);
      pin.innerHTML = `<button class="pin-btn" type="button" aria-label="${esc(
        label
      )}">${pinSVG(kind, n)}</button><span class="ptag">${esc(tag)}</span>`;

      layer.appendChild(ring);
      layer.appendChild(sh);
      layer.appendChild(pin);
      return { pin, sh, ring, metro: false };
    };

    Object.keys(CITIES).forEach((k) => {
      const c = CITIES[k];
      addLabel(
        country,
        k,
        c[0] / 10 +
          (k === "Rajshahi"
            ? 5
            : k === "Chattogram"
              ? -5
              : k === "Khulna"
                ? -4
                : k === "Barishal"
                  ? 1.5
                  : 0),
        c[1] / 12 + (k === "Dhaka" ? -4.6 : k === "Barishal" ? -1.2 : 1.8),
        k === "Dhaka"
          ? "dhaka"
          : ["Rajshahi", "Rangpur", "Mymensingh", "Barishal"].includes(k)
            ? "minor"
            : ""
      );
    });

    Object.keys(THANAS).forEach((k) => {
      const c = THANAS[k];
      addLabel(metro, k, c[0] / 10, c[1] / 12 + 2.4, "thana");
    });

    const metroStores = stores.filter(inMetro).length;
    const cluster = makePin(
      country,
      dk[0],
      dk[1],
      "cluster",
      `Show ${metroStores} outlets in Dhaka`,
      `Dhaka · ${metroStores} outlets`,
      metroStores,
      "0s"
    );

    const hl: Record<number, SVGUseElement> = {};
    stores.forEach((st, i) => {
      if (!st.thana || !THANA_IDS[st.thana]) return;
      const u = document.createElementNS(NS, "use");
      u.setAttribute("href", "#" + THANA_IDS[st.thana]);
      u.setAttribute("class", "hlx");
      mtop.insertBefore(u, mtop.querySelector(".inner"));
      hl[i] = u;
    });

    const pins: ReturnType<typeof makePin>[] = [];
    const items: HTMLButtonElement[] = [];
    const rows: HTMLLIElement[] = [];
    const grpHeads: HTMLLIElement[] = [];
    let lastG: string | null = null;
    const nMetro = stores.filter((s) => inMetro(s)).length;

    let current = -1;
    let view = "bd";
    let tour: number | null = null;
    let landed = false;
    let visible = false;
    let rafId = 0;
    const timers: number[] = [];

    const segs = Array.from(root.querySelectorAll<HTMLButtonElement>(".seg button"));

    const stopTour = () => {
      if (tour !== null) {
        clearInterval(tour);
        tour = null;
      }
      items.forEach((b) => b.classList.remove("tour"));
    };

    const arcs: {
      path: SVGPathElement;
      dot: SVGCircleElement;
      len: number;
      i: number;
      metro: boolean;
      phase: number;
    }[] = [];

    const clearSel = () => {
      current = -1;
      card.hidden = true;
      pins.forEach((p) => p.pin.classList.remove("active"));
      items.forEach((b) => b.classList.remove("active"));
      Object.keys(hl).forEach((k) => hl[Number(k)].classList.remove("act"));
      arcs.forEach((A) => A.path.classList.remove("act"));
    };

    const setView = (v: string) => {
      view = v;
      root.classList.toggle("zoomed", v === "dhaka");
      segs.forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          b.getAttribute("data-view") === v ? "true" : "false"
        )
      );
      rows.forEach((li) => {
        li.hidden = v === "dhaka" && li.getAttribute("data-g") !== "m";
      });
      grpHeads.forEach((h) => {
        h.hidden = v === "dhaka";
      });
      list.classList.toggle("is-dhaka", v === "dhaka");
      if (current >= 0 && pins[current].metro !== (v === "dhaka")) {
        card.hidden = true;
      }
    };

    const select = (i: number, user: boolean) => {
      const st = stores[i];
      if (!st) return;
      if (user) stopTour();
      if (pins[i].metro !== (view === "dhaka")) {
        setView(pins[i].metro ? "dhaka" : "bd");
      }
      current = i;
      pins.forEach((p, k) => p.pin.classList.toggle("active", k === i));
      items.forEach((b, k) => {
        b.classList.toggle("active", k === i);
        b.classList.remove("tour");
      });
      Object.keys(hl).forEach((k) =>
        hl[Number(k)].classList.toggle("act", Number(k) === i)
      );
      arcs.forEach((A) => A.path.classList.toggle("act", A.i === i));
      if (tour !== null) items[i].classList.add("tour");

      if (user || stage.clientWidth > 620) {
        card.innerHTML =
          `<div class="tagline"><span>${esc(st.tag)}</span>` +
          (st.h24
            ? '<span class="pill24"><span class="pulse"></span>Open now</span>'
            : "") +
          `</div><h3 class="sct">${esc(st.name)}</h3><p>${esc(st.address)}</p>` +
          (st.hours ? `<p>${esc(st.hours)}</p>` : "") +
          `<div class="row"><a class="btn btn-olive" href="${esc(
            st.map
          )}" target="_blank" rel="noopener noreferrer">Directions</a>` +
          (st.fp
            ? `<a class="btn btn-line fpb" href="${esc(
                st.fp
              )}" target="_blank" rel="noopener noreferrer">foodpanda ↗</a>`
            : "") +
          `<button class="x" type="button" aria-label="Close">×</button></div>`;
        card.querySelector(".x")?.addEventListener("click", () => {
          stopTour();
          clearSel();
        });
        card.hidden = false;
        card.classList.remove("pop");
        void card.offsetWidth;
        card.classList.add("pop");
      } else {
        card.hidden = true;
      }
    };

    cluster.pin.querySelector("button")?.addEventListener("click", (e) => {
      e.stopPropagation();
      stopTour();
      setView("dhaka");
    });

    stores.forEach((st, i) => {
      const g = inMetro(st) ? "m" : "o";
      if (g !== lastG) {
        lastG = g;
        const gh = document.createElement("li");
        gh.className = "sgrp";
        gh.setAttribute("data-g", g);
        gh.setAttribute("aria-hidden", "true");
        gh.innerHTML = `<span>${
          g === "m" ? "Dhaka &amp; Narayanganj" : "Other cities"
        }</span><i>${g === "m" ? nMetro : stores.length - nMetro}</i>`;
        list.appendChild(gh);
        grpHeads.push(gh);
      }
      const m = inMetro(st);
      const p = m ? proj(MP, st.lon, st.lat) : proj(CP, st.lon, st.lat);
      const pp = makePin(
        m ? metro : country,
        p[0],
        p[1],
        st.h24 ? "flag" : "pin",
        st.name,
        st.short,
        "",
        i * 0.16 + "s"
      );
      pp.metro = m;
      pp.pin.querySelector("button")?.addEventListener("click", (e) => {
        e.stopPropagation();
        select(i, true);
      });
      pins.push(pp);

      const li = document.createElement("li");
      li.innerHTML = `<button type="button"><span class="n">${
        i + 1
      }</span><span><b>${esc(st.short)}</b><small>${esc(st.area)}</small></span>${
        st.h24
          ? '<span class="pill24"><span class="pulse"></span>24 hours</span>'
          : ""
      }</button>`;
      const btn = li.querySelector("button") as HTMLButtonElement;
      btn.addEventListener("click", () => select(i, true));
      li.setAttribute("data-g", g);
      list.appendChild(li);
      items.push(btn);
      rows.push(li);
    });

    let flagIdx = 0;
    stores.forEach((s, k) => {
      if (s.h24) flagIdx = k;
    });

    let built = false;
    const buildArcs = () => {
      if (built) return;
      built = true;
      const gm = document.createElementNS(NS, "g");
      gm.setAttribute("class", "arcs");
      mtop.appendChild(gm);
      const gc = document.createElementNS(NS, "g");
      gc.setAttribute("class", "arcs");
      ctop.appendChild(gc);
      const fa = raw(MP, stores[flagIdx].lon, stores[flagIdx].lat);
      const ca = raw(CP, DK[0], DK[1]);
      let n = 0;
      stores.forEach((st, i) => {
        if (i === flagIdx) return;
        const m = inMetro(st);
        const g = m ? gm : gc;
        const path = document.createElementNS(NS, "path");
        path.setAttribute("class", "arc");
        path.setAttribute(
          "d",
          m
            ? arcPath(fa, raw(MP, st.lon, st.lat))
            : arcPath(ca, raw(CP, st.lon, st.lat))
        );
        g.appendChild(path);
        let len = 0;
        try {
          len = path.getTotalLength();
        } catch {
          // ignore
        }
        path.style.strokeDasharray = String(len);
        path.style.strokeDashoffset = String(len);
        path.style.transitionDelay = n * 0.12 + "s";

        const dot = document.createElementNS(NS, "circle");
        dot.setAttribute("class", "adot");
        dot.setAttribute("r", "7");
        dot.style.opacity = "0";
        g.appendChild(dot);

        arcs.push({ path, dot, len, i, metro: m, phase: n * 0.23 });
        n++;
      });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          arcs.forEach((A) => {
            A.path.style.strokeDashoffset = "0";
          });
        });
      });
    };

    // Drag, rotate, pinch/buttons zoom
    let drag: {
      x: number;
      y: number;
      rz: number;
      tilt: number;
      px: number;
      py: number;
    } | null = null;
    let tRz = 0;
    let tTilt = 0;
    let cRz = 0;
    let cTilt = 0;
    let uz = 1;
    let px = 0;
    let py = 0;
    const ptrs: Record<number, { x: number; y: number }> = {};
    let pinch: { d: number; z: number } | null = null;
    const MAXZ = 4;

    const zc = document.createElement("div");
    zc.className = "smap-zoom";
    zc.innerHTML =
      '<button type="button" class="zi" aria-label="Zoom in">+</button><button type="button" class="zo" aria-label="Zoom out">\u2212</button><button type="button" class="zr" aria-label="Reset map">\u21BA</button>';
    stage.appendChild(zc);
    const zIn = zc.querySelector<HTMLButtonElement>(".zi")!;
    const zOut = zc.querySelector<HTMLButtonElement>(".zo")!;
    const zReset = zc.querySelector<HTMLButtonElement>(".zr")!;

    const applyZoom = () => {
      const lim = (uz - 1) * stage.clientWidth * 0.45;
      const limY = (uz - 1) * stage.clientHeight * 0.45;
      px = Math.max(-lim, Math.min(lim, px));
      py = Math.max(-limY, Math.min(limY, py));
      if (uz <= 1.001) {
        px = 0;
        py = 0;
      }
      root.style.setProperty("--uz", uz.toFixed(3));
      root.style.setProperty("--px", px.toFixed(1) + "px");
      root.style.setProperty("--py", py.toFixed(1) + "px");
      root.classList.toggle("uzoomed", uz > 1.02);
      zIn.disabled = uz >= MAXZ - 0.01;
      zOut.disabled = uz <= 1.001;
    };

    const zoomTo = (z: number) => {
      uz = Math.max(1, Math.min(MAXZ, z));
      applyZoom();
    };

    zIn.addEventListener("click", (e) => {
      e.stopPropagation();
      stopTour();
      zoomTo(uz * 1.5);
    });
    zOut.addEventListener("click", (e) => {
      e.stopPropagation();
      zoomTo(uz / 1.5);
    });
    zReset.addEventListener("click", (e) => {
      e.stopPropagation();
      tRz = 0;
      tTilt = 0;
      zoomTo(1);
    });

    const segHandlers: (() => void)[] = [];
    segs.forEach((b) => {
      const handler = () => {
        stopTour();
        setView(b.getAttribute("data-view") || "bd");
        zoomTo(1);
      };
      b.addEventListener("click", handler);
      segHandlers.push(() => b.removeEventListener("click", handler));
    });

    let lastTap = 0;
    const onPointerDown = (e: PointerEvent) => {
      if (
        !landed ||
        (e.target as HTMLElement).closest(
          "button,a,.smap-card,.smap-zoom"
        )
      ) {
        return;
      }
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      const ids = Object.keys(ptrs).map(Number);
      if (ids.length === 2) {
        const a = ptrs[ids[0]];
        const b = ptrs[ids[1]];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: uz };
        drag = null;
      } else {
        const now = Date.now();
        if (e.pointerType === "touch" && now - lastTap < 300) {
          zoomTo(uz < 1.8 ? 2.2 : 1);
          lastTap = 0;
          return;
        }
        lastTap = now;
        drag = { x: e.clientX, y: e.clientY, rz: tRz, tilt: tTilt, px, py };
      }
      stage.classList.add("dragging");
      stopTour();
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!ptrs[e.pointerId]) return;
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      const ids = Object.keys(ptrs).map(Number);
      if (pinch && ids.length >= 2) {
        const a = ptrs[ids[0]];
        const b = ptrs[ids[1]];
        zoomTo((pinch.z * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.d);
        e.preventDefault();
        return;
      }
      if (!drag) return;
      if (uz > 1.02) {
        px = drag.px + (e.clientX - drag.x);
        py = drag.py + (e.clientY - drag.y);
        applyZoom();
        return;
      }
      tRz = Math.max(-55, Math.min(55, drag.rz + (e.clientX - drag.x) * 0.28));
      tTilt = Math.max(
        -20,
        Math.min(10, drag.tilt + (drag.y - e.clientY) * 0.12)
      );
    };

    const endDrag = (e?: PointerEvent) => {
      if (e) delete ptrs[e.pointerId];
      if (Object.keys(ptrs).length < 2) pinch = null;
      if (!Object.keys(ptrs).length) {
        drag = null;
        stage.classList.remove("dragging");
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      zoomTo(uz * (e.deltaY < 0 ? 1.12 : 1 / 1.12));
    };

    stage.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);
    stage.addEventListener("wheel", onWheel, { passive: false });
    applyZoom();

    let t0 = 0;
    const loop = (ts: number) => {
      rafId = requestAnimationFrame(loop);
      if (!visible || !root.offsetParent || document.hidden) return;
      if (!t0) t0 = ts;
      const t = (ts - t0) / 1000;
      cRz += (tRz - cRz) * 0.14;
      cTilt += (tTilt - cTilt) * 0.14;
      root.style.setProperty(
        "--rz",
        (BASE_RZ + cRz + (reduce ? 0 : Math.sin(t * 0.45) * 3.5)).toFixed(2) +
          "deg"
      );
      root.style.setProperty("--tilt", (BASE_TILT + cTilt).toFixed(2) + "deg");
      if (!reduce) {
        arcs.forEach((A) => {
          if (!A.len || A.metro !== (view === "dhaka")) return;
          const u = (t * 0.26 + A.phase) % 1;
          const pt = A.path.getPointAtLength(u * A.len);
          A.dot.setAttribute("cx", pt.x.toFixed(1));
          A.dot.setAttribute("cy", pt.y.toFixed(1));
          A.dot.style.opacity = Math.sin(Math.PI * u).toFixed(2);
        });
      }
    };

    const start = () => {
      if (root.classList.contains("live")) return;
      root.classList.add("live");
      const drop = () => {
        [cluster, ...pins].forEach((p) => {
          p.pin.classList.add("on");
          p.sh.classList.add("on");
          p.ring.classList.add("hit");
        });
      };
      const finish = () => {
        landed = true;
        root.classList.add("landed", "free");
        buildArcs();
        rafId = requestAnimationFrame(loop);
        select(flagIdx, false);
        if (!reduce && stores.length > 1) {
          tour = window.setInterval(() => {
            if (!visible || document.hidden) return;
            const nx = (current + 1) % stores.length;
            if (pins[nx].metro !== (view === "dhaka")) {
              setView(pins[nx].metro ? "dhaka" : "bd");
            }
            select(nx, false);
          }, TOUR_MS);
          items[flagIdx]?.classList.add("tour");
        }
      };
      if (reduce) {
        setView("dhaka");
        drop();
        finish();
        return;
      }
      timers.push(window.setTimeout(() => setView("dhaka"), 1500));
      timers.push(window.setTimeout(drop, 2700));
      timers.push(
        window.setTimeout(finish, 2700 + 950 + stores.length * 160 + 150)
      );
    };

    let ioVis: IntersectionObserver | null = null;
    let ioStart: IntersectionObserver | null = null;

    if ("IntersectionObserver" in window) {
      ioVis = new IntersectionObserver(
        (es) => {
          visible = es[0].isIntersecting;
        },
        { threshold: 0 }
      );
      ioVis.observe(stage);

      if (reduce) {
        start();
      } else {
        ioStart = new IntersectionObserver(
          (es) => {
            es.forEach((e) => {
              if (e.isIntersecting) {
                start();
                ioStart?.disconnect();
              }
            });
          },
          { threshold: 0.3 }
        );
        ioStart.observe(stage);
      }
    } else {
      visible = true;
      start();
    }

    return () => {
      cancelAnimationFrame(rafId);
      stopTour();
      timers.forEach((t) => clearTimeout(t));
      ioVis?.disconnect();
      ioStart?.disconnect();
      segHandlers.forEach((off) => off());
      stage.removeEventListener("pointerdown", onPointerDown);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerup", endDrag);
      stage.removeEventListener("pointercancel", endDrag);
      stage.removeEventListener("wheel", onWheel);
    };
  }, [stores]);

  return (
    <>
      <MapSvgDefs />
      <section className="smap-sec" aria-label="Outlet map">
        <div className="wrap">
          <div className="smap" data-smap ref={rootRef}>
            <div className="smap-side reveal">
              <span className="eyebrow">Find our outlets</span>
              <h2 dangerouslySetInnerHTML={{ __html: heading }} />
              <p className="lede">{lede}</p>
              <div className="seg" role="group" aria-label="Map view">
                <button type="button" data-view="bd" aria-pressed="true">
                  Bangladesh
                </button>
                <button type="button" data-view="dhaka" aria-pressed="false">
                  Dhaka
                </button>
              </div>
              <ul className="slist" />
              <p className="smap-foot">
                Pins show each outlet by its address.
                {showAllLink ? (
                  <>
                    {" "}
                    <Link href="/outlets">See every address →</Link>
                  </>
                ) : null}
              </p>
            </div>
            <div className="smap-stage">
              <div className="plane">
                <div className="zoomer country">
                  <svg className="land k5" viewBox="0 0 1000 1200">
                    <use href="#bdLand" />
                  </svg>
                  <svg className="land k4" viewBox="0 0 1000 1200">
                    <use href="#bdLand" />
                  </svg>
                  <svg className="land k3" viewBox="0 0 1000 1200">
                    <use href="#bdLand" />
                  </svg>
                  <svg className="land k2" viewBox="0 0 1000 1200">
                    <use href="#bdLand" />
                  </svg>
                  <svg className="land k1" viewBox="0 0 1000 1200">
                    <use href="#bdLand" />
                  </svg>
                  <svg className="land top" viewBox="0 0 1000 1200">
                    <use className="fill" href="#bdLand" />
                    <use className="dist" href="#bdDist" />
                    <use className="div" href="#bdDiv" />
                    <use className="edge" href="#bdLand" />
                  </svg>
                  <svg className="land shine-l" viewBox="0 0 1000 1200">
                    <g clipPath="url(#bdClip)">
                      <rect
                        className="shine"
                        x="0"
                        y="-150"
                        width="340"
                        height="1500"
                      />
                    </g>
                  </svg>
                </div>
                <div className="zoomer metro">
                  <svg className="land k5" viewBox="0 0 1000 1200">
                    <use href="#mLand" />
                  </svg>
                  <svg className="land k4" viewBox="0 0 1000 1200">
                    <use href="#mLand" />
                  </svg>
                  <svg className="land k3" viewBox="0 0 1000 1200">
                    <use href="#mLand" />
                  </svg>
                  <svg className="land k2" viewBox="0 0 1000 1200">
                    <use href="#mLand" />
                  </svg>
                  <svg className="land k1" viewBox="0 0 1000 1200">
                    <use href="#mLand" />
                  </svg>
                  <svg className="land top" viewBox="0 0 1000 1200">
                    <use className="fill" href="#mLand" />
                    <use className="inner" href="#mInner" />
                    <use className="edge" href="#mLand" />
                  </svg>
                  <svg className="land shine-l" viewBox="0 0 1000 1200">
                    <g clipPath="url(#mClip)">
                      <rect
                        className="shine"
                        x="0"
                        y="-150"
                        width="340"
                        height="1500"
                      />
                    </g>
                  </svg>
                </div>
              </div>
              <div className="smap-card" hidden />
              <span className="smap-hint">
                <span className="h-fine">
                  Drag to rotate · Ctrl + scroll to zoom
                </span>
                <span className="h-touch">Pinch or double-tap to zoom</span>
              </span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
