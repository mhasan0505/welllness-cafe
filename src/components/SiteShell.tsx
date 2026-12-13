"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCms } from "@/lib/cms";
import { LogoDefs } from "@/components/LogoDefs";
import { IntroOverlay } from "@/components/IntroOverlay";
import { FoodpandaSheet } from "@/components/FoodpandaSheet";
import { MenuLightbox } from "@/components/MenuLightbox";
import { LenisScroll } from "@/components/LenisScroll";
import { RevealObserver } from "@/components/RevealObserver";

const NAV_ITEMS = [
  { href: "/", key: "home", label: "Home" },
  { href: "/menu", key: "menu", label: "Menu" },
  { href: "/cakes", key: "cakes", label: "Cakes" },
  { href: "/about", key: "about", label: "About" },
  { href: "/outlets", key: "stores", label: "Outlets" },
  { href: "/blog", key: "blog", label: "Blog" },
  { href: "/careers", key: "careers", label: "Careers" },
  { href: "/contact", key: "contact", label: "Contact" },
] as const;

function MobileNavIcon({ id }: { id: string }) {
  switch (id) {
    case "home":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3.5 11 12 4l8.5 7v8.5a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z" />
        </svg>
      );
    case "menu":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9h12v4.5a5.5 5.5 0 0 1-5.5 5.5h-1A5.5 5.5 0 0 1 4 13.5z" />
          <path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16" />
          <path d="M8 3.5c0 1.3 1 1.3 1 2.6M12 3.5c0 1.3 1 1.3 1 2.6" />
        </svg>
      );
    case "cakes":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4.5 20.5V12h15v8.5" />
          <path d="M4.5 15.5c2.5 1.6 5 1.6 7.5 0s5-1.6 7.5 0" />
          <path d="M12 12V8.5" />
          <path d="M12 6c.9-.9.9-1.8 0-2.7-.9.9-.9 1.8 0 2.7z" />
          <path d="M3 20.5h18" />
        </svg>
      );
    case "about":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 20.5c-4.5-2-7-5.3-7-9.5 0-3.6 3-6.5 7-7.5 4 1 7 3.9 7 7.5 0 4.2-2.5 7.5-7 9.5z" />
          <path d="M12 20.5V9" />
        </svg>
      );
    case "stores":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 21s-6.5-5.8-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z" />
          <circle cx="12" cy="9.8" r="2.3" />
        </svg>
      );
    case "blog":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 4.5h10.5L19 8v11.5H5z" />
          <path d="M8.5 10h7M8.5 13.5h7M8.5 17h4" />
        </svg>
      );
    case "careers":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3.5" y="7.5" width="17" height="12" rx="2" />
          <path d="M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2" />
          <path d="M3.5 12.5h17" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
          <path d="M4 7.5l8 5.5 8-5.5" />
        </svg>
      );
  }
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { content, textHtml, openFoodpanda } = useCms();
  const [drawerHidden, setDrawerHidden] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [year, setYear] = useState("2026");

  useEffect(() => {
    setYear(String(new Date().getFullYear()));
  }, []);

  const closeDrawer = useCallback(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setDrawerOpen(false);
    document.body.style.overflow = "";
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(
      () => {
        setDrawerHidden(true);
      },
      reduce ? 0 : 420
    );
  }, []);

  const openDrawer = useCallback(() => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setDrawerHidden(false);
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setDrawerOpen(true);
        const first = drawerRef.current?.querySelector<HTMLElement>("nav a");
        if (first) {
          window.setTimeout(() => {
            try {
              first.focus({ preventScroll: true });
            } catch {
              // ignore
            }
          }, 60);
        }
      });
    });
  }, []);

  useEffect(() => {
    closeDrawer();
  }, [pathname, closeDrawer]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !drawerHidden) {
        closeDrawer();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerHidden, closeDrawer]);

  const settings = content.settings;
  const phone = settings.phone || "+880 1766-663333";
  const phoneHref = "tel:" + String(phone).replace(/[^0-9+]/g, "");
  const facebook = settings.facebook || "https://www.facebook.com/wellnesscafebd";
  const instagram =
    settings.instagram || "https://www.instagram.com/wellnesscafebd/";
  const status = settings.status || "Dhanmondi · Open 24/7";
  const tickerItems = (settings.ticker || []).filter((x) => String(x).trim());
  const tickerVisible = settings.tickerOn !== false && tickerItems.length > 0;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname?.startsWith(href + "/");
  };

  return (
    <>
      <LogoDefs />
      <IntroOverlay />

      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <aside className="ann" aria-label="Announcements" hidden={!tickerVisible}>
        <div className="ann-track">
          {tickerItems.map((item, i) => (
            <span key={`t1-${i}`}>{item}</span>
          ))}
          {tickerItems.map((item, i) => (
            <span key={`t2-${i}`}>{item}</span>
          ))}
        </div>
      </aside>

      <header className="nav">
        <div className="wrap">
          <Link className="brand" href="/" aria-label="Wellness Cafe home">
            <svg
              className="logo"
              viewBox="0 -2.75 364.5 93"
              role="img"
              aria-label="Wellness Cafe"
            >
              <g transform="translate(-364.4 -154.3)">
                <use href="#lg-icon" />
              </g>
              <g transform="translate(-172.7 -256.4)">
                <use href="#lg-well" />
                <use href="#lg-cafe" />
              </g>
            </svg>
          </Link>

          <nav aria-label="Main">
            <ul>
              {NAV_ITEMS.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    data-nav={item.key}
                    aria-current={isActive(item.href) ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav-cta">
            <span className="open-pill">
              <span className="pulse" />
              <span data-s="status">{status}</span>
            </span>
            <button
              className="burger"
              id="burger"
              type="button"
              aria-label="Open menu"
              aria-controls="drawer"
              aria-expanded={drawerOpen}
              onClick={openDrawer}
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <path d="M3 7h14M3 13h14" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div
        ref={drawerRef}
        className={`drawer${drawerOpen ? " open" : ""}`}
        id="drawer"
        hidden={drawerHidden}
      >
        <div className="drawer-bg" data-close onClick={closeDrawer} />
        <div
          className="drawer-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <div className="drawer-top">
            <svg
              className="logo"
              viewBox="0 -2.75 364.5 93"
              role="img"
              aria-label="Wellness Cafe"
            >
              <g transform="translate(-364.4 -154.3)">
                <use href="#lg-icon" />
              </g>
              <g transform="translate(-172.7 -256.4)">
                <use href="#lg-well" />
                <use href="#lg-cafe" />
              </g>
            </svg>
            <button
              className="burger"
              id="closeDrawer"
              type="button"
              aria-label="Close menu"
              onClick={closeDrawer}
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </button>
          </div>
          <nav aria-label="Mobile">
            {NAV_ITEMS.map((item, idx) => (
              <Link
                key={item.key}
                href={item.href}
                data-nav={item.key}
                aria-current={isActive(item.href) ? "page" : undefined}
                style={{ ["--i" as string]: idx }}
                onClick={closeDrawer}
              >
                <span className="dn">
                  <MobileNavIcon id={item.key} />
                </span>
                <span className="dt">{item.label}</span>
                <svg className="da" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            ))}
          </nav>
          <div className="drawer-card" style={{ ["--i" as string]: 8 }}>
            <span className="dc-open">
              <span className="pulse" />
              <span data-s="status">{status}</span>
            </span>
            <div className="dc-btns">
              <a className="dc-btn" href={phoneHref} onClick={closeDrawer}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
                </svg>
                Call us
              </a>
              <a
                className="dc-btn solid"
                href="#foodpanda"
                role="button"
                onClick={(e) => {
                  e.preventDefault();
                  closeDrawer();
                  openFoodpanda();
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 7h12l-1 13H7z" />
                  <path d="M9 7a3 3 0 0 1 6 0" />
                </svg>
                foodpanda
              </a>
            </div>
            <div className="dc-soc">
              <a
                href={facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9H17l.5-4h-4V8.8c0-.5.3-.8.5-.8z" />
                </svg>
              </a>
              <a
                href={instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      <main id="main" tabIndex={-1}>
        {children}
      </main>

      <footer>
        <div className="wrap">
          <div className="fgrid">
            <div className="fbrand">
              <div className="fmarks">
                <svg
                  className="logo"
                  viewBox="302.7 154.3 234.5 195.1"
                  role="img"
                  aria-label="Wellness Cafe"
                >
                  <use href="#lg-icon" />
                  <use href="#lg-well" />
                  <use href="#lg-cafe" />
                </svg>
              </div>
              <div className="soc">
                <a
                  href={facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9H17l.5-4h-4V8.8c0-.5.3-.8.5-.8z" />
                  </svg>
                </a>
                <a
                  href={instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" />
                  </svg>
                </a>
              </div>
            </div>

            <div>
              <h2
                className="fh"
                dangerouslySetInnerHTML={{
                  __html: textHtml("footer.01", "Quick Links"),
                }}
              />
              <ul>
                <li>
                  <Link href="/menu">Menu</Link>
                </li>
                <li>
                  <Link href="/about">About</Link>
                </li>
                <li>
                  <Link href="/cakes">Cakes</Link>
                </li>
                <li>
                  <Link href="/outlets">Outlets</Link>
                </li>
                <li>
                  <Link href="/blog">Blog</Link>
                </li>
                <li>
                  <Link href="/careers">Careers</Link>
                </li>
                <li>
                  <Link href="/contact">Contact</Link>
                </li>
              </ul>
            </div>

            <div>
              <h2
                className="fh"
                dangerouslySetInnerHTML={{
                  __html: textHtml("footer.02", "Address"),
                }}
              />
              <ul>
                <li>House-6, Road-4</li>
                <li>Labaid Specialized Hospital</li>
                <li>Dhanmondi, Dhaka 1205</li>
                <li>
                  <a className="f-tel" href={phoneHref}>
                    <span>{phone}</span>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2
                className="fh"
                dangerouslySetInnerHTML={{
                  __html: textHtml("footer.03", "Connect"),
                }}
              />
              <ul>
                <li>
                  <Link href="/outlets">At the counter</Link>
                </li>
                <li>
                  <a
                    href="#foodpanda"
                    role="button"
                    onClick={(e) => {
                      e.preventDefault();
                      openFoodpanda();
                    }}
                  >
                    foodpanda
                  </a>
                </li>
                <li>
                  <a href={facebook} target="_blank" rel="noopener noreferrer">
                    Facebook
                  </a>
                </li>
                <li>
                  <a href={instagram} target="_blank" rel="noopener noreferrer">
                    Instagram
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="fbase">
            <span>
              © <span id="yr">{year}</span> Wellness Cafe. All rights reserved.
            </span>
            <span>Trade License No: TRAD/DSCC/030032/2022</span>
          </div>
        </div>
      </footer>

      <FoodpandaSheet />
      <MenuLightbox />
      <LenisScroll />
      <RevealObserver />
    </>
  );
}
