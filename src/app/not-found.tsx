import Link from "next/link";
import "@/styles/site.css";
import "@/styles/lightbox.css";
import "@/styles/theme-60-30-10.css";
import { CmsProvider } from "@/lib/cms";
import { SiteShell } from "@/components/SiteShell";

export default function NotFound() {
  return (
    <CmsProvider>
      <SiteShell>
        <div className="page" data-page="404">
          <section className="nf">
            <div className="wrap nf-in">
              <svg
                className="nf-mark"
                viewBox="364.4 154.3 113.1 87.5"
                aria-hidden="true"
              >
                <use href="#lg-icon" />
              </svg>
              <p className="label">Error 404</p>
              <h1>
                This page took a <em>coffee break.</em>
              </h1>
              <p className="lede">
                The link may be old or mistyped. Let’s get you somewhere good.
              </p>
              <div className="nf-btns">
                <Link className="btn btn-solid" href="/">
                  Back to home
                </Link>
                <Link className="btn btn-line" href="/menu">
                  See the menu
                </Link>
                <Link className="btn btn-line" href="/outlets">
                  Find an outlet
                </Link>
              </div>
            </div>
          </section>
        </div>
      </SiteShell>
    </CmsProvider>
  );
}
