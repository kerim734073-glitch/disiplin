import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { scoreOf, tasksOf } from "../src/program.ts";
import {
  SCHEMA_VERSION,
  emptyStore,
  exportBackup,
  mergeStores,
  migrate,
  migrateV0toV1,
  migrateV1toV2,
  validateBackup,
} from "../src/storage.ts";

describe("scoring", () => {
  it("gives 10 when every scored task is done", () => {
    const marks: Record<string, "ok" | "no"> = {};
    for (const t of tasksOf(0)) marks[t.id] = "ok";
    assert.equal(scoreOf(0, marks, {}).score, 10);
  });

  it("gives 0 when nothing is marked", () => {
    assert.equal(scoreOf(0, {}, {}).score, 0);
  });

  it("counts external x as half and ignores water/steps/makeup", () => {
    const marks: Record<string, "ok" | "no"> = {};
    for (const t of tasksOf(0)) marks[t.id] = "ok";
    marks.wake = "no";
    const half = scoreOf(0, marks, { wake: true }).score;
    const zero = scoreOf(0, marks, {}).score;
    assert.ok(half > zero);
    marks.su = "no";
    marks.adim = "no";
    marks.telafi = "no";
    assert.equal(scoreOf(0, marks, { wake: true }).score, half);
  });
});

describe("schema migration", () => {
  const sampleV0 = {
    LOG: {
      "2026-12-24": {
        tasks: { wake: "done", isinma: "done", okuma: "x" },
        reasons: { okuma: "uyku" },
        study: "İngilizce",
        book: "Styles",
        pageFrom: 1,
        pageTo: 12,
        score: 7.5,
      },
    },
    BODY: [{ date: "2026-12-27", weight: 72.5, pushupMax: 20, rowMax: 8 }],
  };

  it("preserves sample days and body through v0 → current", () => {
    const migrated = migrate(sampleV0);
    assert.equal(migrated.schemaVersion, SCHEMA_VERSION);
    assert.equal(migrated.days["2026-12-24"].tasks.wake, "done");
    assert.equal(migrated.days["2026-12-24"].study, "İngilizce");
    assert.equal(migrated.days["2026-12-24"].pageTo, 12);
    assert.equal(migrated.body[0].weight, 72.5);
    assert.equal(migrated.body[0].pushupMax, 20);
  });

  it("preserves v1 records when migrating to v2", () => {
    const v1 = migrateV0toV1(sampleV0);
    v1.schemaVersion = 1;
    const v2 = migrateV1toV2(v1);
    const current = migrate(v2);
    assert.equal(current.days["2026-12-24"].reasons?.okuma, "uyku");
    assert.equal(current.body.length, 1);
  });
});

describe("backup round-trip", () => {
  it("export then import replace restores the same days", () => {
    const store = emptyStore();
    store.days["2026-12-24"] = {
      tasks: { wake: "done", yat: "x" },
      gratitude: "ailem",
      achievement: "kalktım",
      correction: "ertelemedim",
      score: 6.2,
      closedAt: "2026-12-24T20:00:00.000Z",
    };
    store.body.push({ date: "2026-12-27", weight: 71 });
    store.settings.theme = "karanlik";
    const backup = exportBackup(store);
    const json = JSON.stringify(backup);
    const v = validateBackup(json);
    assert.equal(v.ok, true);
    if (!v.ok) return;
    assert.equal(v.store.days["2026-12-24"].gratitude, "ailem");
    assert.equal(v.store.days["2026-12-24"].correction, "ertelemedim");
    assert.equal(v.store.body[0].weight, 71);
    assert.equal(v.store.settings.theme, "karanlik");
  });

  it("merge keeps existing days and adds incoming ones", () => {
    const a = emptyStore();
    a.days["2026-12-24"] = { tasks: { wake: "done" }, closedAt: "2026-12-24T20:00:00.000Z" };
    const b = emptyStore();
    b.days["2026-12-25"] = { tasks: { wake: "done" }, closedAt: "2026-12-25T20:00:00.000Z" };
    const m = mergeStores(a, b);
    assert.ok(m.days["2026-12-24"]);
    assert.ok(m.days["2026-12-25"]);
  });

  it("rejects invalid backup", () => {
    const v = validateBackup("{not json");
    assert.equal(v.ok, false);
  });
});

describe("backup reminder", () => {
  it("waits 7 days after first use when no backup exists", async () => {
    const { backupNeeded } = await import("../src/storage.ts");
    const store = emptyStore();
    store.days["2026-12-24"] = { tasks: { wake: "done" } };
    store.settings.firstUsedAt = "2026-12-24T00:00:00.000Z";
    assert.equal(backupNeeded(store, Date.parse("2026-12-28T00:00:00.000Z")), false);
    assert.equal(backupNeeded(store, Date.parse("2027-01-02T00:00:00.000Z")), true);
  });
});
