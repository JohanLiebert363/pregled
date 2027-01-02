import { test } from "node:test";
import assert from "node:assert/strict";
import {
  alarmTime,
  byName,
  clock,
  count,
  ollamaBase,
  understand,
} from "./assistant.ts";
import { agenda, atTime, feed } from "./brief.ts";
const now = new Date(2026, 11, 28, 19, 14),
  K = "2026-12-28",
  T = "2026-12-29";
const u = (s: string) => understand(s, now, K);
test("alarm razume vreme", () => {
  const at = (s: string) => {
    const r = alarmTime(s, now);
    return r.at === null
      ? r.late
        ? "kasno"
        : null
      : `${new Date(r.at).getDate()} ${clock(r.at)}`;
  };
  assert.equal(at("probudi me sutra u 7"), "29 07:00");
  assert.equal(at("navij alarm za 6:45"), "29 06:45");
  assert.equal(at("alarm u 7 i 30"), "29 07:30");
  assert.equal(at("alarm u 7 sati i 15 minuta"), "29 07:15");
  assert.equal(at("probudi me u pola osam"), "29 07:30");
  assert.equal(at("пробуди ме у седам"), "29 07:00");
  assert.equal(at("alarm za 20 minuta"), "28 19:34");
  assert.equal(at("alarm za sat vremena"), "28 20:14");
  assert.equal(at("alarm za 2 sata"), "28 21:14");
  assert.equal(at("alarm za pola sata"), "28 19:44");
  assert.equal(at("alarm večeras u 9"), "28 21:00");
  assert.equal(at("alarm u 23"), "28 23:00");
  assert.equal(at("alarm u sedam i po"), "29 07:30");
  assert.equal(at("alarm sutra u 22"), "kasno");
  assert.equal(at("alarm prekosutra u 7"), "kasno");
  assert.equal(at("navij alarm"), null);
  assert.equal(at("alarm u 25"), null);
});
test("komande", () => {
  assert.equal(u("Postavi alarm u 7")!.id, "alarm");
  assert.deepEqual(u("Kakvo je vreme sutra"), { id: "vreme", tomorrow: true });
  assert.deepEqual(u("koliko je sati"), { id: "sat" });
  assert.equal((u("Otvori YouTube") as any).name, "YouTube");
  assert.equal((u("отвори мејл") as any).name, "Gmail");
  assert.deepEqual((u("Dodaj sutra u 18h trening") as any).task, {
    title: "Trening",
    date: T,
    time: "18:00",
    done: false,
  });
  assert.deepEqual(
    (u("podseti me sutra u 9 sati da platim račun") as any).task,
    { title: "Platim račun", date: T, time: "09:00", done: false },
  );
  assert.equal((u("dodaj") as any).task, null);
  assert.equal(u("ispričaj mi vic"), null);
  assert.deepEqual(u("šta imam danas u rasporedu"), {
    id: "obaveze",
    tomorrow: false,
  });
  assert.deepEqual(u("Šta imam danas"), { id: "obaveze", tomorrow: false });
});
test("pitanja novog korisnika", () => {
  for (const s of ["zdravo", "Šta možeš?", "pomoć", "help"])
    assert.deepEqual(u(s), { id: "pomoc" }, s);
  assert.deepEqual(u("hvala ti"), { id: "hvala" });
  assert.deepEqual(u("koji je danas dan"), { id: "dan" });
  assert.deepEqual(u("obriši trening"), { id: "brisanje" });
  assert.deepEqual(u("kupi hleb i jaja"), {
    id: "kupi",
    items: ["Hleb", "Jaja"],
  });
  assert.deepEqual(u("treba da kupim hleb"), { id: "kupi", items: ["Hleb"] });
  assert.deepEqual(u("šta treba da kupim"), { id: "spisak" });
  assert.deepEqual(u("šta imam u petak"), {
    id: "obaveze",
    tomorrow: false,
    day: "2027-01-01",
  });
  assert.deepEqual(u("vreme prekosutra"), {
    id: "vreme",
    tomorrow: false,
    day: "2026-12-30",
  });
  assert.deepEqual(u("hoće li kiša sutra"), {
    id: "vreme",
    tomorrow: true,
    rain: true,
  });
  assert.deepEqual(u("kakvo je vreme u Nišu"), {
    id: "vreme",
    tomorrow: false,
    where: "Nišu",
  });
  assert.deepEqual(u("kakvo je vreme u toku dana"), {
    id: "vreme",
    tomorrow: false,
  });
  assert.equal((u("zubar u petak u 10") as any).task.time, "10:00");
  assert.equal(u("kad je utakmica sutra u 20h"), null);
  assert.equal(
    (u("podseti me za 20 minuta da izvadim pitu") as any).task.title,
    "Izvadim pitu",
  );
  assert.deepEqual(
    [
      "koliko je 5+5",
      "20% od 500",
      "(2+3)*4",
      "koliko je 100 podeljeno sa 8",
      "0,1+0,2",
    ].map(count),
    [10, 100, 20, 12.5, 0.3],
  );
  assert.deepEqual(["5.1.", "5/0+1", "12-15", "a+b", "2+"].map(count), [
    null,
    null,
    null,
    null,
    null,
  ]);
});
test("model bira samo sa liste", () => {
  assert.equal(byName("nista"), null);
  assert.equal(byName("constructor"), null);
  assert.equal(byName(5), null);
  assert.deepEqual(byName("vreme_sutra"), { id: "vreme", tomorrow: true });
  assert.equal(ollamaBase("192.168.1.5"), "http://192.168.1.5:11434");
  assert.equal(ollamaBase("http://pc:9000/"), "http://pc:9000");
  assert.equal(ollamaBase("nije adresa"), "");
  assert.equal(ollamaBase("8.8.8.8"), "");
  assert.equal(ollamaBase("http://ai.example.com"), "");
  assert.equal(ollamaBase("https://ai.example.com"), "https://ai.example.com");
});
test("predlog alarma uveče", () => {
  const on = {
    alarm: true,
    sledece: false,
    vreme: false,
    rezime: false,
    obaveze: false,
    nedelja: false,
    vesti: false,
  };
  const ev = [
    {
      id: "1",
      title: "Sastanak",
      start: atTime(T, "9:00"),
      end: atTime(T, "10:00"),
      allDay: false,
    },
  ];
  const f = (last: number | null, lead = 90) =>
    feed("vece", now, null, ev, [], on, { lead, last });
  assert.equal((f(null)[0] as any).title, "Alarm za 07:30?");
  assert.equal(f(atTime(T, "7:30")).length, 0);
  assert.equal(f(atTime(K, "7:00")).length, 1);
  assert.equal(agenda(ev, [], T, false).length, 1);
});
