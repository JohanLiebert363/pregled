// Crta widgete iz pravog koda (isti skup koji ide u APK) u slike za birač widgeta. Prvo: npx expo prebuild -p android --no-install
// Pokretanje: node --experimental-strip-types scripts/widgeti.mjs [folder za probne slike]
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { addDays, dayKey } from "../src/brief.ts";
import { weatherWidget } from "../src/widgetWeather.ts";
import { widgetEntries } from "../src/widgetData.ts";
import {
  datesWidget,
  payWidget,
  shopWidget,
  todoWidget,
  waterWidget,
} from "../src/alatiWidget.ts";
import { habitsWidget } from "../src/navike.ts";
import { setLang } from "../src/i18n.ts";
import { DEFAULT_LOOK, DEFAULT_WIDGET, widgetLook } from "../src/look.ts";
const { chromium } = createRequire(import.meta.url)("playwright");
const root = process.cwd(),
  lib = path.join(root, "node_modules/expo-widgets"),
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "w-")),
  out = process.argv[2];
execFileSync("node", [
  `${lib}/scripts/build-bundle.mjs`,
  root,
  "android",
  `${tmp}/b.js`,
]);
execFileSync("node", [
  `${lib}/scripts/build-layout-registry.mjs`,
  root,
  "android",
  `${tmp}/r.json`,
]);
const reg = JSON.parse(fs.readFileSync(`${tmp}/r.json`)).widgets,
  code = fs.readFileSync(`${tmp}/b.js`, "utf8");

const now = new Date(2026, 11, 28, 13, 10),
  at = (n, h, m = 0) => {
    const d = addDays(now, n);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m).getTime();
  };
const day = (n, lo, hi, code) => ({
  key: dayKey(addDays(now, n)),
  min: lo,
  max: hi,
  code: code(12),
  rain: code(12) > 50 ? 75 : 10,
  sunrise: at(n, 7, 14),
  sunset: at(n, 16, 4),
  hours: Array.from({ length: 24 }, (_, h) => ({
    t: at(n, h),
    temp: lo + (hi - lo) * Math.max(0, Math.sin(((h - 6) / 17) * Math.PI)),
    feels: 0,
    rain: code(h) > 50 ? 75 : 10,
    code: code(h),
  })),
});
const w = {
  fetched: 0,
  days: [
    day(0, 1, 8, (h) => (h >= 15 && h < 21 ? 61 : 2)),
    day(1, -2, 3, () => 73),
    day(2, -4, 2, () => 0),
    day(3, 0, 5, () => 45),
    day(4, 3, 9, () => 63),
    day(5, 4, 11, () => 1),
    day(6, 2, 7, () => 95),
  ],
};
const ev = [
  {
    id: "1",
    title: "Trening",
    start: at(0, 18),
    end: at(0, 19),
    allDay: false,
  },
];
const L = (m, photo = true, a = "FF", r = 24) => ({
  m,
  photo,
  a,
  acc: "#E4F91C",
  accL: "#5B6600",
  r,
  links: [
    ["Obaveze", "x"],
    ["Kupovina", "x"],
  ],
});
const S = { name: "", place: { name: "Beograd" } };
const wx = weatherWidget(w, "Beograd", now),
  brief = {
    entries: widgetEntries(
      S,
      w,
      ev,
      [{ id: "a", title: "Kupi hleb i mleko", date: dayKey(now), done: false }],
      now,
    ),
  };

const shop = (
    look,
    l = ["Jabuke", "Hleb", "Mleko", "Jaja", "Pirinač", "Sapun"],
  ) =>
    shopWidget(
      l.map((title, i) => ({ id: `${i}`, title, done: false })),
      false,
      look,
    ),
  pay = (look, sum = 46000, spent = 0) =>
    payWidget(
      { day: 15, sum, cur: "RSD" },
      spent
        ? [
            {
              id: "1",
              title: "x",
              amount: spent,
              cur: "RSD",
              date: dayKey(now),
              cat: "hrana",
            },
          ]
        : [],
      [],
      now,
      look,
    );
const cups = (look, n = 5) =>
    waterWidget({ goal: 8, days: { [dayKey(now)]: n } }, now, look),
  wait = (look) =>
    datesWidget(
      [
        ["Letovanje u Grčkoj", 21],
        ["Mamin rođendan", 34],
        ["Ispit iz statistike", 48],
        ["Slava", 130],
        ["Koncert", 151],
      ].map(([title, n], i) => {
        const k = dayKey(addDays(now, n));
        return {
          id: `${i}`,
          title,
          md: k.slice(5),
          year: +k.slice(0, 4),
          yearly: false,
        };
      }),
      now,
      look,
    );
const todos = (look) =>
  todoWidget(
    [
      ["Frizer", "14:00"],
      ["Kupi hleb i mleko"],
      ["Poziv sa klijentom", "16:30"],
      ["Složi ormar"],
      ["Plati internet"],
    ].map(([title, time], i) => ({
      id: `${i}`,
      title,
      time,
      date: dayKey(now),
      done: false,
    })),
    now,
    look,
  );

function render(name, props, width, height) {
  class D extends Date {
    constructor(...a) {
      a.length ? super(...a) : super(now);
    }
    static now() {
      return now.getTime();
    }
  }
  const g = vm.createContext({ console, Date: D });
  g.globalThis = g;
  g.global = g;
  vm.runInContext(code, g);
  vm.runInContext(`globalThis.__expoWidgetLayout = (${reg[name].layout})`, g);
  return g.__expoWidgetRender(props, {
    colorScheme: "dark",
    configuration: {},
    widthDp: width,
    heightDp: height,
  });
}
const img = (u) => {
  const f = ["png", "jpg"]
    .map((e) => `assets/widget/${u}.${e}`)
    .find(fs.existsSync);
  if (!f) throw new Error(`Nema slike ${u}`);
  return `data:image/${f.endsWith("g") && f.includes(".jpg") ? "jpeg" : "png"};base64,${fs.readFileSync(f, "base64")}`;
};
const known = new Set();
function html(n) {
  if (!n || typeof n !== "object") return "";
  if (Array.isArray(n)) return n.map(html).join("");
  const p = n.props ?? {},
    c = { "box-sizing": "border-box", "flex-shrink": 0 };
  for (const m of p.modifiers ?? [])
    switch (m.$type) {
      case "fillMaxSize":
        c.width = "100%";
        c.flex = "1 1 0";
        c["min-height"] = 0;
        c.height = "100%";
        break;
      case "fillMaxWidth":
        c.width = "100%";
        break;
      case "fillMaxHeight":
        c.height = "100%";
        break;
      case "width":
        c.width = `${m.width}px`;
        break;
      case "height":
        c.height = `${m.height}px`;
        break;
      case "size":
        c.width = `${m.width}px`;
        c.height = `${m.height}px`;
        break;
      case "padding":
        c.padding = `${m.top}px ${m.end}px ${m.bottom}px ${m.start}px`;
        break;
      case "background":
        c.background = m.color;
        break;
      case "cornerRadius":
        c["border-radius"] = `${m.radius}px`;
        c.overflow = "hidden";
        break;
      case "openURL":
      case "clickable":
        break;
      default:
        known.add(m.$type);
    }
  const al = {
      start: "flex-start",
      top: "flex-start",
      center: "center",
      end: "flex-end",
      bottom: "flex-end",
    },
    kids = html(p.children);
  const st = () =>
    Object.entries(c)
      .map(([k, v]) => `${k}:${v}`)
      .join(";");
  switch (n.type) {
    case "ColumnView":
    case "RowView":
      c.display = "flex";
      c["flex-direction"] = n.type === "RowView" ? "row" : "column";
      if (n.type === "RowView") {
        c["align-items"] = al[p.verticalAlignment] ?? "flex-start";
        c["justify-content"] = al[p.horizontalArrangement] ?? "flex-start";
      } else {
        c["align-items"] = al[p.horizontalAlignment] ?? "flex-start";
        c["justify-content"] = al[p.verticalArrangement] ?? "flex-start";
      }
      return `<div style="${st()}">${kids}</div>`;
    case "BoxView":
      c.display = "grid";
      c["grid-template"] = "100% / 100%";
      if (p.contentAlignment) {
        c["align-items"] = "center";
        c["justify-items"] =
          p.contentAlignment === "center" ? "center" : "start";
      }
      return `<div class="b" style="${st()}">${kids}</div>`;
    case "SpacerView":
      return `<div style="${st()}"></div>`;
    case "ImageView":
      if (p.tint) {
        c["-webkit-mask"] =
          `url(${img(p.source.uri)}) center/contain no-repeat`;
        c.background = p.tint;
        return `<div style="${st()}"></div>`;
      }
      c["object-fit"] = p.contentScale === "crop" ? "cover" : "contain";
      return `<img src="${img(p.source.uri)}" style="${st()}">`;
    case "TextView": {
      const f = p.style ?? p;
      c.color = p.color;
      c["font-size"] = `${f.fontSize}px`;
      c["font-weight"] = f.fontWeight === "bold" ? 700 : 400;
      c["text-align"] = f.textAlign ?? "start";
      c["line-height"] = 1.17;
      c["max-width"] = "100%";
      Object.assign(c, {
        overflow: "hidden",
        display: "-webkit-box",
        "-webkit-box-orient": "vertical",
        "-webkit-line-clamp": p.maxLines ?? 99,
      });
      return `<div style="${st()}">${p.text ?? kids}</div>`;
    }
    case "react.fragment":
      return kids;
    default:
      return `<b style="color:red">${n.type}</b>`;
  }
}
const b = await chromium.launch(),
  page = await b.newPage({ deviceScaleFactor: 2 });
const shot = async (file, name, props, W, H) => {
  await page.setViewportSize({ width: W, height: H });
  await page.setContent(
    `<style>.b>*{grid-area:1/1}body{margin:0;font-family:Roboto,sans-serif}</style><div style="width:${W}px;height:${H}px;display:flex;flex-direction:column">${html(render(name, props, W, H))}</div>`,
  );
  await page.screenshot({ path: file, omitBackground: true });
};
if (process.argv[3]) {
  // sve veličine na izabranom jeziku: node … scripts/widgeti.mjs folder en
  setLang(process.argv[3]);
  const look = widgetLook({
      look: DEFAULT_LOOK,
      widget: { ...DEFAULT_WIDGET, photo: process.argv[4] !== "boja" },
    }),
    all = {
      PregledWidget: {
        ...{
          entries: widgetEntries(
            S,
            w,
            ev,
            [
              {
                id: "a",
                title: "Kupi hleb i mleko",
                date: dayKey(now),
                done: false,
              },
            ],
            now,
          ),
        },
        look,
      },
    };
  const sizes = {
    VremeMini: [
      [57, 50],
      [73, 100],
      [110, 50],
      [165, 72],
      [250, 72],
      [350, 72],
      [165, 165],
      [350, 165],
    ],
    VremeSada: [
      [57, 50],
      [73, 100],
      [110, 72],
      [165, 72],
      [110, 110],
      [165, 165],
      [165, 260],
      [350, 165],
      [350, 350],
    ],
    VremeSati: [
      [110, 50],
      [110, 110],
      [165, 72],
      [350, 50],
      [350, 90],
      [350, 110],
      [350, 165],
      [350, 260],
      [560, 260],
    ],
    VremeDani: [
      [110, 50],
      [110, 110],
      [110, 260],
      [165, 165],
      [250, 165],
      [350, 50],
      [350, 165],
      [350, 260],
      [350, 440],
    ],
    PregledWidget: [
      [110, 50],
      [110, 165],
      [165, 110],
      [250, 50],
      [250, 110],
      [350, 72],
      [350, 165],
      [350, 260],
      [350, 440],
      [560, 260],
    ],
  };
  for (const [n, f] of [
    ["KupovinaWidget", shop],
    ["PlataWidget", pay],
  ])
    for (const [W, H] of [
      [110, 50],
      [110, 110],
      [165, 72],
      [165, 165],
      [350, 72],
      [350, 260],
    ])
      await shot(path.join(out, `${n}_${W}x${H}.png`), n, f(look), W, H);
  for (const [n, p] of [
    ["KupovinaWidget", shop(look, [])],
    ["PlataWidget", pay(look, 1000, 5000)],
    ["PlataWidget", pay(look, 46000, 9000)],
    ["PlataWidget", payWidget({ cur: "RSD" }, [], [], now, look)],
  ])
    await shot(
      path.join(out, `x_${n}_${Math.random().toString(36).slice(2, 6)}.png`),
      n,
      p,
      165,
      110,
    );
  for (const [W, H] of [
    [110, 50],
    [110, 110],
    [165, 72],
    [165, 165],
    [350, 110],
    [350, 260],
  ]) {
    await shot(
      path.join(out, `VodaWidget_${W}x${H}.png`),
      "VodaWidget",
      cups(look),
      W,
      H,
    );
    await shot(
      path.join(out, `DatumiWidget_${W}x${H}.png`),
      "DatumiWidget",
      wait(look),
      W,
      H,
    );
  }
  await shot(
    path.join(out, "VodaWidget_x1.png"),
    "VodaWidget",
    cups(look, 0),
    165,
    110,
  );
  await shot(
    path.join(out, "VodaWidget_x2.png"),
    "VodaWidget",
    cups(look, 9),
    165,
    110,
  );
  await shot(
    path.join(out, "DatumiWidget_x1.png"),
    "DatumiWidget",
    datesWidget([], now, look),
    165,
    165,
  );
  await shot(
    path.join(out, "DatumiWidget_x2.png"),
    "DatumiWidget",
    datesWidget(
      [
        {
          id: "a",
          title: "Mamin rođendan",
          md: dayKey(now).slice(5),
          yearly: true,
        },
      ],
      now,
      look,
    ),
    165,
    165,
  );
  const today = Math.round(
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5,
    ),
    nav = {
      ...habitsWidget(
        [
          ["Čitanje pred spavanje", 9],
          ["Šetnja", 4],
          ["Voda", 0],
        ].map(([title, n], i) => ({
          id: `${i}`,
          title,
          days: Array.from({ length: n }, (_, q) =>
            dayKey(addDays(now, -q)),
          ).reverse(),
        })),
        look,
      ),
      tap: { 2: [today, 1, 1] },
    };
  const todo = { ...todos(look), done: { [`2 ${dayKey(now)}`]: 1 } };
  for (const [W, H] of [
    [110, 50],
    [110, 110],
    [165, 72],
    [165, 165],
    [250, 165],
    [350, 110],
    [350, 260],
  ])
    await shot(
      path.join(out, `ObavezeWidget_${W}x${H}.png`),
      "ObavezeWidget",
      todo,
      W,
      H,
    );
  await shot(
    path.join(out, "ObavezeWidget_x.png"),
    "ObavezeWidget",
    todoWidget([], now, look),
    250,
    165,
  );
  for (const [W, H] of [
    [110, 50],
    [110, 110],
    [165, 72],
    [165, 165],
    [350, 110],
    [350, 165],
  ]) {
    await shot(
      path.join(out, `NavikeWidget_${W}x${H}.png`),
      "NavikeWidget",
      nav,
      W,
      H,
    );
    await shot(
      path.join(out, `Dodir_${W}x${H}.png`),
      "KupovinaWidget",
      { ...shop(look), done: { 2: 1 } },
      W,
      H,
    );
  }
  for (const [n, list] of Object.entries(sizes))
    for (const [W, H] of list)
      await shot(
        path.join(out, `${n}_${W}x${H}.png`),
        n,
        all[n] ?? weatherWidget(w, "Beograd", now, look),
        W,
        H,
      );
} else if (out) {
  fs.mkdirSync(out, { recursive: true });
  const none = { place: "", hours: [], days: [] };
  for (const [n, p, W, H] of [
    ["VremeSada", wx, 165, 165],
    ["VremeSada", wx, 120, 110],
    ["VremeSada", none, 165, 165],
    ["VremeSati", wx, 350, 165],
    ["VremeSati", wx, 270, 115],
    ["VremeSati", none, 350, 165],
    ["VremeSati", wx, 336, 210],
    ["PregledWidget", brief, 336, 210],
    ["VremeSada", wx, 160, 210],
    ["VremeDani", wx, 350, 260],
    ["VremeDani", wx, 270, 180],
    ["VremeDani", none, 350, 260],
    ["PregledWidget", brief, 350, 165],
    ["PregledWidget", brief, 270, 115],
    ["PregledWidget", brief, 350, 260],
    ["PregledWidget", { entries: [] }, 350, 166],
  ])
    await shot(
      path.join(out, `${n}_${W}_${H}_${p === none ? "prazno" : "puno"}.png`),
      n,
      p,
      W,
      H,
    );
  for (const n of [
    "VremeMini",
    "VremeSada",
    "VremeSati",
    "VremeDani",
    "PregledWidget",
  ])
    for (const [tag, look] of [
      ["obicno", undefined],
      ["svetla", L("light")],
      ["boja", L("dark", false)],
      ["bojasvetla", L("light", false, "FF", 12)],
    ]) {
      const [W, H] = {
        VremeMini: [165, 72],
        VremeSada: [165, 165],
        VremeSati: [350, 165],
        VremeDani: [350, 260],
        PregledWidget: [350, 230],
      }[n];
      await shot(
        path.join(out, `tema_${n}_${tag}.png`),
        n,
        { ...(n === "PregledWidget" ? brief : wx), look },
        W,
        H,
      );
    }
  await shot(path.join(out, "tema_mini_usko.png"), "VremeMini", wx, 110, 50);
  await shot(
    path.join(out, "tema_mini_prazno.png"),
    "VremeMini",
    none,
    165,
    72,
  );
} else {
  await shot(
    "assets/widget/preview_navike_widget.png",
    "NavikeWidget",
    habitsWidget(
      [
        ["Čitanje", 9],
        ["Šetnja", 4],
        ["Voda", 2],
      ].map(([title, n], i) => ({
        id: `${i}`,
        title,
        days: Array.from({ length: n }, (_, q) =>
          dayKey(addDays(now, -q)),
        ).reverse(),
      })),
    ),
    165,
    165,
  );
  await shot(
    "assets/widget/preview_voda_widget.png",
    "VodaWidget",
    cups(),
    165,
    110,
  );
  await shot(
    "assets/widget/preview_datumi_widget.png",
    "DatumiWidget",
    wait(),
    165,
    165,
  );
  await shot(
    "assets/widget/preview_obaveze_widget.png",
    "ObavezeWidget",
    todos(),
    250,
    165,
  );
  await shot(
    "assets/widget/preview_kupovina_widget.png",
    "KupovinaWidget",
    shop(),
    165,
    165,
  );
  await shot(
    "assets/widget/preview_plata_widget.png",
    "PlataWidget",
    pay(),
    165,
    72,
  );
  await shot("assets/widget/preview_vreme_mini.png", "VremeMini", wx, 165, 72);
  await shot("assets/widget/preview_vreme_sada.png", "VremeSada", wx, 165, 165);
  await shot("assets/widget/preview_vreme_sati.png", "VremeSati", wx, 350, 165);
  await shot("assets/widget/preview_vreme_dani.png", "VremeDani", wx, 350, 260);
  await shot(
    "assets/widget/preview_pregled_widget.png",
    "PregledWidget",
    brief,
    350,
    165,
  );
}
await b.close();
if (known.size) console.log("Android ovo zanemaruje:", [...known]);
