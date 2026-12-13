"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useCms, formatTaka } from "@/lib/cms";
import { resolveAsset } from "@/data/content";

interface CartItem {
  id: string;
  s: "1" | "0.5";
  q: number;
}

const FEATURED_PICK = [
  "red-velvet",
  "black-forest",
  "strawberry-cheesecake",
  "chocolate-indulgence",
  "biscoff-cheesecake",
  "blueberry-cheesecake",
];

function sizeLabel(s: "1" | "0.5") {
  return s === "1" ? "1 kg" : "0.5 kg";
}

function getDateBounds(days: number) {
  try {
    const t = new Date();
    t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
    t.setDate(t.getDate() + 1);
    const min = t.toISOString().slice(0, 10);
    t.setDate(t.getDate() + days);
    const max = t.toISOString().slice(0, 10);
    return { min, max };
  } catch {
    return { min: "", max: "" };
  }
}

export function CakesClient() {
  const { content, stores, endpoint, textHtml } = useCms();

  const cakes = useMemo(
    () => (content.cakes || []).filter((c) => c && !c.off),
    [content.cakes]
  );

  const cakeMap = useMemo(() => {
    const m: Record<string, (typeof cakes)[number]> = {};
    cakes.forEach((c) => {
      m[c.id] = c;
    });
    return m;
  }, [cakes]);

  const corporate = useMemo(
    () => (content.corporate || []).filter((x) => x && !x.off),
    [content.corporate]
  );

  const settings = content.settings;
  const phone = settings.phone || "+880 1766-663333";
  const phoneHref = "tel:" + String(phone).replace(/[^0-9+]/g, "");
  const deliveryFee =
    Number(settings.deliveryFee) >= 0 && String(settings.deliveryFee) !== ""
      ? Number(settings.deliveryFee)
      : 100;
  const cakeDays = Number(settings.cakeDays) || 90;
  const { min: minDate, max: maxDate } = useMemo(
    () => getDateBounds(cakeDays),
    [cakeDays]
  );

  // Showcase state
  const featured = useMemo(() => {
    const withImg = cakes.filter((c) => !!c.img);
    const list = FEATURED_PICK.map((id) =>
      withImg.find((c) => c.id === id)
    ).filter((x): x is (typeof cakes)[number] => !!x);
    withImg.forEach((c) => {
      if (list.length < 6 && !list.includes(c)) list.push(c);
    });
    return list;
  }, [cakes]);

  const minPrice = useMemo(() => {
    if (!cakes.length) return 900;
    return Math.min(...cakes.map((c) => Number(c.p05) || Number(c.p1)));
  }, [cakes]);

  const [showIdx, setShowIdx] = useState(0);
  const [showClass, setShowClass] = useState<"" | "out" | "in">("");
  const showBusyRef = useRef(false);
  const showIdxRef = useRef(0);
  const showTimerRef = useRef<number | null>(null);

  const switchShow = useCallback(
    (k: number) => {
      if (showBusyRef.current || k === showIdxRef.current || !featured[k]) {
        return;
      }
      const reduce =
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      showIdxRef.current = k;
      if (reduce) {
        setShowIdx(k);
        return;
      }
      showBusyRef.current = true;
      setShowClass("out");
      const pre = new Image();
      pre.src = resolveAsset(featured[k].img);
      window.setTimeout(() => {
        setShowIdx(k);
        setShowClass("in");
        showBusyRef.current = false;
      }, 380);
    },
    [featured]
  );

  const restartShowTimer = useCallback(() => {
    if (showTimerRef.current) clearInterval(showTimerRef.current);
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || featured.length < 2) return;
    showTimerRef.current = window.setInterval(() => {
      if (!document.hidden) {
        switchShow((showIdxRef.current + 1) % featured.length);
      }
    }, 3200);
  }, [featured.length, switchShow]);

  useEffect(() => {
    featured.forEach((c) => {
      const p = new Image();
      p.src = resolveAsset(c.img);
    });
    restartShowTimer();
    return () => {
      if (showTimerRef.current) clearInterval(showTimerRef.current);
    };
  }, [featured, restartShowTimer]);

  // Filter & per-card selected size
  const [filter, setFilter] = useState("all");
  const [selectedSizes, setSelectedSizes] = useState<
    Record<string, "1" | "0.5">
  >({});

  // Basket & Drawer state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [how, setHow] = useState<"Pickup" | "Delivery">("Pickup");
  const [ckErr, setCkErr] = useState("");
  const [ckSubmitting, setCkSubmitting] = useState(false);
  const [ckDone, setCkDone] = useState<{
    visible: boolean;
    isOk: boolean;
    title: string;
    lede: string;
    orderId: string;
    summary: string;
  }>({
    visible: false,
    isOk: false,
    title: "Thank you for your order!",
    lede: "Your order is ready. Call us to place it and we will confirm the details.",
    orderId: "",
    summary: "",
  });
  const [copyLabel, setCopyLabel] = useState("Copy order");

  const drawerRef = useRef<HTMLDivElement>(null);
  const drawerBodyRef = useRef<HTMLDivElement>(null);
  const ckFormRef = useRef<HTMLFormElement>(null);
  const ckSumRef = useRef<HTMLPreElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("wc_cake_cart") || "[]");
      if (Array.isArray(raw)) {
        const clean = raw.filter(
          (x: CartItem) =>
            cakeMap[x.id] && (x.s === "1" || x.s === "0.5") && x.q > 0
        );
        setCart(clean);
      }
    } catch {
      setCart([]);
    }
    setCartLoaded(true);
  }, [cakeMap]);

  useEffect(() => {
    if (!cartLoaded) return;
    try {
      localStorage.setItem("wc_cake_cart", JSON.stringify(cart));
    } catch {
      // ignore
    }
    const count = cart.reduce((a, x) => a + x.q, 0);
    document.body.classList.toggle("has-ckbar", count > 0);
    if (step === 2 && cart.length === 0) setStep(1);
    return () => {
      document.body.classList.remove("has-ckbar");
    };
  }, [cart, cartLoaded, step]);

  const itemPrice = (id: string, s: "1" | "0.5") => {
    const c = cakeMap[id];
    if (!c) return 0;
    return s === "1" ? Number(c.p1) : Number(c.p05);
  };

  const subtotal = cart.reduce((a, x) => a + itemPrice(x.id, x.s) * x.q, 0);
  const fee = step === 2 && how === "Delivery" && cart.length > 0 ? deliveryFee : 0;
  const grandTotal = subtotal + fee;
  const totalCount = cart.reduce((a, x) => a + x.q, 0);

  const openDrawer = useCallback((targetStep?: 1 | 2) => {
    lastFocusRef.current = document.activeElement as HTMLElement | null;
    setCkDone((prev) => (prev.visible && prev.isOk ? { ...prev, visible: false } : prev));
    if (targetStep) setStep(targetStep);
    setDrawerVisible(true);
    document.documentElement.classList.add("ck-lock");
    window.__lenis?.stop();
    requestAnimationFrame(() => setDrawerOpen(true));
    window.setTimeout(() => {
      document.getElementById("ckClose")?.focus();
    }, 30);
  }, []);

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    document.documentElement.classList.remove("ck-lock");
    window.__lenis?.start();
    window.setTimeout(() => {
      setDrawerVisible(false);
      lastFocusRef.current?.focus?.();
    }, 260);
  }, []);

  useEffect(() => {
    if (!drawerVisible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeDrawer();
        return;
      }
      if (e.key === "Tab" && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            "button,a[href],input,select,textarea"
          )
        ).filter(
          (el) => !(el as HTMLButtonElement).disabled && el.offsetParent !== null
        );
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
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerVisible, closeDrawer]);

  const addToCart = (id: string, s: "1" | "0.5") => {
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.id === id && x.s === s);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], q: next[idx].q + 1 };
        return next;
      }
      return [...prev, { id, s, q: 1 }];
    });
    openDrawer(1);
  };

  const updateQty = (idx: number, delta: number) => {
    setCart((prev) => {
      const next = [...prev];
      const q = (next[idx]?.q || 0) + delta;
      if (q <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], q };
      }
      return next;
    });
  };

  const removeItem = (idx: number) => {
    setCart((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCheckoutSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCkErr("");
    const form = e.currentTarget;
    if (!cart.length) {
      setCkErr("Add at least one cake to your order.");
      return;
    }
    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const rawPhone = String(fd.get("phone") || "").trim();
    const phoneDigits = rawPhone.replace(/\D/g, "");
    const dateVal = String(fd.get("date") || "");
    const outletVal = String(fd.get("outlet") || "");
    const addressVal = String(fd.get("address") || "").trim();
    const msgVal = String(fd.get("message") || "").trim();
    const noteVal = String(fd.get("note") || "").trim();

    const fail = (msg: string, selector?: string) => {
      setCkErr(msg);
      if (selector) {
        const el = form.querySelector<HTMLElement>(selector);
        if (el) {
          el.setAttribute("aria-invalid", "true");
          el.focus();
        }
      }
    };

    if (!name) return fail("Please enter your name.", "#ckName");
    if (phoneDigits.length < 10) {
      return fail(
        "Please enter a phone number we can call, like 01XXXXXXXXX.",
        "#ckPhone"
      );
    }
    if (!dateVal) {
      return fail("Please choose the date you need the cake.", "#ckDate");
    }
    if (minDate && dateVal < minDate) {
      return fail(
        "Please order at least 1 day ahead. Choose tomorrow or a later date.",
        "#ckDate"
      );
    }
    if (maxDate && dateVal > maxDate) {
      return fail(
        `We take orders up to ${cakeDays} days ahead. Please pick an earlier date.`,
        "#ckDate"
      );
    }
    if (how === "Delivery" && !addressVal) {
      return fail("Please enter the delivery address.", "#ckAddr");
    }

    const lines = ["Cake order – Wellness Cafe", ""];
    cart.forEach((x) => {
      const c = cakeMap[x.id];
      lines.push(
        `${x.q} × ${c.name} (${sizeLabel(x.s)}) – ${formatTaka(
          itemPrice(x.id, x.s) * x.q
        )}`
      );
    });
    if (how === "Delivery") {
      lines.push(`Delivery (inside Dhaka) – ${formatTaka(deliveryFee)}`);
    }
    lines.push(
      `Total: ${formatTaka(grandTotal)}`,
      "",
      `Name: ${name}`,
      `Phone: ${rawPhone}`,
      `Date: ${dateVal}`,
      how === "Pickup" ? `Pickup at: ${outletVal}` : `Delivery to: ${addressVal}`
    );
    if (msgVal) lines.push(`Message on cake: ${msgVal}`);
    if (noteVal) lines.push(`Instructions: ${noteVal}`);
    const summaryText = lines.join("\n");

    const showManual = (note?: string) => {
      setCkDone({
        visible: true,
        isOk: false,
        title: "Thank you for your order!",
        lede: note || "One quick step: give us a call so we can confirm it.",
        orderId: "",
        summary: summaryText,
      });
    };

    if (!endpoint) {
      showManual();
      return;
    }

    setCkSubmitting(true);
    const payload = {
      name,
      phone: rawPhone,
      date: dateVal,
      method: how,
      where: how === "Pickup" ? outletVal : addressVal,
      message: msgVal,
      note: noteVal,
      total: grandTotal,
      items: [
        ...cart.map((x) => ({
          id: x.id,
          name: cakeMap[x.id].name,
          size: sizeLabel(x.s),
          q: x.q,
          line: formatTaka(itemPrice(x.id, x.s) * x.q),
        })),
        ...(how === "Delivery"
          ? [
              {
                id: "delivery",
                name: "Delivery (inside Dhaka)",
                size: "",
                q: 1,
                line: formatTaka(deliveryFee),
              },
            ]
          : []),
      ],
    };

    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
      const res = await r.json();
      if (!res || !res.ok) throw new Error(res?.error || "failed");
      setCart([]);
      form.reset();
      setHow("Pickup");
      setStep(1);
      setCkDone({
        visible: true,
        isOk: true,
        title: "Thank you for your order!",
        lede: `We will call you on ${rawPhone} to confirm your order.`,
        orderId: res.id || "",
        summary: summaryText,
      });
    } catch {
      showManual(
        "Our online orders are busy right now. Please give us a call so we can confirm it."
      );
    } finally {
      setCkSubmitting(false);
    }
  };

  // Corporate Slider
  const corpGridRef = useRef<HTMLDivElement>(null);
  const corpBoxRef = useRef<HTMLDivElement>(null);
  const [corpPages, setCorpPages] = useState(1);
  const [corpPageIdx, setCorpPageIdx] = useState(0);
  const [corpPrevDis, setCorpPrevDis] = useState(true);
  const [corpNextDis, setCorpNextDis] = useState(false);

  useEffect(() => {
    const g = corpGridRef.current;
    const box = corpBoxRef.current;
    if (!g || !box) return;

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let timer: number | null = null;
    let hold = false;
    let vis = true;
    let rel: number | null = null;

    const stepW = () => {
      const t = g.querySelector<HTMLElement>(".cp-tile");
      return t
        ? t.getBoundingClientRect().width +
            parseFloat(getComputedStyle(g).columnGap || "18")
        : g.clientWidth;
    };

    const draw = () => {
      const sw = stepW() || 1;
      const n = Math.max(1, Math.round((g.scrollWidth - g.clientWidth) / sw) + 1);
      const i = Math.min(Math.round(g.scrollLeft / sw), n - 1);
      setCorpPages(n);
      setCorpPageIdx(i);
      setCorpPrevDis(g.scrollLeft < 4);
      setCorpNextDis(g.scrollLeft > g.scrollWidth - g.clientWidth - 4);
    };

    const go = (dir: number) => {
      if (dir > 0 && g.scrollLeft > g.scrollWidth - g.clientWidth - 4) {
        g.scrollTo({ left: 0 });
      } else {
        g.scrollBy({ left: dir * stepW() });
      }
    };

    const pause = (ms: number) => {
      hold = true;
      if (rel) clearTimeout(rel);
      if (ms) {
        rel = window.setTimeout(() => {
          hold = false;
        }, ms);
      }
    };

    const restart = () => {
      if (timer) clearInterval(timer);
      if (!reduce) {
        timer = window.setInterval(() => {
          if (!hold && vis && !document.hidden) go(1);
        }, 2000);
      }
    };

    const onScroll = () => requestAnimationFrame(draw);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(1);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      }
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") pause(0);
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hold = false;
    };
    const onTouchStart = () => pause(0);
    const onTouchEnd = () => pause(3500);
    const onFocusIn = (e: FocusEvent) => {
      if ((e.target as HTMLElement)?.matches?.(":focus-visible")) pause(0);
    };
    const onFocusOut = () => {
      hold = false;
    };

    g.addEventListener("scroll", onScroll, { passive: true });
    g.addEventListener("keydown", onKey);
    box.addEventListener("pointerenter", onEnter);
    box.addEventListener("pointerleave", onLeave);
    box.addEventListener("touchstart", onTouchStart, { passive: true });
    box.addEventListener("touchend", onTouchEnd, { passive: true });
    box.addEventListener("focusin", onFocusIn);
    box.addEventListener("focusout", onFocusOut);
    window.addEventListener("resize", draw);

    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (es) => {
          vis = es[0].isIntersecting;
        },
        { threshold: 0.25 }
      );
      io.observe(box);
    }

    draw();
    restart();

    return () => {
      if (timer) clearInterval(timer);
      if (rel) clearTimeout(rel);
      io?.disconnect();
      g.removeEventListener("scroll", onScroll);
      g.removeEventListener("keydown", onKey);
      box.removeEventListener("pointerenter", onEnter);
      box.removeEventListener("pointerleave", onLeave);
      box.removeEventListener("touchstart", onTouchStart);
      box.removeEventListener("touchend", onTouchEnd);
      box.removeEventListener("focusin", onFocusIn);
      box.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("resize", draw);
    };
  }, [corporate]);

  const scrollCorp = (dir: number) => {
    const g = corpGridRef.current;
    if (!g) return;
    const t = g.querySelector<HTMLElement>(".cp-tile");
    const stepW = t
      ? t.getBoundingClientRect().width +
        parseFloat(getComputedStyle(g).columnGap || "18")
      : g.clientWidth;
    if (dir > 0 && g.scrollLeft > g.scrollWidth - g.clientWidth - 4) {
      g.scrollTo({ left: 0 });
    } else {
      g.scrollBy({ left: dir * stepW });
    }
  };

  // Corporate quote form state
  const [cpErr, setCpErr] = useState("");
  const [cpSending, setCpSending] = useState(false);
  const [cpDoneMsg, setCpDoneMsg] = useState<string | null>(null);

  const handleCorpSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCpErr("");
    const f = e.currentTarget;
    const fd = new FormData(f);
    const co = String(fd.get("company") || "").trim();
    const nm = String(fd.get("name") || "").trim();
    const ph = String(fd.get("phone") || "").trim();
    const dt = String(fd.get("date") || "");
    const qty = Math.max(1, parseInt(String(fd.get("qty") || "1"), 10) || 1);
    const size = String(fd.get("size") || "1 kg");
    const note = String(fd.get("note") || "").trim();

    const fail = (msg: string, sel?: string) => {
      setCpErr(msg);
      if (sel) {
        const el = f.querySelector<HTMLElement>(sel);
        if (el) {
          el.setAttribute("aria-invalid", "true");
          el.focus();
        }
      }
    };

    if (!co) return fail("Please enter your company name.", "#cpCompany");
    if (!nm) return fail("Please enter your name.", "#cpName");
    if (ph.replace(/\D/g, "").length < 10) {
      return fail("Please enter a phone number we can call.", "#cpPhone");
    }
    if (!dt) return fail("Please choose the event date.", "#cpDate");
    if (minDate && dt < minDate) {
      return fail(
        "Please order at least 1 day ahead. Choose tomorrow or a later date.",
        "#cpDate"
      );
    }

    if (!endpoint) {
      setCpDoneMsg(
        `Please call ${phone} to confirm the details with our team.`
      );
      return;
    }

    setCpSending(true);
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          name: nm,
          phone: ph,
          date: dt,
          method: "Corporate",
          where: co,
          message: "",
          note,
          total: 0,
          items: [
            {
              id: "corporate",
              name: "Corporate cake",
              size,
              q: qty,
              line: "Quote",
            },
          ],
        }),
      });
      const res = await r.json();
      if (!res || !res.ok) throw new Error();
      setCpDoneMsg(
        `Request ${res.id} received. We will call you on ${ph} with a design and price.`
      );
    } catch {
      setCpDoneMsg(
        `We could not send it online just now. Please call ${phone}.`
      );
    } finally {
      setCpSending(false);
    }
  };

  const activeShow = featured[showIdx] || featured[0];
  const drawerHeading = ckDone.visible
    ? "Order placed"
    : step === 2
      ? "Checkout"
      : "Your Basket";

  return (
    <div className="page" data-page="cakes">
      <section className="ckhero" aria-labelledby="c-title">
        <div className="wrap ckhero-in">
          <div className="ckhero-text">
            <p
              className="label"
              dangerouslySetInnerHTML={{
                __html: textHtml("cakes.01", "Wellness Cafe · Cake menu"),
              }}
            />
            <h1
              id="c-title"
              dangerouslySetInnerHTML={{
                __html: textHtml(
                  "cakes.02",
                  "Cakes for every <em>celebration.</em>"
                ),
              }}
            />
            <p
              className="lede"
              dangerouslySetInnerHTML={{
                __html: textHtml(
                  "cakes.03",
                  "Birthdays, anniversaries or just because. Baked fresh, finished with your message and ready when you are."
                ),
              }}
            />
            <div className="actions">
              <a className="btn btn-solid" href="#cake-list">
                Choose a cake
              </a>
              <a className="btn btn-line" href="#corporate">
                Corporate orders
              </a>
            </div>
          </div>

          {activeShow ? (
            <div className="ckshow" id="ckShow" aria-label="Featured cakes">
              <div className="ckshow-sq">
                <svg
                  className="ckshow-ring"
                  viewBox="0 0 400 400"
                  aria-hidden="true"
                >
                  <defs>
                    <path
                      id="ckRingPath"
                      d="M200,200 m-176,0 a176,176 0 1,1 352,0 a176,176 0 1,1 -352,0"
                    />
                  </defs>
                  <text>
                    <textPath
                      href="#ckRingPath"
                      textLength="1100"
                      lengthAdjust="spacing"
                    >
                      Baked fresh daily · Your message on top · 1 kg &amp; 0.5
                      kg · Pickup or delivery in Dhaka ·
                    </textPath>
                  </text>
                </svg>
                <div className="ckshow-plate" aria-hidden="true" />
                <div className="ckshow-stage">
                  <img
                    className={`ckshow-img${showClass ? " " + showClass : ""}`}
                    id="ckShowImg"
                    src={resolveAsset(activeShow.img)}
                    alt={activeShow.name}
                    width={560}
                    height={460}
                    fetchPriority="high"
                  />
                </div>
                <a
                  className="ckshow-tag"
                  id="ckShowTag"
                  href="#cake-list"
                  onClick={(e) => {
                    const card = document.querySelector<HTMLElement>(
                      `.ck[data-id="${activeShow.id}"]`
                    );
                    if (!card) return;
                    e.preventDefault();
                    setFilter("all");
                    window.setTimeout(() => {
                      card.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                      });
                      card.classList.add("ck-flash");
                      window.setTimeout(
                        () => card.classList.remove("ck-flash"),
                        1600
                      );
                    }, 30);
                  }}
                >
                  <span className="t-name" id="ckShowName">
                    {activeShow.name}
                  </span>
                  <span className="t-price">
                    <small>1 kg</small>{" "}
                    <b id="ckShowPrice">{formatTaka(activeShow.p1)}</b>
                  </span>
                  <span className="t-go" aria-hidden="true">
                    →
                  </span>
                </a>
                <div className="ckshow-badge" aria-hidden="true">
                  <small>from</small>
                  <b id="ckShowFrom">{formatTaka(minPrice)}</b>
                  <small>0.5 kg</small>
                </div>
              </div>
              <div
                className="ckshow-thumbs"
                id="ckShowThumbs"
                role="group"
                aria-label="Pick a cake to preview"
              >
                {featured.map((c, k) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={k === showIdx}
                    aria-label={c.name}
                    onClick={() => {
                      switchShow(k);
                      restartShowTimer();
                    }}
                  >
                    <img src={resolveAsset(c.img)} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="sec ck-sec" id="cake-list" aria-labelledby="c-list">
        <div className="wrap ck-layout">
          <div className="ck-main">
            <div className="headrow">
              <div>
                <p
                  className="label"
                  dangerouslySetInnerHTML={{
                    __html: textHtml("cakes.04", "Choose your cake"),
                  }}
                />
                <h2
                  id="c-list"
                  style={{ marginTop: 12 }}
                  dangerouslySetInnerHTML={{
                    __html: textHtml("cakes.05", "The cake <em>menu.</em>"),
                  }}
                />
              </div>
              <p className="ck-notice">
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                <span>
                  <b>Order 1 day ahead.</b> Every cake needs at least one day’s
                  notice.
                </span>
              </p>
            </div>

            <div
              className="chips ck-chips"
              role="group"
              aria-label="Filter cakes"
              data-lenis-prevent=""
            >
              {[
                { key: "all", label: "All cakes" },
                { key: "classic", label: "Classic" },
                { key: "chocolate", label: "Chocolate" },
                { key: "cheesecake", label: "Cheesecake" },
              ].map((ch) => (
                <button
                  key={ch.key}
                  type="button"
                  className="chip"
                  data-cf={ch.key}
                  aria-pressed={filter === ch.key}
                  onClick={() => setFilter(ch.key)}
                >
                  {ch.label}
                </button>
              ))}
            </div>

            <div className="ck-grid">
              {cakes.map((c, idx) => {
                const sz = selectedSizes[c.id] || "1";
                const hidden = !(filter === "all" || c.cat === filter);
                const pr = sz === "1" ? c.p1 : c.p05;
                return (
                  <article
                    key={c.id}
                    className="ck"
                    data-id={c.id}
                    data-c={c.cat}
                    hidden={hidden}
                  >
                    <div className={`ck-img${c.photo ? " ph" : ""}`}>
                      <img
                        src={resolveAsset(c.photo || c.img)}
                        data-cut={resolveAsset(c.img)}
                        alt={c.name}
                        width={520}
                        height={400}
                        loading={idx < 4 ? "eager" : "lazy"}
                        decoding="async"
                      />
                    </div>
                    <div className="ck-body">
                      <h3>{c.name}</h3>
                      <div
                        className="ck-size"
                        role="group"
                        aria-label={`Size for ${c.name}`}
                      >
                        <button
                          type="button"
                          data-s="1"
                          aria-pressed={sz === "1"}
                          onClick={() =>
                            setSelectedSizes((p) => ({ ...p, [c.id]: "1" }))
                          }
                        >
                          1 kg<span>{formatTaka(c.p1)}</span>
                        </button>
                        <button
                          type="button"
                          data-s="0.5"
                          aria-pressed={sz === "0.5"}
                          onClick={() =>
                            setSelectedSizes((p) => ({ ...p, [c.id]: "0.5" }))
                          }
                        >
                          0.5 kg<span>{formatTaka(c.p05)}</span>
                        </button>
                      </div>
                      <button
                        type="button"
                        className="btn btn-solid ck-add"
                        onClick={() => addToCart(c.id, sz)}
                      >
                        <span className="ck-add-l">Add to order</span>
                        <span className="ck-add-s" aria-hidden="true">
                          Add
                        </span>
                        <b className="ck-price">{formatTaka(pr)}</b>
                      </button>
                    </div>
                  </article>
                );
              })}

              <div
                className="ck ck-custom"
                data-c="all-only"
                hidden={filter !== "all"}
              >
                <div className="ckc-in">
                  <p className="label">Your own design</p>
                  <h3>Have a design in mind?</h3>
                  <p>
                    Pick the cake and size closest to what you want, then
                    describe the design, colours or theme in <b>Instructions</b>
                    . We will call you to talk it through.
                  </p>
                  <a
                    className="btn btn-line"
                    href="#cake-order"
                    onClick={(e) => {
                      e.preventDefault();
                      openDrawer(1);
                    }}
                  >
                    Add instructions
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec cp-sec" id="corporate" aria-labelledby="c-corp">
        <div className="wrap">
          <div className="av-head reveal">
            <div>
              <p
                className="label"
                dangerouslySetInnerHTML={{
                  __html: textHtml("cakes.06", "For companies"),
                }}
              />
              <h2
                id="c-corp"
                dangerouslySetInnerHTML={{
                  __html: textHtml("cakes.07", "Corporate <em>cakes.</em>"),
                }}
              />
            </div>
            <p
              className="lede"
              dangerouslySetInnerHTML={{
                __html: textHtml(
                  "cakes.08",
                  "Your logo and message printed in edible ink on a fresh cake. For launches, anniversaries, openings and team celebrations, from one cake to a hundred."
                ),
              }}
            />
          </div>

          <ul className="cp-rules reveal">
            <li>
              <b>Order 1 day ahead</b>
              <span>Every cake needs at least one day’s notice.</span>
            </li>
            <li>
              <b>Delivery inside Dhaka</b>
              <span>
                ৳<span>{deliveryFee}</span> per order, or pick it up from your
                outlet.
              </span>
            </li>
            <li>
              <b>Your design</b>
              <span>Send your logo and message with the quote form below.</span>
            </li>
          </ul>

          <div
            className="cp-slider reveal"
            ref={corpBoxRef}
            aria-roledescription="carousel"
            aria-label="Corporate cakes"
          >
            <div className="cp-grid" id="corpGrid" ref={corpGridRef} tabIndex={0}>
              {corporate.map((x, idx) => (
                <figure className="cp-tile" key={`${x.title}-${idx}`}>
                  <div className="cp-img ph">
                    <img
                      src={resolveAsset(x.photo || x.img)}
                      alt={`Corporate cake: ${x.title}`}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <figcaption>
                    <span>{x.tag}</span>
                    <b>{x.title}</b>
                  </figcaption>
                </figure>
              ))}
            </div>
            <div className="cp-ctrl">
              <button
                type="button"
                className="cp-nav"
                aria-label="Previous cakes"
                disabled={corpPrevDis}
                onClick={() => scrollCorp(-1)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m15 6-6 6 6 6" />
                </svg>
              </button>
              <div
                className={`cp-dots${corpPages > 7 ? " num" : ""}`}
                aria-hidden="true"
              >
                {corpPages > 7
                  ? `${corpPageIdx + 1} / ${corpPages}`
                  : Array.from({ length: corpPages }).map((_, k) => (
                      <i
                        key={k}
                        className={k === corpPageIdx ? "on" : undefined}
                      />
                    ))}
              </div>
              <button
                type="button"
                className="cp-nav"
                aria-label="Next cakes"
                disabled={corpNextDis}
                onClick={() => scrollCorp(1)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m9 6 6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>

          <div className="cp-how reveal">
            <div className="cp-steps">
              <p
                className="label"
                dangerouslySetInnerHTML={{
                  __html: textHtml("cakes.09", "How it works"),
                }}
              />
              <ol>
                <li>
                  <b>Send your brief</b>
                  <span>Logo, message, date and how many people.</span>
                </li>
                <li>
                  <b>Approve the design</b>
                  <span>We share a mock-up and the price for your OK.</span>
                </li>
                <li>
                  <b>Delivered on the day</b>
                  <span>Fresh, boxed and on time, anywhere in Dhaka.</span>
                </li>
              </ol>
              <p className="cp-call">
                Prefer to talk? Call <a href={phoneHref}>{phone}</a>
              </p>
            </div>

            <form
              className="cp-form"
              id="cpForm"
              noValidate
              onSubmit={handleCorpSubmit}
              onInput={(e) => {
                (e.target as HTMLElement).removeAttribute("aria-invalid");
                setCpErr("");
              }}
            >
              <h3
                dangerouslySetInnerHTML={{
                  __html: textHtml("cakes.10", "Get a quote"),
                }}
              />
              {cpDoneMsg === null ? (
                <>
                  <div className="cp-row">
                    <label>
                      Company
                      <input
                        name="company"
                        id="cpCompany"
                        autoComplete="organization"
                        required
                      />
                    </label>
                    <label>
                      Your name
                      <input
                        name="name"
                        id="cpName"
                        autoComplete="name"
                        required
                      />
                    </label>
                  </div>
                  <div className="cp-row">
                    <label>
                      Phone
                      <input
                        name="phone"
                        id="cpPhone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="01XXXXXXXXX"
                        required
                      />
                    </label>
                    <label>
                      Event date
                      <input
                        name="date"
                        id="cpDate"
                        type="date"
                        min={minDate}
                        required
                      />
                    </label>
                  </div>
                  <div className="cp-row">
                    <label>
                      Number of cakes
                      <input
                        name="qty"
                        id="cpQty"
                        type="number"
                        min="1"
                        defaultValue="1"
                        inputMode="numeric"
                      />
                    </label>
                    <label>
                      Size
                      <select name="size" id="cpSize" defaultValue="1 kg">
                        <option>1 kg</option>
                        <option>2 kg</option>
                        <option>3 kg</option>
                        <option>4 kg</option>
                        <option>5 kg or more</option>
                        <option>Not sure yet</option>
                      </select>
                    </label>
                  </div>
                  <label>
                    Your idea
                    <textarea
                      name="note"
                      id="cpNote"
                      rows={3}
                      placeholder="Occasion, message on the cake, colours, flavour. We will ask for your logo by email."
                    />
                  </label>
                  <p className="ck-err" id="cpErr" role="alert" hidden={!cpErr}>
                    {cpErr}
                  </p>
                  <button
                    type="submit"
                    className="btn btn-solid cp-send"
                    disabled={cpSending}
                  >
                    {cpSending ? "Sending…" : "Request a quote"}
                  </button>
                </>
              ) : (
                <div className="cp-done" id="cpDone">
                  <b>Thank you!</b>
                  <span id="cpDoneT">{cpDoneMsg}</span>
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Cake Basket Drawer */}
      <div
        className={`ck-scrim${drawerOpen ? " open" : ""}`}
        id="ckScrim"
        hidden={!drawerVisible}
        onClick={closeDrawer}
      />
      <div
        ref={drawerRef}
        className={`ck-cart${drawerOpen ? " open" : ""}`}
        id="cake-order"
        role="dialog"
        aria-modal="true"
        aria-labelledby="c-order"
        hidden={!drawerVisible}
      >
        <div className="cd-head">
          <h2 id="c-order">{drawerHeading}</h2>
          <button
            type="button"
            className="cd-x"
            id="ckClose"
            aria-label="Close basket"
            onClick={closeDrawer}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <form
          ref={ckFormRef}
          id="ckForm"
          className="cd-form"
          noValidate
          hidden={ckDone.visible}
          onSubmit={handleCheckoutSubmit}
          onInput={(e) => {
            (e.target as HTMLElement).removeAttribute("aria-invalid");
            setCkErr("");
          }}
        >
          <div className="cd-body" ref={drawerBodyRef} data-lenis-prevent="">
            <div id="ckStep1" hidden={step !== 1}>
              <ul className="ck-items" id="ckItems">
                {cart.map((x, i) => {
                  const c = cakeMap[x.id];
                  if (!c) return null;
                  const unit = itemPrice(x.id, x.s);
                  return (
                    <li key={`${x.id}-${x.s}`}>
                      <img
                        src={resolveAsset(c.img || c.photo)}
                        alt=""
                        width={72}
                        height={72}
                      />
                      <div className="ci-m">
                        <div className="ci-top">
                          <b>{c.name}</b>
                          <button
                            type="button"
                            className="ci-rm"
                            aria-label={`Remove ${c.name}`}
                            onClick={() => removeItem(i)}
                          >
                            Remove
                          </button>
                        </div>
                        <span className="ci-s">
                          {sizeLabel(x.s)} · {formatTaka(unit)}
                        </span>
                        <div className="ci-row">
                          <div className="ci-q">
                            <button
                              type="button"
                              aria-label={`One less ${c.name}`}
                              onClick={() => updateQty(i, -1)}
                            >
                              −
                            </button>
                            <span aria-live="polite">{x.q}</span>
                            <button
                              type="button"
                              aria-label={`One more ${c.name}`}
                              onClick={() => updateQty(i, 1)}
                            >
                              +
                            </button>
                          </div>
                          <b className="ci-t">{formatTaka(unit * x.q)}</b>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="ck-empty" id="ckEmpty" hidden={cart.length > 0}>
                <p>Your basket is empty.</p>
                <button
                  type="button"
                  className="btn btn-line"
                  onClick={closeDrawer}
                >
                  Browse cakes
                </button>
              </div>
            </div>

            <div id="ckStep2" hidden={step !== 2}>
              <button
                type="button"
                className="ck-back cd-backlink"
                id="ckToBasket"
                onClick={() => {
                  setStep(1);
                  if (drawerBodyRef.current) drawerBodyRef.current.scrollTop = 0;
                }}
              >
                ← Back to basket
              </button>
              <ul className="cd-mini" id="ckMini">
                {cart.map((x) => {
                  const c = cakeMap[x.id];
                  if (!c) return null;
                  return (
                    <li key={`${x.id}-${x.s}`}>
                      <span>
                        {x.q} × {c.name} <small>{sizeLabel(x.s)}</small>
                      </span>
                      <b>{formatTaka(itemPrice(x.id, x.s) * x.q)}</b>
                    </li>
                  );
                })}
              </ul>
              <fieldset className="ck-fs">
                <legend>Your details</legend>
                <label htmlFor="ckName">Name</label>
                <input id="ckName" name="name" autoComplete="name" required />
                <label htmlFor="ckPhone">Phone</label>
                <input
                  id="ckPhone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="01XXXXXXXXX"
                  required
                />
                <label htmlFor="ckDate">Date you need it</label>
                <input
                  id="ckDate"
                  name="date"
                  type="date"
                  min={minDate}
                  max={maxDate}
                  required
                />
                <small className="ck-hint">Order at least 1 day ahead.</small>
                <span className="ck-lbl" id="ckHowLbl">
                  Pickup or delivery
                </span>
                <div
                  className="ck-how"
                  role="radiogroup"
                  aria-labelledby="ckHowLbl"
                >
                  <label>
                    <input
                      type="radio"
                      name="how"
                      value="Pickup"
                      checked={how === "Pickup"}
                      onChange={() => setHow("Pickup")}
                    />{" "}
                    Pickup
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="how"
                      value="Delivery"
                      checked={how === "Delivery"}
                      onChange={() => setHow("Delivery")}
                    />{" "}
                    Delivery
                  </label>
                </div>
                <div id="ckPickup" hidden={how === "Delivery"}>
                  <label htmlFor="ckOutlet">Pickup outlet</label>
                  <select id="ckOutlet" name="outlet">
                    {stores.map((s) => (
                      <option key={s.short}>{s.short}</option>
                    ))}
                  </select>
                </div>
                <div id="ckDeliver" hidden={how !== "Delivery"}>
                  <label htmlFor="ckAddr">
                    Delivery address <small>(inside Dhaka only)</small>
                  </label>
                  <textarea
                    id="ckAddr"
                    name="address"
                    rows={2}
                    placeholder="House, road, area, Dhaka"
                  />
                </div>
                <label htmlFor="ckMsg">
                  Message on the cake <small>(optional)</small>
                </label>
                <input
                  id="ckMsg"
                  name="message"
                  maxLength={40}
                  placeholder="e.g. Happy Birthday!"
                />
                <label htmlFor="ckNote">
                  Instructions <small>(optional)</small>
                </label>
                <textarea
                  id="ckNote"
                  name="note"
                  rows={3}
                  placeholder="Less sweet, candles, time of pickup, design ideas"
                />
              </fieldset>
              <p className="ck-err" id="ckErr" role="alert" hidden={!ckErr}>
                {ckErr}
              </p>
            </div>
          </div>

          <div className="cd-foot">
            <div className="cd-row">
              <span>Subtotal</span>
              <b id="ckSub">{formatTaka(subtotal)}</b>
            </div>
            <div className="cd-row" id="ckFeeRow" hidden={!fee}>
              <span>Delivery (inside Dhaka)</span>
              <b>{formatTaka(deliveryFee)}</b>
            </div>
            <div className="cd-row cd-total" id="ckTotalRow" hidden={step !== 2}>
              <span>Total</span>
              <b id="ckTotal">{formatTaka(grandTotal)}</b>
            </div>
            <p className="cd-note" id="ckNote1" hidden={step !== 1}>
              {deliveryFee
                ? `Home delivery inside Dhaka ${formatTaka(deliveryFee)}, added at checkout.`
                : "Free home delivery inside Dhaka."}
            </p>
            <button
              type="button"
              className="btn btn-solid cd-go"
              id="ckCheckout"
              hidden={step !== 1}
              disabled={cart.length === 0}
              onClick={() => {
                if (cart.length) {
                  setStep(2);
                  if (drawerBodyRef.current) drawerBodyRef.current.scrollTop = 0;
                  window.setTimeout(() => {
                    document.getElementById("ckName")?.focus();
                  }, 30);
                }
              }}
            >
              Checkout · <span id="ckCoT">{formatTaka(subtotal)}</span>
            </button>
            <button
              type="submit"
              className="btn btn-solid cd-go ck-submit"
              hidden={step !== 2}
              disabled={ckSubmitting}
            >
              {ckSubmitting ? "Placing order…" : "Place order"}
            </button>
            <p className="cd-note" id="ckNote2" hidden={step !== 2}>
              We call you to confirm every order.
            </p>
            <button
              type="button"
              className="cd-cont"
              id="ckCont"
              hidden={step !== 1}
              onClick={closeDrawer}
            >
              Continue shopping
            </button>
          </div>
        </form>

        <div
          className={`ck-done cd-body${ckDone.isOk ? " is-ok" : ""}`}
          id="ckDone"
          data-lenis-prevent=""
          hidden={!ckDone.visible}
        >
          <h2 id="ckDoneTitle">{ckDone.title}</h2>
          <p id="ckDoneLede">{ckDone.lede}</p>
          <p className="ck-ok" id="ckOk" hidden={!ckDone.isOk}>
            Order number <b id="ckOkId">{ckDone.orderId}</b>
          </p>
          <pre className="ck-sum" id="ckSum" ref={ckSumRef}>
            {ckDone.summary}
          </pre>
          <div className="ck-send" hidden={ckDone.isOk}>
            <a className="btn btn-solid" id="ckCall" href={phoneHref}>
              Call <span>{phone}</span>
            </a>
            <button
              className="btn btn-line"
              type="button"
              id="ckCopy"
              onClick={() => {
                const ok = () => {
                  setCopyLabel("Copied");
                  window.setTimeout(() => setCopyLabel("Copy order"), 1600);
                };
                const selectSum = () => {
                  if (!ckSumRef.current) return;
                  const r = document.createRange();
                  r.selectNodeContents(ckSumRef.current);
                  const s = window.getSelection();
                  s?.removeAllRanges();
                  s?.addRange(r);
                  setCopyLabel("Selected, press copy");
                };
                try {
                  navigator.clipboard
                    .writeText(ckDone.summary)
                    .then(ok, selectSum);
                } catch {
                  selectSum();
                }
              }}
            >
              {copyLabel}
            </button>
          </div>
          <p className="ck-callnote" id="ckCallNote" hidden={!ckDone.isOk}>
            Need to change something? Call <a href={phoneHref}>{phone}</a>
          </p>
          <button
            className="ck-back"
            type="button"
            id="ckBack"
            onClick={() => {
              if (ckDone.isOk) {
                closeDrawer();
                window.setTimeout(() => {
                  setCkDone((p) => ({ ...p, visible: false, isOk: false }));
                }, 280);
              } else {
                setCkDone((p) => ({ ...p, visible: false }));
                setStep(2);
              }
            }}
          >
            {ckDone.isOk ? "Continue shopping" : "← Edit order"}
          </button>
        </div>
      </div>

      {/* Floating Basket Bar */}
      <div
        className="ck-bar"
        id="ckBar"
        hidden={totalCount === 0 || drawerVisible}
      >
        <span className="ckb-i">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
          <b id="ckBarN">
            {totalCount} {totalCount === 1 ? "cake" : "cakes"}
          </b>{" "}
          · <span id="ckBarT">{formatTaka(subtotal)}</span>
        </span>
        <button
          type="button"
          className="btn btn-solid"
          id="ckBarBtn"
          onClick={() => openDrawer(1)}
        >
          View basket
        </button>
      </div>
    </div>
  );
}
