// Cormorant Garamond only has old-style figures ("11" reads as "II" at Reel size). Lining digits come from
// Playfair Display (OFL), subset to 0–9 and layered onto the Cormorant family by unicode-range. Appends to fonts.css.
import fs from 'fs';
const UA = { headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' } };
let css = await (await fetch('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;1,500&text=0123456789&display=block', UA)).text();
let n = 0, out = '\n/* lining digits: Playfair Display, layered onto Cormorant Garamond */\n';
for (const block of css.split('@font-face').slice(1)) {
  const url = block.match(/url\(([^)]+)\)/)[1], style = block.match(/font-style:\s*(\w+)/)[1], weight = block.match(/font-weight:\s*(\d+)/)[1];
  const name = `digits${n++}.woff2`; fs.writeFileSync('fonts/' + name, Buffer.from(await (await fetch(url, UA)).arrayBuffer()));
  out += `@font-face { font-family: 'Cormorant Garamond'; font-style: ${style}; font-weight: ${weight}; font-display: block; src: url(fonts/${name}) format('woff2'); unicode-range: U+0030-0039; size-adjust: 86%; }\n`;
}
const base = fs.readFileSync('fonts.css', 'utf8').split('\n/* lining digits')[0];
fs.writeFileSync('fonts.css', base + out); console.log('digit faces', n);
