// Pravi sličice za widgete i ikone aplikacije iz src/glyphs.ts. Pokretanje: node --experimental-strip-types scripts/slike.mjs (traži Playwright).
import { createRequire } from "node:module";
import { GLYPHS, svg } from "../src/glyphs.ts";
const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch(),
  p = await b.newPage();
const shot = async (file, size, html, bg = "transparent") => {
  await p.setViewportSize({ width: size, height: size });
  await p.setContent(
    `<body style="margin:0;background:${bg};width:${size}px;height:${size}px;overflow:hidden">${html}`,
  );
  await p.screenshot({ path: file, omitBackground: bg === "transparent" });
};
for (const [k, g] of Object.entries(GLYPHS))
  await shot(
    `assets/widget/i_${k}.png`,
    96,
    svg(g, "#fff").replace("<svg", '<svg width="96" height="96"'),
  );
// Znak: sunce koje izlazi iza tri reda pregleda.
const mark = (c) =>
  `<g stroke="${c}" stroke-width="44" stroke-linecap="round" fill="none"><path d="M512 236v52M316 318l36 36M708 318l-36 36"/><path d="M352 560a160 160 0 0 1 320 0z" fill="${c}"/><path d="M262 654h500M352 754h320"/></g>`;
const box = (c, z = 1) =>
  `<svg width="100%" height="100%" viewBox="0 0 1024 1024"><g transform="translate(512 512) scale(${z}) translate(-512 -512)">${mark(c)}</g></svg>`;
await shot("assets/icon.png", 1024, box("#101102"), "#E4F91C");
await shot("assets/favicon.png", 256, box("#101102"), "#E4F91C");
await shot("assets/android-icon-foreground.png", 1024, box("#E4F91C", 0.8));
await shot("assets/android-icon-monochrome.png", 1024, box("#ffffff", 0.8));
await shot("assets/splash-icon.png", 1024, box("#E4F91C"));
await b.close();
