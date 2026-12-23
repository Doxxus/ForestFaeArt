import { describe, expect, it } from "vitest";
import { uploadTarget } from "../lib/upload";

const API = "https://api.example.test";
const target = (query: string) => uploadTarget(`https://site.example.test/admin/upload?${query}`, API)?.toString();

describe("forwarding an upload to the API", () => {
  it("passes on whatever the photo belongs to: a piece, an event or a website page", () => {
    expect(target("productId=p1&alt=A%20moth")).toBe(`${API}/media/upload?productId=p1&alt=A+moth`);
    expect(target("eventId=e1")).toBe(`${API}/media/upload?eventId=e1`);
    expect(target("contentKey=about")).toBe(`${API}/media/upload?contentKey=about`);
  });

  it("refuses an upload that says what it belongs to nowhere", () => {
    expect(target("alt=orphan")).toBeUndefined();
    expect(target("productId=")).toBeUndefined();
  });
});
