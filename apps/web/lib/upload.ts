/** What a photo can belong to. The browser says which with exactly one of these in the query. */
const OWNER_PARAMS = ["productId", "eventId", "contentKey"] as const;

/** The API address to forward an upload to, carrying across what the photo belongs to. Null if it names none. */
export function uploadTarget(requestUrl: string, apiUrl: string): URL | null {
  const from = new URL(requestUrl).searchParams;
  const owner = OWNER_PARAMS.find((name) => from.get(name));
  if (!owner) return null;
  const target = new URL("/media/upload", apiUrl);
  target.searchParams.set(owner, from.get(owner) ?? "");
  const alt = from.get("alt");
  if (owner === "productId" && alt) target.searchParams.set("alt", alt);
  return target;
}
