import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { Modal } from "./Modal";
import { Pressable } from "./press";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock } from "./assistant";
import { pad } from "./brief";
import { Icon } from "./icons";
import { C, F, sheet } from "./theme";
import { Lime } from "./ui";
import { tr } from "./i18n";

const nextAt = (min: number) => {
  const n = new Date(),
    d = new Date(
      n.getFullYear(),
      n.getMonth(),
      n.getDate(),
      Math.floor(min / 60),
      min % 60,
    );
  if (d <= n) d.setDate(d.getDate() + 1);
  return d;
};
export function AlarmSheet({
  open,
  close,
  last,
  ring,
  all,
}: {
  open: boolean;
  close: () => void;
  last: number | null;
  ring: (at: number) => Promise<string>;
  all: () => Promise<string>;
}) {
  const inset = useSafeAreaInsets(),
    [min, setMin] = useState(7 * 60),
    [msg, setMsg] = useState("");
  useEffect(() => {
    if (open)
      setMsg(
        last && last > Date.now() ? tr`Poslednji navijen: ${clock(last)}.` : "",
      );
  }, [open]);
  const step = (by: number) => {
    setMin((m) => (m + by + 1440) % 1440);
    setMsg("");
  };
  const at = nextAt(min),
    tomorrow = at.getDate() !== new Date().getDate();
  const col = (label: string, value: string, by: number) => (
    <View style={x.col}>
      <Pressable
        style={x.step}
        onPress={() => step(by)}
        accessibilityRole="button"
        accessibilityLabel={tr`${label}, više`}
      >
        <Icon name="plus" />
      </Pressable>
      <Text style={x.num}>{value}</Text>
      <Pressable
        style={x.step}
        onPress={() => step(-by)}
        accessibilityRole="button"
        accessibilityLabel={tr`${label}, manje`}
      >
        <Icon name="minus" />
      </Pressable>
    </View>
  );
  return (
    <Modal
      visible={open}
      transparent
      animationType="slide"
      onRequestClose={close}
    >
      <Pressable
        still
        style={x.back}
        onPress={close}
        accessibilityLabel={tr("Zatvori")}
      />
      <View style={[x.sheet, { paddingBottom: inset.bottom + 22 }]}>
        <Text style={x.title} accessibilityRole="header">
          {tr("Alarm")}
        </Text>
        <View style={x.time}>
          {col(tr("Sati"), pad(Math.floor(min / 60)), 60)}
          <Text style={x.num}>:</Text>
          {col(tr("Minuti"), pad(min % 60), 5)}
        </View>
        <Text style={x.note}>
          {msg || (tomorrow ? tr("Zvoni sutra.") : tr("Zvoni danas."))}
        </Text>
        <Lime
          wide
          label={tr`Navij alarm za ${clock(at.getTime())}`}
          onPress={() => {
            ring(at.getTime()).then(setMsg);
          }}
        />
        <Pressable
          onPress={() => {
            all().then(setMsg);
          }}
          style={x.link}
          accessibilityRole="button"
        >
          <Text style={x.linkText}>{tr("Svi alarmi")}</Text>
        </Pressable>
      </View>
    </Modal>
  );
}
const x = sheet(() => ({
  back: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)" },
  sheet: {
    backgroundColor: C.raised,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    padding: 22,
  },
  title: { color: C.text, fontFamily: F.head, fontSize: 24 },
  time: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    marginVertical: 14,
  },
  col: { alignItems: "center", gap: 4, width: 110 },
  num: { color: C.accent, fontFamily: F.head, fontSize: 68, lineHeight: 80 },
  step: {
    width: 60,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.high,
    alignItems: "center",
    justifyContent: "center",
  },
  note: {
    color: C.soft,
    fontFamily: F.body,
    fontSize: 16,
    textAlign: "center",
    marginBottom: 16,
  },
  link: {
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  linkText: { color: C.accent, fontFamily: F.strong, fontSize: 16 },
}));
