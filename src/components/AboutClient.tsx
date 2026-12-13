"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useCms } from "@/lib/cms";

export function AboutClient() {
  const { textHtml, imgSrc } = useCms();
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  const playCeo = (scrollToFrame: boolean) => {
    const v = videoRef.current;
    const fr = frameRef.current;
    if (!v || !fr) return;
    setPlaying(true);
    v.controls = true;
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
    if (scrollToFrame) {
      fr.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  };

  useEffect(() => {
    const fr = frameRef.current;
    const v = videoRef.current;
    if (!fr || !v) return;

    const onEnded = () => {
      setPlaying(false);
      v.controls = false;
      v.load();
    };
    v.addEventListener("ended", onEnded);

    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((x) => {
            if (!x.isIntersecting && !v.paused) {
              v.pause();
            }
          });
        },
        { threshold: 0.15 }
      );
      io.observe(fr);
    }

    return () => {
      v.removeEventListener("ended", onEnded);
      io?.disconnect();
    };
  }, []);

  return (
    <div className="page" data-page="about">
      <section className="phead ab-head" aria-labelledby="a-title">
        <div className="wrap ph-in">
          <div>
            <p
              className="label"
              dangerouslySetInnerHTML={{
                __html: textHtml("about.01", "About us"),
              }}
            />
            <h1
              id="a-title"
              dangerouslySetInnerHTML={{
                __html: textHtml("about.02", "Wellness <em>first.</em>"),
              }}
            />
            <p
              className="lede"
              dangerouslySetInnerHTML={{
                __html: textHtml(
                  "about.03",
                  "A coffee house built around one idea: that your everyday cup should leave you feeling better than before."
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

      <section className="ab-facts" aria-label="Wellness Cafe at a glance">
        <div className="wrap">
          <dl className="facts">
            <div>
              <dt
                dangerouslySetInnerHTML={{
                  __html: textHtml("about.04", "Outlets"),
                }}
              />
              <dd
                dangerouslySetInnerHTML={{
                  __html: textHtml("about.05", "19"),
                }}
              />
            </div>
            <div>
              <dt
                dangerouslySetInnerHTML={{
                  __html: textHtml("about.06", "Cities"),
                }}
              />
              <dd
                dangerouslySetInnerHTML={{
                  __html: textHtml("about.07", "5"),
                }}
              />
            </div>
            <div>
              <dt
                dangerouslySetInnerHTML={{
                  __html: textHtml("about.08", "Part of"),
                }}
              />
              <dd
                className="sm"
                dangerouslySetInnerHTML={{
                  __html: textHtml("about.09", "Wellness Ventures"),
                }}
              />
            </div>
          </dl>
        </div>
      </section>

      <section className="ab-story2" aria-labelledby="a-story">
        <div className="wrap ab2-grid">
          <figure className="ab2-photo reveal">
            <img
              src={imgSrc("about.photo", "/about.webp")}
              alt="A Wellness Cafe counter by the window, with the lit logo sign, hanging plants and a cake display"
              width={1400}
              height={1400}
              loading="lazy"
              decoding="async"
            />
            <figcaption
              dangerouslySetInnerHTML={{
                __html: textHtml("about.10", "Wellness Cafe, Dhanmondi"),
              }}
            />
          </figure>
          <div className="ab2-text reveal">
            <p
              className="label"
              dangerouslySetInnerHTML={{
                __html: textHtml("about.11", "Our story"),
              }}
            />
            <h2
              id="a-story"
              dangerouslySetInnerHTML={{
                __html: textHtml("about.12", "A room made <em>for calm.</em>"),
              }}
            />
            <p
              dangerouslySetInnerHTML={{
                __html: textHtml(
                  "about.13",
                  "We believe that a healthy lifestyle starts with nourishing choices, and our menu is crafted with this in mind. Each item is designed to support your journey towards health and balance."
                ),
              }}
            />
            <p
              dangerouslySetInnerHTML={{
                __html: textHtml(
                  "about.14",
                  "We celebrate the art of coffee by carefully sourcing, roasting and brewing the finest beans. Our baristas make every cup a harmonious blend of flavour and aroma."
                ),
              }}
            />
            <div className="actions">
              <Link className="btn btn-solid" href="/menu">
                See the Menu
              </Link>
              <Link className="btn btn-line" href="/outlets">
                Find an outlet
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="ab-pull" aria-label="Our promise">
        <div className="wrap reveal">
          <span className="pull-mark">
            <svg viewBox="364.4 154.3 113.1 87.5" aria-hidden="true">
              <use href="#lg-icon" />
            </svg>
          </span>
          <blockquote
            dangerouslySetInnerHTML={{
              __html: textHtml(
                "about.15",
                "“Here at Wellness Cafe we promise an intimate atmosphere, with green to soothe your eyes and <em>cozy colours.</em>”"
              ),
            }}
          />
          <p
            className="pull-by"
            dangerouslySetInnerHTML={{
              __html: textHtml("about.16", "Experience coffee like never before"),
            }}
          />
        </div>
      </section>

      <section className="ab-values" aria-labelledby="a-values">
        <div className="wrap">
          <div className="av-head reveal">
            <div>
              <p
                className="label"
                dangerouslySetInnerHTML={{
                  __html: textHtml("about.17", "What we stand for"),
                }}
              />
              <h2
                id="a-values"
                dangerouslySetInnerHTML={{
                  __html: textHtml(
                    "about.18",
                    "Three things in <em>every visit.</em>"
                  ),
                }}
              />
            </div>
            <p
              className="lede"
              dangerouslySetInnerHTML={{
                __html: textHtml(
                  "about.19",
                  "The same promise at every outlet, from the first sip to the last slice."
                ),
              }}
            />
          </div>
          <ol className="av-list reveal">
            <li>
              <span className="av-n">01</span>
              <h3
                dangerouslySetInnerHTML={{
                  __html: textHtml("about.20", "Nourishing choices"),
                }}
              />
              <p
                dangerouslySetInnerHTML={{
                  __html: textHtml(
                    "about.21",
                    "A menu built to support health and balance, without giving up on flavour."
                  ),
                }}
              />
            </li>
            <li>
              <span className="av-n">02</span>
              <h3
                dangerouslySetInnerHTML={{
                  __html: textHtml("about.22", "The art of coffee"),
                }}
              />
              <p
                dangerouslySetInnerHTML={{
                  __html: textHtml(
                    "about.23",
                    "Beans carefully sourced, roasted and brewed, poured by baristas who care about every cup."
                  ),
                }}
              />
            </li>
            <li>
              <span className="av-n">03</span>
              <h3
                dangerouslySetInnerHTML={{
                  __html: textHtml("about.24", "A calm room"),
                }}
              />
              <p
                dangerouslySetInnerHTML={{
                  __html: textHtml(
                    "about.25",
                    "Soft light, green all around and cozy colours. A place to slow down, meet or work."
                  ),
                }}
              />
            </li>
          </ol>
          <div className="av-mark reveal">
            <div className="av-logo">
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
            <div className="av-mark-t">
              <h3
                dangerouslySetInnerHTML={{
                  __html: textHtml("about.26", "A bean and <em>two leaves.</em>"),
                }}
              />
              <div className="av-mark-cols">
                <div>
                  <span>The bean</span>
                  <p
                    dangerouslySetInnerHTML={{
                      __html: textHtml(
                        "about.27",
                        "For the craft in every cup we pour."
                      ),
                    }}
                  />
                </div>
                <div>
                  <span>The leaves</span>
                  <p
                    dangerouslySetInnerHTML={{
                      __html: textHtml(
                        "about.28",
                        "For wellness, freshness and calm."
                      ),
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ab-ceo" aria-labelledby="a-ceo">
        <div className="wrap">
          <div className="ceo-panel">
            <div className="ceo-text reveal">
              <span className="ceo-mark" aria-hidden="true">
                <svg viewBox="364.4 154.3 113.1 87.5">
                  <use href="#lg-icon" />
                </svg>
              </span>
              <p
                className="label"
                dangerouslySetInnerHTML={{
                  __html: textHtml("about.29", "From our CEO"),
                }}
              />
              <h2
                id="a-ceo"
                dangerouslySetInnerHTML={{
                  __html: textHtml("about.30", "A message from <em>our CEO.</em>"),
                }}
              />
              <p
                className="lede"
                dangerouslySetInnerHTML={{
                  __html: textHtml(
                    "about.31",
                    "From healthcare to coffee: how Wellness Cafe began, and how we keep a little everyday luxury within everyone’s reach."
                  ),
                }}
              />
              <div className="ceo-actions">
                <button
                  type="button"
                  className="btn btn-solid"
                  onClick={() => playCeo(true)}
                >
                  <svg
                    className="ceo-pi"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M8 5.5v13l11-6.5z" />
                  </svg>
                  Play the message
                </button>
                <a
                  className="ceo-fb"
                  href="https://www.facebook.com/reel/1497688602223562"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Watch on Facebook <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
            <div className="ceo-media reveal">
              <div
                className={`ceo-frame${playing ? " is-on" : ""}`}
                id="ceoFrame"
                ref={frameRef}
              >
                <video
                  ref={videoRef}
                  id="ceoVid"
                  src={imgSrc("about.ceoVideo", "/ceo.mp4")}
                  poster={imgSrc("about.ceoPoster", "/ceo-poster.webp")}
                  preload="none"
                  playsInline
                  controlsList="nodownload"
                  aria-label="A message from our CEO"
                />
                <button
                  type="button"
                  className="ceo-play"
                  aria-label="Play the message from our CEO"
                  onClick={() => playCeo(false)}
                >
                  <span className="ceo-veil" aria-hidden="true" />
                  <span className="ceo-pill" aria-hidden="true">
                    <span className="ceo-btn">
                      <svg viewBox="0 0 24 24">
                        <path d="M8 5.5v13l11-6.5z" />
                      </svg>
                    </span>
                    <span className="ceo-pt">
                      <b>Play</b>
                      <span>0:31</span>
                    </span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ab-family2" aria-labelledby="a-family">
        <div className="wrap">
          <div className="af-box reveal">
            <div className="af-intro">
              <p
                className="label"
                dangerouslySetInnerHTML={{
                  __html: textHtml("about.32", "Wellness Ventures"),
                }}
              />
              <h2
                id="a-family"
                dangerouslySetInnerHTML={{
                  __html: textHtml("about.33", "Part of <em>a family.</em>"),
                }}
              />
              <p
                dangerouslySetInnerHTML={{
                  __html: textHtml(
                    "about.34",
                    "We empower individuals and organizations to live healthier, happier and more balanced lives."
                  ),
                }}
              />
            </div>
            <ul className="af-list">
              <li className="here">
                <b
                  dangerouslySetInnerHTML={{
                    __html: textHtml("about.35", "Wellness Cafe"),
                  }}
                />
                <small
                  dangerouslySetInnerHTML={{
                    __html: textHtml("about.36", "Coffee house"),
                  }}
                />
                <i>You’re here</i>
              </li>
              <li>
                <b
                  dangerouslySetInnerHTML={{
                    __html: textHtml("about.37", "Zen"),
                  }}
                />
                <small
                  dangerouslySetInnerHTML={{
                    __html: textHtml("about.38", "Restaurant, Dhanmondi"),
                  }}
                />
              </li>
              <li>
                <b
                  dangerouslySetInnerHTML={{
                    __html: textHtml("about.39", "Urban Bistro"),
                  }}
                />
                <small
                  dangerouslySetInnerHTML={{
                    __html: textHtml("about.40", "Restaurant"),
                  }}
                />
              </li>
              <li>
                <b
                  dangerouslySetInnerHTML={{
                    __html: textHtml("about.41", "Urban Gourmet"),
                  }}
                />
                <small
                  dangerouslySetInnerHTML={{
                    __html: textHtml("about.42", "Cloud kitchen"),
                  }}
                />
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
