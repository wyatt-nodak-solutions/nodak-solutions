"use client";

import SectionLink from "@/components/SectionLink";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { sections } from "@/constants/navigation";
import { services } from "@/constants/services";
import Logo from "./Logo";

export default function Header() {
  const pathname = usePathname();
  const project =
    Object.values(services).find((service) => service.url === pathname)?.id ??
    (
      {
        "/work/fargo-apparel": "custom",
        "/work/print-my-mitts": "web",
      } as Record<string, string>
    )[pathname];
  const inquiry = project
    ? "/?project=" + project + "#contact"
    : pathname === "/"
      ? "#contact"
      : "/#contact";
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(false);
    };
    const dismiss = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    const close = () => setOpen(false);
    const desktop = window.matchMedia("(min-width: 871px)");
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    desktop.addEventListener("change", close);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      desktop.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <header>
      <div
        className={"wrap bar" + (open ? " expanded" : "")}
        ref={bar}
        onClick={(e) => {
          if ((e.target as Element).closest("a")) setOpen(false);
        }}
      >
        <Logo />
        <button
          ref={trigger}
          className="menu"
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen(!open)}
        >
          <i />
          <i />
        </button>
        <nav aria-label="Main" id="main-nav">
          {sections.map(([id, label]) => (
            <SectionLink key={id} section={id}>
              {label}
            </SectionLink>
          ))}
          <a className="mobile-contact" href={inquiry}>
            Discuss a project
          </a>
        </nav>
        <a className="header-button" href={inquiry}>
          Discuss a project
        </a>
      </div>
    </header>
  );
}
