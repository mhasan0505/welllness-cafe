"use client";

import "@/styles/blog.css";
import { useCms } from "@/lib/cms";

export function BlogClient() {
  const { content, textHtml } = useCms();
  const press = content.press || [];
  const featured = press[0];
  const rest = press.slice(1);
  const instagram =
    content.settings.instagram || "https://www.instagram.com/wellnesscafebd";
  const facebook =
    content.settings.facebook || "https://www.facebook.com/wellnesscafebd";

  return (
    <div className="page" data-page="blog">
      <section className="phead" aria-labelledby="b-title">
        <div className="wrap ph-in">
          <div>
            <p
              className="label"
              dangerouslySetInnerHTML={{
                __html: textHtml("blog.01", "Blog"),
              }}
            />
            <h1
              id="b-title"
              dangerouslySetInnerHTML={{
                __html: textHtml("blog.02", "Stories from <em>the cafe.</em>"),
              }}
            />
            <p
              className="lede"
              dangerouslySetInnerHTML={{
                __html: textHtml(
                  "blog.03",
                  "News, features and notes about Wellness Cafe."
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

      <section className="sec" aria-labelledby="b-press">
        <div className="wrap">
          <div className="headrow reveal">
            <div>
              <p
                className="label"
                dangerouslySetInnerHTML={{
                  __html: textHtml("blog.04", "In the press"),
                }}
              />
              <h2
                id="b-press"
                style={{ marginTop: 12 }}
                dangerouslySetInnerHTML={{
                  __html: textHtml("blog.05", "Written <em>about us.</em>"),
                }}
              />
            </div>
          </div>

          {featured ? (
            <div className="bp-feature reveal" id="bpFeature">
              <a
                className="bpf"
                href={featured.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="bpf-img">
                  <img
                    src="/about.webp"
                    alt="Inside a Wellness Cafe outlet"
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="bpf-tag">Featured story</span>
                </div>
                <div className="bpf-body">
                  <span className="ap-pub">{featured.pub}</span>
                  <blockquote>“{featured.q}”</blockquote>
                  <div className="bpf-foot">
                    <div>
                      <b>{featured.title}</b>
                      <small>{featured.date}</small>
                    </div>
                    <span className="bpf-cta">
                      Read the story <span aria-hidden="true">↗</span>
                    </span>
                  </div>
                </div>
              </a>
            </div>
          ) : null}

          {rest.length > 0 ? (
            <>
              <div className="bp-sub reveal">
                <p className="label">More coverage</p>
              </div>
              <ul className="ap-list bp-list reveal">
                {rest.map((p, idx) => (
                  <li key={idx}>
                    <a
                      className="ap-card"
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="ap-pub">{p.pub}</span>
                      <blockquote>“{p.q}”</blockquote>
                      <span className="ap-foot">
                        <span className="ap-t">{p.title}</span>
                        <span className="ap-meta">
                          <span>{p.date}</span>
                          <i>
                            Read article <span aria-hidden="true">↗</span>
                          </i>
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          <div className="bp-follow reveal">
            <div>
              <p className="label">Stay in the loop</p>
              <h3>
                More stories are <em>on the way.</em>
              </h3>
              <p className="bp-d">
                New outlets, seasonal bakes and everyday moments from the cafe.
                See them first on our socials.
              </p>
            </div>
            <div className="bp-soc">
              <a
                className="ig"
                href={instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                </svg>
                @wellnesscafebd
              </a>
              <a
                className="fb"
                href={facebook}
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v7h4v-7h3l1-4h-4V8z" />
                </svg>
                Facebook
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
