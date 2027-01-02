import { Box, Column, Row, Spacer, Text } from "@expo/ui/jetpack-compose";
import {
  background,
  clickable,
  cornerRadius,
  fillMaxSize,
  fillMaxWidth,
  height,
  openURL,
  padding,
  size,
  width,
} from "@expo/ui/jetpack-compose/modifiers";
import { createWidget } from "expo-widgets";
import type { TodoWidget } from "./alatiWidget";

// Funkcija se izvršava odvojeno od aplikacije, zato su sve vrednosti unutar nje.
const ObavezeWidget = (props: TodoWidget, env: any) => {
  "widget";
  const t = new Date(),
    today = Math.round(
      Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5,
    ),
    H = (env && env.heightDp) || 160,
    W = (env && env.widthDp) || 160,
    L = props.look,
    S = props.words || { title: "Danas", empty: "Slobodan dan." };
  const light =
    !!L &&
    (L.m === "light" ||
      (L.m === "sys" && !!env && env.colorScheme === "light") ||
      (L.m === "sun" && t.getHours() >= 7 && t.getHours() < 19));
  const on = light ? "#121214" : "#FFFFFF",
    soft = light ? "#595C63" : "#A6A6AB",
    acc = L ? (light ? L.accL : L.acc) : "#E4F91C",
    off = light ? "#D9DADF" : "#3A3A3E",
    tick = light ? "#FFFFFF" : "#121214",
    back = (light ? "#FFFFFF" : "#0F0F10") + (L ? L.a : "FF");
  // Posle ponoći se sam prebaci na novi dan. Bez veličine se računa dodir, pa se crtaju svi redovi.
  const days = props.days || [],
    live = !!(env && env.heightDp),
    list = live
      ? (days.filter((d) => d.d === today)[0] || { l: [] }).l
      : days.reduce(
          (a: TodoWidget["days"][number]["l"], d) => a.concat(d.l),
          [],
        ),
    done = (props.done || {}) as Record<string, number>;
  const head = H >= 96 ? 34 : 0,
    row = 34,
    fits = Math.max(1, Math.floor((H - 22 - head) / row)),
    n = live ? fits : list.length,
    left = list.filter((q) => !(done[q.i] > 0)).length,
    clock = W >= 210 ? 46 : 0;
  return (
    <Column
      verticalArrangement={head ? "top" : "center"}
      modifiers={[
        fillMaxSize(),
        background(back),
        cornerRadius(L ? L.r : 24),
        padding(14, 11, 14, 11),
        openURL("pregled://obaveze"),
      ]}
    >
      {head ? (
        <Row
          verticalAlignment="center"
          modifiers={[fillMaxWidth(), height(head)]}
        >
          <Text
            color={soft}
            maxLines={1}
            modifiers={[width(W - 62)]}
            style={{ fontSize: 14 }}
          >
            {left && W >= 130 ? `${S.title} ${left}` : S.title}
          </Text>
          <Box
            contentAlignment="center"
            modifiers={[size(34, 34), openURL("pregled://dodaj")]}
          >
            <Box
              contentAlignment="center"
              modifiers={[
                size(28, 28),
                background(L ? L.acc : "#E4F91C"),
                cornerRadius(14),
              ]}
            >
              <Text
                color="#121214"
                maxLines={1}
                style={{ fontSize: 18, fontWeight: "bold" }}
              >
                +
              </Text>
            </Box>
          </Box>
        </Row>
      ) : null}
      {list.slice(0, n).map((q) => (
        <Row
          key={q.i}
          verticalAlignment="center"
          modifiers={[fillMaxWidth(), height(row)]}
        >
          {/* Dodir na kvadratić završava obavezu i kad aplikacija ne radi, a dodir na naziv otvara spisak. */}
          <Box
            contentAlignment="centerStart"
            modifiers={[
              size(34, row),
              {
                ...clickable(() => {
                  const r: Record<string, number> = {};
                  for (const k in done) r[k] = done[k];
                  r[q.i] = (done[q.i] > 0 ? -1 : 1) * new Date().getTime();
                  return { done: r };
                }),
                target: `o${q.i}`,
              },
            ]}
          >
            <Box
              contentAlignment="center"
              modifiers={[
                size(20, 20),
                background(done[q.i] > 0 ? acc : off),
                cornerRadius(7),
              ]}
            >
              {done[q.i] > 0 ? (
                <Text
                  color={tick}
                  maxLines={1}
                  style={{ fontSize: 13, fontWeight: "bold" }}
                >
                  ✓
                </Text>
              ) : (
                <Spacer />
              )}
            </Box>
          </Box>
          {clock && q.h ? (
            <Text
              color={done[q.i] > 0 ? soft : acc}
              maxLines={1}
              modifiers={[width(clock)]}
              style={{ fontSize: 14, fontWeight: "bold" }}
            >
              {q.h}
            </Text>
          ) : null}
          <Text
            color={done[q.i] > 0 ? soft : on}
            maxLines={1}
            modifiers={[width(W - 62 - (clock && q.h ? clock : 0))]}
            style={{ fontSize: 16, fontWeight: "bold" }}
          >
            {q.t}
          </Text>
        </Row>
      ))}
      {!list.length ? (
        <Text
          color={on}
          maxLines={2}
          style={{ fontSize: 15, fontWeight: "bold" }}
        >
          {S.empty}
        </Text>
      ) : null}
    </Column>
  );
};
export default createWidget<TodoWidget>("ObavezeWidget", ObavezeWidget, {
  days: [],
  words: { title: "Danas", empty: "Slobodan dan." },
});
