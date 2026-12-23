import { emptyDraft, type BodyEntry, type DayLog, type Draft } from "./program";

export const SCHEMA_VERSION = 2;
export const STORE_KEY = "disiplin.store";
export const IDB_NAME = "disiplin";
export const IDB_STORE = "kv";

export type ThemeId = "sicak" | "karanlik" | "sakin" | "kontrast";

export type Settings = {
  theme: ThemeId;
  lastBackupAt: string | null;
  firstUsedAt: string | null;
};

export type Store = {
  schemaVersion: number;
  updatedAt: string;
  days: Record<string, DayLog>;
  drafts: Record<string, Draft>;
  body: BodyEntry[];
  settings: Settings;
};

export type BackupFile = {
  app: "disiplin";
  schemaVersion: number;
  exportedAt: string;
  data: Store;
};

const THEMES: ThemeId[] = ["sicak", "karanlik", "sakin", "kontrast"];

export function emptyStore(): Store {
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    days: {},
    drafts: {},
    body: [],
    settings: { theme: "sicak", lastBackupAt: null, firstUsedAt: null },
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

function asString(v: unknown): string | undefined {
  return typeof v === "string" ? v : undefined;
}

function asNumber(v: unknown): number | undefined {
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}

function asBoolMap(v: unknown): Record<string, boolean> | undefined {
  if (!isRecord(v)) return undefined;
  const out: Record<string, boolean> = {};
  for (const [k, val] of Object.entries(v)) if (val === true) out[k] = true;
  return out;
}

function asStringMap(v: unknown): Record<string, string> | undefined {
  if (!isRecord(v)) return undefined;
  const out: Record<string, string> = {};
  for (const [k, val] of Object.entries(v)) if (typeof val === "string") out[k] = val;
  return out;
}

function normalizeDay(raw: unknown): DayLog | null {
  if (!isRecord(raw)) return null;
  const tasks: Record<string, "done" | "x"> = {};
  if (isRecord(raw.tasks)) {
    for (const [k, val] of Object.entries(raw.tasks)) {
      if (val === "done" || val === "x") tasks[k] = val;
      else if (val === "ok") tasks[k] = "done";
      else if (val === "no") tasks[k] = "x";
    }
  } else if (isRecord(raw.m)) {
    for (const [k, val] of Object.entries(raw.m)) {
      if (val === "ok" || val === "done") tasks[k] = "done";
      else if (val === "no" || val === "x") tasks[k] = "x";
    }
  }
  const day: DayLog = { tasks };
  const reasons = asStringMap(raw.reasons) ?? asStringMap(raw.r);
  if (reasons && Object.keys(reasons).length) day.reasons = reasons;
  const external = asBoolMap(raw.external) ?? asBoolMap(raw.x);
  if (external && Object.keys(external).length) day.external = external;
  const study = asString(raw.study) ?? asString(raw.konu);
  if (study) day.study = study;
  const book = asString(raw.book) ?? asString(raw.kitap);
  if (book) day.book = book;
  const pageFrom = asNumber(raw.pageFrom) ?? (typeof raw.s1 === "string" ? Number(raw.s1) : undefined);
  const pageTo = asNumber(raw.pageTo) ?? (typeof raw.s2 === "string" ? Number(raw.s2) : undefined);
  if (typeof pageFrom === "number" && Number.isFinite(pageFrom)) day.pageFrom = pageFrom;
  if (typeof pageTo === "number" && Number.isFinite(pageTo)) day.pageTo = pageTo;
  const score = asNumber(raw.score);
  if (typeof score === "number") day.score = score;
  const comment = asString(raw.comment);
  if (comment) day.comment = comment;
  const gratitude = asString(raw.gratitude);
  if (gratitude) day.gratitude = gratitude;
  const achievement = asString(raw.achievement);
  if (achievement) day.achievement = achievement;
  const correction = asString(raw.correction);
  if (correction) day.correction = correction;
  const closedAt = asString(raw.closedAt);
  if (closedAt) day.closedAt = closedAt;
  return day;
}

function normalizeDraft(raw: unknown): Draft {
  const d = emptyDraft();
  if (!isRecord(raw)) return d;
  if (isRecord(raw.m)) {
    for (const [k, val] of Object.entries(raw.m)) {
      if (val === "ok" || val === "no") d.m[k] = val;
    }
  }
  const r = asStringMap(raw.r);
  if (r) d.r = r;
  const x = asBoolMap(raw.x);
  if (x) d.x = x;
  d.konu = asString(raw.konu) ?? "";
  d.kitap = asString(raw.kitap) ?? "";
  d.s1 = asString(raw.s1) ?? (typeof raw.s1 === "number" ? String(raw.s1) : "");
  d.s2 = asString(raw.s2) ?? (typeof raw.s2 === "number" ? String(raw.s2) : "");
  d.gratitude = asString(raw.gratitude) ?? "";
  d.achievement = asString(raw.achievement) ?? "";
  d.correction = asString(raw.correction) ?? "";
  d.weight = asString(raw.weight) ?? (typeof raw.weight === "number" ? String(raw.weight) : "");
  d.pushupMax = asString(raw.pushupMax) ?? (typeof raw.pushupMax === "number" ? String(raw.pushupMax) : "");
  d.rowMax = asString(raw.rowMax) ?? (typeof raw.rowMax === "number" ? String(raw.rowMax) : "");
  return d;
}

function normalizeBody(raw: unknown): BodyEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: BodyEntry[] = [];
  for (const item of raw) {
    if (!isRecord(item) || typeof item.date !== "string") continue;
    const e: BodyEntry = { date: item.date };
    const w = asNumber(item.weight);
    const p = asNumber(item.pushupMax);
    const r = asNumber(item.rowMax);
    if (typeof w === "number") e.weight = w;
    if (typeof p === "number") e.pushupMax = p;
    if (typeof r === "number") e.rowMax = r;
    out.push(e);
  }
  return out;
}

function daysFromUnknown(raw: unknown): Record<string, DayLog> {
  const days: Record<string, DayLog> = {};
  if (!isRecord(raw)) return days;
  for (const [k, val] of Object.entries(raw)) {
    const day = normalizeDay(val);
    if (day) days[k] = day;
  }
  return days;
}

/** v0: sürümsüz kayıt. LOG/BODY sabitleri, düz days haritası veya eski yedek. */
export function migrateV0toV1(raw: unknown): Store {
  const store = emptyStore();
  store.schemaVersion = 1;
  if (!isRecord(raw)) return store;
  const logSrc = isRecord(raw.LOG) ? raw.LOG : isRecord(raw.days) ? raw.days : isRecord(raw.log) ? raw.log : raw;
  if (isRecord(raw.LOG) || isRecord(raw.days) || isRecord(raw.log) || looksLikeDayMap(raw)) {
    store.days = daysFromUnknown(isRecord(raw.LOG) || isRecord(raw.days) || isRecord(raw.log) ? logSrc : raw);
  }
  store.body = normalizeBody(raw.BODY ?? raw.body);
  if (isRecord(raw.drafts)) {
    for (const [k, val] of Object.entries(raw.drafts)) store.drafts[k] = normalizeDraft(val);
  }
  if (isRecord(raw.settings)) {
    const theme = raw.settings.theme;
    if (typeof theme === "string" && THEMES.includes(theme as ThemeId)) store.settings.theme = theme as ThemeId;
    if (typeof raw.settings.lastBackupAt === "string") store.settings.lastBackupAt = raw.settings.lastBackupAt;
    if (typeof raw.settings.firstUsedAt === "string") store.settings.firstUsedAt = raw.settings.firstUsedAt;
  }
  if (typeof raw.updatedAt === "string") store.updatedAt = raw.updatedAt;
  return store;
}

function looksLikeDayMap(raw: Record<string, unknown>): boolean {
  const keys = Object.keys(raw);
  if (!keys.length) return false;
  return keys.every((k) => /^\d{4}-\d{2}-\d{2}$/.test(k));
}

/** v1 → v2: yansıma alanları ve taslak ölçümleri. Mevcut günler silinmez. */
export function migrateV1toV2(store: Store): Store {
  const next: Store = {
    ...store,
    schemaVersion: 2,
    days: { ...store.days },
    drafts: { ...store.drafts },
    body: [...store.body],
    settings: { ...store.settings },
  };
  for (const [k, day] of Object.entries(next.days)) {
    next.days[k] = { ...day, tasks: { ...day.tasks } };
  }
  for (const [k, draft] of Object.entries(next.drafts)) {
    next.drafts[k] = normalizeDraft(draft);
  }
  return next;
}

export function migrate(raw: unknown): Store {
  if (raw == null) return emptyStore();
  let parsed: unknown = raw;
  if (typeof raw === "string") {
    try { parsed = JSON.parse(raw); } catch { return emptyStore(); }
  }
  if (!isRecord(parsed)) return emptyStore();

  const wrapped = isRecord(parsed.data) && (parsed.app === "disiplin" || typeof parsed.schemaVersion === "number")
    ? parsed.data
    : parsed;
  if (!isRecord(wrapped) && !Array.isArray(parsed)) return emptyStore();

  const source = isRecord(wrapped) ? wrapped : parsed;
  let version = typeof source.schemaVersion === "number" ? source.schemaVersion : 0;
  let store: Store;
  if (version <= 0) {
    store = migrateV0toV1(source);
    version = 1;
  } else {
    store = {
      schemaVersion: version,
      updatedAt: typeof source.updatedAt === "string" ? source.updatedAt : new Date().toISOString(),
      days: daysFromUnknown(source.days ?? source.LOG ?? source.log),
      drafts: {},
      body: normalizeBody(source.body ?? source.BODY),
      settings: {
        theme: isRecord(source.settings) && typeof source.settings.theme === "string" && THEMES.includes(source.settings.theme as ThemeId)
          ? source.settings.theme as ThemeId
          : "sicak",
        lastBackupAt: isRecord(source.settings) && typeof source.settings.lastBackupAt === "string" ? source.settings.lastBackupAt : null,
        firstUsedAt: isRecord(source.settings) && typeof source.settings.firstUsedAt === "string" ? source.settings.firstUsedAt : null,
      },
    };
    if (isRecord(source.drafts)) {
      for (const [k, val] of Object.entries(source.drafts)) store.drafts[k] = normalizeDraft(val);
    }
  }
  if (version < 2) store = migrateV1toV2(store);
  store.schemaVersion = SCHEMA_VERSION;
  return store;
}

export function validateBackup(raw: unknown): { ok: true; store: Store } | { ok: false; error: string } {
  let parsed: unknown = raw;
  if (typeof raw === "string") {
    try { parsed = JSON.parse(raw); } catch { return { ok: false, error: "Dosya okunamadı. Geçerli bir JSON yedeği seç." }; }
  }
  if (!isRecord(parsed)) return { ok: false, error: "Yedek bir nesne olmalı." };
  const data = parsed.app === "disiplin" && isRecord(parsed.data) ? parsed.data : parsed;
  if (!isRecord(data)) return { ok: false, error: "Yedek içeriği eksik." };
  const hasDays = isRecord(data.days) || isRecord(data.LOG) || isRecord(data.log) || looksLikeDayMap(data);
  const hasBody = Array.isArray(data.body) || Array.isArray(data.BODY);
  const hasDrafts = isRecord(data.drafts);
  if (!hasDays && !hasBody && !hasDrafts && parsed.app !== "disiplin") {
    return { ok: false, error: "Bu dosya Disiplin yedeğine benzemiyor." };
  }
  try {
    return { ok: true, store: migrate(parsed) };
  } catch {
    return { ok: false, error: "Yedek doğrulanamadı." };
  }
}

export function mergeStores(current: Store, incoming: Store): Store {
  const days = { ...current.days };
  for (const [k, day] of Object.entries(incoming.days)) {
    const prev = days[k];
    if (!prev) { days[k] = day; continue; }
    const prevT = prev.closedAt ?? "";
    const nextT = day.closedAt ?? "";
    days[k] = nextT >= prevT ? { ...prev, ...day, tasks: { ...prev.tasks, ...day.tasks } } : prev;
  }
  const drafts = { ...current.drafts };
  for (const [k, draft] of Object.entries(incoming.drafts)) {
    if (!days[k]) drafts[k] = { ...(drafts[k] ?? emptyDraft()), ...draft };
  }
  const bodyMap = new Map<string, BodyEntry>();
  for (const e of current.body) bodyMap.set(e.date, { ...e });
  for (const e of incoming.body) bodyMap.set(e.date, { ...(bodyMap.get(e.date) ?? { date: e.date }), ...e });
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    days,
    drafts,
    body: [...bodyMap.values()].sort((a, b) => (a.date < b.date ? -1 : 1)),
    settings: {
      theme: incoming.settings.theme || current.settings.theme,
      lastBackupAt: laterIso(current.settings.lastBackupAt, incoming.settings.lastBackupAt),
      firstUsedAt: earlierIso(current.settings.firstUsedAt, incoming.settings.firstUsedAt),
    },
  };
}

function laterIso(a: string | null, b: string | null): string | null {
  if (!a) return b;
  if (!b) return a;
  return a >= b ? a : b;
}

function earlierIso(a: string | null, b: string | null): string | null {
  if (!a) return b;
  if (!b) return a;
  return a <= b ? a : b;
}

export function exportBackup(store: Store): BackupFile {
  return {
    app: "disiplin",
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data: { ...store, schemaVersion: SCHEMA_VERSION },
  };
}

export function backupNeeded(store: Store, now = Date.now()): boolean {
  const hasData = Object.keys(store.days).length > 0 || store.body.length > 0 || Object.keys(store.drafts).length > 0;
  if (!hasData) return false;
  const stamp = store.settings.lastBackupAt ?? store.settings.firstUsedAt ?? store.updatedAt;
  const t = Date.parse(stamp);
  if (!Number.isFinite(t)) return true;
  return now - t > 7 * 86400000;
}

function openIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet(): Promise<string | null> {
  const db = await openIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(STORE_KEY);
      req.onsuccess = () => resolve(typeof req.result === "string" ? req.result : req.result ? JSON.stringify(req.result) : null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet(value: string): Promise<void> {
  const db = await openIdb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(value, STORE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function readLocal(): string | null {
  try { return localStorage.getItem(STORE_KEY); } catch { return null; }
}

function writeLocal(value: string): void {
  try { localStorage.setItem(STORE_KEY, value); } catch { /* kota */ }
}

export async function loadStore(): Promise<Store> {
  const local = readLocal();
  const idb = await idbGet();
  const a = local ? migrate(local) : null;
  const b = idb ? migrate(idb) : null;
  if (a && b) return a.updatedAt >= b.updatedAt ? a : b;
  return a ?? b ?? emptyStore();
}

export async function saveStore(store: Store): Promise<Store> {
  const next: Store = { ...store, schemaVersion: SCHEMA_VERSION, updatedAt: new Date().toISOString() };
  const json = JSON.stringify(next);
  writeLocal(json);
  await idbSet(json);
  return next;
}

export async function requestPersist(): Promise<boolean> {
  try {
    if (navigator.storage && navigator.storage.persist) return await navigator.storage.persist();
  } catch { /* yok say */ }
  return false;
}

export function downloadBackup(store: Store): void {
  const payload = exportBackup(store);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const stamp = payload.exportedAt.slice(0, 10);
  a.href = url;
  a.download = "disiplin-yedek-" + stamp + ".json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function copyBackup(store: Store): Promise<boolean> {
  const text = JSON.stringify(exportBackup(store), null, 2);
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fallback */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}
