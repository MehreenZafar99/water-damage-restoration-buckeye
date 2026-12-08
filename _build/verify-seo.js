const fs = require("fs");
const home = fs.readFileSync("index.html", "utf8");
const slab = fs.readFileSync("services/slab-leak-water-damage/index.html", "utf8");
const contact = fs.readFileSync("contact/index.html", "utf8");
const privacy = fs.readFileSync("privacy-policy/index.html", "utf8");
const checks = [
  ["home streetAddress", home.includes("Yuma Rd, Suite 120")],
  ["home priceRange", home.includes("priceRange")],
  ["home logo", home.includes("favicon.svg")],
  ["home sms", home.includes("sms:+16233039391")],
  ["home page-photo", home.includes("page-photo") && home.includes("home-hero.jpg")],
  ["home empty FAQ gone", !/"mainEntity"\s*:\s*\[\s*\]/.test(home)],
  ["slab og unique", slab.includes("slab-leak.jpg")],
  ["slab page-photo", slab.includes("page-photo")],
  ["contact empty FAQ gone", !/"mainEntity"\s*:\s*\[\s*\]/.test(contact)],
  ["privacy empty FAQ gone", !/"mainEntity"\s*:\s*\[\s*\]/.test(privacy)],
  ["mobile split", home.includes("mobile-bar--split")],
];
for (const [n, ok] of checks) console.log(ok ? "OK" : "FAIL", n);
const sm = fs.readFileSync("sitemap.xml", "utf8");
console.log("sitemap", (sm.match(/<lastmod>[^<]+/) || [])[0]);
