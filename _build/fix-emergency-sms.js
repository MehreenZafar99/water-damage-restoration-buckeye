const fs = require("fs");
const path = require("path");

function walk(d, o = []) {
  for (const n of fs.readdirSync(d)) {
    if (n === ".git" || n === "_build") continue;
    const f = path.join(d, n);
    if (fs.statSync(f).isDirectory()) walk(f, o);
    else if (n.endsWith(".html")) o.push(f);
  }
  return o;
}

const from =
  '</a> Or <a class="btn btn--sms btn--sms-inline" href="sms:+16233039391">Text us</a>. we answer day and night.';
const to =
  '</a> or <a class="btn btn--sms btn--sms-inline" href="sms:+16233039391">Text us</a> — we answer day and night.';

let c = 0;
for (const f of walk(path.join(__dirname, ".."))) {
  let t = fs.readFileSync(f, "utf8");
  if (!t.includes(from)) continue;
  fs.writeFileSync(f, t.split(from).join(to));
  c++;
}
console.log("fixed", c);
