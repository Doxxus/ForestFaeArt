export type NavRole = "ADMIN" | "STAFF";

export interface NavLink {
  href: string;
  label: string;
}

export type NavItem = { kind: "link"; link: NavLink } | { kind: "menu"; label: string; links: NavLink[] };

interface Entry extends NavLink {
  roles: readonly NavRole[];
}

interface Group {
  label: string;
  entries: readonly Entry[];
}

const BOTH = ["ADMIN", "STAFF"] as const;
const ADMIN = ["ADMIN"] as const;
const STAFF = ["STAFF"] as const;

/** The admin header, grouped by the job each page does. A group with one visible page shows as a plain link. */
const GROUPS: readonly Group[] = [
  { label: "Dashboard", entries: [{ href: "/admin", label: "Dashboard", roles: BOTH }] },
  {
    label: "Inventory",
    entries: [
      { href: "/admin/products", label: "Products", roles: BOTH },
      { href: "/admin/labels", label: "Labels", roles: BOTH },
      { href: "/admin/import", label: "Import", roles: ADMIN },
      { href: "/admin/categories", label: "Categories", roles: ADMIN },
      { href: "/admin/fields", label: "Fields", roles: ADMIN },
    ],
  },
  {
    label: "Sales",
    entries: [
      { href: "/admin/sales", label: "Sales", roles: ADMIN },
      { href: "/admin/customers", label: "Customers", roles: ADMIN },
      { href: "/admin/inquiries", label: "Inquiries", roles: ADMIN },
    ],
  },
  { label: "Events", entries: [{ href: "/admin/events", label: "Events", roles: BOTH }] },
  {
    label: "Site",
    entries: [
      { href: "/admin/website", label: "Website", roles: ADMIN },
      { href: "/admin/settings", label: "Settings", roles: ADMIN },
    ],
  },
  {
    label: "Admin",
    entries: [
      { href: "/admin/users", label: "Users", roles: ADMIN },
      { href: "/admin/guide", label: "Guide", roles: ADMIN },
    ],
  },
  { label: "Help", entries: [{ href: "/admin/guide/staff", label: "Quick start", roles: STAFF }] },
];

export const SITE_LINK: NavLink = { href: "/", label: "View website" };

export function navFor(role: NavRole): NavItem[] {
  const items: NavItem[] = [];
  for (const group of GROUPS) {
    const links = group.entries.filter((e) => e.roles.includes(role)).map(({ href, label }) => ({ href, label }));
    const [only, ...rest] = links;
    if (!only) continue;
    items.push(rest.length === 0 ? { kind: "link", link: only } : { kind: "menu", label: group.label, links });
  }
  return items;
}

/** The Dashboard link matches only itself. Every other page also matches the pages under it. */
export function isActive(href: string, pathname: string): boolean {
  if (href === "/admin") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The most specific link wins, so /admin/guide/staff does not also light up /admin/guide. */
export function activeHref(links: readonly NavLink[], pathname: string): string | undefined {
  return links
    .filter((l) => isActive(l.href, pathname))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}

export function itemLinks(item: NavItem): NavLink[] {
  return item.kind === "link" ? [item.link] : item.links;
}
