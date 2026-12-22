/* בונה עמוד לכל חליפה: node tools/build-suits.mjs. הנתונים ב-suit.js, המבנה ב-tools/suit.template.html */
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, root), 'utf8');
const js = read('suit.js'), pick = n => Function('return ' + js.match(new RegExp('var ' + n + ' = ([\\s\\S]*?);\\n'))[1])();
const SUITS = pick('SUITS'), KEYS = pick('KEYS'), tpl = read('tools/suit.template.html');
const still = k => SUITS[k].rest < 200 ? `turn/${String(SUITS[k].rest).padStart(3, '0')}.webp` : `suits/${k}.webp?v=2`;
KEYS.forEach((key, i) => {
  const s = SUITS[key], next = KEYS[(i + 1) % KEYS.length], vest = /וסט/.test(s.name);
  const v = {
    key, title: s.title, name: s.name, line1: s.lines[0], line2: s.lines[1], still: still(key), next, nextName: SUITS[next].name, nextStill: still(next),
    desc: `${s.title}: ${vest ? 'ז׳קט, וסט ומכנסיים' : 'ז׳קט ומכנסיים'}, ${[...new Set(s.notes.map(n => n[3]).filter(t => !/חלקים|הווסט/.test(t)))].join(', ')}. רואים מקרוב, בוחרים מידה ומוסיפים לסל.`,
    notes: s.notes.map((n, j) => `<li class="${n[0]}"><i class="num" aria-hidden="true" style="font-style:normal">${j + 1}</i><b>${n[3]}</b><span>${n[4]}</span></li>`).join('')
  };
  writeFileSync(new URL(`suit-${key}.html`, root), tpl.replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!(k in v)) throw Error(m); return v[k]; }));
});
