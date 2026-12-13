"use client";

import { useState } from "react";
import { useCms } from "@/lib/cms";

export function CareersClient() {
  const { content, textHtml, imgSrc } = useCms();
  const [copied, setCopied] = useState(false);

  const email = content.settings.email || "hello@wellnessventures.com.bd";

  const handleCopy = () => {
    try {
      navigator.clipboard.writeText(email).then(
        () => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        },
        () => {}
      );
    } catch {
      // ignore
    }
  };

  return (
    <div className="page" data-page="careers">
      <section className="phead" aria-labelledby="k-title">
        <div className="wrap ph-in">
          <div>
            <p
              className="label"
              dangerouslySetInnerHTML={{
                __html: textHtml("careers.01", "Careers"),
              }}
            />
            <h1
              id="k-title"
              dangerouslySetInnerHTML={{
                __html: textHtml("careers.02", "Work with <em>us.</em>"),
              }}
            />
            <p
              className="lede"
              dangerouslySetInnerHTML={{
                __html: textHtml(
                  "careers.03",
                  "If you love coffee and looking after people, we would like to hear from you."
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

      <section className="sec car3" aria-labelledby="k-open">
        <div className="wrap">
          <div className="car3-top">
            <figure className="car3-img reveal">
              <img
                src={imgSrc("careers.photo", "/careers.webp")}
                alt="The espresso bar behind a Wellness Cafe counter"
                width={1400}
                height={1000}
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="car3-r reveal">
              <p
                className="label"
                dangerouslySetInnerHTML={{
                  __html: textHtml("careers.04", "Open roles"),
                }}
              />
              <h2
                id="k-open"
                dangerouslySetInnerHTML={{
                  __html: textHtml(
                    "careers.05",
                    "No openings <em>listed right now.</em>"
                  ),
                }}
              />
              <p
                className="car-text"
                dangerouslySetInnerHTML={{
                  __html: textHtml(
                    "careers.06",
                    "We post new roles here when they open. You can still send us your CV today."
                  ),
                }}
              />
              <ul className="car3-tags" aria-label="Who we look for">
                <li>Love coffee</li>
                <li>Care for people</li>
                <li>Ready to learn</li>
              </ul>
              <div className="car3-mail">
                <span className="car3-mail-ic" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    width="22"
                    height="22"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2.5" />
                    <path d="M3.5 7l8.5 6 8.5-6" />
                  </svg>
                </span>
                <div className="car3-mail-t">
                  <small>Send your CV to</small>
                  <b>
                    <span>{email}</span>
                  </b>
                </div>
                <div className="car3-mail-a">
                  <a
                    className="btn btn-solid"
                    href={`mailto:${email}?subject=Careers%20at%20Wellness%20Cafe`}
                  >
                    Email your CV
                  </a>
                  <button
                    className="btn btn-line copy-mail"
                    type="button"
                    onClick={handleCopy}
                  >
                    {copied ? "Copied" : "Copy email"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="car3-how reveal">
            <div className="car3-how-h">
              <p
                className="label"
                dangerouslySetInnerHTML={{
                  __html: textHtml("careers.07", "How to apply"),
                }}
              />
              <h3
                dangerouslySetInnerHTML={{
                  __html: textHtml("careers.08", "Three simple <em>steps.</em>"),
                }}
              />
            </div>
            <ol className="car3-steps">
              <li>
                <span className="n">01</span>
                <b>Email your CV</b>
                <span>
                  Send it to <span>{email}</span>
                </span>
              </li>
              <li>
                <span className="n">02</span>
                <b>Use a clear subject</b>
                <span>“Careers at Wellness Cafe” and the role you want</span>
              </li>
              <li>
                <span className="n">03</span>
                <b>Tell us where</b>
                <span>The outlet or area you would like to work in</span>
              </li>
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
