// Svi alati na jednom mestu: omiljeni gore, pretraga, pa po grupama.
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import {
  tryToday,
  findTools,
  GROUPS,
  MOST_PINS,
  PACKS,
  pin,
  pinned,
  type ProWin,
  type Tool,
} from "./alati";
import { tr } from "./i18n";
import { Icon } from "./icons";
import { Btn, f, Field, Page } from "./Page";
import { Pressable } from "./press";
import { C, F, sheet } from "./theme";
import { toastUndo } from "./toast";
import { Chip, Heading, s } from "./ui";

export function AlatiSheet({
  open,
  close,
  go,
  plus,
  pins,
  setPins,
  recent,
  tried,
  now,
}: {
  /** Već otvarani. */ tried: ProWin[];
  now: Date;
  /** Skorije otvarani. */ recent: ProWin[];
  open: boolean;
  close: () => void;
  go: (w: ProWin) => void;
  plus: boolean;
  pins: ProWin[];
  setPins: (f: (l: ProWin[]) => ProWin[]) => void;
}) {
  const [q, setQ] = useState(""),
    [pick, setPick] = useState(false),
    [only, setOnly] = useState("");
  useEffect(() => {
    if (open) {
      setQ("");
      setPick(false);
      setOnly("");
    }
  }, [open]);
  const mine = pinned(pins),
    found = findTools(q),
    fresh = tryToday([...tried, ...pins, ...recent], now, plus);
  const grid = (list: Tool[]) => (
    <View style={x.grid}>
      {list.map(([k, l, i, t, pro]) => {
        const on = pins.includes(k);
        return (
          <Pressable
            key={k}
            onPress={() => (pick ? setPins((p) => pin(p, k)) : go(k))}
            style={[x.tool, pick && on && x.on]}
            accessibilityRole={pick ? "checkbox" : "button"}
            accessibilityState={pick ? { checked: on } : undefined}
            accessibilityLabel={`${tr(l)}. ${tr(t)}`}
          >
            <View style={x.top}>
              <Icon name={i} size={24} color={C.accent} />
              {pick ? (
                <Icon
                  name={on ? "kvaka" : "plus"}
                  size={20}
                  color={on ? C.accent : C.soft}
                />
              ) : (
                pro &&
                !plus && (
                  <View style={x.tag}>
                    <Text style={x.tagText}>Pro</Text>
                  </View>
                )
              )}
            </View>
            <Text style={x.name}>{tr(l)}</Text>
            <Text style={s.sub} numberOfLines={2}>
              {tr(t)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
  return (
    <Page open={open} close={close} title={tr("Alati")}>
      <Field
        label={tr("Nađi alat")}
        value={q}
        onChangeText={setQ}
        autoCorrect={false}
        returnKeyType="search"
        maxLength={40}
        placeholder={tr("Na primer: trčanje")}
      />
      {q.trim() ? (
        <View>
          {found.length ? (
            grid(found)
          ) : (
            <Text style={f.note} accessibilityLiveRegion="polite">
              {tr("Ništa nije nađeno. Probaj kraću reč.")}
            </Text>
          )}
        </View>
      ) : (
        <>
          {!pick && recent.length > 0 && (
            <View style={x.recent}>
              <Text style={[s.sub, { width: "100%" }]}>{tr("Skorije")}</Text>
              {pinned(recent).map(([k, l, i]) => (
                <Chip
                  key={k}
                  label={tr(l)}
                  on={false}
                  onPress={() => go(k)}
                  icon={<Icon name={i} size={18} color={C.accent} />}
                />
              ))}
            </View>
          )}
          {!pick && fresh && (
            <Pressable
              onPress={() => go(fresh[0])}
              style={x.try}
              accessibilityRole="button"
            >
              <Icon name={fresh[2]} size={26} color={C.accent} />
              <View style={{ flex: 1 }}>
                <Text style={s.sub}>{tr("Probaj danas")}</Text>
                <Text style={x.name}>{tr(fresh[1])}</Text>
                <Text style={s.sub}>{tr(fresh[3])}</Text>
              </View>
              <Icon name="strelica" size={18} color={C.soft} />
            </Pressable>
          )}
          {!pick && mine.length > 0 && (
            <View>
              <Heading title={tr("Omiljeni")} />
              {grid(mine)}
            </View>
          )}
          {pick && (
            <Text
              style={f.note}
            >{tr`Dodirni do ${MOST_PINS} alata. Stoje na vrhu i među prečicama u Obavezama.`}</Text>
          )}
          {(pick || !mine.length) && (
            <View>
              <Text style={f.label}>{tr("Gotov izbor omiljenih")}</Text>
              <View style={[x.recent, { marginTop: 0 }]}>
                {PACKS.map((k) => (
                  <Chip
                    key={k.name}
                    label={tr(k.name)}
                    icon={<Icon name={k.icon} size={18} color={C.accent} />}
                    on={false}
                    onPress={() => {
                      const was = pins;
                      setPins(() => k.tools);
                      setPick(false);
                      toastUndo(tr`Omiljeni su sada: ${tr(k.name)}`, () =>
                        setPins(() => was),
                      );
                    }}
                  />
                ))}
              </View>
            </View>
          )}
          <View style={f.row}>
            <Btn
              label={
                pick
                  ? tr("Sačuvaj")
                  : mine.length
                    ? tr("Izmeni omiljene")
                    : tr("Izaberi omiljene")
              }
              onPress={() => setPick((p) => !p)}
            />
          </View>
          <View
            style={[x.recent, { marginTop: 22 }]}
            accessibilityRole="tablist"
          >
            {["", ...GROUPS.map((g) => g[0])].map((g) => (
              <Chip
                key={g}
                label={g ? tr(g) : tr("Sve")}
                on={only === g}
                onPress={() => setOnly(g)}
              />
            ))}
          </View>
          {GROUPS.filter((g) => !only || g[0] === only).map(([g, list]) => (
            <View key={g}>
              <Heading title={tr(g)} />
              {grid(list)}
            </View>
          ))}
        </>
      )}
    </Page>
  );
}
const x = sheet(() => ({
  try: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderRadius: 24,
    backgroundColor: C.raised,
    padding: 16,
    marginTop: 16,
  },
  recent: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 12 },
  tool: {
    flexGrow: 1,
    flexBasis: "45%",
    minHeight: 116,
    borderRadius: 24,
    backgroundColor: C.raised,
    padding: 16,
  },
  on: { backgroundColor: C.high },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    minHeight: 24,
  },
  name: { color: C.text, fontFamily: F.head, fontSize: 17 },
  tag: {
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 8,
    backgroundColor: C.lime,
    justifyContent: "center",
  },
  tagText: { color: C.ink, fontFamily: F.strong, fontSize: 12 },
}));
