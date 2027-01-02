// Prijava, novi nalog, provera u dva koraka i brisanje naloga.
import * as Clipboard from "expo-clipboard";
import { useEffect, useLayoutEffect, useState } from "react";
import { ActivityIndicator, Linking, Text, View } from "react-native";
import { TextInput } from "./TextInput";
import { SvgXml } from "react-native-svg";
import {
  checkCode,
  deleteAccount,
  type Enroll,
  explain,
  finishFactor,
  forgot,
  newPassword,
  removeFactor,
  signIn,
  signInWith,
  signOut,
  signUp,
  socials,
  startFactor,
  useAccount,
} from "./account";
import { Icon } from "./icons";
import { LookSettings } from "./LookSettings";
import { manage } from "./kupovina";
import { Btn, f, Page } from "./Page";
import { PLAN_NAME } from "./planovi";
import { Pressable } from "./press";
import { type Settings, withLang } from "./store";
import { C, F, sheet } from "./theme";
import { Lime, Toggle } from "./ui";
import { toast } from "./toast";
import { TERMS_READY } from "./uslovi";
import { hhmm } from "./brief";
import { turnSync, useSyncProblem, useSyncState, wipeSync } from "./useSinhro";
import { LANGS, tr } from "./i18n";

const MIN = 8;
/** Koraci prijave. Jezik i izgled su sa strane, iz linka na prvom koraku. `kod`, `nova` i `nalog` određuje stanje naloga. */
type Step =
  | "pocetak"
  | "mejl"
  | "lozinka"
  | "poslato"
  | "jezik"
  | "izgled"
  | "kod"
  | "nova"
  | "nalog";
const AT: Partial<Record<Step, number>> = {
  pocetak: 1,
  mejl: 2,
  lozinka: 3,
  poslato: 3,
  kod: 3,
  nova: 3,
  jezik: 1,
  izgled: 2,
};
type Props = {
  open: boolean;
  close: () => void;
  plans: () => void;
  privacy: () => void;
  terms: () => void;
  /** Poruka sa linka iz mejla. */ note: string;
  value: Settings;
  set: (f: (s: Settings) => Settings) => void;
};
const BACK_TO: Partial<Record<Step, Step>> = {
  mejl: "pocetak",
  lozinka: "mejl",
  poslato: "lozinka",
  jezik: "pocetak",
  izgled: "jezik",
};
const TITLE: Record<Step, (fresh: boolean) => string> = {
  pocetak: () => tr("Prijava"),
  mejl: () => tr("Koji je tvoj mejl?"),
  lozinka: (fresh) => (fresh ? tr("Smisli lozinku") : tr("Upiši lozinku")),
  poslato: () => tr("Potvrdi mejl"),
  jezik: () => tr("Izaberi jezik"),
  izgled: () => tr("Izaberi izgled"),
  kod: () => tr("Još jedan korak"),
  nova: () => tr("Nova lozinka"),
  nalog: () => tr("Nalog"),
};
export function AccountSheet({
  open,
  close,
  plans,
  privacy,
  terms,
  note,
  value,
  set,
}: Props) {
  const me = useAccount();
  const [fresh, setFresh] = useState(false),
    [email, setEmail] = useState(""),
    [pass, setPass] = useState(""),
    [code, setCode] = useState("");
  const [busy, setBusy] = useState(false),
    [bad, setBad] = useState(""),
    [good, setGood] = useState("");
  const [factor, setFactor] = useState<Enroll | null>(null),
    [sure, setSure] = useState<"nalog" | "kod" | null>(null);
  useEffect(() => {
    if (!open) {
      setPass("");
      setCode("");
      setBad("");
      setGood("");
      setFactor(null);
      setSure(null);
    }
  }, [open]);
  const [see, setSee] = useState(false),
    [by, setBy] = useState({ google: true, apple: false });
  useEffect(() => {
    if (open) {
      setSee(false);
      socials()
        .then(setBy)
        .catch(() => {});
    }
  }, [open]);
  const [at, setAt] = useState<Step>("pocetak");
  useLayoutEffect(() => {
    setCode("");
    setPass("");
    setSure(null);
    setAt("pocetak");
  }, [me.stage]); // pre crtanja, da se stara strana ne vidi na tren
  const look = at === "jezik" || at === "izgled",
    step: Step =
      me.stage === "kod"
        ? "kod"
        : me.stage === "lozinka"
          ? "nova"
          : me.stage === "prijavljen" && !look
            ? "nalog"
            : at;
  const to = (s: Step) => {
      setBad("");
      setGood("");
      setAt(s);
    },
    leave = () => {
      setAt("pocetak");
      close();
    };
  const run = async (job: () => Promise<string | void>) => {
    if (busy) return;
    setBusy(true);
    setBad("");
    setGood("");
    try {
      setGood((await job()) ?? "");
    } catch (e) {
      setBad(explain(e));
    }
    setBusy(false);
  };
  const mail = /^\S+@\S+\.\S+$/.test(email.trim());
  const toPass = () => {
    if (mail) to("lozinka");
    else setBad(tr("Proveri mejl adresu."));
  };
  const enter = () => {
    if (fresh && pass.length < MIN)
      return setBad(tr`Lozinka treba da ima bar ${MIN} znakova.`);
    if (!pass) return setBad(tr("Upiši lozinku."));
    void run(async () => {
      if (!fresh) return signIn(email, pass);
      if (!(await signUp(email, pass))) to("poslato");
    });
  };
  const saveNew = () => {
    if (pass.length < MIN)
      return setBad(tr`Lozinka treba da ima bar ${MIN} znakova.`);
    void run(async () => {
      await newPassword(pass);
      return tr("Lozinka je promenjena.");
    });
  };
  const link = (label: string, go: () => void) => (
    <Pressable style={f.link} accessibilityRole="button" onPress={go}>
      <Text style={f.btnText}>{label}</Text>
    </Pressable>
  );
  const codeBox = (go: () => void, label?: string) => (
    <>
      <Text style={f.label}>{tr("Kod od 6 cifara")}</Text>
      <TextInput
        style={[f.input, { letterSpacing: 6 }]}
        value={code}
        onChangeText={(v) => setCode(v.replace(/\D/g, "").slice(0, 6))}
        onSubmitEditing={() => code.length === 6 && go()}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        accessibilityLabel={tr("Kod od 6 cifara")}
      />
      {label && (
        <View style={f.row}>
          <Lime
            wide
            label={label}
            onPress={() => {
              if (code.length === 6) go();
              else setBad(tr("Upiši svih 6 cifara."));
            }}
          />
        </View>
      )}
    </>
  );
  const sendCode = () => {
    if (code.length === 6) void run(() => checkCode(code));
    else setBad(tr("Upiši svih 6 cifara."));
  };
  const password = (label: string, done: () => void) => (
    <>
      <Text style={f.label}>{label}</Text>
      <TextInput
        style={f.input}
        value={pass}
        onChangeText={setPass}
        raw
        secureTextEntry={!see}
        autoCorrect={false}
        autoFocus
        returnKeyType="go"
        autoCapitalize="none"
        autoComplete={
          fresh || me.stage === "lozinka" ? "new-password" : "current-password"
        }
        onSubmitEditing={done}
        accessibilityLabel={label}
      />
      {link(see ? tr("Sakrij lozinku") : tr("Prikaži lozinku"), () =>
        setSee((v) => !v),
      )}
    </>
  );
  const out = (
    <Pressable
      style={f.link}
      accessibilityRole="button"
      onPress={() => run(signOut)}
    >
      <Text style={f.btnText}>{tr("Odjavi se")}</Text>
    </Pressable>
  );
  const messages = (
    <>
      {busy && (
        <ActivityIndicator
          color={C.accent}
          style={{ marginTop: 16, alignSelf: "flex-start" }}
        />
      )}
      {!!(bad || note) && (
        <Text style={f.bad} accessibilityLiveRegion="polite">
          {bad || note}
        </Text>
      )}
      {!!good && (
        <Text style={f.note} accessibilityLiveRegion="polite">
          {good}
        </Text>
      )}
    </>
  );

  const finish = () => (me.stage === "prijavljen" ? leave() : to("pocetak")),
    prev =
      look && me.stage === "prijavljen" && step === "jezik"
        ? undefined
        : BACK_TO[step];
  const next: Partial<Record<Step, { label: string; go: () => void }>> = {
    mejl: { label: tr("Dalje"), go: toPass },
    lozinka: {
      label: fresh ? tr("Napravi nalog") : tr("Prijavi se"),
      go: enter,
    },
    jezik: { label: tr("Dalje"), go: () => to("izgled") },
    izgled: { label: tr("Gotovo"), go: finish },
    poslato: {
      label: tr("Mejl je potvrđen"),
      go: () => {
        setFresh(false);
        if (pass) void run(() => signIn(email, pass));
        else to("lozinka");
      },
    },
    kod: { label: tr("Potvrdi"), go: sendCode },
    nova: { label: tr("Sačuvaj lozinku"), go: saveNew },
  };
  const steps =
    step === "nalog"
      ? undefined
      : {
          at: AT[step]!,
          of: look ? 2 : 3,
          back: prev && (() => to(prev)),
          next: next[step],
          busy,
          out: { label: tr("Zatvori"), go: leave },
        };
  return (
    <Page open={open} close={leave} title={TITLE[step](fresh)} steps={steps}>
      {step === "pocetak" && (
        <>
          <Text style={f.text}>
            {tr(
              "Uz nalog dobijaš Pregled AI, bez ikakvog ključa, i beleške koje su samo tvoje. Obaveze, datumi i razgovori ostaju na ovom telefonu.",
            )}
          </Text>
          <View style={f.stack}>
            <Lime
              wide
              label={tr("Napravi novi nalog")}
              onPress={() => {
                setFresh(true);
                to("mejl");
              }}
            />
            <Btn
              wide
              label={tr("Već imam nalog")}
              onPress={() => {
                setFresh(false);
                to("mejl");
              }}
            />
            {by.google && (
              <Btn
                wide
                label={tr("Nastavi uz Google")}
                onPress={() => run(() => signInWith("google"))}
              />
            )}
            {by.apple && (
              <Btn
                wide
                label={tr("Nastavi uz Apple")}
                onPress={() => run(() => signInWith("apple"))}
              />
            )}
          </View>
          {messages}
          <View style={{ marginTop: 14 }}>
            {link(tr("Jezik i izgled"), () => to("jezik"))}
            {link(tr("Politika privatnosti"), privacy)}
            {TERMS_READY && link(tr("Uslovi korišćenja"), terms)}
          </View>
        </>
      )}

      {step === "mejl" && (
        <>
          <Text style={f.text}>
            {fresh
              ? tr("Na njega stiže link za potvrdu.")
              : tr("Mejl sa kojim je nalog napravljen.")}
          </Text>
          <TextInput
            style={[f.input, { marginTop: 24 }]}
            value={email}
            onChangeText={(v) => {
              setEmail(v);
              setBad("");
            }}
            onSubmitEditing={toPass}
            autoFocus
            returnKeyType="next"
            submitBehavior="submit"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            accessibilityLabel={tr("Mejl")}
          />
          {messages}
        </>
      )}

      {step === "lozinka" && (
        <>
          <Text style={f.text}>{email.trim()}</Text>
          {password(tr("Lozinka"), enter)}
          {fresh && <Text style={f.note}>{tr`Bar ${MIN} znakova.`}</Text>}
          {messages}
          {fresh ? (
            <>
              <Text style={f.note}>
                {TERMS_READY
                  ? tr(
                      "Nalog je za starije od 18 godina. Ako ga napraviš, prihvataš uslove korišćenja i politiku privatnosti.",
                    )
                  : tr(
                      "Nalog je za starije od 18 godina. Ako ga napraviš, prihvataš politiku privatnosti.",
                    )}
              </Text>
              {TERMS_READY && link(tr("Uslovi korišćenja"), terms)}
              {link(tr("Politika privatnosti"), privacy)}
            </>
          ) : (
            link(tr("Zaboravljena lozinka"), () => {
              void run(async () => {
                await forgot(email);
                return tr(
                  "Ako nalog postoji, stići će ti mejl sa linkom za novu lozinku.",
                );
              });
            })
          )}
        </>
      )}

      {step === "poslato" && (
        <>
          <Text
            style={f.text}
          >{tr`Poslali smo link na ${email.trim()}. Otvori ga na ovom telefonu, pa nastavi ovde. Ako već imaš nalog, samo se prijavi.`}</Text>
          {messages}
        </>
      )}

      {step === "jezik" && (
        <>
          <Text style={f.text}>
            {tr("Možeš da ga promeniš i kasnije, u podešavanjima.")}
          </Text>
          <View
            style={{ gap: 10, marginTop: 24 }}
            accessibilityRole="radiogroup"
          >
            {LANGS.map(([k, name]) => {
              const on = value.lang === k;
              return (
                <Pressable
                  key={k}
                  style={[x.lang, on && { backgroundColor: C.lime }]}
                  onPress={() => set((v) => ({ ...v, ...withLang(v, k) }))}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={name}
                >
                  <Text
                    style={[
                      f.text,
                      on && { color: C.ink, fontFamily: F.strong },
                    ]}
                  >
                    {name}
                  </Text>
                  {on && <Icon name="kvaka" color={C.ink} />}
                </Pressable>
              );
            })}
          </View>
        </>
      )}

      {step === "izgled" && (
        <>
          <Text style={f.text}>
            {tr("Tema se menja odmah, pa vidiš kako izgleda.")}
          </Text>
          <LookSettings value={value} set={set} widgets={false} short />
        </>
      )}

      {step === "kod" && (
        <>
          <Text
            style={f.text}
          >{tr`Upiši kod za ${me.email} iz aplikacije za kodove.`}</Text>
          {codeBox(sendCode)}
          {messages}
          {out}
        </>
      )}

      {step === "nova" && (
        <>
          {password(tr("Nova lozinka"), saveNew)}
          {messages}
          {out}
        </>
      )}

      {step === "nalog" && (
        <>
          <Text style={f.text}>{me.email}</Text>
          <View style={f.between}>
            <Text style={f.text}>{tr`Plan ${PLAN_NAME[me.plan]}`}</Text>
            <Btn label={tr("Planovi")} onPress={plans} />
          </View>

          <Uskladi uid={me.uid} />

          <Text style={f.h}>{tr("Prijava u dva koraka")}</Text>
          {me.factor ? (
            <>
              <Text style={f.note}>
                {tr(
                  "Uključena je. Posle lozinke upisuješ i kod iz aplikacije za kodove.",
                )}
              </Text>
              {sure === "kod" ? (
                <View style={f.row}>
                  <Pressable
                    style={f.btn}
                    accessibilityRole="button"
                    onPress={() =>
                      run(async () => {
                        await removeFactor();
                        return tr("Prijava u dva koraka je isključena.");
                      })
                    }
                  >
                    <Text style={[f.btnText, { color: C.red }]}>
                      {tr("Da, isključi")}
                    </Text>
                  </Pressable>
                  <Pressable
                    style={f.btn}
                    accessibilityRole="button"
                    onPress={() => setSure(null)}
                  >
                    <Text style={f.btnText}>{tr("Odustani")}</Text>
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  style={f.link}
                  accessibilityRole="button"
                  onPress={() => setSure("kod")}
                >
                  <Text style={f.btnText}>{tr("Isključi")}</Text>
                </Pressable>
              )}
            </>
          ) : factor ? (
            <>
              <Text style={f.note}>
                {tr(
                  "1. Otvori aplikaciju za kodove, na primer Google Authenticator, i dodaj Pregled. 2. Upiši kod koji pokaže.",
                )}
              </Text>
              <View style={f.row}>
                <Lime
                  label={tr("Dodaj u aplikaciju za kodove")}
                  onPress={() => {
                    Linking.openURL(factor.uri).catch(() =>
                      setBad(
                        tr(
                          "Nema aplikacije za kodove. Instaliraj je, ili prepiši ključ.",
                        ),
                      ),
                    );
                  }}
                />
                <Pressable
                  style={f.btn}
                  accessibilityRole="button"
                  onPress={() => {
                    Clipboard.setStringAsync(factor.secret)
                      .then(() => setGood(tr("Ključ je kopiran.")))
                      .catch(() => {});
                  }}
                >
                  <Text style={f.btnText}>{tr("Kopiraj ključ")}</Text>
                </Pressable>
              </View>
              <Text style={f.note} selectable>
                {factor.secret.replace(/(.{4})/g, "$1 ").trim()}
              </Text>
              <Text style={f.note}>
                {tr("Ili skeniraj ovaj kod drugim telefonom:")}
              </Text>
              <View
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 24,
                  padding: 8,
                  marginTop: 10,
                  alignSelf: "flex-start",
                }}
              >
                <SvgXml xml={factor.qr} width={190} height={190} />
              </View>
              {codeBox(() => {
                void run(async () => {
                  await finishFactor(factor.id, code);
                  setFactor(null);
                  return tr("Prijava u dva koraka je uključena.");
                });
              }, tr("Uključi"))}
              {messages}
              <Text style={f.note}>
                {tr(
                  "Sačuvaj ključ na sigurnom mestu. Ako izgubiš telefon, bez njega ne možeš da se prijaviš.",
                )}
              </Text>
            </>
          ) : (
            <>
              <Text style={f.note}>
                {tr(
                  "Pored lozinke traži i kod sa tvog telefona, pa ukradena lozinka nije dovoljna.",
                )}
              </Text>
              <View style={f.row}>
                <Lime
                  label={tr("Uključi prijavu u dva koraka")}
                  onPress={() =>
                    run(async () => {
                      setFactor(await startFactor());
                    })
                  }
                />
              </View>
            </>
          )}
          {!factor && messages}

          <Text style={f.h}>{tr("Odjava i brisanje")}</Text>
          {out}
          {sure === "nalog" ? (
            <>
              <Text style={f.note}>
                {tr(
                  "Nalog, beleške o tebi, klijenti, plan i usklađeni spiskovi se brišu sa servera zauvek. Obaveze i datumi na telefonu ostaju.",
                )}
              </Text>
              {me.paid && me.plan !== "free" && (
                <>
                  <Text style={f.bad}>
                    {tr(
                      "Google i dalje naplaćuje pretplatu kad obrišeš nalog. Prvo je otkaži u Google Play-u.",
                    )}
                  </Text>
                  <View style={f.row}>
                    <Btn
                      label={tr("Upravljaj pretplatom")}
                      onPress={() =>
                        manage(me.plan === "business" ? "business" : "pro")
                      }
                    />
                  </View>
                </>
              )}
              <View style={f.row}>
                <Pressable
                  style={f.btn}
                  accessibilityRole="button"
                  onPress={() =>
                    run(async () => {
                      await deleteAccount();
                      return tr("Nalog je obrisan.");
                    })
                  }
                >
                  <Text style={[f.btnText, { color: C.red }]}>
                    {tr("Obriši zauvek")}
                  </Text>
                </Pressable>
                <Pressable
                  style={f.btn}
                  accessibilityRole="button"
                  onPress={() => setSure(null)}
                >
                  <Text style={f.btnText}>{tr("Odustani")}</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <Pressable
              style={f.link}
              accessibilityRole="button"
              onPress={() => setSure("nalog")}
            >
              <Text style={[f.btnText, { color: C.red }]}>
                {tr("Obriši nalog")}
              </Text>
            </Pressable>
          )}
        </>
      )}
    </Page>
  );
}
/** Isti spiskovi na svim telefonima. Isključeno dok ga korisnik sam ne uključi, jer spiskovi tada idu na server. */
function Uskladi({ uid }: { uid: string }) {
  const s = useSyncState(),
    bad = useSyncProblem(),
    [busy, setBusy] = useState(false),
    [sure, setSure] = useState(false),
    on = s.on && s.uid === uid;
  const turn = (v: boolean) => {
    if (busy) return;
    setBusy(true);
    void turnSync(v, uid).finally(() => setBusy(false));
  };
  const wipe = () => {
    setBusy(true);
    setSure(false);
    wipeSync()
      .then(
        () => toast(tr("Kopija na serveru je obrisana.")),
        (e) => toast(e instanceof Error ? e.message : ""),
      )
      .finally(() => setBusy(false));
  };
  return (
    <>
      <Text style={f.h}>{tr("Isto na svim telefonima")}</Text>
      <View style={f.between}>
        <Text style={f.text}>{tr("Uskladi spiskove")}</Text>
        <Toggle label={tr("Uskladi spiskove")} value={on} onChange={turn} />
      </View>
      <Text style={f.note}>
        {tr(
          "Obaveze, datumi, kupovina, navike, računi i ljudi se čuvaju i na serveru, uz tvoj nalog, pa su isti na svakom telefonu na kom ovo uključiš. Razgovori, zdravlje i tekst poruka ostaju samo na telefonu.",
        )}
      </Text>
      {busy ? (
        <ActivityIndicator
          color={C.accent}
          style={{ marginTop: 12, alignSelf: "flex-start" }}
        />
      ) : (
        on && (
          <Text style={bad ? f.bad : f.note} accessibilityLiveRegion="polite">
            {bad || (s.at ? tr`Usklađeno u ${hhmm(s.at)}.` : tr("Usklađujem."))}
          </Text>
        )
      )}
      {sure ? (
        <>
          <Text style={f.note}>
            {tr(
              "Spiskovi na telefonima ostaju. Usklađivanje se isključuje na ovom telefonu, a na drugima ga isključi sam.",
            )}
          </Text>
          <View style={f.row}>
            <Btn red label={tr("Obriši sa servera")} onPress={wipe} />
            <Btn label={tr("Odustani")} onPress={() => setSure(false)} />
          </View>
        </>
      ) : (
        <Pressable
          style={f.link}
          accessibilityRole="button"
          onPress={() => setSure(true)}
        >
          <Text style={f.btnText}>{tr("Obriši kopiju sa servera")}</Text>
        </Pressable>
      )}
    </>
  );
}
const x = sheet(() => ({
  lang: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 56,
    borderRadius: 28,
    paddingHorizontal: 22,
    backgroundColor: C.raised,
  },
}));
