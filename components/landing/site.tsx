import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import Signature from "../signature";
import "./site.css";

export default function Site({ children, home = false }: { children: ReactNode; home?: boolean }) {
  return (
    <div id="top" className={home ? "invitation home" : "invitation"}>
      <div className="stationery">
        <header>
          <nav className="menu" aria-label="Main">
            <Signature />
            {home ? (
              <>
                <a href="#templates">Templates</a>
                <a className="steps-link" href="#how-it-works">
                  How it works
                </a>
              </>
            ) : (
              <>
                <Link href="/templates">Templates</Link>
                <Link className="steps-link" href="/#how-it-works">
                  How it works
                </Link>
              </>
            )}
            <Link href="/weddings">Weddings</Link>
            <Link className="guides-link" href="/blogs">Guides</Link>
            {!home && (
              <Link href="/create" className="editor-link">
                Open editor <span aria-hidden="true">↗</span>
              </Link>
            )}
          </nav>
        </header>
        <main>{children}</main>
        <footer className="colophon">
          {!home && (
            <Image
              src="/invitation/toran.webp"
              width={2172}
              height={724}
              alt=""
              className="sketch"
              loading="eager"
              fetchPriority="low"
              unoptimized
            />
          )}
          <Signature />
          <nav aria-label="Footer">
            <div>
              <strong>Make a biodata</strong>
              <Link href="/create">Open editor</Link>
              <Link href="/weddings">Wedding websites</Link>
              <Link href="/templates">Templates</Link>
            </div>
            <div>
              <strong>About Bondify</strong>
              <Link href="/vision">Our story</Link>
              <Link href="/blogs">Biodata guides</Link>
              <Link href="/contact-us">Contact us</Link>
            </div>
            <div>
              <strong>Support</strong>
              <Link href="/pricing">Pricing</Link>
              <Link href="/refund-policy">Refund policy</Link>
            </div>
          </nav>
          <a href="#top" className="to-top">
            Back to top <span aria-hidden="true">↑</span>
          </a>
          {home && (
            <Image
              src="/invitation/pavilion.webp"
              width={2172}
              height={724}
              alt=""
              className="sketch"
              loading="eager"
              fetchPriority="low"
              unoptimized
            />
          )}
        </footer>
      </div>
    </div>
  );
}
