"use client";

import Link from "next/link";
import { useCms, formatTaka, mdToHtml, LightboxItem } from "@/lib/cms";
import {
  WC_DEFAULT,
  WC_ICONS,
  resolveAsset,
  resolveRoute,
} from "@/data/content";
import { OutletMap } from "@/components/OutletMap";

function findMenuItem(
  cats: typeof WC_DEFAULT.menu.cats,
  name: string
) {
  for (const c of cats || []) {
    for (const it of c.items || []) {
      if (it.n === name) return { c, it };
    }
  }
  return null;
}

function defaultImgForItem(name: string): string {
  for (const c of WC_DEFAULT.menu.cats) {
    for (const x of c.items) {
      if (x.n === name && x.img) return x.img;
    }
  }
  return "";
}

export function HomeClient() {
  const { content, textHtml, openFoodpanda, openLightbox } = useCms();
  const H = content.hero;

  const favCards = (content.favourites || [])
    .map((f, k) => {
      const m = findMenuItem(content.menu.cats, f.n);
      if (!m || m.it.off) return null;
      const rawImg =
        m.it.img !== undefined ? m.it.img : defaultImgForItem(m.it.n);
      const img = resolveAsset(rawImg);
      return {
        key: `${f.n}-${k}`,
        catKey: m.c.key,
        catName: m.c.name,
        catIcon: WC_ICONS[m.c.icon] || WC_ICONS.cup || "",
        name: f.n,
        desc: f.d || "",
        price: m.it.p ? formatTaka(m.it.p) : "",
        img,
        tone: (k % 3) + 1,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const lightboxItems: LightboxItem[] = favCards
    .filter((c) => !!c.img)
    .map((c) => ({
      src: c.img,
      alt: c.name,
      name: c.name,
      price: c.price || "Price at the counter",
      desc: c.desc,
      cat: c.catName,
    }));

  const openFavPhoto = (name: string) => {
    const idx = lightboxItems.findIndex((x) => x.name === name);
    if (idx >= 0) openLightbox(lightboxItems, idx);
  };

  const isVideoHero = H.type === "video" && !!H.video;
  const heroImg = resolveAsset(
    H.type === "video" ? H.poster || H.image : H.image || "hero.webp"
  );
  const heroVideo = resolveAsset(H.video);
  const heroPoster = resolveAsset(H.poster || H.image);
  const veil = (H.veil == null ? 100 : Number(H.veil)) / 100;

  return (
    <div className="page" data-page="home">
      <section
        className="hero single layered"
        id="hero"
        aria-label="Welcome"
        style={{ ["--hv" as string]: veil }}
      >
        <div className="hero-media" aria-hidden="true">
          {isVideoHero ? (
            <video
              src={heroVideo}
              poster={heroPoster || undefined}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
            />
          ) : (
            <img
              src={heroImg}
              alt="Wellness Cafe coffee counter with the lit logo, fresh bakes and plants"
              width={1700}
              height={1420}
              fetchPriority="high"
            />
          )}
        </div>
        <div className="slides">
          <div className="slide on">
            <div className="wrap">
              <div className="s-text">
                <h1
                  dangerouslySetInnerHTML={{
                    __html: mdToHtml(H.title || "Coffee meets *Calm.*"),
                  }}
                />
                {H.sub ? <p className="sub">{H.sub}</p> : null}
                <div className="actions">
                  {H.b1?.t ? (
                    <Link className="btn btn-solid" href={resolveRoute(H.b1.u)}>
                      {H.b1.t}
                    </Link>
                  ) : null}
                  {H.b2?.t ? (
                    <Link className="btn btn-line" href={resolveRoute(H.b2.u)}>
                      {H.b2.t}
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="h-fav">
        <div className="wrap">
          <div className="headrow reveal">
            <div>
              <p
                className="label"
                dangerouslySetInnerHTML={{
                  __html: textHtml("home.01", "Our favourites"),
                }}
              />
              <h2
                id="h-fav"
                style={{ marginTop: 12 }}
                dangerouslySetInnerHTML={{
                  __html: textHtml("home.02", "Loved at <em>every hour.</em>"),
                }}
              />
            </div>
            <Link className="tlink" href="/menu">
              View the full menu →
            </Link>
          </div>
          <div className="pgrid mt reveal">
            {favCards.map((c) => (
              <article
                className="pcard"
                data-c={c.catKey}
                data-cat={c.catName}
                key={c.key}
              >
                <div
                  className={`pimg t${c.tone}${c.img ? " has" : ""}`}
                  tabIndex={c.img ? 0 : undefined}
                  role={c.img ? "button" : undefined}
                  aria-label={c.img ? `View larger photo of ${c.name}` : undefined}
                  onClick={c.img ? () => openFavPhoto(c.name) : undefined}
                  onKeyDown={
                    c.img
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            openFavPhoto(c.name);
                          }
                        }
                      : undefined
                  }
                >
                  {c.img ? (
                    <img
                      src={c.img}
                      alt={c.name}
                      width={900}
                      height={720}
                      loading="lazy"
                      decoding="async"
                      className="ok"
                    />
                  ) : (
                    <span dangerouslySetInnerHTML={{ __html: c.catIcon }} />
                  )}
                </div>
                <div className="pbody">
                  <h3>{c.name}</h3>
                  {c.desc ? <p>{c.desc}</p> : null}
                  {c.price ? (
                    <span className="pprice">{c.price}</span>
                  ) : (
                    <span className="pprice na">Price at the counter</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="storyband" aria-labelledby="h-story">
        <svg className="sb-pat" aria-hidden="true">
          <defs>
            <pattern
              id="leafPat"
              width="150"
              height="130"
              patternUnits="userSpaceOnUse"
            >
              <use
                href="#lg-icon"
                transform="translate(12 12) scale(.34) translate(-364.4 -154.3)"
              />
              <use
                href="#lg-icon"
                transform="translate(87 77) scale(.34) translate(-364.4 -154.3)"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#leafPat)" />
        </svg>
        <div className="wrap">
          <div className="sb-head reveal">
            <svg
              className="sb-mark"
              viewBox="364.4 154.3 113.1 87.5"
              aria-hidden="true"
            >
              <use href="#lg-icon" />
            </svg>
            <p
              className="label"
              dangerouslySetInnerHTML={{
                __html: textHtml("home.03", "Our story"),
              }}
            />
            <h2
              id="h-story"
              dangerouslySetInnerHTML={{
                __html: textHtml(
                  "home.04",
                  "Coffee for <em>every lifestyle.</em>"
                ),
              }}
            />
            <p
              className="sb-lede"
              dangerouslySetInnerHTML={{
                __html: textHtml(
                  "home.05",
                  "An intimate room, green to soothe your eyes, cozy colours, and a cup crafted the moment you order it."
                ),
              }}
            />
          </div>
          <ol className="sb-cols reveal">
            <li>
              <span>01</span>
              <h3
                dangerouslySetInnerHTML={{
                  __html: textHtml("home.06", "The room"),
                }}
              />
              <p
                dangerouslySetInnerHTML={{
                  __html: textHtml(
                    "home.07",
                    "Calm, green and cozy by design. A place to slow down."
                  ),
                }}
              />
            </li>
            <li>
              <span>02</span>
              <h3
                dangerouslySetInnerHTML={{
                  __html: textHtml("home.08", "The cup"),
                }}
              />
              <p
                dangerouslySetInnerHTML={{
                  __html: textHtml(
                    "home.09",
                    "Every coffee is made to order, the moment you ask."
                  ),
                }}
              />
            </li>
            <li>
              <span>03</span>
              <h3
                dangerouslySetInnerHTML={{
                  __html: textHtml("home.10", "The food"),
                }}
              />
              <p
                dangerouslySetInnerHTML={{
                  __html: textHtml(
                    "home.11",
                    "Fresh bakes, sandwiches, wraps and rice bowls to go with your cup."
                  ),
                }}
              />
            </li>
          </ol>
          <div className="actions sb-act reveal">
            <Link className="btn btn-solid" href="/about">
              Our Story
            </Link>
            <Link className="btn btn-line" href="/outlets">
              Visit Us
            </Link>
          </div>
        </div>
      </section>

      <OutletMap
        heading="Find us <em>near you.</em>"
        lede="Dhaka, Narayanganj, Chattogram, Khulna and Sylhet. Tap a pin or drag the map."
        showAllLink
      />

      <section className="cta2" aria-labelledby="h-cta">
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
                  __html: textHtml("home.12", "Visit us"),
                }}
              />
              <h2
                id="h-cta"
                dangerouslySetInnerHTML={{
                  __html: textHtml(
                    "home.13",
                    "Don’t just crave it. <em>Come get it.</em>"
                  ),
                }}
              />
              <p
                dangerouslySetInnerHTML={{
                  __html: textHtml(
                    "home.14",
                    "Walk in to any of our 19 outlets, or order on foodpanda."
                  ),
                }}
              />
            </div>
            <div className="cta2-a">
              <a
                className="btn btn-solid"
                href="https://www.google.com/maps/search/?api=1&query=Wellness%20Cafe%20Dhanmondi%20%28Outdoor%20/%20Labaid%29%20House-6%2C%20Road-4%2C%20Labaid%20Specialized%20Hospital%2C%20Dhanmondi%2C%20Dhaka%201205%2C%20Bangladesh"
                target="_blank"
                rel="noopener noreferrer"
              >
                Get Directions
              </a>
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
