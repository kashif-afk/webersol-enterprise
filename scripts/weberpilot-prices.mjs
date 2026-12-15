// The WeberPilot page (public/weberpilot/index.html) is plain HTML and cannot import lib/packages.ts. Before every build
// this writes the prices from lib/weberpilot.json, the one place to change them, to public/weberpilot/prices.js.
import { readFileSync, writeFileSync } from 'node:fs';
const { launchEnds, plans } = JSON.parse(readFileSync('lib/weberpilot.json', 'utf8'));
const prices = Object.fromEntries(plans.map(p => [p.id, { price: p.price, next: p.next }]));
writeFileSync('public/weberpilot/prices.js', `// Made by scripts/weberpilot-prices.mjs from lib/weberpilot.json. Change the prices there.\nwindow.WEBERPILOT_PRICES = ${JSON.stringify({ launchEnds, prices })};\n`);
console.log('weberpilot-prices:', plans.map(p => `${p.id} $${p.price} then $${p.next}`).join(', '));
