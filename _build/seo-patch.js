/**
 * Buckeye SEO batch: schema NAP, empty FAQ removal, SMS CTAs,
 * page images + OG, sitemap lastmod refresh.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const TODAY = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Phoenix",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());

const SMS = "sms:+16233039391";
const SMS_BTN = `<a class="btn btn--sms" href="${SMS}">Text us</a>`;
const SMS_BTN_BLOCK = `<a class="btn btn--sms btn--block" href="${SMS}">Text us</a>`;
const SMS_INLINE = `<a class="btn btn--sms btn--sms-inline" href="${SMS}">Text us</a>`;

const PAGE_IMAGES = {
  "/": {
    src: "/assets/img/home-hero.jpg",
    og: "/assets/img/og-image.jpg",
    alt: "Water damage drying equipment in a Buckeye, AZ home",
  },
  "/services/emergency-water-removal/": {
    src: "/assets/img/water-extraction.jpg",
    og: "/assets/img/water-extraction.jpg",
    alt: "Emergency water extraction in Buckeye, AZ",
  },
  "/services/flood-damage-cleanup/": {
    src: "/assets/img/monsoon-flood.jpg",
    og: "/assets/img/monsoon-flood.jpg",
    alt: "Flood cleanup after monsoon water in Buckeye",
  },
  "/services/burst-pipe-cleanup/": {
    src: "/assets/img/burst-pipe.jpg",
    og: "/assets/img/burst-pipe.jpg",
    alt: "Burst pipe water damage in Buckeye, AZ",
  },
  "/services/slab-leak-water-damage/": {
    src: "/assets/img/slab-leak.jpg",
    og: "/assets/img/slab-leak.jpg",
    alt: "Slab leak moisture under tile in a Buckeye home",
  },
  "/services/water-heater-leak-cleanup/": {
    src: "/assets/img/water-heater-leak.jpg",
    og: "/assets/img/water-heater-leak.jpg",
    alt: "Water heater leak cleanup in a Buckeye garage",
  },
  "/services/structural-drying/": {
    src: "/assets/img/structural-drying.jpg",
    og: "/assets/img/structural-drying.jpg",
    alt: "Structural drying equipment after water damage in Buckeye",
  },
  "/services/storm-damage-restoration/": {
    src: "/assets/img/monsoon-flood.jpg",
    og: "/assets/img/monsoon-flood.jpg",
    alt: "Storm water damage restoration in Buckeye, AZ",
  },
  "/water-damage-cost-buckeye/": {
    src: "/assets/img/structural-drying.jpg",
    og: "/assets/img/og-image.jpg",
    alt: "Water damage restoration cost planning in Buckeye",
  },
  "/monsoon-water-damage-guide/": {
    src: "/assets/img/monsoon-flood.jpg",
    og: "/assets/img/monsoon-flood.jpg",
    alt: "Monsoon water damage in Buckeye, Arizona",
  },
  "/first-24-hours-after-water-damage/": {
    src: "/assets/img/water-extraction.jpg",
    og: "/assets/img/water-extraction.jpg",
    alt: "First steps after water damage in Buckeye",
  },
  "/areas/verrado/": {
    src: "/assets/img/slab-leak.jpg",
    og: "/assets/img/slab-leak.jpg",
    alt: "Water damage restoration in Verrado, Buckeye AZ",
  },
  "/areas/sundance/": {
    src: "/assets/img/home-hero.jpg",
    og: "/assets/img/home-hero.jpg",
    alt: "Water damage restoration in Sundance, Buckeye AZ",
  },
  "/areas/festival-ranch/": {
    src: "/assets/img/structural-drying.jpg",
    og: "/assets/img/structural-drying.jpg",
    alt: "Water damage restoration in Festival Ranch, Buckeye AZ",
  },
};

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    if (name === "node_modules" || name === ".git" || name === "_build") continue;
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (name.endsWith(".html")) out.push(full);
  }
  return out;
}

function urlFromFile(file) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  if (rel === "index.html") return "/";
  if (rel === "404.html") return null;
  if (rel.endsWith("/index.html")) return "/" + rel.slice(0, -"index.html".length);
  return "/" + rel;
}

function enrichAddress(html) {
  const old =
    '"address": { "@type": "PostalAddress", "addressLocality": "Buckeye", "addressRegion": "AZ", "postalCode": "85326", "addressCountry": "US" }';
  const neu =
    '"address": { "@type": "PostalAddress", "streetAddress": "Yuma Rd, Suite 120", "addressLocality": "Buckeye", "addressRegion": "AZ", "postalCode": "85326", "addressCountry": "US" },\n      "priceRange": "$$",\n      "logo": "https://waterdamagerestorationbuckeyeaz.com/favicon.svg"';
  if (html.includes(old)) return html.split(old).join(neu);
  // multiline variants
  return html.replace(
    /"address"\s*:\s*\{\s*"@type"\s*:\s*"PostalAddress"\s*,\s*"addressLocality"\s*:\s*"Buckeye"\s*,\s*"addressRegion"\s*:\s*"AZ"\s*,\s*"postalCode"\s*:\s*"85326"\s*,\s*"addressCountry"\s*:\s*"US"\s*\}/g,
    '"address": { "@type": "PostalAddress", "streetAddress": "Yuma Rd, Suite 120", "addressLocality": "Buckeye", "addressRegion": "AZ", "postalCode": "85326", "addressCountry": "US" },\n      "priceRange": "$$",\n      "logo": "https://waterdamagerestorationbuckeyeaz.com/favicon.svg"'
  );
}

function stripEmptyFaq(html) {
  return html.replace(
    /<script type="application\/ld\+json">\s*\{\s*"@context":\s*"https:\/\/schema\.org",\s*"@type":\s*"FAQPage",\s*"mainEntity":\s*\[\s*\]\s*\}\s*<\/script>\s*/g,
    ""
  );
}

function addSms(html) {
  if (html.includes('href="sms:+16233039391"')) return html;

  // Header CTA: wrap call + text
  html = html.replace(
    /(<a class="btn btn--call header-cta" href="tel:\+16233039391">[\s\S]*?<\/a>)/,
    `<div class="header-cta-group">$1\n      ${SMS_BTN.replace('btn--sms"', 'btn--sms header-cta"')}</div>`
  );

  // Mobile menu call block → call + text
  html = html.replace(
    /(<a class="btn btn--call btn--block" href="tel:\+16233039391">[\s\S]*?<\/a>\s*<\/div>\s*<\/div>\s*<\/div>\s*<main)/,
    (m) =>
      m.replace(
        /(<a class="btn btn--call btn--block" href="tel:\+16233039391">[\s\S]*?<\/a>)/,
        `$1\n      ${SMS_BTN_BLOCK}`
      )
  );

  // Call cards / side call boxes (first occurrence patterns)
  html = html.replace(
    /(<aside class="call-card"[\s\S]*?<a class="btn btn--call" href="tel:\+16233039391">[\s\S]*?<\/a>)/,
    (m) => `${m}\n        ${SMS_BTN_BLOCK}`
  );
  html = html.replace(
    /(<div class="side-box side-box--call">[\s\S]*?<a class="btn btn--call btn--block" href="tel:\+16233039391">[\s\S]*?<\/a>)/,
    (m) => `${m}\n    ${SMS_BTN_BLOCK}`
  );

  // Emergency bar
  html = html.replace(
    /(<\/a>) we answer day and night\./,
    `$1 or ${SMS_INLINE} — we answer day and night.`
  );

  // Mobile sticky bar → dual buttons
  html = html.replace(
    /<div class="mobile-bar">\s*<a class="btn btn--call btn--block" href="tel:\+16233039391">[\s\S]*?<\/a>\s*<\/div>/,
    `<div class="mobile-bar mobile-bar--split">
  <a class="btn btn--call" href="tel:+16233039391"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg> Call</a>
  <a class="btn btn--sms" href="${SMS}">Text</a>
</div>`
  );

  // Footer contact: add text after call inline
  html = html.replace(
    /(<div class="footer-contact">\s*<a class="btn btn--call btn--call-inline" href="tel:\+16233039391">[\s\S]*?<\/a>)/,
    `$1\n          ${SMS_INLINE}`
  );

  return html;
}

function setOgAndFigure(html, pageUrl) {
  const conf = PAGE_IMAGES[pageUrl];
  if (!conf) return html;

  const absOg = `https://waterdamagerestorationbuckeyeaz.com${conf.og}`;
  html = html.replace(
    /<meta property="og:image" content="[^"]*">/,
    `<meta property="og:image" content="${absOg}">`
  );

  if (html.includes('class="page-photo"')) return html;

  const figure = `
<figure class="page-photo">
  <img src="${conf.src}" alt="${conf.alt}" width="1200" height="800" loading="${pageUrl === "/" ? "eager" : "lazy"}" decoding="async">
</figure>`;

  if (html.includes('class="trust-bar"')) {
    html = html.replace(
      /(<\/section>\s*)(?=<section class="section"|<div class="section"|<div class="container inner-layout"|<section class="services"|<div class="inner-layout")/,
      `</section>\n${figure}\n`
    );
    // home may not match; try after trust-bar close more loosely
    if (!html.includes('class="page-photo"')) {
      html = html.replace(
        /(<section class="trust-bar"[\s\S]*?<\/section>)/,
        `$1\n${figure}`
      );
    }
  }
  return html;
}

function patchFile(file) {
  const pageUrl = urlFromFile(file);
  let html = fs.readFileSync(file, "utf8");
  const before = html;
  html = enrichAddress(html);
  html = stripEmptyFaq(html);
  html = addSms(html);
  if (pageUrl) html = setOgAndFigure(html, pageUrl);
  if (html !== before) {
    fs.writeFileSync(file, html);
    return true;
  }
  return false;
}

function refreshSitemap() {
  const smPath = path.join(ROOT, "sitemap.xml");
  let sm = fs.readFileSync(smPath, "utf8");
  sm = sm.replace(/<lastmod>[^<]+<\/lastmod>/g, `<lastmod>${TODAY}</lastmod>`);
  fs.writeFileSync(smPath, sm);
  return TODAY;
}

function main() {
  const files = walk(ROOT);
  let changed = 0;
  for (const f of files) {
    if (patchFile(f)) {
      changed++;
      console.log("patched", path.relative(ROOT, f));
    }
  }
  const day = refreshSitemap();
  console.log(`Done. ${changed}/${files.length} HTML files updated. Sitemap lastmod → ${day}`);
}

main();
