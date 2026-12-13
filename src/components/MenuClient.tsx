"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useCms, formatTaka, LightboxItem } from "@/lib/cms";
import { WC_DEFAULT, WC_ICONS, resolveAsset } from "@/data/content";

function defaultImgForItem(name: string): string {
  for (const c of WC_DEFAULT.menu.cats) {
    for (const x of c.items) {
      if (x.n === name && x.img) return x.img;
    }
  }
  return "";
}

export function MenuClient() {
  const { content, textHtml, openFoodpanda, openLightbox } = useCms();
  const barRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const lockRef = useRef<number>(0);

  const [activeKey, setActiveKey] = useState("all");
  const [stuck, setStuck] = useState(false);

  const cats = useMemo(() => {
    return (content.menu?.cats || [])
      .map((c) => ({
        ...c,
        activeItems: (c.items || []).filter((x) => x && !x.off),
      }))
      .filter((c) => c.activeItems.length > 0);
  }, [content.menu]);

  const getOffset = () => {
    const nav = document.querySelector<HTMLElement>(".nav");
    const bar = barRef.current;
    return (
      (nav ? nav.getBoundingClientRect().height : 64) +
      (bar ? bar.getBoundingClientRect().height : 56) +
      14
    );
  };

  const scrollChipIntoView = (key: string) => {
    const bar = barRef.current;
    if (!bar) return;
    const chip = bar.querySelector<HTMLElement>(`.chip[data-f="${key}"]`);
    if (!chip) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const left = chip.offsetLeft - bar.clientWidth / 2 + chip.offsetWidth / 2;
    try {
      bar.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
    } catch {
      bar.scrollLeft = left;
    }
  };

  const goToCategory = (key: string) => {
    const grid = gridRef.current;
    if (!grid) return;
    const target =
      key === "all"
        ? grid
        : grid.querySelector<HTMLElement>(`.mcard[data-c="${key}"]`);
    if (!target) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const y =
      target.getBoundingClientRect().top +
      window.scrollY -
      getOffset() +
      (key === "all" ? -40 : 2);
    setActiveKey(key);
    scrollChipIntoView(key);
    lockRef.current = Date.now() + 900;
    window.scrollTo({
      top: Math.max(0, y),
      behavior: reduce ? "auto" : "smooth",
    });
  };

  useEffect(() => {
    let tick = false;
    const spy = () => {
      tick = false;
      const bar = barRef.current;
      const grid = gridRef.current;
      if (!bar || !grid) return;
      if (Date.now() >= lockRef.current) {
        const o = getOffset();
        let f = "all";
        const secs = Array.from(grid.querySelectorAll<HTMLElement>(".mcard"));
        for (let i = 0; i < secs.length; i++) {
          if (secs[i].getBoundingClientRect().top - o <= 8) {
            f = secs[i].getAttribute("data-c") || "all";
          } else {
            break;
          }
        }
        setActiveKey((prev) => {
          if (prev !== f) scrollChipIntoView(f);
          return f;
        });
      }
      const navH =
        document.querySelector<HTMLElement>(".nav")?.getBoundingClientRect()
          .height ?? 64;
      setStuck(bar.getBoundingClientRect().top <= navH + 1);
    };

    const onScroll = () => {
      if (!tick) {
        tick = true;
        requestAnimationFrame(spy);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    spy();

    try {
      const qc = new URLSearchParams(window.location.search).get("c");
      if (qc) {
        const cleaned = qc.replace(/[^a-z]/g, "");
        if (cleaned) {
          const t = window.setTimeout(() => goToCategory(cleaned), 300);
          return () => {
            window.removeEventListener("scroll", onScroll);
            clearTimeout(t);
          };
        }
      }
    } catch {
      // ignore
    }

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const openCategoryPhoto = (
    cat: (typeof cats)[number],
    itemName: string
  ) => {
    const items: LightboxItem[] = cat.activeItems
      .map((r) => {
        const raw = r.img !== undefined ? r.img : defaultImgForItem(r.n);
        const src = resolveAsset(raw);
        if (!src) return null;
        return {
          src,
          alt: r.n,
          name: r.n,
          price: r.p ? formatTaka(r.p) : "Ask at counter",
          desc: r.note || "",
          cat: cat.name,
        };
      })
      .filter((x): x is LightboxItem => x !== null);

    const idx = items.findIndex((x) => x.name === itemName);
    if (idx >= 0) openLightbox(items, idx);
  };

  return (
    <div className="page" data-page="menu">
      <section className="phead" aria-labelledby="m-title">
        <div className="wrap ph-in">
          <div>
            <p
              className="label"
              dangerouslySetInnerHTML={{
                __html: textHtml("menu.01", "Our menu"),
              }}
            />
            <h1
              id="m-title"
              dangerouslySetInnerHTML={{
                __html: textHtml("menu.02", "Sip, bite, <em>repeat.</em>"),
              }}
            />
            <p
              className="lede"
              dangerouslySetInnerHTML={{
                __html: textHtml(
                  "menu.03",
                  "Coffee made to order and fresh bakes from our counter. Prices in Bangladeshi Taka."
                ),
              }}
            />
          </div>
        </div>
        <svg
          className="ph-mark"
          viewBox="364.4 154.3 113.1 87.5"
          aria-hidden="true"
        >
          <use href="#lg-icon" />
        </svg>
      </section>

      <section className="sec" aria-label="Menu items">
        <div className="wrap">
          <h2
            className="sr"
            dangerouslySetInnerHTML={{
              __html: textHtml("menu.04", "Full menu"),
            }}
          />
          <div
            ref={barRef}
            className={`chips mchips${stuck ? " stuck" : ""}`}
            role="group"
            aria-label="Filter menu"
            data-lenis-prevent=""
          >
            <button
              type="button"
              className="chip"
              data-f="all"
              aria-pressed={activeKey === "all"}
              onClick={() => goToCategory("all")}
            >
              All
            </button>
            {cats.map((c) => (
              <button
                key={c.key}
                type="button"
                className="chip"
                data-f={c.key}
                aria-pressed={activeKey === c.key}
                onClick={() => goToCategory(c.key)}
              >
                {c.name}
              </button>
            ))}
          </div>

          <div className="mgroups mgrid" id="menuGrid" ref={gridRef}>
            {cats.map((c) => {
              const iconSvg = WC_ICONS[c.icon] || WC_ICONS.cup || "";
              return (
                <section
                  className="mgroup mcard"
                  data-c={c.key}
                  key={c.key}
                >
                  <div className="mc-h">
                    <span
                      className="mg-ic"
                      dangerouslySetInnerHTML={{ __html: iconSvg }}
                    />
                    <h3>{c.name}</h3>
                    <span className="mc-n">
                      {c.activeItems.length}{" "}
                      {c.activeItems.length === 1 ? "item" : "items"}
                    </span>
                  </div>
                  <div className="mitems">
                    {c.activeItems.map((r) => {
                      const raw =
                        r.img !== undefined ? r.img : defaultImgForItem(r.n);
                      const src = resolveAsset(raw);
                      return (
                        <article className="mi" key={r.n}>
                          <div
                            className={`mi-img${src ? " has" : ""}`}
                            tabIndex={src ? 0 : undefined}
                            role={src ? "button" : undefined}
                            aria-label={
                              src ? `View larger photo of ${r.n}` : undefined
                            }
                            onClick={
                              src ? () => openCategoryPhoto(c, r.n) : undefined
                            }
                            onKeyDown={
                              src
                                ? (e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      e.preventDefault();
                                      openCategoryPhoto(c, r.n);
                                    }
                                  }
                                : undefined
                            }
                          >
                            {src ? (
                              <img
                                src={src}
                                alt={r.n}
                                width={900}
                                height={720}
                                loading="lazy"
                                decoding="async"
                              />
                            ) : (
                              <span
                                dangerouslySetInnerHTML={{ __html: iconSvg }}
                              />
                            )}
                          </div>
                          <div className="mi-b">
                            <h4>{r.n}</h4>
                            {r.note ? <p className="md">{r.note}</p> : null}
                            <span className="mp">
                              {r.p ? formatTaka(r.p) : "Ask at counter"}
                            </span>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          <p
            className="note"
            dangerouslySetInnerHTML={{
              __html: textHtml(
                "menu.05",
                "All prices are in Bangladeshi Taka and include VAT. Menu and prices may change."
              ),
            }}
          />
        </div>
      </section>

      <section className="cta2" aria-labelledby="m-cta">
        <div className="wrap">
          <div className="cta2-box reveal">
            <svg
              className="cta2-mark"
              viewBox="364.4 154.3 113.1 87.5"
              aria-hidden="true"
            >
              <use href="#lg-icon" />
            </svg>
            <div className="cta2-t">
              <p
                className="label"
                dangerouslySetInnerHTML={{
                  __html: textHtml("menu.06", "Visit us"),
                }}
              />
              <h2
                id="m-cta"
                dangerouslySetInnerHTML={{
                  __html: textHtml(
                    "menu.07",
                    "Don’t just crave it. <em>Come get it.</em>"
                  ),
                }}
              />
              <p
                dangerouslySetInnerHTML={{
                  __html: textHtml(
                    "menu.08",
                    "Walk in to any of our 19 outlets, or order on foodpanda."
                  ),
                }}
              />
            </div>
            <div className="cta2-a">
              <Link className="btn btn-solid" href="/outlets">
                Find an Outlet
              </Link>
              <a
                className="btn btn-line"
                href="#foodpanda"
                role="button"
                onClick={(e) => {
                  e.preventDefault();
                  openFoodpanda();
                }}
              >
                Order on foodpanda
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
