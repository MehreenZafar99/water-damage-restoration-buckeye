#!/usr/bin/env node
/**
 * 1) Expand LocalBusiness #business refs with full NAP (streetAddress, geo, etc.)
 * 2) Add HowTo schema to homepage restoration process
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

const NAP_BLOCK = `"@id": "https://waterdamagerestorationbuckeyeaz.com/#business",
        "name": "White Tank Water Restoration",
        "telephone": "+1-623-303-9391",
      "email": "contact@waterdamagerestorationbuckeyeaz.com",
        "url": "https://waterdamagerestorationbuckeyeaz.com/",
        "image": "https://waterdamagerestorationbuckeyeaz.com/assets/img/og-image.jpg",
        "openingHours": "Mo-Su 00:00-23:59",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "Yuma Rd, Suite 120",
          "addressLocality": "Buckeye",
          "addressRegion": "AZ",
          "postalCode": "85326",
          "addressCountry": "US"
        },
        "priceRange": "$$",
        "logo": "https://waterdamagerestorationbuckeyeaz.com/favicon.svg",
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": 33.3703,
          "longitude": -112.5838
        }`;

const TRUNCATED_RE = /"@id":\s*"https:\/\/waterdamagerestorationbuckeyeaz\.com\/#business",\s*"name":\s*"White Tank Water Restoration",\s*"telephone":\s*"\+1-623-303-9391",\s*"email":\s*"contact@waterdamagerestorationbuckeyeaz\.com",\s*"url":\s*"https:\/\/waterdamagerestorationbuckeyeaz\.com\/"(?!\s*,\s*"image")/g;

const HOWTO_SCRIPT = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How we restore water damaged property in Buckeye, AZ",
  "description": "White Tank Water Restoration's process for inspecting, extracting, drying, cleaning, and repairing water damaged homes in Buckeye.",
  "step": [
    {
      "@type": "HowToStep",
      "position": 1,
      "name": "Inspect",
      "text": "Find the source and map where water went with moisture meters and thermal cameras."
    },
    {
      "@type": "HowToStep",
      "position": 2,
      "name": "Remove water",
      "text": "Extract standing water from floors, carpet and pad."
    },
    {
      "@type": "HowToStep",
      "position": 3,
      "name": "Dry the structure",
      "text": "Dry walls, subfloor, cabinets and framing, then confirm with moisture readings."
    },
    {
      "@type": "HowToStep",
      "position": 4,
      "name": "Clean and sanitize",
      "text": "Clean affected areas and disinfect or remove anything touched by contaminated water."
    },
    {
      "@type": "HowToStep",
      "position": 5,
      "name": "Repair and restore",
      "text": "Repair or replace drywall, baseboards, flooring and cabinets."
    }
  ]
}
</script>`;

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === '_build') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

let napUpdated = 0;
let napHits = 0;

for (const file of walk(ROOT)) {
  let html = fs.readFileSync(file, 'utf8');
  // Skip homepage — already has full LocalBusiness graph; don't double-patch that graph's address
  const before = html;
  const matches = html.match(TRUNCATED_RE);
  if (matches) {
    // Use a function replacer so "$$" in priceRange is not treated as a $-pattern
    html = html.replace(TRUNCATED_RE, () => NAP_BLOCK);
    napHits += matches.length;
    if (html !== before) {
      fs.writeFileSync(file, html);
      napUpdated++;
      console.log('NAP:', path.relative(ROOT, file), `(${matches.length})`);
    }
  }
}

// HowTo on homepage
const home = path.join(ROOT, 'index.html');
let homeHtml = fs.readFileSync(home, 'utf8');
if (!/"@type"\s*:\s*"HowTo"/.test(homeHtml)) {
  const howToRe =
    /("publisher":\s*\{\s*"@id":\s*"https:\/\/waterdamagerestorationbuckeyeaz\.com\/#business"\s*\}\s*\}\s*\]\s*\}\s*<\/script>)/;
  if (!howToRe.test(homeHtml)) {
    console.error('HowTo insert marker not found on homepage');
    process.exit(1);
  }
  homeHtml = homeHtml.replace(howToRe, `$1\n${HOWTO_SCRIPT}`);
  fs.writeFileSync(home, homeHtml);
  console.log('HowTo: index.html');
} else {
  console.log('HowTo: already present');
}

console.log(`Done. NAP pages: ${napUpdated}, blocks: ${napHits}`);
