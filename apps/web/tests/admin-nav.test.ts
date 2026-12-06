import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { activeHref, isActive, itemLinks, navFor } from "../lib/admin-nav";

const adminDir = join(import.meta.dirname, "../app/admin");
const labels = (role: "ADMIN" | "STAFF") => navFor(role).map((i) => (i.kind === "menu" ? `${i.label}: ${i.links.map((l) => l.label).join(", ")}` : i.link.label));

describe("the admin header menus", () => {
  it("groups the owner's pages by job", () => {
    expect(labels("ADMIN")).toEqual([
      "Dashboard",
      "Inventory: Products, Labels, Import, Categories, Fields",
      "Sales: Sales, Customers, Inquiries",
      "Events",
      "Site: Website, Settings",
      "Admin: Users, Guide",
    ]);
  });

  it("gives staff only their pages, and a menu of one is a plain link", () => {
    expect(labels("STAFF")).toEqual(["Dashboard", "Inventory: Products, Labels", "Events", "Quick start"]);
  });

  it("links only to pages that exist", () => {
    for (const role of ["ADMIN", "STAFF"] as const) {
      for (const link of navFor(role).flatMap(itemLinks)) {
        const dir = link.href === "/admin" ? adminDir : join(adminDir, link.href.replace("/admin/", ""));
        expect(existsSync(join(dir, "page.tsx")), `no page for ${link.href}`).toBe(true);
      }
    }
  });

  it("marks the page you are on, including the pages under it", () => {
    expect(isActive("/admin", "/admin")).toBe(true);
    expect(isActive("/admin", "/admin/products")).toBe(false);
    expect(isActive("/admin/products", "/admin/products/FFA-000012")).toBe(true);
    expect(isActive("/admin/products", "/admin/productsx")).toBe(false);
  });

  it("lights up only the most specific link", () => {
    const links = [{ href: "/admin/guide", label: "Guide" }, { href: "/admin/guide/staff", label: "Quick start" }];
    expect(activeHref(links, "/admin/guide/staff")).toBe("/admin/guide/staff");
    expect(activeHref(links, "/admin/guide")).toBe("/admin/guide");
    expect(activeHref(links, "/admin/sales")).toBeUndefined();
  });
});
