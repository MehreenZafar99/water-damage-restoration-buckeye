/**
 * Round 2: remaining page photos/OG, hero SMS, email in LocalBusiness schema,
 * twitter:image alignment.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");

const MORE_IMAGES = {
  "/services/mold-remediation/": {
    src: "/assets/img/mold.jpg",
    og: "/assets/img/mold.jpg",
    alt: "Mold remediation after water damage in Buckeye, AZ",
  },
  "/services/ac-leak-water-damage/": {
    src: "/assets/img/ceiling-leak.jpg",
    og: "/assets/img/ceiling-leak.jpg",
    alt: "AC leak ceiling water damage in Buckeye, AZ",
  },
  "/services/ceiling-roof-leak-damage/": {
    src: "/assets/img/ceiling-leak.jpg",
    og: "/assets/img/ceiling-leak.jpg",
    alt: "Ceiling and roof leak water damage in Buckeye",
  },
  "/services/sewage-backup-cleanup/": {
    src: "/assets/img/monsoon-flood.jpg",
    og: "/assets/img/monsoon-flood.jpg",
    alt: "Sewage backup cleanup in Buckeye, AZ",
  },
  "/services/carpet-floor-water-damage/": {
    src: "/assets/img/water-extraction.jpg",
    og: "/assets/img/water-extraction.jpg",
    alt: "Wet carpet and floor drying in Buckeye",
  },
  "/services/appliance-leak-cleanup/": {
    src: "/assets/img/water-heater-leak.jpg",
    og: "/assets/img/water-heater-leak.jpg",
    alt: "Appliance leak cleanup in Buckeye, AZ",
  },
  "/services/toilet-overflow-cleanup/": {
    src: "/assets/img/water-extraction.jpg",
    og: "/assets/img/water-extraction.jpg",
    alt: "Toilet overflow water cleanup in Buckeye",
  },
  "/services/commercial-water-damage/": {
    src: "/assets/img/structural-drying.jpg",
    og: "/assets/img/structural-drying.jpg",
    alt: "Commercial water damage restoration in Buckeye",
  },
  "/services/new-construction-water-damage/": {
    src: "/assets/img/home-hero.jpg",
    og: "/assets/img/home-hero.jpg",
    alt: "New construction water damage drying in Buckeye",
  },
  "/services/": {
    src: "/assets/img/home-hero.jpg",
    og: "/assets/img/og-image.jpg",
    alt: "Water damage restoration services in Buckeye, AZ",
  },
  "/areas/": {
    src: "/assets/img/home-hero.jpg",
    og: "/assets/img/og-image.jpg",
    alt: "Buckeye neighborhoods we serve for water damage",
  },
  "/insurance-claim-guide/": {
    src: "/assets/img/structural-drying.jpg",
    og: "/assets/img/structural-drying.jpg",
    alt: "Water damage insurance claim help in Buckeye",
  },
  "/faq/": {
    src: "/assets/img/home-hero.jpg",
    og: "/assets/img/og-image.jpg",
    alt: "Water damage FAQ for Buckeye homeowners",
  },
  "/about/": {
    src: "/assets/img/home-hero.jpg",
    og: "/assets/img/og-image.jpg",
    alt: "About White Tank Water Restoration in Buckeye",
  },
  "/contact/": {
    src: "/assets/img/og-image.jpg",
    og: "/assets/img/og-image.jpg",
    alt: "Contact White Tank Water Restoration in Buckeye",
  },
};

// Remaining area pages share home-hero / drying rotation
const AREA_DEFAULTS = [
  "blue-horizons",
  "downtown-buckeye",
  "riata-west",
  "sienna-hills",
  "sun-city-festival",
  "tartesso",
  "teravalis",
  "trillium",
  "valencia",
  "watson-estates",
  "westpark",
];
const areaImgs = [
  "/assets/img/home-hero.jpg",
  "/assets/img/structural-drying.jpg",
  "/assets/img/slab-leak.jpg",
  "/assets/img/water-extraction.jpg",
];
AREA_DEFAULTS.forEach((slug, i) => {
  const src = areaImgs[i % areaImgs.length];
  MORE_IMAGES[`/areas/${slug}/`] = {
    src,
    og: src,
    alt: `Water damage restoration in ${slug.replace(/-/g, " ")}, Buckeye AZ`,
  };
});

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

function addHeroSms(html) {
  // Hero btn-row with only call → add text
  return html.replace(
    /(<div class="btn-row">\s*<a class="btn btn--call" href="tel:\+16233039391">[\s\S]*?<\/a>)\s*(<\/div>)/,
    `$1\n          <a class="btn btn--sms" href="sms:+16233039391">Text us</a>\n        $2`
  );
}

function addEmailSchema(html) {
  if (html.includes('"email": "contact@waterdamagerestorationbuckeyeaz.com"')) {
    return html;
  }
  return html.replace(
    /("telephone": "\+1-623-303-9391",)/g,
    `$1\n      "email": "contact@waterdamagerestorationbuckeyeaz.com",`
  );
}

function setOgTwitterFigure(html, pageUrl) {
  const conf = MORE_IMAGES[pageUrl];
  if (!conf) return html;
  if (html.includes('class="page-photo"')) {
    // still update twitter:image if missing
  } else {
    const figure = `
<figure class="page-photo">
  <img src="${conf.src}" alt="${conf.alt}" width="1200" height="800" loading="lazy" decoding="async">
</figure>`;
    if (html.includes('class="trust-bar"')) {
      html = html.replace(
        /(<section class="trust-bar"[\s\S]*?<\/section>)/,
        `$1\n${figure}`
      );
    }
  }

  const absOg = `https://waterdamagerestorationbuckeyeaz.com${conf.og}`;
  html = html.replace(
    /<meta property="og:image" content="[^"]*">/,
    `<meta property="og:image" content="${absOg}">`
  );
  if (html.includes('name="twitter:image"')) {
    html = html.replace(
      /<meta name="twitter:image" content="[^"]*">/,
      `<meta name="twitter:image" content="${absOg}">`
    );
  } else if (html.includes('name="twitter:card"')) {
    html = html.replace(
      /(<meta name="twitter:card" content="summary_large_image">)/,
      `$1\n<meta name="twitter:image" content="${absOg}">`
    );
  }
  return html;
}

function addTwitterImageEverywhere(html) {
  const m = html.match(/<meta property="og:image" content="([^"]*)">/);
  if (!m) return html;
  const og = m[1];
  if (html.includes('name="twitter:image"')) {
    return html.replace(
      /<meta name="twitter:image" content="[^"]*">/,
      `<meta name="twitter:image" content="${og}">`
    );
  }
  if (html.includes('name="twitter:card"')) {
    return html.replace(
      /(<meta name="twitter:card" content="summary_large_image">)/,
      `$1\n<meta name="twitter:image" content="${og}">`
    );
  }
  return html;
}

let changed = 0;
for (const file of walk(ROOT)) {
  const pageUrl = urlFromFile(file);
  let html = fs.readFileSync(file, "utf8");
  const before = html;
  html = addHeroSms(html);
  html = addEmailSchema(html);
  if (pageUrl) html = setOgTwitterFigure(html, pageUrl);
  html = addTwitterImageEverywhere(html);
  if (html !== before) {
    fs.writeFileSync(file, html);
    changed++;
    console.log("patched", path.relative(ROOT, file));
  }
}
console.log(`Done. ${changed} files updated.`);
