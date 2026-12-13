"use client";

import React, { useState } from "react";
import { useCms } from "@/lib/cms";

export function ContactClient() {
  const { content, endpoint, textHtml } = useCms();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ title: string; body: string } | null>(null);

  const phone = content.settings.phone || "+880 1766-663333";
  const phoneHref = "tel:" + String(phone).replace(/[^0-9+]/g, "");
  const email = content.settings.email || "hello@wellnessventures.com.bd";
  const facebook =
    content.settings.facebook || "https://www.facebook.com/wellnesscafebd";
  const instagram =
    content.settings.instagram || "https://www.instagram.com/wellnesscafebd/";

  const copyEl = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const txt = (el.textContent || "").trim();
    const flash = (label: string) => {
      setCopiedId(`${id}:${label}`);
      window.setTimeout(() => setCopiedId(null), 1600);
    };
    const fallback = () => {
      const r = document.createRange();
      r.selectNodeContents(el);
      const s = window.getSelection();
      s?.removeAllRanges();
      s?.addRange(r);
      flash("Selected");
    };
    try {
      navigator.clipboard.writeText(txt).then(() => flash("Copied"), fallback);
    } catch {
      fallback();
    }
  };

  const copyLabel = (id: string) => {
    if (!copiedId || !copiedId.startsWith(id + ":")) return "Copy";
    return copiedId.split(":")[1];
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr("");
    const f = e.currentTarget;
    const fd = new FormData(f);
    const nm = String(fd.get("name") || "").trim();
    const ph = String(fd.get("phone") || "").trim();
    const em = String(fd.get("email") || "").trim();
    const topic = String(fd.get("topic") || "General");
    const msg = String(fd.get("message") || "").trim();
    const website = String(fd.get("website") || "");

    const fail = (m: string, name?: string) => {
      setErr(m);
      if (name) {
        f.querySelector<HTMLElement>(`[name="${name}"]`)?.focus();
      }
    };

    if (!nm) return fail("Please enter your name.", "name");
    if (
      ph.replace(/\D/g, "").length < 10 &&
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)
    ) {
      return fail(
        "Please add a phone number or an email so we can reply.",
        "phone"
      );
    }
    if (msg.length < 5) {
      return fail("Please write a short message.", "message");
    }

    if (!endpoint) {
      window.location.href =
        `mailto:${email.trim()}?subject=` +
        encodeURIComponent(`Website message (${topic}) from ${nm}`) +
        "&body=" +
        encodeURIComponent(
          msg +
            "\n\n— " +
            nm +
            (ph ? "\nPhone: " + ph : "") +
            (em ? "\nEmail: " + em : "")
        );
      setDone({
        title: `Almost there, ${nm.split(" ")[0]}.`,
        body: "Your email app should open with the message ready. Just press send.",
      });
      return;
    }

    setSending(true);
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "message",
          name: nm,
          phone: ph,
          email: em,
          topic,
          message: msg,
          website,
        }),
      });
      const res = await r.json();
      if (!res || !res.ok) throw new Error();
      setDone({
        title: `Thank you, ${nm.split(" ")[0]}!`,
        body: "Your message is with our team. We will get back to you soon.",
      });
    } catch {
      setErr(`We could not send it just now. Please call ${phone}.`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page" data-page="contact">
      <section className="phead" aria-labelledby="c-title">
        <div className="wrap ph-in">
          <div>
            <p
              className="label"
              dangerouslySetInnerHTML={{
                __html: textHtml("contact.01", "Contact"),
              }}
            />
            <h1
              id="c-title"
              dangerouslySetInnerHTML={{
                __html: textHtml("contact.02", "Get in <em>touch.</em>"),
              }}
            />
            <p
              className="lede"
              dangerouslySetInnerHTML={{
                __html: textHtml(
                  "contact.03",
                  "We are here to help you. Reach out for any query, support or collaboration."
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

      <section className="sec con2" aria-labelledby="c-list">
        <div className="wrap">
          <div className="av-head reveal">
            <div>
              <p
                className="label"
                dangerouslySetInnerHTML={{
                  __html: textHtml("contact.04", "Reach us"),
                }}
              />
              <h2
                id="c-list"
                dangerouslySetInnerHTML={{
                  __html: textHtml("contact.05", "We’re here <em>to help.</em>"),
                }}
              />
            </div>
            <p
              className="lede"
              dangerouslySetInnerHTML={{
                __html: textHtml("contact.06", "Call, write or drop by."),
              }}
            />
          </div>

          <div className="con-grid">
            <div className="clist reveal">
              <div className="crow">
                <span className="k">Hotline</span>
                <span className="v">
                  <a href={phoneHref} id="v-tel">
                    <span>{phone}</span>
                  </a>
                </span>
                <span className="acts">
                  <button
                    className="copy"
                    type="button"
                    onClick={() => copyEl("v-tel")}
                  >
                    {copyLabel("v-tel")}
                  </button>
                </span>
              </div>

              <div className="crow">
                <span className="k">Email</span>
                <span className="v" id="v-mail">
                  <span>{email}</span>
                </span>
                <span className="acts">
                  <a className="copy" href={`mailto:${email}`}>
                    Write
                  </a>
                  <button
                    className="copy"
                    type="button"
                    onClick={() => copyEl("v-mail")}
                  >
                    {copyLabel("v-mail")}
                  </button>
                </span>
              </div>

              <div className="crow">
                <span className="k">Address</span>
                <span
                  className="v"
                  id="v-addr"
                  dangerouslySetInnerHTML={{
                    __html: textHtml(
                      "contact.08",
                      "House-6, Road-4, Labaid Specialized Hospital, Dhanmondi, Dhaka 1205"
                    ),
                  }}
                />
                <span className="acts">
                  <a
                    className="copy"
                    href="https://www.google.com/maps/search/?api=1&query=Wellness%20Cafe%20Dhanmondi%20%28Outdoor%20/%20Labaid%29%20House-6%2C%20Road-4%2C%20Labaid%20Specialized%20Hospital%2C%20Dhanmondi%2C%20Dhaka%201205%2C%20Bangladesh"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Directions ↗
                  </a>
                  <button
                    className="copy"
                    type="button"
                    onClick={() => copyEl("v-addr")}
                  >
                    {copyLabel("v-addr")}
                  </button>
                </span>
              </div>

              <div className="crow">
                <span className="k">Follow</span>
                <span
                  className="v"
                  dangerouslySetInnerHTML={{
                    __html: textHtml("contact.09", "@wellnesscafebd"),
                  }}
                />
                <span className="acts">
                  <a
                    className="copy"
                    href={facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Facebook ↗
                  </a>
                  <a
                    className="copy"
                    href={instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Instagram ↗
                  </a>
                </span>
              </div>

              <div className="crow">
                <span className="k">Branding &amp; Marketing</span>
                <span
                  className="v"
                  id="v-brand"
                  dangerouslySetInnerHTML={{
                    __html: textHtml("contact.10", "+880 1766-664094"),
                  }}
                />
                <span className="acts">
                  <button
                    className="copy"
                    type="button"
                    onClick={() => copyEl("v-brand")}
                  >
                    {copyLabel("v-brand")}
                  </button>
                </span>
              </div>

              <div className="crow">
                <span className="k">Head office</span>
                <span
                  className="v"
                  id="v-ho"
                  dangerouslySetInnerHTML={{
                    __html: textHtml(
                      "contact.11",
                      "Wellness Ventures Ltd, House-01 &amp; 03, Road-04, Dhanmondi, Dhaka 1205"
                    ),
                  }}
                />
                <span className="acts">
                  <a
                    className="copy"
                    href="https://www.google.com/maps/search/?api=1&query=House%2001%2003%20Road%2004%20Dhanmondi%20Wellness%20Ventures%20Dhaka"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Map ↗
                  </a>
                  <button
                    className="copy"
                    type="button"
                    onClick={() => copyEl("v-ho")}
                  >
                    {copyLabel("v-ho")}
                  </button>
                </span>
              </div>
            </div>

            <form
              className="cform reveal"
              id="cForm"
              noValidate
              onSubmit={handleSubmit}
            >
              <div className="cf-h">
                <h3
                  dangerouslySetInnerHTML={{
                    __html: textHtml("contact.12", "Send us a <em>message.</em>"),
                  }}
                />
                <p
                  dangerouslySetInnerHTML={{
                    __html: textHtml(
                      "contact.13",
                      "We usually reply within a day."
                    ),
                  }}
                />
              </div>

              {done === null ? (
                <>
                  <div className="cf-row">
                    <label>
                      Name
                      <input name="name" autoComplete="name" required />
                    </label>
                    <label>
                      Phone
                      <input
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="01XXXXXXXXX"
                      />
                    </label>
                  </div>
                  <div className="cf-row">
                    <label>
                      <span>
                        Email <small>(optional)</small>
                      </span>
                      <input
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                      />
                    </label>
                    <label>
                      Topic
                      <select name="topic" defaultValue="General">
                        <option>General</option>
                        <option>Cake order</option>
                        <option>Corporate order</option>
                        <option>Feedback</option>
                        <option>Careers</option>
                        <option>Collaboration</option>
                      </select>
                    </label>
                  </div>
                  <label>
                    Message
                    <textarea
                      name="message"
                      rows={5}
                      maxLength={1500}
                      required
                      placeholder="How can we help?"
                    />
                  </label>
                  <label className="cf-hp" aria-hidden="true">
                    Website
                    <input name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                  <p className="cf-err" id="cfErr" role="alert" hidden={!err}>
                    {err}
                  </p>
                  <button
                    className="btn btn-solid cf-send"
                    type="submit"
                    disabled={sending}
                  >
                    {sending ? "Sending…" : "Send message"}
                  </button>
                </>
              ) : (
                <div className="cf-done" id="cfDone">
                  <span className="cf-tick" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  </span>
                  <b id="cfDoneT">{done.title}</b>
                  <p id="cfDoneP">{done.body}</p>
                </div>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
