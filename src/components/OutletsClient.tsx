"use client";

import Link from "next/link";
import { useCms, mdToHtml } from "@/lib/cms";
import { OutletMap } from "@/components/OutletMap";

export function OutletsClient() {
  const { content, textHtml } = useCms();
  const settings = content.settings;

  const renderFaqAnswer = (raw: string) => {
    let html = mdToHtml(raw);
    html = html
      .replace(
        /&lt;a href=&quot;([^&]+)&quot;&gt;(.*?)&lt;\/a&gt;/g,
        (_, href: string, label: string) => {
          const clean = href === "cakes.html" ? "/cakes" : href;
          return `<a href="${clean}">${label}</a>`;
        }
      )
      .replace(
        /&lt;span data-s=&quot;([a-zA-Z]+)&quot;&gt;(.*?)&lt;\/span&gt;/g,
        (_, k: string, fallback: string) => {
          const val = settings[k];
          const text = val ? String(val) : fallback;
          return `<span data-s="${k}">${text}</span>`;
        }
      );
    return html;
  };

  return (
    <div className="page" data-page="stores">
      <section className="phead" aria-labelledby="s-title">
        <div className="wrap ph-in">
          <div>
            <p
              className="label"
              dangerouslySetInnerHTML={{
                __html: textHtml("stores.01", "Outlets"),
              }}
            />
            <h1
              id="s-title"
              dangerouslySetInnerHTML={{
                __html: textHtml("stores.02", "Come in, <em>any hour.</em>"),
              }}
            />
            <p
              className="lede"
              dangerouslySetInnerHTML={{
                __html: textHtml(
                  "stores.03",
                  "Our Dhanmondi cafe is open 24 hours, every day. Every other outlet keeps its own hours."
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

      <OutletMap
        heading="Every outlet, <em>on the map.</em>"
        lede="Tap a pin or a name for the address and directions. Drag the map to turn it."
      />

      <section className="sec" aria-labelledby="s-faq">
        <div className="wrap faq2">
          <div className="faq2-l reveal">
            <p
              className="label"
              dangerouslySetInnerHTML={{
                __html: textHtml("stores.04", "Good to know"),
              }}
            />
            <h2
              id="s-faq"
              dangerouslySetInnerHTML={{
                __html: textHtml("stores.05", "Before you <em>come.</em>"),
              }}
            />
            <p
              className="lede"
              dangerouslySetInnerHTML={{
                __html: textHtml(
                  "stores.06",
                  "Quick answers to what people ask us most."
                ),
              }}
            />
            <Link className="way-link" href="/contact">
              Still have a question? Contact us <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div>
            <div className="faq reveal">
              {(content.faq || []).map((item, idx) => (
                <details key={idx}>
                  <summary>{item.q}</summary>
                  <p
                    dangerouslySetInnerHTML={{
                      __html: renderFaqAnswer(item.a),
                    }}
                  />
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
