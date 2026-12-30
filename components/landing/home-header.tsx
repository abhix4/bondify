"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LayoutGrid, Menu, X } from "lucide-react";
import Signature from "../signature";

export default function HomeHeader() {
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 801px)");
    const close = () => setOpen(false);
    const update = () => setStuck(window.scrollY > 60);
    update();
    desktop.addEventListener("change", close);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      desktop.removeEventListener("change", close);
      window.removeEventListener("scroll", update);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <header ref={header} data-stuck={stuck}>
      <nav
        className="menu"
        aria-label="Main"
        onClick={(event) => {
          if ((event.target as Element).closest("a")) setOpen(false);
        }}
      >
        <Signature />
        <button
          className="menu-toggle"
          ref={toggle}
          aria-controls="home-links"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <div id="home-links" className="home-links">
          <Link href="/templates">Biodata</Link>
          <Link href="/weddings">Weddings</Link>
          <a href="#how-it-works">How it works</a>
          <Link href="/blogs">Guides</Link>
          <a className="design-link app-button is-large" href="#templates">
            <LayoutGrid aria-hidden="true" /> Browse designs
          </a>
        </div>
      </nav>
    </header>
  );
}
