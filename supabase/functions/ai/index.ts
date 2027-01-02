// Zajednički AI za prijavljene korisnike. Ključevi su samo ovde, u tajnama projekta: ANTHROPIC_API_KEY, GEMINI_API_KEY, MISTRAL_API_KEY i OPENROUTER_API_KEY, a za besplatne modele GROQ_API_KEY i CLOUDFLARE_API_TOKEN uz CLOUDFLARE_ACCOUNT_ID. Dovoljan je jedan, a sa više njih AI radi i kad neka kompanija stane.
// Pitanja, mejlovi i odgovori se ne čuvaju i ne upisuju u dnevnik. Koliko ko sme određuje tabela `planovi`, a koliko sme da se potroši `ai_stanje`.
import { ask as call, have, inputOf, type Open, REFUSED } from "./kompanije.ts";
import { admin, claims, reply, who } from "./ko.ts";
import {
  chain,
  Down,
  fits,
  isFree,
  micro,
  type Name,
  pause,
  plan,
  spread,
} from "./lanac.ts";
import {
  type Ask,
  MAX_IMAGE,
  readAsk,
  readMail,
  readPhoto,
  readSteps,
} from "./pitanje.ts";

const MAX_BODY = 200_000,
  MAX_ALL = MAX_IMAGE + 2000; // slika je jedina veća
declare const EdgeRuntime: { waitUntil(p: PromiseLike<unknown>): void };
type Fail = { status: number; error: string };
const BUSY: Fail = { status: 503, error: "zauzet" },
  NO: Fail = { status: 422, error: "odbijeno" };

/** Upis u bazu koji korisnik ne čeka. */
const later = (
  what: string,
  job: PromiseLike<{ error: { message: string } | null }>,
) =>
  EdgeRuntime.waitUntil(
    job.then(({ error }) => {
      if (error) console.error("ai", what, error.message);
    }),
  );
/** Šta je ova instanca sama primetila. Važi odmah, a preko baze saznaju i ostale. */
const down = new Map<string, number>();
const skip = (ko: Name, sec: number) => {
  if (!sec) return;
  down.set(ko, Math.max(down.get(ko) ?? 0, Date.now() + sec * 1000));
  later("preskoci", admin.rpc("ai_preskoci", { p_ko: ko, p_sekundi: sec }));
};
const skips = (base: Record<string, string>): Record<string, string> => {
  const all = { ...base };
  for (const [n, t] of down)
    if (!(Date.parse(all[n] ?? "") > t)) all[n] = new Date(t).toISOString();
  return all;
};

/** Odgovor i `paid`, koji se zove kad se završi ili prekine i upisuje koliko je koštao. */
async function answer(
  a: Ask,
  out: number,
  list: Name[],
  skipped: Partial<Record<string, string>>,
): Promise<(Open & { paid: () => void }) | Fail> {
  const started: Name[] = [],
    steps = plan(spread(list), a.strong, skipped, Date.now());
  const { got, by } = await chain(
    steps,
    (step, off) => call(step.name, a, out, off),
    {
      started: (n) => {
        started.push(n);
      },
      failed: (n, e) => {
        started.splice(started.lastIndexOf(n), 1);
        console.warn(
          "ai",
          e instanceof Error ? e.message.slice(0, 80) : "greška",
        );
        skip(n, e instanceof Down ? pause(e.status, e.after) : 30);
      },
      slow: (n) => {
        if (n === "gemini-jaci") skip(n, 900);
        else if (isFree(n)) skip(n, 60);
      }, // na besplatnom nalogu ume da čeka i četrdeset sekundi
    },
  );
  const rest =
    started.reduce((sum, n) => sum + micro(n, { in: inputOf(a), out: 0 }), 0) -
    micro(by, { in: inputOf(a), out: 0 }); // pitane pa prekinute
  if (got === REFUSED) {
    later(
      "plati",
      admin.rpc("ai_plati", {
        p_mikro: rest + micro(by, { in: inputOf(a), out: 0 }),
      }),
    );
    return NO;
  }
  let done = false;
  return {
    ...got,
    paid: () => {
      got.stop();
      if (!done)
        later(
          "plati",
          admin.rpc("ai_plati", { p_mikro: rest + micro(by, got.used()) }),
        );
      done = true;
    },
  };
}

/** Tekst ide na telefon čim stigne: {t} je sledeći deo, a na kraju {kraj, ostalo}. */
function live(got: Open & { paid: () => void }, left: number): Response {
  const enc = new TextEncoder(),
    line = (v: unknown) => enc.encode(`data: ${JSON.stringify(v)}\n\n`);
  return new Response(
    new ReadableStream({
      start(c) {
        c.enqueue(line({ t: got.text }));
      },
      async pull(c) {
        try {
          const n = await got.rest.next();
          if (!n.done) return c.enqueue(line({ t: n.value }));
          c.enqueue(line({ kraj: true, ostalo: left }));
        } catch (e) {
          console.error("ai prekid", e instanceof Error ? e.name : "greška");
          c.enqueue(line({ error: "zauzet" }));
        }
        got.paid();
        c.close();
      },
      cancel() {
        got.paid();
      },
    }),
    {
      headers: {
        "content-type": "text/event-stream",
        "cache-control": "no-cache",
      },
    },
  );
}

Deno.serve(async (req) => {
  if (req.method === "GET") return new Response(null, { status: 204 }); // budi funkciju dok korisnik još piše
  if (req.method !== "POST") return reply(405, { error: "metod" });
  let taken: { user: string; kind: string } | null = null;
  try {
    if (!have(false).length) return reply(503, { error: "nije-podesen" });
    if (Number(req.headers.get("content-length") ?? 0) > MAX_ALL)
      return reply(413, { error: "pitanje" });
    const raw = await req.text();
    if (raw.length > MAX_ALL) return reply(413, { error: "pitanje" });
    let body: unknown = null;
    try {
      body = JSON.parse(raw);
    } catch {
      /* readAsk odbija null */
    }
    const ask = readAsk(body);
    if (!ask) return reply(400, { error: "pitanje" });
    if (raw.length > MAX_BODY && !ask.image)
      return reply(413, { error: "pitanje" });
    // Potpis tokena je već proverio Supabase, pa se korisnik i njegovo ograničenje proveravaju istovremeno.
    const id = claims(req).sub;
    const usable = (free: boolean) =>
      have(free).filter((n) => fits(n, inputOf(ask), !!ask.image));
    const take = async () => {
      // Kad se potroši novac za danas, besplatni modeli i dalje odgovaraju, ako ih ima.
      const r = await admin.rpc("ai_uzmi", {
        p_user: id,
        p_vrsta: ask.kind,
        p_besplatni: usable(true).some(isFree),
      });
      return r.error?.code === "PGRST202"
        ? await admin.rpc("ai_uzmi", { p_user: id, p_vrsta: ask.kind })
        : r; // baza još nema migraciju ai_besplatni
    };
    const [me, { data, error }] = await Promise.all([who(req), take()]);
    if (!error && data.ishod === "ok") taken = { user: id, kind: ask.kind };
    if (me instanceof Response) {
      if (taken) await admin.rpc("ai_vrati", { p_user: id, p_vrsta: ask.kind });
      return me;
    }
    if (error) throw new Error(`limit: ${error.message}`);
    if (data.ishod !== "ok")
      return reply(data.ishod === "plan" ? 403 : 429, {
        error: data.ishod,
        plan: data.plan,
      });
    const back = async (f: Fail) => {
      await admin.rpc("ai_vrati", { p_user: me.id, p_vrsta: ask.kind });
      taken = null;
      return reply(f.status, { error: f.error });
    };
    if (ask.business && data.plan !== "business")
      return await back({ status: 403, error: "plan" });
    if (
      ask.system.length + ask.turns.reduce((n, t) => n + t.text.length, 0) >
      (ask.kind === "posta" ? 60_000 : data.znakova)
    )
      return await back({ status: 400, error: "pitanje" });
    const free = data.plan === "free",
      list = usable(free).filter((n) => !data.samo_besplatni || isFree(n));
    if (!list.length)
      return await back(
        data.samo_besplatni
          ? { status: 429, error: "svi" }
          : { status: 503, error: "nije-podesen" },
      );
    const got = await answer(
      { ...ask, strong: ask.strong && !free },
      ask.json ? 3000 : data.izlaz,
      list,
      skips(data.preskoci ?? {}),
    );
    if (!("text" in got)) {
      taken = null;
      return reply(got.status, { error: got.error });
    } // AI je pročitao i odbio, pa se pitanje broji
    if (ask.live) return live(got, data.ostalo);
    let said = got.text;
    try {
      for (let n = await got.rest.next(); !n.done; n = await got.rest.next())
        said += n.value;
    } finally {
      got.paid();
    }
    if (ask.mails) {
      const mails = readMail(said, ask.mails);
      return mails
        ? reply(200, { mejlovi: mails, ostalo: data.ostalo })
        : await back(BUSY);
    }
    if (ask.steps) {
      const steps = readSteps(said);
      return steps
        ? reply(200, { koraci: steps, ostalo: data.ostalo })
        : await back(BUSY);
    }
    if (ask.image) {
      const list = readPhoto(said);
      return list
        ? reply(200, { stavke: list, ostalo: data.ostalo })
        : await back(BUSY);
    }
    return said.trim()
      ? reply(200, { text: said.trim(), ostalo: data.ostalo })
      : await back(BUSY);
  } catch (e) {
    console.error(
      "ai",
      e instanceof Error ? `${e.name} ${e.message.slice(0, 200)}` : "greška",
    );
    if (taken)
      await admin
        .rpc("ai_vrati", { p_user: taken.user, p_vrsta: taken.kind })
        .then(
          () => {},
          () => {},
        );
    return reply(503, { error: "zauzet" });
  }
});
