// Ovde se zovu kompanije za AI. Svaka vraća isti oblik: prvi deo teksta čim stigne, pa ostatak, pa koliko je potrošeno.
import Anthropic from "npm:@anthropic-ai/sdk@1.25.0";
import {
  Down,
  type Free,
  guess,
  type Name,
  ORDER,
  type Used,
} from "./lanac.ts";
import type { Ask } from "./pitanje.ts";
import { sse, unthought } from "./tok.ts";

const env = (n: string) => Deno.env.get(n)?.trim() || "";
const GEMINI = "GEMINI_API_KEY",
  GROQ = "GROQ_API_KEY",
  CF = "CLOUDFLARE_API_TOKEN",
  OR = "OPENROUTER_API_KEY";
const KEYS: Record<Name, string> = {
  claude: "ANTHROPIC_API_KEY",
  gemini: GEMINI,
  "gemini-jaci": GEMINI,
  "gemini-stariji": GEMINI,
  mistral: "MISTRAL_API_KEY",
  openrouter: OR,
  "or-besplatni": OR,
  "cf-gemma": CF,
  "cf-oss": CF,
  "groq-oss": GROQ,
  "groq-oss-mali": GROQ,
  "groq-qwen": GROQ,
};
const ready = (n: Name) =>
  !!env(KEYS[n]) &&
  (KEYS[n] !== CF || /^[0-9a-f]{32}$/i.test(env("CLOUDFLARE_ACCOUNT_ID")));
/** Kompanije sa ključem, za plan. AI_REDOSLED menja redosled za Pro i Business, na primer "gemini-jaci,claude,gemini". Besplatan plan nikad ne dobija Claude. */
export const have = (free: boolean): Name[] => {
  const want = (free ? "" : env("AI_REDOSLED"))
    .split(",")
    .map((s) => s.trim())
    .filter((n): n is Name => Object.hasOwn(KEYS, n));
  return (
    want.length ? [...new Set(want)] : ORDER[free ? "free" : "paid"]
  ).filter(ready);
};
/** Kad je jedan model preopterećen (503), drugi iste kompanije obično radi. */
const MODEL = (name: Name) =>
  name === "gemini-jaci"
    ? env("GEMINI_MODEL_JACI") || "gemini-3.6-flash"
    : name === "gemini-stariji"
      ? "gemini-3.1-flash-lite"
      : "gemini-3.5-flash-lite";

/** Odgovor koji je počeo da stiže. `used` važi i kad je prekinut. */
export type Open = {
  text: string;
  rest: AsyncIterator<string>;
  stop: () => void;
  used: () => Used;
};
/** AI je odbio pitanje. To je odgovor, pa se druga kompanija ne pita. */
export const REFUSED = "odbijeno";
type Piece = { text?: string; in?: number; out?: number; refused?: boolean };

const size = (a: Ask) =>
  a.system.length + a.turns.reduce((n, t) => n + t.text.length, 0);
export const inputOf = (a: Ask): number => guess(size(a), !!a.image);

async function* claude(
  a: Ask,
  out: number,
  signal: AbortSignal,
): AsyncGenerator<Piece> {
  const list = await new Anthropic({
    apiKey: env("ANTHROPIC_API_KEY"),
    maxRetries: 0,
    timeout: 45_000,
  }).messages.create(
    {
      // Jači odgovor sme malo da razmisli, a to se broji u izlaz. Običan odgovara odmah.
      model: "claude-haiku-5-5",
      max_tokens: out + (a.strong ? 2000 : 0),
      system: a.system,
      stream: true,
      output_config: { effort: "low" },
      thinking: a.strong ? { type: "adaptive" } : { type: "disabled" },
      messages: a.turns.map((t, i) => ({
        role: t.role,
        content:
          a.image && !i
            ? [
                {
                  type: "image" as const,
                  source: {
                    type: "base64" as const,
                    media_type: "image/jpeg" as const,
                    data: a.image,
                  },
                },
                { type: "text" as const, text: t.text },
              ]
            : t.text,
      })),
    },
    { signal },
  );
  for await (const e of list) {
    if (e.type === "message_start") yield { in: e.message.usage.input_tokens };
    else if (e.type === "content_block_delta" && e.delta.type === "text_delta")
      yield { text: e.delta.text };
    else if (e.type === "message_delta")
      yield {
        out: e.usage.output_tokens,
        refused: e.delta.stop_reason === "refusal",
      };
  }
}
async function post(
  name: Name,
  url: string,
  headers: Record<string, string>,
  body: unknown,
  signal: AbortSignal,
): Promise<ReadableStream<Uint8Array>> {
  const r = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal,
  });
  if (r.ok && r.body) return r.body;
  // Greška se ne upisuje, samo se gleda da li je potrošeno ceo dan ili samo ovaj minut.
  const why =
    r.status === 429
      ? (await r.text().catch(() => "")).slice(0, 2000)
      : (await r.body?.cancel(), "");
  throw new Down(
    name,
    r.status,
    /daily|per.?day/i.test(why)
      ? 3600
      : Number(r.headers.get("retry-after")) || undefined,
  );
}
async function* gemini(
  name: Name,
  a: Ask,
  out: number,
  signal: AbortSignal,
): AsyncGenerator<Piece> {
  const strong = name === "gemini-jaci";
  const body = await post(
    name,
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL(name)}:streamGenerateContent?alt=sse`,
    { "x-goog-api-key": env("GEMINI_API_KEY") },
    {
      systemInstruction: { parts: [{ text: a.system }] },
      contents: a.turns.map((t, i) => ({
        role: t.role === "user" ? "user" : "model",
        parts: [
          ...(a.image && !i
            ? [{ inlineData: { mimeType: "image/jpeg", data: a.image } }]
            : []),
          { text: t.text },
        ],
      })),
      // Jači model i na najnižem nivou ume malo da razmišlja, a i to se broji u izlaz.
      generationConfig: {
        maxOutputTokens: out + (strong ? 3000 : 0),
        ...(strong ? { thinkingConfig: { thinkingLevel: "minimal" } } : {}),
        ...(a.json ? { responseMimeType: "application/json" } : {}),
      },
    },
    signal,
  );
  for await (const v of sse(body)) {
    if (v.error) throw new Down(name, v.error.code ?? 500);
    const u = v.usageMetadata;
    yield {
      text: (v.candidates?.[0]?.content?.parts ?? [])
        .map((p: { thought?: boolean; text?: string }) =>
          p.thought ? "" : (p.text ?? ""),
        )
        .join(""),
      ...(u
        ? {
            in: u.promptTokenCount,
            out: (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0),
          }
        : {}),
    };
  }
}
/** Svi osim Claude-a i Gemini-ja imaju isti oblik pitanja i odgovora. `think` je dodatak za modele koji prvo razmišljaju, jer se i to broji u izlaz. */
type Chat = { url: string; think?: number; body: Record<string, unknown> };
const cf = (model: string, rest: Chat["body"], think?: number): Chat => ({
  url: `https://api.cloudflare.com/client/v4/accounts/${env("CLOUDFLARE_ACCOUNT_ID")}/ai/v1/chat/completions`,
  think,
  body: { model, ...rest },
});
const groq = (model: string, rest: Chat["body"], think?: number): Chat => ({
  url: "https://api.groq.com/openai/v1/chat/completions",
  think,
  body: { model, ...rest },
});
const CHAT: Record<"mistral" | "openrouter" | Free, () => Chat> = {
  "cf-gemma": () =>
    cf("@cf/google/gemma-4-26b-a4b-it", {
      chat_template_kwargs: { enable_thinking: false },
    }),
  "cf-oss": () => cf("@cf/openai/gpt-oss-20b", {}, 1500),
  "groq-oss": () =>
    groq(
      "openai/gpt-oss-120b",
      { reasoning_effort: "low", include_reasoning: false },
      800,
    ),
  "groq-oss-mali": () =>
    groq(
      "openai/gpt-oss-20b",
      { reasoning_effort: "low", include_reasoning: false },
      800,
    ),
  "groq-qwen": () => groq("qwen/qwen3.8-27b", { reasoning_effort: "none" }),
  // Besplatni modeli se često menjaju, pa se spisak menja tajnom, bez nove verzije. Samo „:free”, da se ništa ne naplati.
  "or-besplatni": () => ({
    url: "https://openrouter.ai/api/v1/chat/completions",
    think: 1500,
    body: {
      models: (
        env("OPENROUTER_BESPLATNI") ||
        "prime-intellect/intellect-4:free,recursive/flint-v1.1:free"
      )
        .split(",")
        .map((m) => m.trim())
        .filter((m) => m.endsWith(":free")),
      reasoning: { exclude: true },
      provider: { data_collection: "deny" },
    },
  }),
  mistral: () => ({
    url: "https://api.mistral.ai/v1/chat/completions",
    body: { model: "mistral-small-latest" },
  }),
  // Samo serveri koji ne čuvaju pitanja za obuku i nisu skuplji od ovoga (dolara za milion tokena), i kad se cene promene.
  openrouter: () => ({
    url: "https://openrouter.ai/api/v1/chat/completions",
    body: {
      model: env("OPENROUTER_MODEL") || "google/gemma-4-26b-a4b-it",
      reasoning: { enabled: false },
      provider: {
        data_collection: "deny",
        max_price: { prompt: 0.1, completion: 0.4 },
      },
    },
  }),
};
async function* chat(
  name: keyof typeof CHAT,
  a: Ask,
  out: number,
  signal: AbortSignal,
): AsyncGenerator<Piece> {
  const to = CHAT[name]();
  const body = await post(
    name,
    to.url,
    { authorization: `Bearer ${env(KEYS[name])}` },
    {
      ...to.body,
      max_tokens: out + (to.think ?? 0),
      stream: true,
      messages: [
        { role: "system", content: a.system },
        ...a.turns.map((t, i) => ({
          role: t.role,
          content:
            a.image && !i
              ? [
                  {
                    type: "image_url",
                    image_url:
                      name === "mistral"
                        ? `data:image/jpeg;base64,${a.image}`
                        : { url: `data:image/jpeg;base64,${a.image}` },
                  },
                  { type: "text", text: t.text },
                ]
              : t.text,
        })),
      ],
    },
    signal,
  );
  for await (const v of sse(body)) {
    if (v.error) throw new Down(name, Number(v.error.code) || 500);
    const c = v.choices?.[0]?.delta?.content;
    yield {
      text:
        typeof c === "string"
          ? c
          : Array.isArray(c)
            ? c
                .map((p: { type?: string; text?: string }) =>
                  p.type === "text" ? (p.text ?? "") : "",
                )
                .join("")
            : "",
      in: v.usage?.prompt_tokens,
      out: v.usage?.completion_tokens,
    };
  }
}

/** Traje dok ne stigne prvi deo teksta. */
export async function ask(
  name: Name,
  a: Ask,
  out: number,
  off: AbortSignal,
): Promise<Open | typeof REFUSED> {
  const ctl = new AbortController(),
    timer = setTimeout(() => ctl.abort(), 45_000),
    stop = () => {
      clearTimeout(timer);
      ctl.abort();
    },
    from = Date.now();
  const signal = AbortSignal.any([ctl.signal, off]),
    used: Partial<Used> = {};
  let chars = 0,
    refused = false;
  const text = (async function* () {
    const list =
      name === "claude"
        ? claude(a, out, signal)
        : name in CHAT
          ? unthought(chat(name as keyof typeof CHAT, a, out, signal))
          : gemini(name, a, out, signal);
    for await (const p of list) {
      if (p.in) used.in = p.in;
      if (p.out) used.out = p.out;
      if (p.refused) refused = true;
      if (p.text) {
        chars += p.text.length;
        yield p.text;
      }
    }
  })();
  try {
    const head = await text.next();
    console.log("ai", name, "prvi tekst", Date.now() - from, "ms");
    if (head.done) {
      stop();
      if (refused || name.startsWith("gemini")) return REFUSED;
      throw new Down(name, 500);
    }
    return {
      text: head.value,
      rest: text,
      stop,
      used: () => ({
        in: used.in ?? inputOf(a),
        out: Math.max(used.out ?? 0, guess(chars)),
      }),
    };
  } catch (e) {
    stop();
    throw e instanceof Down
      ? e
      : new Down(
          name,
          e instanceof Anthropic.APIError && e.status
            ? /credit balance/i.test(e.message)
              ? 402
              : e.status
            : 0,
        );
  }
}
