// Moves catalogue images that the database points at in public/ (paths like
// "/catalog/x.svg", "/products/y.webp", "/hero/z.jpg") into the Supabase
// `media` bucket under static/<path>, then rewrites those columns to the
// bucket's public URL. After this, every image the store shows comes from
// Supabase.
//
// Idempotent: a file already in the bucket is not uploaded again, and a row
// that already holds a URL is left alone. When the local file no longer
// exists (public/ images removed) the row is still rewritten as long as the
// object is in the bucket, so re-seeding keeps working.
//
// Used two ways:
//   npm run images:storage            → dry run: lists what would change
//   npm run images:storage -- --apply → uploads and rewrites the rows
// and by scripts/seed.mjs, which calls moveImagesToStorage() at the end.
import { readFile, access } from "node:fs/promises";
import { join, extname } from "node:path";
import { pathToFileURL } from "node:url";

export const BUCKET = "media";
export const PREFIX = "static";

/** Table → image column. order_items is not here: its snapshots can't be updated through RLS. */
export const IMAGE_COLUMNS = [
  ["categories", "image_url"],
  ["brands", "logo_url"],
  ["product_images", "url"],
  ["promotions", "image_url"],
  ["banners", "image_url"],
  ["bridal_packages", "image_url"],
  ["store_settings", "logo_url"],
];

const MIME = { ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif" };

/** A path the database stores for a file in public/ (not a full URL). */
const isLocalPath = (v) => typeof v === "string" && /^\/[\w./-]+$/.test(v) && !v.includes("..");

export const storagePath = (localPath) => `${PREFIX}${localPath}`;
export const storageUrl = (supabaseUrl, localPath) => `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/${BUCKET}/${storagePath(localPath)}`;

const exists = (p) => access(p).then(() => true, () => false);

async function inBucket(supabaseUrl, localPath) {
  const res = await fetch(storageUrl(supabaseUrl, localPath), { method: "HEAD" });
  return res.ok;
}

/**
 * @param sb a supabase-js client signed in as an admin
 * @param opts.apply write to storage and the database (default: dry run)
 * @param opts.log   logger (default console.log)
 */
export async function moveImagesToStorage(sb, { supabaseUrl, apply = false, log = console.log } = {}) {
  const publicDir = join(process.cwd(), "public");

  // 1. Collect every local path the database points at, per table.
  const byTable = [];
  const paths = new Set();
  for (const [table, column] of IMAGE_COLUMNS) {
    const { data, error } = await sb.from(table).select(column);
    if (error) throw new Error(`read ${table}.${column}: ${error.message}`);
    const values = [...new Set(data.map((r) => r[column]).filter(isLocalPath))];
    byTable.push([table, column, values]);
    values.forEach((v) => paths.add(v));
  }
  log(`found ${paths.size} distinct public/ images referenced by the database`);

  // 2. Make sure each one is in the bucket.
  const ready = new Set();
  const missing = [];
  let uploaded = 0;
  for (const p of [...paths].sort()) {
    if (await inBucket(supabaseUrl, p)) {
      ready.add(p);
      continue;
    }
    const file = join(publicDir, p);
    const type = MIME[extname(p).toLowerCase()];
    if (!type || !(await exists(file))) {
      missing.push(p);
      continue;
    }
    if (apply) {
      const body = await readFile(file);
      const { error } = await sb.storage.from(BUCKET).upload(storagePath(p), body, { contentType: type, cacheControl: "31536000", upsert: false });
      if (error && !/exists|duplicate/i.test(error.message)) throw new Error(`upload ${p}: ${error.message}`);
    }
    uploaded++;
    ready.add(p);
  }
  log(`${apply ? "uploaded" : "would upload"} ${uploaded}, already in bucket ${ready.size - uploaded}`);
  if (missing.length) log(`⚠ ${missing.length} path(s) not in public/ nor in the bucket — left as they are:\n  ${missing.join("\n  ")}`);

  // 3. Rewrite the rows.
  let rows = 0;
  for (const [table, column, values] of byTable) {
    let n = 0;
    for (const v of values) {
      if (!ready.has(v)) continue;
      if (apply) {
        const { data, error } = await sb.from(table).update({ [column]: storageUrl(supabaseUrl, v) }).eq(column, v).select(column);
        if (error) throw new Error(`update ${table}.${column} (${v}): ${error.message}`);
        n += data.length;
      } else {
        n++;
      }
    }
    if (values.length) log(`  ${table}.${column}: ${apply ? `${n} row(s) rewritten` : `${n} distinct path(s) to rewrite`}`);
    rows += n;
  }
  return { paths: paths.size, uploaded, missing, rows };
}

// ---- CLI ------------------------------------------------------------------------------
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { createClient } = await import("@supabase/supabase-js");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!url || !key || !email || !password) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY / SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD in .env.local");
    process.exit(1);
  }
  const apply = process.argv.includes("--apply");
  const sb = createClient(url, key, { auth: { persistSession: false } });
  try {
    const auth = await sb.auth.signInWithPassword({ email, password });
    if (auth.error) throw new Error(`sign in: ${auth.error.message}`);
    const admin = await sb.rpc("is_admin");
    if (admin.error || !admin.data) throw new Error("the SEED_ADMIN_EMAIL user is not an admin");
    console.log(apply ? "Moving images to Supabase storage…" : "Dry run (nothing is written). Add --apply to run it for real.");
    const r = await moveImagesToStorage(sb, { supabaseUrl: url, apply });
    console.log(`✓ done: ${r.rows} ${apply ? "row(s) updated" : "change(s) planned"}`);
  } catch (e) {
    console.error("✗", e.message);
    process.exit(1);
  }
}
