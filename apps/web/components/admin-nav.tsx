"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { activeHref, itemLinks, SITE_LINK, type NavItem, type NavLink } from "@/lib/admin-nav";

const linkClass = "rounded-md px-3 py-2 hover:bg-moss";
const current = "bg-moss text-champagne";

function Menu({ label, links, active }: { label: string; links: NavLink[]; active: string | undefined }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const holdsCurrent = links.some((l) => l.href === active);

  // Going to another page, or clicking elsewhere, puts the menu away.
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  return (
    <div
      ref={root}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          button.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (open && !root.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className={`${linkClass} inline-flex items-center gap-1 ${holdsCurrent ? current : ""}`}
      >
        {label}
        <span aria-hidden="true" className="text-xs">
          ▾
        </span>
      </button>
      <ul
        id={panelId}
        hidden={!open}
        className="absolute left-0 top-full z-20 mt-1 min-w-48 rounded-lg border border-moss bg-forest p-1 shadow-lg"
      >
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} aria-current={l.href === active ? "page" : undefined} className={`block ${linkClass} ${l.href === active ? current : ""}`}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Grouped menus on wide screens. Each opens on click so touch screens and keyboards work the same way. */
export function DesktopNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const active = activeHref(items.flatMap(itemLinks), pathname);
  return (
    <nav aria-label="Main" className="hidden flex-wrap items-center gap-1 md:flex">
      {items.map((item) =>
        item.kind === "menu" ? (
          <Menu key={item.label} label={item.label} links={item.links} active={active} />
        ) : (
          <Link
            key={item.link.href}
            href={item.link.href}
            aria-current={item.link.href === active ? "page" : undefined}
            className={`${linkClass} ${item.link.href === active ? current : ""}`}
          >
            {item.link.label}
          </Link>
        ),
      )}
      <Link href={SITE_LINK.href} className={linkClass}>
        {SITE_LINK.label}
      </Link>
    </nav>
  );
}

/** On a phone every group is spelled out under a small heading, and the menu folds away after a page is chosen. */
export function MobileNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const active = activeHref(items.flatMap(itemLinks), pathname);
  const row = (href: string, label: string) => (
    <Link
      key={href}
      href={href}
      aria-current={href === active ? "page" : undefined}
      className={`rounded-md px-3 py-3 hover:bg-moss ${href === active ? current : ""}`}
    >
      {label}
    </Link>
  );
  return (
    <details key={pathname} className="w-full md:hidden">
      <summary className="cursor-pointer rounded-md px-1 py-2">Menu</summary>
      <nav aria-label="Main" className="flex flex-col pb-2">
        {items.map((item) =>
          item.kind === "menu" ? (
            <div key={item.label} role="group" aria-label={item.label} className="flex flex-col border-t border-moss py-1 first:border-t-0">
              <span aria-hidden="true" className="px-3 pt-2 text-xs uppercase tracking-wide text-champagne">
                {item.label}
              </span>
              {item.links.map((l) => row(l.href, l.label))}
            </div>
          ) : (
            <div key={item.link.href} className="flex flex-col border-t border-moss py-1 first:border-t-0">
              {row(item.link.href, item.link.label)}
            </div>
          ),
        )}
        <div className="flex flex-col border-t border-moss py-1">{row(SITE_LINK.href, SITE_LINK.label)}</div>
      </nav>
    </details>
  );
}
