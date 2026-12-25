// Prepares resized product images ahead of shoppers. Run after deploying: npm run warm -- https://your-site.com
import tls from "node:tls";
import { readFileSync } from "node:fs";
import { Agent, setGlobalDispatcher } from "undici";

const cert = JSON.parse(readFileSync(new URL("../lib/woo/dash-cert.json", import.meta.url), "utf8"));
setGlobalDispatcher(new Agent({ connect: { ca: [...tls.rootCertificates, cert.pem] } }));

const site = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const wp = (process.env.WP_URL ?? "https://dash.zaeyra.com").replace(/\/$/, "");

const products = await (await fetch(`${wp}/wp-json/wc/store/v1/products?per_page=100`)).json();
// The tiny preview (32), product card widths (384, 640) and gallery widths (750, 828, 1200).
const jobs = [...new Set(products.flatMap((p) => p.images.map((i) => i.src.replace(`${wp}/wp-content/uploads/`, "/wp-media/"))))].flatMap((src) => [32, 384, 640, 750, 828, 1200].map((w) => ({ src, w })));
let done = 0, failed = 0;
async function worker() {
  for (let j = jobs.pop(); j; j = jobs.pop()) {
    const res = await fetch(`${site}/_next/image?url=${encodeURIComponent(j.src)}&w=${j.w}&q=75`, { headers: { Accept: "image/webp" } }).catch(() => null);
    if (res?.ok) { await res.arrayBuffer(); done++; } else failed++;
  }
}
await Promise.all([worker(), worker(), worker()]); // gentle on the WordPress host
console.log(`${done} images ready, ${failed} failed`);
