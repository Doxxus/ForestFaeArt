/**
 * ONE-OFF, for handover only. Gives every piece that has no photo one of the hand-drawn placeholder pictures in
 * /samples, so the admin and the labels aren't full of blanks until the owner adds real photos. It is not part of
 * the running site: nothing in the app refers to it, and the pictures are ordinary product photos the owner can
 * delete or replace on each piece's page.
 *
 *   pnpm --filter @ffa/api placeholder-photos --production            (shows the plan, changes nothing)
 *   pnpm --filter @ffa/api placeholder-photos --production --apply    (uploads and saves)
 *
 * Use --staging or --local instead of --production to rehearse. It needs wrangler to be logged in to Cloudflare.
 * Pieces that already have a photo, and archived pieces, are skipped, so running it twice does no harm.
 * Each piece gets its own copy of the file (as the site does for any upload), because deleting one piece's photo
 * deletes its file and must never break another piece's picture.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { newId } from "@ffa/validators";
import { cleanImage } from "../src/media/image";

const args = new Set(process.argv.slice(2));
const target = args.has("--production") ? "production" : args.has("--staging") ? "staging" : args.has("--local") ? "local" : null;
if (!target) throw new Error("Choose where to run: --production, --staging or --local. Add --apply to make changes.");
const apply = args.has("--apply");

const here = dirname(fileURLToPath(import.meta.url));
const api = resolve(here, "..") + sep;
const samples = resolve(here, "../../../samples") + sep;
const wrangler = resolve(here, "../node_modules/wrangler/bin/wrangler.js");
const bucket = target === "production" ? "ffa-prod-media" : "ffa-staging-media";
const where = target === "local" ? ["--local"] : ["--env", target, "--remote"];

function run(wranglerArgs: string[]): string {
  const r = spawnSync(process.execPath, [wrangler, ...wranglerArgs], { cwd: api, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`wrangler ${wranglerArgs.slice(0, 3).join(" ")} failed:\n${r.stdout}\n${r.stderr}`);
  return r.stdout;
}

// The drawings, in the order of their file names (1.jpg, 2.jpg, ...). What each one shows decides which pieces get it.
const files = readdirSync(samples)
  .filter((f) => /^\d+\.jpe?g$/i.test(f))
  .sort((a, b) => parseInt(a) - parseInt(b));
if (!files.length) throw new Error(`No numbered .jpg drawings found in ${samples}`);
const pictures = new Map(files.map((f) => [parseInt(f), { file: f, image: cleanImage(new Uint8Array(readFileSync(samples + f))) }]));

/** First matching rule wins. `use` lists drawing numbers that suit the piece, used in turn. */
const RULES: { test: RegExp; use: number[] }[] = [
  { test: /sword/i, use: [8] },
  { test: /clock/i, use: [10, 2, 1] },
  { test: /scorpion|vinegaroon|spider|tarantula|orb weaver/i, use: [9, 6] },
  { test: /dome|cloche|jar|domes/i, use: [3, 5] },
  { test: /butterfly|moth|swallowtail|birdwing/i, use: [4, 1, 2] },
  { test: /beetle|weevil|elytra|bee\b/i, use: [7, 5] },
];
const ANY = [...pictures.keys()];
const turns = new Map<string, number>();
function pick(title: string): number {
  const rule = RULES.find((r) => r.test.test(title));
  const pool = (rule?.use ?? ANY).filter((n) => pictures.has(n));
  const key = pool.join(",");
  const turn = turns.get(key) ?? 0;
  turns.set(key, turn + 1);
  return pool[turn % pool.length]!;
}

type Row = { id: string; sku: string; title: string };
mkdirSync(`${api}.tmp`, { recursive: true });
const query =
  "SELECT id, sku, title FROM product WHERE archived_at IS NULL AND is_sample = 0 AND NOT EXISTS (SELECT 1 FROM product_image WHERE product_image.product_id = product.id) ORDER BY sku;";
// --command returns rows on remote databases; --file only returns a summary there.
const output = run(["d1", "execute", "DB", ...where, "--json", "--command", query]);
// Remote runs print progress lines before the JSON.
const parsed = JSON.parse(output.slice(output.search(/^\[/m))) as { results?: Row[] }[];
const rows = parsed.flatMap((p) => p.results ?? []);
if (rows.some((r) => !r.id || !r.title)) throw new Error(`Unexpected answer from the database:\n${output}`);
if (!rows.length) {
  console.log("Every piece already has a photo. Nothing to do.");
  process.exit(0);
}

const plan = rows.map((r) => ({ ...r, n: pick(r.title) }));
for (const p of plan) console.log(`${p.sku}  ${p.title}  ->  ${pictures.get(p.n)!.file}`);
console.log(`\n${plan.length} pieces without a photo, ${target}.`);
if (!apply) {
  console.log("Nothing was changed. Run again with --apply to upload and save.");
  process.exit(0);
}

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
const now = Date.now();
const statements: string[] = [];
const cache = "public, max-age=31536000, immutable";
let done = 0;
for (const p of plan) {
  const pic = pictures.get(p.n)!;
  // The media route only serves keys shaped products/<id>/<id>.jpg, exactly like a normal upload.
  const id = newId();
  const key = `products/${p.id}/${id}.jpg`;
  const tmp = `${api}.tmp/placeholder-${p.n}.jpg`;
  writeFileSync(tmp, pic.image.bytes);
  run(["r2", "object", "put", `${bucket}/${key}`, "--file", tmp, "--content-type", "image/jpeg", "--cache-control", cache, ...(target === "local" ? ["--local"] : ["--remote"])]);
  statements.push(
    `INSERT INTO product_image (id, product_id, r2_key, alt_text, sort_order, is_primary, width, height, content_type, byte_size, created_at) ` +
      `VALUES (${q(id)}, ${q(p.id)}, ${q(key)}, ${q("Placeholder drawing. Replace with a real photo.")}, 1, 1, ${pic.image.width}, ${pic.image.height}, 'image/jpeg', ${pic.image.bytes.length}, ${now});`,
  );
  console.log(`uploaded ${++done}/${plan.length}`);
}
statements.push(
  `INSERT INTO audit_log (id, at, user_id, action, entity_type, entity_id, diff) VALUES (${q(newId())}, ${now}, NULL, 'image.placeholders', 'product', NULL, ${q(JSON.stringify({ pieces: plan.length }))});`,
);
const sqlFile = `${api}.tmp/placeholder-photos.sql`;
writeFileSync(sqlFile, statements.join("\n") + "\n");
run(["d1", "execute", "DB", ...where, "--file", sqlFile]);
console.log(`Done: ${plan.length} placeholder photos saved. Delete apps/api/.tmp when finished.`);
