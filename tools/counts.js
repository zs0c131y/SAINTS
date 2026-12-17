/* Writes live counts into the pages: every <span data-count-of="ID">N</span> gets the number of
   <li> items directly inside the list with that id on the same page. Run at build time (Dockerfile,
   `npm run netlify`) so the HTML always ships the right number; main.js recounts in the browser. */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pages = fs.readdirSync(root).filter((f) => f.endsWith('.html'));
const counter = /(<span data-count-of="([\w-]+)">)\d*(<\/span>)/g;

let changed = 0;
for (const page of pages) {
  const file = path.join(root, page);
  const html = fs.readFileSync(file, 'utf8');
  const after = html.replace(counter, (m, open, id, close) => {
    const list = html.match(new RegExp(`<(ul|ol)\\b[^>]*\\bid="${id}"[^>]*>([\\s\\S]*?)</\\1>`));
    if (!list) throw new Error(`${page}: no list with id="${id}" for data-count-of`);
    const n = (list[2].match(/<li\b/g) || []).length;
    return `${open}${n}${close}`;
  });
  if (after !== html) { fs.writeFileSync(file, after); changed++; console.log('counted', page); }
}
console.log(changed ? `${changed} page(s) updated` : 'counts already up to date');
