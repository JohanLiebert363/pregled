// Nalog u Supabase-u: prijava mejlom, Google ili Apple nalogom, drugi korak kodom iz aplikacije za kodove, plan i zajednički AI.
// Na serveru su mejl, plan, broj AI pitanja po danu, beleške o korisniku i, uz Business, njegove firme, klijenti i upiti.
// Obaveze, datumi, razgovori i lozinka za poslovnu poštu ostaju na telefonu.
import type { AuthError, Session } from "@supabase/auth-js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { useSyncExternalStore } from "react";
import * as WebBrowser from "expo-web-browser";
import { AppState, Platform } from "react-native";
import { setCloud } from "./etcode/core/providers/cloud";
import { AppError } from "./etcode/core/types";
import { secrets } from "./etcode/state/secrets";
import { sseData } from "./etcode/core/sse";
import { fetcher, setSignedIn } from "./etcode/state/store";
import { joinParts, splitParts } from "./parts";
import { checkDue, readSubs, type Sub } from "./cene";
import { LIMITS, type Limits, type Plan, readLimits } from "./planovi";
import { type Known, subCache } from "./pretplata";
import { lang, tr } from "./i18n";
import { BASE, KEY } from "./server";
import { cleanBody } from "./unos";
import { cache } from "../supabase/functions/vreme/kes";

export const BACK = "pregled://prijava";

// Hermes nema crypto, a bez njega bi prijava koristila slab slučajan broj.
const g = globalThis as { crypto?: unknown };
if (Platform.OS !== "web" && !(g.crypto as Crypto | undefined)?.subtle)
  g.crypto = {
    getRandomValues: Crypto.getRandomValues,
    randomUUID: Crypto.randomUUID,
    subtle: {
      digest: (_: unknown, data: BufferSource) =>
        Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, data),
    },
  };

// Sesija se čita pri svakom zahtevu, a svaki deo mora da se dešifruje. Zato pročitano ostaje u memoriji dok aplikacija radi.
const held = new Map<string, string | null>();
type Client = InstanceType<typeof import("@supabase/auth-js").AuthClient>;
let made: Client | null = null;
/** Pravi se tek kad zatreba, da ne usporava otvaranje. */
const client = (): Client =>
  (made ??= new (
    require("@supabase/auth-js") as typeof import("@supabase/auth-js")
  ).AuthClient({
    url: `${BASE}/auth/v1`,
    headers: { apikey: KEY },
    storageKey: "nalog",
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: "pkce",
    // Sesija je duža od 2 KB, koliko sigurno staje u jedan zapis, pa se deli.
    storage: {
      async getItem(k) {
        if (!held.has(k)) {
          const v = await joinParts(await secrets.get(safe(k)), (i) =>
            secrets.get(`${safe(k)}.${i}`),
          );
          if (!held.has(k)) held.set(k, v);
        }
        return held.get(k)!;
      },
      async setItem(k, v) {
        held.set(k, v);
        const { head, parts } = splitParts(v);
        for (const [i, p] of parts.entries())
          await secrets.set(`${safe(k)}.${i}`, p);
        await secrets.set(safe(k), head);
      },
      async removeItem(k) {
        held.set(k, null);
        await secrets.remove(safe(k));
        for (let i = 0; i < 6; i++) await secrets.remove(`${safe(k)}.${i}`);
      },
    },
  }));
function safe(k: string) {
  return k.replace(/[^\w.-]/g, "_");
}

/** odjavljen, kod: čeka drugi korak, lozinka: došao sa linka za novu lozinku, prijavljen. */
export type Stage = "odjavljen" | "kod" | "lozinka" | "prijavljen";
export type Account = {
  ready: boolean;
  stage: Stage;
  email: string;
  /** Prijavljen Google nalogom, pa mu je i pošta na Gmail-u. */ google: boolean;
  /** Prazan dok prijava nije završena. */ uid: string;
  /** Uključena provera u dva koraka. */ factor: string | null;
  plan: Plan;
  /** Plan je kupljen u Google Play-u. */ paid: boolean;
  /** Kupovina u Google Play-u, sa datumom do kog važi. */ sub: Sub | null;
  /** Preostalo poruka danas, kako je server poslednji put rekao. */ left: {
    n: number;
    day: string;
  } | null;
};
const OUT: Omit<Account, "ready"> = {
  stage: "odjavljen",
  email: "",
  google: false,
  uid: "",
  factor: null,
  plan: "free",
  paid: false,
  sub: null,
  left: null,
};
let now: Account = { ready: false, ...OUT },
  reset = false;
const listeners = new Set<() => void>();
const set = (p: Partial<Account>) => {
  now = { ...now, ...p };
  listeners.forEach((f) => f());
};
export const getAccount = () => now;
const utcDay = () => new Date().toISOString().slice(0, 10); // server broji po UTC danu
export const messagesLeft = (a: Account) =>
  a.left?.day === utcDay() ? a.left.n : null;
export const useAccount = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => {
        listeners.delete(f);
      };
    },
    getAccount,
    getAccount,
  );

const MESSAGES: Record<string, () => string> = {
  invalid_credentials: () => tr("Mejl ili lozinka nisu tačni."),
  email_address_invalid: () => tr("Proveri mejl adresu."),
  validation_failed: () => tr("Proveri mejl adresu."),
  user_already_exists: () => tr("Nalog sa tim mejlom već postoji. Prijavi se."),
  email_exists: () => tr("Nalog sa tim mejlom već postoji. Prijavi se."),
  weak_password: () =>
    tr("Lozinka je preslaba. Uzmi dužu, sa slovima i brojevima."),
  same_password: () => tr("Nova lozinka mora da bude drugačija od stare."),
  mfa_verification_failed: () =>
    tr("Kod nije tačan. Sačekaj novi, pa pokušaj ponovo."),
  mfa_challenge_expired: () =>
    tr("Kod nije tačan. Sačekaj novi, pa pokušaj ponovo."),
  over_email_send_rate_limit: () =>
    tr("Poslato je previše mejlova. Pokušaj ponovo za sat vremena."),
  over_request_rate_limit: () => tr("Previše pokušaja. Sačekaj malo."),
  email_address_not_authorized: () =>
    tr("Slanje mejlova na ovu adresu još nije podešeno."),
  signup_disabled: () => tr("Novi nalozi su trenutno zatvoreni."),
  otp_expired: () => tr("Link je istekao. Zatraži novi."),
  flow_state_expired: () => tr("Link je istekao. Zatraži novi."),
  flow_state_not_found: () =>
    tr("Otvori link na telefonu na kom si ga zatražio."),
  bad_code_verifier: () => tr("Otvori link na telefonu na kom si ga zatražio."),
};
export function explain(e: unknown): string {
  const a = e as AuthError,
    known = a?.code && MESSAGES[a.code];
  if (known) return known();
  if (e instanceof AppError) return e.message;
  if (a?.name === "AuthRetryableFetchError" || e instanceof TypeError)
    return tr("Nema veze sa serverom. Proveri internet.");
  console.warn("Nalog", a?.code ?? a?.name ?? e);
  return tr("Nije uspelo. Pokušaj ponovo.");
}
/** Naša poruka ide kakva jeste, a sistemska se prevede u razumljivu. */
export const reason = (e: unknown) =>
  e instanceof Error && e.constructor === Error && e.message
    ? e.message
    : explain(e);
const ok = <R extends { data: unknown; error: AuthError | null }>(
  r: R,
): Extract<R, { error: null }>["data"] => {
  if (r.error) throw r.error;
  return r.data as Extract<R, { error: null }>["data"];
};

/** Bez interneta važi poslednje što je server rekao. */
const kept = subCache(
  {
    get: (k) => AsyncStorage.getItem(k),
    set: (k, v) => AsyncStorage.setItem(k, v),
  },
  (uid, m) => {
    if (
      now.uid === uid &&
      (m.plan !== now.plan ||
        m.paid !== now.paid ||
        JSON.stringify(m.sub) !== JSON.stringify(now.sub))
    )
      set(m);
  },
);
let asked = 0; // kad je server poslednji put pitan za kupovinu
async function askPlan(
  s: Session,
  have: Known,
  all: boolean,
  again = true,
): Promise<Known | null> {
  const get = async (path: string): Promise<any[] | null> => {
    const r = await fetch(`${BASE}/rest/v1/${path}`, {
        headers: { apikey: KEY, authorization: `Bearer ${s.access_token}` },
      }),
      v = r.ok ? await r.json() : null;
    return Array.isArray(v) ? v : null;
  };
  // Kupovinu ima malo ko, pa se u pozadini čita samo onome ko je ima.
  const [rows, subs] = await Promise.all([
    get("pretplate?select=plan,do_kada,play"),
    all || have.sub || have.rows[0]?.play
      ? get("kupovine?select=plan,stanje,istice,obnavlja").catch(() => null)
      : null,
  ]);
  if (!rows) return null;
  if (again && rows[0]?.play && checkDue(rows[0].do_kada, asked, Date.now())) {
    asked = Date.now();
    if (
      await checkPurchase().then(
        () => true,
        () => false,
      )
    )
      return askPlan(s, have, all, false);
  }
  return { rows, sub: subs ? readSubs(subs) : have.sub };
}
export type Checked =
  | "ok"
  | "ne-vazi"
  | "tudje"
  | "vec-ima"
  | "bez-popusta"
  | "ceka"
  | "nema";
/** Server pita Google da li kupovina važi, pa upiše plan. Bez oznake proveri onu koju već zna. */
export async function checkPurchase(
  token?: string,
): Promise<{ state: Checked; done: boolean }> {
  const { status, body } = await call("placanje", {
    method: "POST",
    body: JSON.stringify(token ? { token } : {}),
  });
  if (status !== 200 || !body.stanje)
    throw new AppError(
      body.error === "kod"
        ? tr("Prvo upiši kod za prijavu u dva koraka.")
        : status === 401
          ? tr("Prijavi se ponovo.")
          : tr(
              "Provera kupovine trenutno ne radi. Plan će se pojaviti sam čim proradi.",
            ),
    );
  return { state: body.stanje, done: body.potvrdjeno === true };
}
// Isto za sve korisnike i menja ga samo vlasnik, pa se ne pita svaki put kad se otvori prozor. Server i dalje sam proverava šta ko sme.
const MIN = 60e3,
  limits = cache<Record<Plan, Limits>>(1),
  testing = cache<boolean>(1),
  logins = cache<Record<string, unknown> | null>(1);
/** Dnevni brojevi po planu, sa servera. */
export const fetchLimits = (): Promise<Record<Plan, Limits>> =>
  limits("", async () => {
    const r = await fetch(
      `${BASE}/rest/v1/planovi?select=kod,poruke,predlozi,alati,posta,slike`,
      { headers: { apikey: KEY } },
    );
    return r.ok
      ? { value: readLimits(await r.json()), ms: 10 * MIN }
      : { value: LIMITS, ms: 0 };
  });

/** Dok je na serveru uključen probni režim, korisnik sam bira plan. */
export const planTesting = (): Promise<boolean> =>
  testing("", async () => {
    const r = await fetch(`${BASE}/rest/v1/rezim?select=probni`, {
      headers: { apikey: KEY },
    });
    return {
      value: r.ok && (await r.json())?.[0]?.probni === true,
      ms: r.ok ? 5 * MIN : 0,
    };
  });
export async function switchPlan(plan: Plan): Promise<void> {
  await rest("rpc/promeni_plan", "POST", { p_plan: plan });
  set({ left: null });
  await refresh();
}

/** `force` pita server za plan i ako je malopre pitan. Bez njega pozivi jedan za drugim, kakvih je pri otvaranju nekoliko, budu jedan upit. */
export async function refresh(force = true): Promise<void> {
  const {
    data: { session },
    error,
  } = await client().getSession();
  if (!session && error) throw error; // bez interneta se ne odjavljuje
  if (!session) {
    set({ ready: true, ...OUT });
    await setSignedIn(false);
    return;
  }
  const factor =
    session.user.factors?.find(
      (f) => f.status === "verified" && f.factor_type === "totp",
    )?.id ?? null;
  const level = (await client().mfa.getAuthenticatorAssuranceLevel()).data;
  const stage: Stage =
      factor && level?.currentLevel !== "aal2"
        ? "kod"
        : reset
          ? "lozinka"
          : "prijavljen",
    inside = stage === "prijavljen",
    same = now.uid === session.user.id;
  // Poslednji poznat plan se čita pre prikaza, da Posao i Etcode ne nestanu na trenutak pri otvaranju.
  const known: Partial<Account> =
    inside && same
      ? {}
      : {
          ...(inside
            ? await kept.open(session.user.id)
            : { plan: "free", paid: false, sub: null }),
          left: null,
        };
  set({
    ready: true,
    stage,
    email: session.user.email ?? "",
    google: session.user.app_metadata?.provider === "google",
    factor,
    uid: inside ? session.user.id : "",
    ...known,
  });
  await setSignedIn(inside);
  if (inside)
    await kept
      .ask(session.user.id, (have) => askPlan(session, have, force), force)
      .catch(() => {});
}

let started = false;
/** Proveri plan bez čekanja: pri otvaranju, na pet minuta dok je aplikacija otvorena i kad server odbije nešto što plan ne dozvoljava. */
const recheck = () => {
  refresh(false).catch((e) => {
    console.warn("Nalog", e);
    set({ ready: true });
  });
};
export function startAccount(): void {
  if (started) return;
  started = true;
  // Unutar ovog poziva auth još drži svoje stanje, pa se čita tek posle njega.
  client().onAuthStateChange((event) => {
    if (event === "PASSWORD_RECOVERY") reset = true;
    setTimeout(recheck, 0);
  });
  AppState.addEventListener("change", (s) => {
    if (s === "active") {
      client().startAutoRefresh();
      recheck();
    } else client().stopAutoRefresh();
  });
  setInterval(() => {
    if (AppState.currentState !== "active" || now.stage !== "prijavljen")
      return;
    kept.again();
    if (kept.age() > 5 * 60e3) recheck();
  }, 60e3);
}

export async function signIn(email: string, password: string): Promise<void> {
  const r = await client().signInWithPassword({
    email: email.trim(),
    password,
  });
  if (r.error?.code === "email_not_confirmed") {
    ok(
      await client().resend({
        type: "signup",
        email: email.trim(),
        options: { emailRedirectTo: BACK },
      }),
    );
    throw new AppError(tr("Prvo potvrdi mejl. Poslali smo ti novi link."));
  }
  ok(r);
  await refresh();
}
/** true: nalog je odmah aktivan. false: čeka potvrdu mejla. */
export async function signUp(
  email: string,
  password: string,
): Promise<boolean> {
  const { session } = ok(
    await client().signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: BACK },
    }),
  );
  await refresh();
  return !!session;
}
export async function forgot(email: string): Promise<void> {
  ok(await client().resetPasswordForEmail(email.trim(), { redirectTo: BACK }));
}
export async function newPassword(password: string): Promise<void> {
  ok(await client().updateUser({ password }));
  reset = false;
  await refresh();
}
/** Poslovi pre odjave: šta je na telefonu od ovog naloga čuva se ili briše. */
const leaving = new Set<(uid: string) => Promise<void>>();
export const onLeave = (f: (uid: string) => Promise<void>) => {
  leaving.add(f);
  return () => {
    leaving.delete(f);
  };
};
export async function signOut(): Promise<void> {
  reset = false;
  if (now.uid)
    for (const f of leaving)
      await f(now.uid).catch((e) =>
        console.warn("Odjava", e instanceof Error ? e.message : e),
      );
  await client().signOut({ scope: "local" });
  await refresh();
}

export type Social = "google" | "apple";
const SOCIAL: Record<Social, string> = { google: "Google", apple: "Apple" };
const external = () =>
  logins("", async () => {
    const r = await fetch(`${BASE}/auth/v1/settings`, {
      headers: { apikey: KEY },
    });
    return {
      value: r.ok ? ((await r.json()).external ?? null) : null,
      ms: r.ok ? 10 * MIN : 0,
    };
  });
/** Koje prijave je vlasnik uključio na serveru. Dugme koje ne radi se ne prikazuje. */
export async function socials(): Promise<Record<Social, boolean>> {
  const on = await external();
  return { google: on ? !!on.google : true, apple: !!on?.apple };
}
/** Otvara prijavu u pregledaču. Vraća se linkom pregled://prijava, koji završava `openLink`. */
export async function signInWith(provider: Social): Promise<void> {
  // Bez ove provere bi se, dok vlasnik ne uključi Google ili Apple, otvorila stranica sa greškom.
  const on = await external();
  if (on && !on[provider])
    throw new AppError(
      tr`Prijava preko ${SOCIAL[provider]} još nije uključena. Za sada koristi mejl.`,
    );
  const { url } = ok(
    await client().signInWithOAuth({
      provider,
      options: {
        redirectTo: BACK,
        skipBrowserRedirect: true,
        ...(provider === "google"
          ? { queryParams: { prompt: "select_account" } }
          : {}),
      },
    }),
  );
  if (!url?.startsWith(`${BASE}/auth/v1/authorize`)) return;
  if (Platform.OS !== "ios") {
    await WebBrowser.openBrowserAsync(url);
    return;
  }
  const r2 = await WebBrowser.openAuthSessionAsync(url, BACK); // iPhone sam zatvori prozor i vrati link, i u Expo Go
  if (r2.type === "success") await openLink(r2.url);
}

/** Link iz mejla ili iz prijave preko Google i Apple naloga. Android ume da ga isporuči dva puta, a kod važi jednom. */
export async function openLink(url: string): Promise<void> {
  const q = new Map(
    url
      .split(/[?#&]/)
      .slice(1)
      .map((p) => {
        const [k, v = ""] = p.split("=");
        return [k, decodeURIComponent(v.replace(/\+/g, " "))] as const;
      }),
  );
  if (q.get("error_code"))
    throw Object.assign(new Error(), { code: q.get("error_code") });
  const code = q.get("code"),
    last = "poslednji-link";
  if (code && (await AsyncStorage.getItem(last)) !== code.slice(0, 12)) {
    await AsyncStorage.setItem(last, code.slice(0, 12));
    try {
      ok(await client().exchangeCodeForSession(code));
    } catch (e) {
      await AsyncStorage.removeItem(last).catch(() => {});
      throw e;
    } // bez interneta isti link sme ponovo
    await refresh();
  }
}

export async function checkCode(code: string): Promise<void> {
  if (!now.factor) return;
  ok(await client().mfa.challengeAndVerify({ factorId: now.factor, code }));
  await refresh();
}
export type Enroll = { id: string; qr: string; secret: string; uri: string };
export async function startFactor(): Promise<Enroll> {
  const { all } = ok(await client().mfa.listFactors());
  for (const f of all)
    if (f.status !== "verified")
      await client().mfa.unenroll({ factorId: f.id }); // započeto, a nezavršeno
  const f = ok(
    await client().mfa.enroll({
      factorType: "totp",
      issuer: "Pregled",
      friendlyName: `Pregled ${Date.now()}`,
    }),
  )!;
  return {
    id: f.id,
    qr: f.totp.qr_code.slice(f.totp.qr_code.indexOf("<svg")),
    secret: f.totp.secret,
    uri: f.totp.uri,
  };
}
export async function finishFactor(id: string, code: string): Promise<void> {
  ok(await client().mfa.challengeAndVerify({ factorId: id, code }));
  await client().refreshSession();
  await refresh();
}
export async function removeFactor(): Promise<void> {
  if (!now.factor) return;
  ok(await client().mfa.unenroll({ factorId: now.factor }));
  await client().refreshSession();
  await refresh();
}

async function token(): Promise<string> {
  const { session } = ok(await client().getSession());
  if (!session) throw new AppError(tr("Prijavi se ponovo."));
  return session.access_token;
}
/** Tabele korisnika. Pravila u bazi puštaju samo njegove redove. */
export async function rest<T>(
  path: string,
  method: "GET" | "POST" | "PATCH" | "DELETE" = "GET",
  body?: unknown,
): Promise<T> {
  const r = await fetch(`${BASE}/rest/v1/${path}`, {
    method,
    body: body === undefined ? undefined : cleanBody(body),
    headers: {
      apikey: KEY,
      authorization: `Bearer ${await token()}`,
      "content-type": "application/json",
      prefer: `return=representation${path.includes("on_conflict=") ? ",resolution=merge-duplicates" : ""}`,
    },
  });
  const v = await r.json().catch(() => null);
  if (r.ok) return v as T;
  if (r.status === 401) throw new AppError(tr("Prijavi se ponovo."));
  if (v?.message === "prijava") throw new AppError(tr("Prijavi se ponovo."));
  if (v?.message === "nije-probni" || v?.message === "placen")
    throw new AppError(
      tr("Ovaj plan trenutno ne može da se promeni u aplikaciji."),
    );
  if (v?.code === "42501") recheck();
  if (v?.code === "42501")
    throw new AppError(tr("Za ovo treba Business plan."));
  if (v?.message === "previse")
    throw new AppError(tr("Dostigao si najveći broj. Obriši nešto staro."));
  console.warn("Baza", r.status, v?.code);
  throw Object.assign(
    new AppError(tr("Nije sačuvano. Proveri polja i pokušaj ponovo.")),
    { baza: v?.code as string | undefined },
  );
}

type Reply = {
  text?: string;
  error?: string;
  ostalo?: number;
  mejlovi?: MailNote[];
  stavke?: Found[];
  koraci?: Step[];
  stanje?: Checked;
  potvrdjeno?: boolean;
};
/** Šta je AI našao na fotografiji. */
export type Found = {
  vrsta: "obaveza" | "kupovina" | "racun";
  naslov: string;
  datum: string;
  vreme: string;
  iznos: number | null;
  valuta: string;
};
/** Korak do cilja, kako ga je AI predložio. */
export type Step = {
  naslov: string;
  datum: string;
  vreme: string;
  minuta: number;
};
export type MailNote = {
  i: number;
  sazetak: string;
  vazno: boolean;
  vrsta: "posao" | "licno" | "ostalo";
  uradi: string;
};
async function call(
  name: string,
  init: RequestInit,
): Promise<{ status: number; body: Reply }> {
  const r = await fetch(`${BASE}/functions/v1/${name}`, {
    ...init,
    headers: {
      apikey: KEY,
      authorization: `Bearer ${await token()}`,
      "content-type": "application/json",
    },
  });
  return { status: r.status, body: await r.json().catch(() => ({})) };
}
export async function deleteAccount(): Promise<void> {
  const { uid } = now,
    { status } = await call("nalog", { method: "DELETE" });
  if (status !== 200) throw new Error(`nalog ${status}`);
  await signOut();
  if (uid)
    await AsyncStorage.multiRemove(
      (await AsyncStorage.getAllKeys()).filter((k) => k.includes(uid)),
    );
}

const REFUSED: Record<string, () => string> = {
  prijava: () => tr("Prijavi se ponovo."),
  kod: () => tr("Prvo upiši kod za prijavu u dva koraka."),
  licno: () =>
    tr(
      "Potrošio si današnja AI pitanja. Sutra ih ponovo ima, a Pro i Business plan imaju više.",
    ),
  svi: () =>
    tr("AI je danas dostigao zajedničko ograničenje. Sutra ponovo radi."),
  "nije-podesen": () => tr("Pregled AI još nije uključen na serveru."),
  plan: () => tr("To nije u tvom planu. Pogledaj Planovi u podešavanjima."),
  odbijeno: () => tr("AI ne može da odgovori na to. Pokušaj drugim rečima."),
  pitanje: () => tr("Pitanje je predugačko."),
};
const offline =
  (signal?: AbortSignal) =>
  (e: unknown): never => {
    if (signal?.aborted || e instanceof AppError) throw e;
    throw new AppError(tr("Nema veze sa serverom. Proveri internet."));
  };
let woke = 0;
/** Otvori vezu i probudi server dok korisnik još piše pitanje. */
export function wakeAI(): void {
  if (now.stage !== "prijavljen" || Date.now() - woke < 60e3) return;
  woke = Date.now();
  void token()
    .then((t) =>
      fetcher(`${BASE}/functions/v1/ai`, {
        headers: { apikey: KEY, authorization: `Bearer ${t}` },
      }),
    )
    .catch(() => {});
}
/** Pitanje čiji odgovor stiže deo po deo. */
async function askLive(
  question: object,
  onText: (piece: string) => void,
  signal?: AbortSignal,
): Promise<Reply> {
  const own = new AbortController(),
    t = await token().catch(offline(signal));
  const r = await fetcher(`${BASE}/functions/v1/ai`, {
    method: "POST",
    signal: signal ?? own.signal,
    body: JSON.stringify({ jezik: lang(), ...question, uzivo: true }),
    headers: {
      apikey: KEY,
      authorization: `Bearer ${t}`,
      "content-type": "application/json",
    },
  }).catch(offline(signal));
  if (
    !r.ok ||
    !r.body ||
    !r.headers.get("content-type")?.includes("event-stream")
  ) {
    const v = await r.json().catch(() => ({}));
    if (v.text) onText(v.text);
    return answered(v);
  }
  let text = "",
    end: Reply | null = null;
  try {
    for await (const data of sseData(r.body, signal)) {
      const v = JSON.parse(data) as Reply & { t?: string; kraj?: boolean };
      if (v.t) {
        text += v.t;
        onText(v.t);
      } else end = v;
    }
  } catch (e) {
    offline(signal)(e);
  }
  if (signal?.aborted) throw new Error("aborted");
  if (!end || end.error)
    throw new AppError(tr("AI je trenutno zauzet. Pokušaj ponovo za minut."));
  return answered({ text: text.trim(), ostalo: end.ostalo });
}
async function ask(question: object, signal?: AbortSignal): Promise<Reply> {
  const { body } = await call("ai", {
    method: "POST",
    body: JSON.stringify({ jezik: lang(), ...question }),
    signal,
  }).catch(offline(signal));
  return answered(body);
}
function answered(body: Reply): Reply {
  if (body.text || body.mejlovi || body.stavke || body.koraci) return body;
  if (body.error === "plan") recheck();
  throw new AppError(
    (
      REFUSED[body.error ?? ""] ??
      (() => tr("AI je trenutno zauzet. Pokušaj ponovo za minut."))
    )(),
  );
}
setCloud(
  async ({ system, turns, signal, own, onText }) => {
    const { text, ostalo } = await (own
      ? ask({ vrsta: "predlog", system, turns }, signal)
      : askLive({ vrsta: "poruka", system, turns }, onText, signal));
    if (!own && ostalo !== undefined)
      set({ left: { n: ostalo, day: utcDay() } });
    return text!;
  },
  () => (now.plan === "free" ? 11_500 : 23_000),
);

export type Tool = "nedelja" | "napisi" | "sazmi" | "prevedi" | "odgovor";
export const askTool = async (
  alat: Tool,
  tekst: string,
  o_meni = "",
  onText?: (piece: string) => void,
): Promise<string> => {
  const q = { vrsta: "alat", alat, tekst, o_meni };
  return (await (onText ? askLive(q, onText) : ask(q))).text!;
};
/** Pitanje upravniku u Poslu. Broji se kao poruka asistentu. */
export async function askBoss(
  system: string,
  turns: { role: "user" | "assistant"; text: string }[],
): Promise<string> {
  const { text, ostalo } = await ask({ vrsta: "poruka", system, turns });
  if (ostalo !== undefined) set({ left: { n: ostalo, day: utcDay() } });
  return text ?? "";
}
/** Cilj podeljen na korake sa datumom. `zauzeto` je samo broj obaveza po danu, bez naziva. */
export const splitGoal = async (q: {
  tekst: string;
  danas: string;
  rok: string;
  zauzeto: string;
  o_meni: string;
}): Promise<Step[]> =>
  (await ask({ vrsta: "alat", alat: "cilj", ...q })).koraci ?? [];
/** Najviše deset mejlova odjednom. Server ih ne čuva. */
export const readMails = async (
  mejlovi: { od: string; naslov: string; datum: string; tekst: string }[],
): Promise<MailNote[]> =>
  (await ask({ vrsta: "posta", mejlovi })).mejlovi ?? [];
/** Fotografija liste, table ili računa. Server je prosledi AI-ju i ne čuva. */
export const readPhoto = async (
  slika: string,
  danas: string,
): Promise<Found[]> =>
  (await ask({ vrsta: "slika", slika, danas })).stavke ?? [];
