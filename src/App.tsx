import { useEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import { MiniChart, WEEK_TICKS } from "./MiniChart";
import {
  BOOKS, COLS, FOCUS, FOOD_NOTES, KIND_NAME, KIND_TIME, MOBILITY, MONTHS, MOVE_TIPS, ROADMAP, RULES, TOTAL, WARMUP_STEPS, WD_SHORT,
  calendarRows, commentOf, dateOf, deload, emptyDraft, exercisesOf, fmtNum, fmtScore, focusOf, indexOfKey, keyOf, kindOf, longDate,
  marksFromLog, pagesOfLog, parseNum, readingOf, recordedScore, scoreOf, shortDate, tasksOf, todayIndex, weekOf,
  type BodyEntry, type DayLog, type Draft, type Kind, type Mark, type Task,
} from "./program";
import {
  backupNeeded, copyBackup, downloadBackup, loadStore, mergeStores, requestPersist, saveStore, validateBackup,
  type Store, type ThemeId,
} from "./storage";
import { THEMES, themeById, tint } from "./themes";
import { Timers } from "./Timers";
import {
  IconBook, IconCalendar, IconChart, IconCheck, IconDumbbell, IconFlame, IconHome,
  IconLeaf, IconPages, IconScale, IconSettings, IconStar, IconTimer, IconTrophy,
} from "./Icons";
import "./styles.css";
import type { ReactNode } from "react";

type TabId = "panel" | "bugun" | "takvim" | "ilerleme" | "program" | "rehber" | "ayarlar";
const TABS: { id: TabId; label: string; icon: ReactNode; colorKey: "orange" | "teal" | "gold" | "blue" | "red" | "purple" }[] = [
  { id: "panel", label: "Panel", icon: <IconHome />, colorKey: "orange" },
  { id: "bugun", label: "Bugün", icon: <IconCheck />, colorKey: "teal" },
  { id: "takvim", label: "Takvim", icon: <IconCalendar />, colorKey: "gold" },
  { id: "ilerleme", label: "İlerleme", icon: <IconChart />, colorKey: "blue" },
  { id: "program", label: "Program", icon: <IconDumbbell />, colorKey: "red" },
  { id: "rehber", label: "Rehber", icon: <IconBook />, colorKey: "purple" },
];

function applyTheme(id: ThemeId) {
  const t = themeById(id);
  const r = document.documentElement;
  r.style.setProperty("--paper", t.paper);
  r.style.setProperty("--paper-edge", t.paperEdge);
  r.style.setProperty("--ink", t.ink);
  r.style.setProperty("--ink-soft", t.inkSoft);
  r.style.setProperty("--bg", t.bg);
  r.style.setProperty("--field", t.fieldBg);
  r.style.setProperty("--line", t.line);
  r.style.setProperty("--orange", t.orange);
  r.style.setProperty("--red", t.red);
  r.style.setProperty("--teal", t.teal);
  r.style.setProperty("--gold", t.gold);
  r.style.setProperty("--purple", t.purple);
  r.style.setProperty("--blue", t.blue);
  r.style.setProperty("--marker", t.marker);
  r.style.setProperty("--good", t.good);
  r.style.setProperty("--today", t.todayRing);
  r.style.setProperty("--accent-a", t.accentA);
  r.style.setProperty("--accent-b", t.accentB);
  r.style.setProperty("--accent-c", t.accentC);
  r.style.setProperty("--header-from", t.headerFrom);
  r.style.setProperty("--header-mid", t.headerMid);
  r.style.setProperty("--header-to", t.headerTo);
  r.style.setProperty("--tab-bar", t.tabBar);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t.orange);
}

function groupColor(g: string, t: ReturnType<typeof themeById>): string {
  if (g.startsWith("Sabah")) return t.gold;
  if (g.includes("Kondisyon")) return t.red;
  if (g.startsWith("Günlük")) return t.blue;
  if (g.startsWith("Telafi")) return t.gold;
  if (g.startsWith("A ·") || g.startsWith("B ·") || g.startsWith("C ·")) return t.orange;
  if (g.startsWith("Mobilite")) return t.teal;
  if (g.startsWith("Okuma")) return t.purple;
  if (g.startsWith("Çalışma")) return t.blue;
  return t.red;
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [store, setStore] = useState<Store | null>(null);
  const [today, setToday] = useState(-999);
  const [sel, setSel] = useState(0);
  const [tab, setTab] = useState<TabId>("panel");
  const [progKind, setProgKind] = useState<Kind | null>(null);
  const [closeError, setCloseError] = useState("");
  const [importMode, setImportMode] = useState<"merge" | "replace">("merge");
  const [importMsg, setImportMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const waitingSw = useRef<ServiceWorker | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const persist = (next: Store) => {
    setStore(next);
    void saveStore(next);
  };

  useEffect(() => {
    const ti = todayIndex();
    setToday(ti);
    setSel(ti < 0 ? 0 : ti >= TOTAL ? TOTAL - 1 : ti);
    void (async () => {
      const s = await loadStore();
      if (!s.settings.firstUsedAt) s.settings.firstUsedAt = new Date().toISOString();
      setStore(s);
      applyTheme(s.settings.theme);
      setReady(true);
      void requestPersist();
      void saveStore(s);
    })();
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.register(import.meta.env.BASE_URL + "sw.js").then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) {
        waitingSw.current = reg.waiting;
        setUpdateReady(true);
      }
      if (!navigator.serviceWorker.controller) {
        reg.installing?.postMessage({ type: "SKIP_WAITING" });
        reg.waiting?.postMessage({ type: "SKIP_WAITING" });
      }
      reg.addEventListener("updatefound", () => {
        const sw = reg.installing;
        sw?.addEventListener("statechange", () => {
          if (sw.state === "installed" && navigator.serviceWorker.controller) {
            waitingSw.current = sw;
            setUpdateReady(true);
          } else if (sw.state === "installed" && !navigator.serviceWorker.controller) {
            sw.postMessage({ type: "SKIP_WAITING" });
          }
        });
      });
    }).catch(() => { /* ilk açılış */ });
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (refreshing) return;
      if (!waitingSw.current) return;
      refreshing = true;
      window.location.reload();
    });
  }, []);

  const theme = themeById(store?.settings.theme ?? "sicak");
  const goTab = (id: TabId) => { setTab(id); setCloseError(""); try { window.scrollTo({ top: 0 }); } catch { /* yok */ } };

  const logOf = (i: number): DayLog | undefined => store?.days[keyOf(i)];
  const draftOf = (i: number): Draft => store?.drafts[keyOf(i)] ?? emptyDraft();
  const patchDraft = (i: number, fn: (d: Draft) => Draft) => {
    if (!store) return;
    const k = keyOf(i);
    setCloseError("");
    persist({ ...store, drafts: { ...store.drafts, [k]: fn(store.drafts[k] ?? emptyDraft()) } });
  };
  const mark = (i: number, id: string, v: Mark) =>
    patchDraft(i, (d) => {
      const m = { ...d.m };
      if (m[id] === v) delete m[id]; else m[id] = v;
      return { ...d, m };
    });

  const recorded = (i: number) => !!logOf(i);
  const stats = useMemo(() => {
    const done: boolean[] = [];
    let total = 0, pages = 0;
    for (let i = 0; i < TOTAL; i++) {
      const d = recorded(i);
      done.push(d);
      if (d) total++;
      pages += pagesOfLog(logOf(i));
    }
    let longest = 0, run = 0;
    for (let i = 0; i < TOTAL; i++) {
      run = done[i] ? run + 1 : 0;
      if (run > longest) longest = run;
    }
    let cur = 0;
    if (today < 0) {
      let j = 0;
      while (j < TOTAL && done[j]) { cur++; j++; }
    } else {
      let j = Math.min(today, TOTAL - 1);
      if (today < TOTAL && !done[today]) j = today - 1;
      while (j >= 0 && done[j]) { cur++; j--; }
    }
    return { done, total, pages, longest, cur };
  }, [today, store]);

  if (!ready || !store) {
    return <div className="app"><div className="card">Yükleniyor…</div></div>;
  }

  const selKind = kindOf(sel);
  const selWeek = weekOf(sel);
  const selLog = logOf(sel);
  const selRecorded = !!selLog;
  const selDraft = draftOf(sel);
  const selTasks = tasksOf(sel);
  const selMarks: Record<string, Mark> = selLog ? marksFromLog(selLog) : selDraft.m;
  const selExt: Record<string, boolean> = selLog ? (selLog.external ?? {}) : selDraft.x;
  const selReasons: Record<string, string> = selLog ? (selLog.reasons ?? {}) : selDraft.r;
  const selScore = scoreOf(sel, selMarks, selExt);
  const selReading = readingOf(sel);
  const missed = selTasks.filter((tk) => selMarks[tk.id] === "no");
  const unmarkedTasks = selTasks.filter((tk) => !selMarks[tk.id]);
  const markedCount = selTasks.filter((tk) => selMarks[tk.id]).length;
  const progressDay = today < 0 ? 0 : today >= TOTAL ? TOTAL : today + 1;
  const progressText = today < 0
    ? "Başlangıç: 24 Aralık Perşembe, sabah 05:00."
    : today >= TOTAL
      ? "12 hafta tamamlandı. Ne kadar yol geldiğine bak."
      : "Bugün programın " + (today + 1) + ". günü.";

  const closedDays: number[] = [];
  for (let i = 0; i < TOTAL; i++) if (recorded(i)) closedDays.push(i);
  const scorePts = closedDays
    .map((i) => ({ x: i + 1, y: recordedScore(logOf(i), i) }))
    .filter((p): p is { x: number; y: number } => typeof p.y === "number");
  const avgScore = scorePts.length ? scorePts.reduce((a, b) => a + b.y, 0) / scorePts.length : null;

  const bodyByWeek: Record<number, BodyEntry> = {};
  [...store.body].sort((a, b) => (a.date < b.date ? -1 : 1)).forEach((b) => {
    const idx = indexOfKey(b.date);
    if (idx < 0 || idx >= TOTAL) return;
    bodyByWeek[weekOf(idx)] = { ...(bodyByWeek[weekOf(idx)] ?? { date: b.date }), ...b };
  });
  const weightPts: { x: number; y: number }[] = [];
  const pushPts: { x: number; y: number }[] = [];
  const rowPts: { x: number; y: number }[] = [];
  for (let w = 1; w <= 12; w++) {
    const b = bodyByWeek[w];
    if (!b) continue;
    if (typeof b.weight === "number") weightPts.push({ x: w, y: b.weight });
    if (typeof b.pushupMax === "number") pushPts.push({ x: w, y: b.pushupMax });
    if (typeof b.rowMax === "number") rowPts.push({ x: w, y: b.rowMax });
  }

  const panelDay = today < 0 ? 0 : today >= TOTAL ? TOTAL - 1 : today;
  const progWeek = weekOf(panelDay);
  const progKindEff: Kind = progKind ?? kindOf(panelDay);
  const progDayIndex = (() => { for (let i = (progWeek - 1) * 7; i < Math.min(TOTAL, progWeek * 7); i++) if (kindOf(i) === progKindEff) return i; return panelDay; })();
  const panelTasks = tasksOf(panelDay);
  const panelLog = logOf(panelDay);
  const panelMarked = panelLog ? panelTasks.filter((tk) => marksFromLog(panelLog)[tk.id]).length : panelTasks.filter((tk) => draftOf(panelDay).m[tk.id]).length;
  const panelReading = readingOf(panelDay);
  const scoredDays = closedDays.filter((i) => recordedScore(logOf(i), i) !== null);
  const lastScoreDay = scoredDays.length ? scoredDays[scoredDays.length - 1] : null;
  const lastScore = lastScoreDay !== null ? recordedScore(logOf(lastScoreDay), lastScoreDay) : null;
  const winEnd = today < 0 ? -1 : Math.min(today, TOTAL - 1);
  const win = scoredDays.filter((i) => i <= winEnd && i > winEnd - 7).map((i) => recordedScore(logOf(i), i) as number);
  const avg7 = win.length ? Math.round((win.reduce((a, b) => a + b, 0) / win.length) * 10) / 10 : null;
  let nextCheck: number | null = null;
  for (let i = Math.max(0, today); i < TOTAL; i++) { if (dateOf(i).getUTCDay() === 0) { nextCheck = i; break; } }

  const accent = (k: Kind) => k === "kalistenik" ? theme.accentA : k === "yuruyus" ? theme.accentB : theme.accentC;
  const rows = calendarRows();
  const onText = (fn: (v: string) => void) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => fn(e.target.value);

  const closeDay = () => {
    const g = selDraft.gratitude.trim();
    const a = selDraft.achievement.trim();
    const c = selDraft.correction.trim();
    if (!g || !a || !c) {
      setCloseError("Günü kapatmak için üç notu da yazman gerekiyor.");
      return;
    }
    const tasks: Record<string, "done" | "x"> = {};
    for (const [id, mk] of Object.entries(selDraft.m)) tasks[id] = mk === "ok" ? "done" : "x";
    const reasons: Record<string, string> = {};
    for (const [id, why] of Object.entries(selDraft.r)) if (why.trim()) reasons[id] = why.trim();
    const log: DayLog = {
      tasks,
      reasons: Object.keys(reasons).length ? reasons : undefined,
      external: Object.keys(selDraft.x).length ? selDraft.x : undefined,
      study: selDraft.konu.trim() || undefined,
      book: selDraft.kitap.trim() || undefined,
      pageFrom: parseNum(selDraft.s1),
      pageTo: parseNum(selDraft.s2),
      score: selScore.score,
      comment: commentOf(selScore.score),
      gratitude: g,
      achievement: a,
      correction: c,
      closedAt: new Date().toISOString(),
    };
    const drafts = { ...store.drafts };
    delete drafts[keyOf(sel)];
    let body = store.body.filter((b) => b.date !== keyOf(sel));
    if (dateOf(sel).getUTCDay() === 0) {
      const entry: BodyEntry = { date: keyOf(sel) };
      const w = parseNum(selDraft.weight);
      const p = parseNum(selDraft.pushupMax);
      const r = parseNum(selDraft.rowMax);
      if (w !== undefined) entry.weight = w;
      if (p !== undefined) entry.pushupMax = p;
      if (r !== undefined) entry.rowMax = r;
      if (entry.weight !== undefined || entry.pushupMax !== undefined || entry.rowMax !== undefined) body = [...body, entry];
    }
    persist({ ...store, days: { ...store.days, [keyOf(sel)]: log }, drafts, body });
    setCloseError("");
  };

  const reopenDay = () => {
    if (!selLog) return;
    const d = emptyDraft();
    d.m = marksFromLog(selLog);
    d.r = { ...(selLog.reasons ?? {}) };
    d.x = { ...(selLog.external ?? {}) };
    d.konu = selLog.study ?? "";
    d.kitap = selLog.book ?? "";
    d.s1 = typeof selLog.pageFrom === "number" ? String(selLog.pageFrom) : "";
    d.s2 = typeof selLog.pageTo === "number" ? String(selLog.pageTo) : "";
    d.gratitude = selLog.gratitude ?? "";
    d.achievement = selLog.achievement ?? "";
    d.correction = selLog.correction ?? "";
    const body = store.body.find((b) => b.date === keyOf(sel));
    if (body) {
      d.weight = typeof body.weight === "number" ? String(body.weight) : "";
      d.pushupMax = typeof body.pushupMax === "number" ? String(body.pushupMax) : "";
      d.rowMax = typeof body.rowMax === "number" ? String(body.rowMax) : "";
    }
    const days = { ...store.days };
    delete days[keyOf(sel)];
    persist({ ...store, days, drafts: { ...store.drafts, [keyOf(sel)]: d } });
  };

  const markBtn = (tk: Task, v: Mark) => {
    const active = selMarks[tk.id] === v;
    const col = v === "ok" ? theme.teal : theme.red;
    if (selRecorded) {
      return (
        <span aria-label={tk.name + (v === "ok" ? " yaptım" : " yapamadım")}
          className="mark"
          style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            border: "2px solid " + (active ? col : tint(col, 0.25)),
            background: active ? col : "transparent",
            color: active ? "#fff" : tint(col, 0.5),
          }}>
          {v === "ok" ? "✓" : "✗"}
        </span>
      );
    }
    return (
      <button type="button" className="mark" onClick={() => mark(sel, tk.id, v)}
        aria-label={tk.name + (v === "ok" ? " yaptım" : " yapamadım")} aria-pressed={active}
        style={{ border: "2px solid " + col, background: active ? col : tint(col, theme.dark ? 0.16 : 0.1), color: active ? "#fff" : col }}>
        {v === "ok" ? "✓" : "✗"}
      </button>
    );
  };

  const statCard = (icon: ReactNode, value: string, name: string, color: string) => (
    <div className="stat" style={{ background: tint(color, theme.dark ? 0.19 : 0.13), border: "1px solid " + tint(color, 0.25) }}>
      <span className="ico" aria-hidden="true" style={{ background: tint(color, 0.18), color }}>{icon}</span>
      <div style={{ minWidth: 0 }}>
        <div className="v">{value}</div>
        <div className="n">{name}</div>
      </div>
    </div>
  );

  let lastGroup = "";
  const showBackup = backupNeeded(store);

  const applyImport = async (file: File) => {
    const text = await file.text();
    const v = validateBackup(text);
    if (!v.ok) { setImportMsg(v.error); return; }
    const next = importMode === "replace" ? v.store : mergeStores(store, v.store);
    persist(next);
    applyTheme(next.settings.theme);
    setImportMsg(importMode === "replace" ? "Yedek yüklendi, önceki kayıtların yerine geçti." : "Yedek birleştirildi.");
  };

  return (
    <div className="app">
      {updateReady && (
        <div className="update-bar" role="status">
          <span>Yeni sürüm var — yenile</span>
          <button type="button" className="small-btn" style={{ background: "#fff", color: "#111" }}
            onClick={() => { waitingSw.current?.postMessage({ type: "SKIP_WAITING" }); }}>
            Yenile
          </button>
        </div>
      )}

      <div className="hero">
        <div className="hero-row">
          <div>
            <div className="hero-kicker">12 hafta · 24 Aralık 2026 – 17 Mart 2027</div>
            <h1>Kırılmaz rutin burada, Kerim.</h1>
            <p>{progressText}</p>
          </div>
          <button type="button" className="icon-btn" aria-label="Ayarlar" onClick={() => goTab("ayarlar")}>
            <IconSettings />
          </button>
        </div>
      </div>
      <div className="tabs" role="tablist" aria-label="Bölümler">
        {TABS.map((tb) => {
          const active = tab === tb.id;
          const color = theme[tb.colorKey];
          return (
            <button key={tb.id} type="button" role="tab" aria-selected={active} className={"tab" + (active ? " active" : "")}
              onClick={() => goTab(tb.id)}
              style={{ background: active ? color : "transparent", boxShadow: active ? "0 2px 6px " + tint(color, 0.35) : "none" }}>
              <span className="ico" aria-hidden="true">{tb.icon}</span>
              <span className="lab">{tb.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "panel" && (
        <>
          <div className="banner"><i style={{ background: theme.orange }} /><span>Kontrol Paneli</span></div>
          {showBackup && (
            <div className="backup-bar">
              Son yedekten bu yana 7 günden fazla geçti. Ayarlar’dan bir yedek alırsan kayıtların daha güvende olur.
              <div style={{ marginTop: 8 }}>
                <button type="button" className="small-btn" onClick={() => goTab("ayarlar")}>Yedek al</button>
              </div>
            </div>
          )}
          <div className="card ring-row" style={{ marginTop: 8 }}>
            <svg viewBox="0 0 120 120" width="112" height="112" role="img" aria-label={"Gün " + progressDay + " / 84"} style={{ flex: "none" }}>
              <circle cx="60" cy="60" r="50" fill="none" stroke={tint(theme.orange, 0.18)} strokeWidth="11" />
              <circle cx="60" cy="60" r="50" fill="none" stroke={theme.teal} strokeWidth="11" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 50} strokeDashoffset={2 * Math.PI * 50 * (1 - stats.total / TOTAL)} transform="rotate(-90 60 60)" />
              <text x="60" y="58" textAnchor="middle" fontSize="24" fontWeight="800" fill={theme.ink}>{progressDay}</text>
              <text x="60" y="76" textAnchor="middle" fontSize="12" fill={theme.inkSoft}>/ 84 gün</text>
            </svg>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: theme.inkSoft, letterSpacing: 0.5 }}>{panelDay === today && today >= 0 ? "BUGÜN" : longDate(panelDay).toLocaleUpperCase("tr-TR")} · {panelDay + 1}. GÜN · {weekOf(panelDay)}. HAFTA</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: accent(kindOf(panelDay)), marginTop: 2 }}>{KIND_NAME[kindOf(panelDay)]}</div>
              <div className="italic" style={{ fontSize: 13.5, marginTop: 4 }}>{focusOf(panelDay)}</div>
              <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>Halka: kaydedilen {stats.total} gün</div>
            </div>
          </div>
          <div className="stats">
            {statCard(<IconFlame size={20} />, String(stats.cur), "Güncel seri", theme.orange)}
            {statCard(<IconTrophy size={20} />, String(stats.longest), "En uzun seri", theme.gold)}
            {statCard(<IconStar size={20} />, lastScore !== null ? fmtScore(lastScore) : "–", lastScoreDay !== null ? "Son puan · " + shortDate(lastScoreDay) : "Son puan", theme.red)}
            {statCard(<IconChart size={20} />, avg7 !== null ? fmtScore(avg7) : "–", "Son 7 gün ortalaması", theme.blue)}
            {statCard(<IconPages size={20} />, String(stats.pages), "Okunan sayfa", theme.purple)}
            {statCard(<IconCheck size={20} />, panelMarked + " / " + panelTasks.length, logOf(panelDay) ? "Bugünün görevleri · kaydedildi" : "Bugünün görevleri · işaretlenen", theme.teal)}
          </div>
          <div className="stack" style={{ marginTop: 8 }}>
            <div className="card" style={{ padding: 12, borderLeft: "4px solid " + theme.purple }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: theme.purple, display: "flex", alignItems: "center", gap: 6 }}><IconBook size={16} /> BUGÜNÜN OKUMASI</div>
              <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>{panelReading.book ? panelReading.book.title : "Kendi seçtiğin kitap"}</div>
              <div style={{ fontSize: 14 }}>{panelReading.label}</div>
              {panelReading.book && <div style={{ fontSize: 13.5, marginTop: 3 }}><a href={panelReading.book.url} target="_blank" rel="noreferrer">Kitabı Gutenberg'de aç</a></div>}
            </div>
            <div className="card" style={{ padding: 12, borderLeft: "4px solid " + theme.gold }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: theme.gold, display: "flex", alignItems: "center", gap: 6 }}><IconScale size={16} /> SONRAKİ HAFTALIK KONTROL</div>
              <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>{nextCheck !== null ? longDate(nextCheck) + (nextCheck === today ? " · bugün" : "") : "Program tamamlandı"}</div>
              <div className="muted" style={{ fontSize: 13 }}>Tartı, maksimum şınav ve çekiş testi; sonuçları pazar günü uygulamaya yaz.</div>
            </div>
          </div>
          <button type="button" className="btn-primary" style={{ marginTop: 10 }}
            onClick={() => { if (today >= 0 && today < TOTAL) setSel(today); else if (today < 0) setSel(0); goTab("bugun"); }}>
            Bugünün görevlerine git →
          </button>
          <div className="italic muted" style={{ marginTop: 10, textAlign: "center", fontSize: 14, padding: "0 8px" }}>“{FOCUS[panelDay % FOCUS.length]}”</div>
        </>
      )}

      {tab === "bugun" && (
        <>
          <div className="banner"><i style={{ background: theme.orange }} /><span>{sel === today ? "Bugünün görevleri" : longDate(sel) + " görevleri"}</span></div>
          <div className="card" style={{ borderTop: "4px solid " + accent(selKind), marginTop: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, flexWrap: "wrap" }}>
              <div>
                <div className="muted" style={{ fontSize: 13, fontWeight: 700 }}>
                  {longDate(sel).toLocaleUpperCase("tr-TR")} · {sel + 1}. GÜN · {selWeek}. HAFTA{deload(selWeek) ? " · HAFİF HAFTA" : ""}
                </div>
                <div style={{ fontSize: 20, fontWeight: 800, color: accent(selKind) }}>{KIND_NAME[selKind]} · {KIND_TIME[selKind]}</div>
                {sel !== today && today >= 0 && today < TOTAL && (
                  <button type="button" className="small-btn" style={{ marginTop: 6 }} onClick={() => setSel(today)}>Bugüne dön</button>
                )}
                {today < 0 && sel === 0 && <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>Program yarın, 24 Aralık Perşembe başlıyor. İlk günün görevleri bunlar.</div>}
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button type="button" className="small-btn" onClick={() => setSel(Math.max(0, sel - 1))} disabled={sel === 0}>‹ Önceki</button>
                <button type="button" className="small-btn" onClick={() => setSel(Math.min(TOTAL - 1, sel + 1))} disabled={sel === TOTAL - 1}>Sonraki ›</button>
              </div>
            </div>
            {deload(selWeek) && <div className="muted" style={{ marginTop: 8, fontSize: 14 }}>Bu hafta hafif hafta: vücudun toparlansın. Yine de görevleri atlama.</div>}
            <div style={{ marginTop: 8, padding: "8px 12px", borderRadius: 10, borderLeft: "4px solid " + theme.orange, background: tint(theme.orange, theme.dark ? 0.16 : 0.1), fontSize: 14, fontStyle: "italic" }}>
              Günün odağı: {focusOf(sel)}
            </div>
            {selRecorded ? (
              <div style={{ marginTop: 8, padding: "8px 10px", borderRadius: 10, background: tint(theme.teal, theme.dark ? 0.16 : 0.1), fontSize: 13.5 }}>
                Bu gün kaydedildi. İşaretler ve notların aşağıda.
              </div>
            ) : (
              <div style={{ marginTop: 8, padding: "8px 10px", borderRadius: 10, background: tint(theme.gold, theme.dark ? 0.16 : 0.1), fontSize: 13.5 }}>
                İşaretlerin bu telefona hemen kaydedilir. Günü kapatınca puanın takvimde görünür. İşaretlenen: {markedCount} / {selTasks.length}
              </div>
            )}
            <div style={{ marginTop: 8 }}>
              {selTasks.map((tk) => {
                const head = tk.group !== lastGroup ? tk.group : null;
                lastGroup = tk.group;
                const mk = selMarks[tk.id];
                const gc = groupColor(tk.group, theme);
                return (
                  <div key={tk.id}>
                    {head && (
                      <div className="group-h" style={{ borderBottomColor: tint(gc, 0.45) }}>
                        <span style={{ width: 10, height: 10, borderRadius: 3, background: gc, display: "inline-block" }} />
                        <span>{head}</span>
                      </div>
                    )}
                    <div className="task">
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 15, fontWeight: 600, textDecoration: mk === "ok" ? "line-through" : "none", color: mk === "no" || (selRecorded && !mk) ? theme.red : theme.ink }}>{tk.name}</div>
                        {tk.dose && <div style={{ fontSize: 14, fontWeight: 700 }}>{tk.dose}</div>}
                        {tk.note && <div className="muted" style={{ fontSize: 12.5 }}>{tk.note}</div>}
                        {tk.rest && <div className="muted" style={{ fontSize: 12.5 }}>Dinlenme: {tk.rest}</div>}
                        {tk.cue && (
                          <details style={{ marginTop: 3 }}>
                            <summary style={{ fontSize: 12.5, color: theme.blue, fontWeight: 600 }}>Nasıl yapılır?</summary>
                            <div style={{ fontSize: 13, lineHeight: 1.45, marginTop: 3 }}>{tk.cue}</div>
                            {tk.id === "isinma" && (
                              <ol style={{ margin: "4px 0 0 18px", padding: 0, fontSize: 13, lineHeight: 1.5 }}>
                                {WARMUP_STEPS.map((s) => <li key={s}>{s}</li>)}
                              </ol>
                            )}
                          </details>
                        )}
                        {selRecorded && mk !== "ok" && (selReasons[tk.id] || selExt[tk.id]) && (
                          <div className="muted" style={{ fontSize: 13, marginTop: 2 }}>
                            {selReasons[tk.id] ? "Sebep: " + selReasons[tk.id] : ""}{selReasons[tk.id] && selExt[tk.id] ? " · " : ""}{selExt[tk.id] ? "elimde olmayan sebep" : ""}
                          </div>
                        )}
                        {tk.id === "okuma" && selReading.book && (
                          <div style={{ fontSize: 13.5, marginTop: 3 }}><a href={selReading.book.url} target="_blank" rel="noreferrer">Kitabı Gutenberg'de aç</a></div>
                        )}
                        {tk.id === "konu" && (
                          selRecorded ? (
                            selLog?.study ? <div style={{ fontSize: 14, marginTop: 4 }}><span className="muted">Konu: </span>{selLog.study}</div> : null
                          ) : (
                            <input className="field" style={{ marginTop: 6 }} type="text" value={selDraft.konu} placeholder="Örn. İngilizce kelimeler"
                              onChange={onText((v) => patchDraft(sel, (d) => ({ ...d, konu: v })))} />
                          )
                        )}
                      </div>
                      {markBtn(tk, "ok")}
                      {markBtn(tk, "no")}
                    </div>
                    {tk.id === "mobilite" && (
                      <details style={{ margin: "6px 0" }}>
                        <summary style={{ fontSize: 13.5, color: theme.teal, fontWeight: 600 }}>Mobilite hareketlerini göster</summary>
                        {MOBILITY.map((m) => (
                          <div key={m.name} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "5px 0", fontSize: 14 }}>
                            <div><div>{m.name}</div>{m.note && <div className="muted" style={{ fontSize: 12 }}>{m.note}</div>}</div>
                            <div style={{ fontWeight: 700, whiteSpace: "nowrap" }}>{m.dose}</div>
                          </div>
                        ))}
                      </details>
                    )}
                    {tk.id === "okuma" && (
                      selRecorded ? (
                        selLog && (selLog.book || typeof selLog.pageFrom === "number") ? (
                          <div style={{ fontSize: 14, margin: "6px 0" }}>
                            {selLog.book ? <span>{selLog.book}</span> : null}
                            {typeof selLog.pageFrom === "number" && typeof selLog.pageTo === "number" ? <span>{selLog.book ? " · " : ""}{selLog.pageFrom}–{selLog.pageTo}. sayfalar ({pagesOfLog(selLog)} sayfa)</span> : null}
                          </div>
                        ) : null
                      ) : (
                        <div style={{ display: "grid", gap: 8, margin: "8px 0" }}>
                          <div>
                            <label className="lbl">Kitap</label>
                            <input className="field" type="text" value={selDraft.kitap} placeholder={selReading.book ? selReading.book.title : "Okuduğun kitabın adı"}
                              onChange={onText((v) => patchDraft(sel, (d) => ({ ...d, kitap: v })))} />
                          </div>
                          <div>
                            <label className="lbl">Sayfa</label>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <input className="field" style={{ textAlign: "center" }} type="number" inputMode="numeric" value={selDraft.s1} placeholder="X"
                                onChange={onText((v) => patchDraft(sel, (d) => ({ ...d, s1: v })))} />
                              <span className="muted" style={{ fontSize: 14, whiteSpace: "nowrap" }}>'ten</span>
                              <input className="field" style={{ textAlign: "center" }} type="number" inputMode="numeric" value={selDraft.s2} placeholder="Y"
                                onChange={onText((v) => patchDraft(sel, (d) => ({ ...d, s2: v })))} />
                              <span className="muted" style={{ fontSize: 14, whiteSpace: "nowrap" }}>'ye</span>
                            </div>
                          </div>
                        </div>
                      )
                    )}
                    {tk.id === "pazar" && dateOf(sel).getUTCDay() === 0 && (
                      selRecorded ? (
                        (() => {
                          const b = store.body.find((x) => x.date === keyOf(sel));
                          return b ? (
                            <div style={{ fontSize: 14, margin: "8px 0" }}>
                              {typeof b.weight === "number" ? "Kilo: " + fmtNum(b.weight) + " kg" : ""}
                              {typeof b.pushupMax === "number" ? (typeof b.weight === "number" ? " · " : "") + "Maks. şınav: " + b.pushupMax : ""}
                              {typeof b.rowMax === "number" ? " · Maks. çekiş: " + b.rowMax : ""}
                            </div>
                          ) : null;
                        })()
                      ) : (
                        <div style={{ display: "grid", gap: 8, margin: "8px 0" }}>
                          <div>
                            <label className="lbl">Kilo (kg)</label>
                            <input className="field" type="text" inputMode="decimal" value={selDraft.weight} placeholder="Örn. 72,5"
                              onChange={onText((v) => patchDraft(sel, (d) => ({ ...d, weight: v })))} />
                          </div>
                          <div>
                            <label className="lbl">Maksimum şınav</label>
                            <input className="field" type="number" inputMode="numeric" value={selDraft.pushupMax}
                              onChange={onText((v) => patchDraft(sel, (d) => ({ ...d, pushupMax: v })))} />
                          </div>
                          <div>
                            <label className="lbl">Maksimum masa altı çekiş</label>
                            <input className="field" type="number" inputMode="numeric" value={selDraft.rowMax}
                              onChange={onText((v) => patchDraft(sel, (d) => ({ ...d, rowMax: v })))} />
                          </div>
                        </div>
                      )
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <details className="card" style={{ borderTop: "4px solid " + theme.blue, padding: 12, marginTop: 12 }}>
            <summary style={{ fontSize: 17, fontWeight: 800, gap: 8 }}><IconTimer size={18} /> Dinlenme ve devre sayaçları</summary>
            <div style={{ marginTop: 10 }}>
              <Timers color={theme.blue} ink={theme.ink} soft={theme.inkSoft} edge={theme.paperEdge} bg={theme.paper} />
            </div>
          </details>

          <div className="banner"><i style={{ background: theme.red }} /><span>{selRecorded ? "Günün sonucu" : "Günü kapat"}</span></div>
          <div className="card" id="gunu-kapat" style={{ borderTop: "4px solid " + (selRecorded ? theme.teal : theme.red), marginTop: 8 }}>
            {selRecorded && selLog ? (
              <div>
                <div style={{ textAlign: "center", padding: "8px 0" }}>
                  <div className="muted" style={{ fontSize: 13, fontWeight: 700 }}>{longDate(sel).toLocaleUpperCase("tr-TR")} · GÜNÜN PUANI</div>
                  <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.1, color: theme.orange }}>{fmtScore(recordedScore(selLog, sel) ?? 0)}<span style={{ fontSize: 22, color: theme.inkSoft }}> / 10</span></div>
                  <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>✓ {selScore.ok} · ✗ {selScore.no + selScore.unmarked}</div>
                  <div className="italic" style={{ fontSize: 15, marginTop: 8 }}>{selLog.comment ?? commentOf(recordedScore(selLog, sel) ?? 0)}</div>
                </div>
                {(selLog.gratitude || selLog.achievement || selLog.correction) && (
                  <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
                    {selLog.gratitude && <div><div className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Bugün neye şükrediyorum?</div><div>{selLog.gratitude}</div></div>}
                    {selLog.achievement && <div><div className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Bugün neyi başardım?</div><div>{selLog.achievement}</div></div>}
                    {selLog.correction && <div><div className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Hangi hatamı düzelttim / hangi yanlışı yapmadım?</div><div>{selLog.correction}</div></div>}
                  </div>
                )}
                {missed.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>Hayır dediğin görevler</div>
                    {missed.map((tk) => (
                      <div key={tk.id} style={{ fontSize: 14, padding: "5px 0", borderBottom: "1px solid " + theme.line }}>
                        <span style={{ color: theme.red, fontWeight: 700 }}>✗</span> {tk.name}
                        {selReasons[tk.id] ? <span className="muted"> · {selReasons[tk.id]}</span> : null}
                        {selExt[tk.id] ? <span className="muted"> · elimde olmayan sebep</span> : null}
                      </div>
                    ))}
                  </div>
                )}
                {unmarkedTasks.length > 0 && (
                  <div className="muted" style={{ marginTop: 8, fontSize: 13 }}>İşaretlenmeyen {unmarkedTasks.length} görev 0 sayıldı.</div>
                )}
                <button type="button" className="small-btn" style={{ marginTop: 12, width: "100%" }} onClick={reopenDay}>Bu günü yeniden düzenle</button>
              </div>
            ) : (
              <div>
                {missed.length > 0 ? (
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700 }}>Neden?</div>
                    <div className="muted" style={{ fontSize: 13, marginTop: 2 }}>Yalnızca ✗ işaretlediğin görevler için. İstersen kısaca yaz; sebep senin elinde değilse kutuyu işaretle.</div>
                    {missed.map((tk) => (
                      <div key={tk.id} className="fail-box">
                        <div style={{ fontSize: 14, fontWeight: 700, color: theme.red }}>✗ {tk.name}{tk.dose ? " · " + tk.dose : ""}</div>
                        <input className="field" style={{ marginTop: 6 }} type="text" value={selDraft.r[tk.id] ?? ""} placeholder="Neden?"
                          onChange={onText((v) => patchDraft(sel, (d) => ({ ...d, r: { ...d.r, [tk.id]: v } })))} />
                        <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, fontSize: 14, cursor: "pointer", minHeight: 44 }}>
                          <input type="checkbox" checked={!!selDraft.x[tk.id]} onChange={() => patchDraft(sel, (d) => ({ ...d, x: { ...d.x, [tk.id]: !d.x[tk.id] } }))} style={{ width: 20, height: 20 }} />
                          Elimde olmayan bir sebep (puanın yarısı sayılır)
                        </label>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: 15, fontWeight: 600 }}>Günü kapatmadan önce üç kısa notunu yaz.</div>
                )}
                {unmarkedTasks.length > 0 && (
                  <div className="muted" style={{ marginTop: 8, fontSize: 13 }}>İşaretlemediğin görevler 0 sayılır. Sebep sorulmaz.</div>
                )}

                <div className="reflect">
                  <div>
                    <label className="lbl" htmlFor="gratitude">Bugün neye şükrediyorum?</label>
                    <textarea id="gratitude" className="field" rows={2} value={selDraft.gratitude} onChange={onText((v) => patchDraft(sel, (d) => ({ ...d, gratitude: v })))} />
                  </div>
                  <div>
                    <label className="lbl" htmlFor="achievement">Bugün neyi başardım?</label>
                    <textarea id="achievement" className="field" rows={2} value={selDraft.achievement} onChange={onText((v) => patchDraft(sel, (d) => ({ ...d, achievement: v })))} />
                  </div>
                  <div>
                    <label className="lbl" htmlFor="correction">Hangi hatamı düzelttim / hangi yanlışı yapmadım?</label>
                    <textarea id="correction" className="field" rows={2} value={selDraft.correction} onChange={onText((v) => patchDraft(sel, (d) => ({ ...d, correction: v })))} />
                  </div>
                </div>
                {closeError && <div className="err">{closeError}</div>}
                <div className="muted" style={{ fontSize: 13, marginTop: 8 }}>Tahmini puan: {fmtScore(selScore.score)} / 10</div>
                <button type="button" className="btn-close" onClick={closeDay}>Günü kapat</button>
              </div>
            )}
            <details style={{ marginTop: 14 }}>
              <summary className="muted" style={{ fontSize: 13.5 }}>Puan nasıl hesaplanıyor?</summary>
              <div style={{ fontSize: 13.5, lineHeight: 1.5, marginTop: 6 }}>
                Her görevin bir ağırlığı var: antrenman görevlerinin toplamı %40 (kendi aralarında eşit bölünür), 05:00 kalkış %15, 22:00 yatış %15, okuma %15, çalışılan konu %10, mobilite %5.
                ✓ tam ağırlık kazandırır. ✗ ve işaretlenmemiş görev 0 alır; ✗ için "elimde olmayan bir sebep" varsa o görevin ağırlığının yarısını alırsın. Su, adım ve telafi puana katılmaz. Toplam 10 üzerinden, virgülden sonra bir basamakla gösterilir.
              </div>
            </details>
          </div>
        </>
      )}

      {tab === "takvim" && (
        <>
          <div className="banner"><i style={{ background: theme.teal }} /><span>Takvim · nerede olduğunu gör</span></div>
          <div className="card" style={{ marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 700 }}>
              <span>Gün {progressDay} / 84</span>
              <span className="muted" style={{ fontWeight: 600 }}>{stats.total} gün kaydedildi</span>
            </div>
            <div style={{ height: 12, borderRadius: 999, background: theme.dark ? "#1f1c17" : "#efe4cc", marginTop: 8, overflow: "hidden", position: "relative" }}>
              <div style={{ width: (stats.total / TOTAL) * 100 + "%", height: "100%", background: theme.good }} />
              {progressDay > 0 && <div style={{ position: "absolute", top: 0, bottom: 0, left: "calc(" + (progressDay / TOTAL) * 100 + "% - 2px)", width: 3, background: theme.todayRing }} />}
            </div>
            <div className="muted" style={{ fontSize: 12.5, marginTop: 6 }}>{progressText} Yeşil kısım kaydedilen günler, sarı çizgi bugün.</div>
          </div>
          <div className="muted" style={{ display: "flex", flexWrap: "wrap", gap: 12, fontSize: 13, marginBottom: 8 }}>
            <span><span style={{ color: theme.accentA }}>●</span> A · Sert tüm vücut (Pzt, Çar, Cum)</span>
            <span><span style={{ color: theme.accentB }}>●</span> B · Orta tüm vücut + yürüyüş (Sal, Per, Cmt)</span>
            <span><span style={{ color: theme.accentC }}>●</span> C · Hafif akış (Paz)</span>
            <span><span style={{ color: theme.marker }}>✕</span> Kaydedilen gün, altında puanı</span>
            <span><span style={{ display: "inline-block", width: 10, height: 10, border: "2.5px solid " + theme.todayRing, borderRadius: 3 }} /> Bugün</span>
          </div>
          <div className="card" style={{ padding: 10 }}>
            <div className="cal-grid" style={{ marginBottom: 4 }}>
              {COLS.map((wd) => (
                <div key={wd} className="muted" style={{ textAlign: "center", fontSize: 12, fontWeight: 700 }}>{WD_SHORT[wd]}</div>
              ))}
            </div>
            <div className="cal-grid">
              {rows.map((row, ri) =>
                row.map((i, ci) => {
                  if (i === null) return <div key={ri + "-" + ci} />;
                  const d = dateOf(i);
                  const k = kindOf(i);
                  const isToday = i === today;
                  const isSel = i === sel;
                  const isDone = stats.done[i];
                  const sc = recordedScore(logOf(i), i);
                  const showMonth = d.getUTCDate() === 1 || i === 0;
                  return (
                    <button key={ri + "-" + ci} type="button" className="cal-box"
                      onClick={() => { setSel(i); goTab("bugun"); }}
                      aria-label={longDate(i) + ", " + KIND_NAME[k] + (isDone ? ", kaydedildi" : "") + (typeof sc === "number" ? ", puan " + fmtScore(sc) : "")}
                      style={{
                        background: isDone ? (theme.dark ? "#3a332a" : "#f3ead6") : theme.fieldBg,
                        border: isToday ? "2.5px solid " + theme.todayRing : "1px solid " + theme.paperEdge,
                        boxShadow: isSel ? "inset 0 0 0 2px " + accent(k) : "none",
                      }}>
                      <span className="cal-bar" style={{ background: accent(k) }} />
                      <span style={{ fontSize: 14, fontWeight: isToday ? 800 : 600, lineHeight: 1 }}>{d.getUTCDate()}</span>
                      {showMonth && <span className="muted" style={{ fontSize: 9, lineHeight: 1.1 }}>{MONTHS[d.getUTCMonth()].slice(0, 3)}</span>}
                      {isToday && <span style={{ fontSize: 8.5, fontWeight: 800, color: theme.todayRing, lineHeight: 1.2 }}>BUGÜN</span>}
                      {isDone && typeof sc === "number" && (
                        <span style={{ position: "absolute", bottom: 2, left: 0, right: 0, textAlign: "center", fontSize: 11, fontWeight: 800 }}>{fmtScore(sc)}</span>
                      )}
                      {isDone && (
                        <svg viewBox="0 0 40 40" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
                          <path d="M7 8 L33 33" stroke={theme.marker} strokeWidth={3.5} strokeLinecap="round" opacity={0.75} />
                          <path d="M33 7 L8 33" stroke={theme.marker} strokeWidth={3.5} strokeLinecap="round" opacity={0.75} />
                        </svg>
                      )}
                    </button>
                  );
                }),
              )}
            </div>
          </div>
          <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>Bir kutuya dokun, o günün görevleri "Bugün" sekmesinde açılır.</div>

          <div className="banner"><i style={{ background: theme.gold }} /><span>Puan tablosu</span></div>
          {closedDays.length > 0 ? (
            <div className="card" style={{ padding: 10 }}>
              {avgScore !== null && <div style={{ fontSize: 14, marginBottom: 8 }}>Ortalama puan: <b>{fmtScore(Math.round(avgScore * 10) / 10)}</b> / 10 · {closedDays.length} gün kaydedildi</div>}
              <div className="muted" style={{ display: "grid", gridTemplateColumns: "58px 44px 52px 1fr", gap: 6, fontSize: 12, fontWeight: 700, paddingBottom: 4, borderBottom: "2px solid " + tint(theme.gold, 0.6) }}>
                <div>Tarih</div><div>Puan</div><div>✓ / ✗</div><div>Sebepler</div>
              </div>
              {closedDays.map((i) => {
                const log = logOf(i)!;
                const sc = scoreOf(i, marksFromLog(log), log.external ?? {});
                const tasks = tasksOf(i);
                const reasons = tasks
                  .filter((tk) => marksFromLog(log)[tk.id] !== "ok")
                  .map((tk) => {
                    const why = (log.reasons ?? {})[tk.id];
                    const ext = (log.external ?? {})[tk.id];
                    return tk.name + (why ? ": " + why : "") + (ext ? " (elimde değil)" : "");
                  });
                const s = recordedScore(log, i);
                return (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "58px 44px 52px 1fr", gap: 6, fontSize: 13.5, padding: "7px 0", borderBottom: "1px solid " + theme.line, cursor: "pointer" }}
                    onClick={() => { setSel(i); goTab("bugun"); }}>
                    <div style={{ fontWeight: 600 }}>{shortDate(i)}</div>
                    <div style={{ fontWeight: 800, color: s !== null && s >= 8 ? theme.teal : s !== null && s < 5 ? theme.red : theme.ink }}>{s !== null ? fmtScore(s) : "–"}</div>
                    <div>{sc.ok + " / " + (sc.no + sc.unmarked)}</div>
                    <div className="muted">{reasons.length ? reasons.join("; ") : "Hepsi tamam"}</div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="card muted" style={{ fontSize: 14 }}>Henüz kaydedilen gün yok. İlk gününü kapattığında puanın burada görünecek.</div>
          )}
        </>
      )}

      {tab === "program" && (
        <>
          <div className="banner"><i style={{ background: theme.orange }} /><span>Haftalık düzen</span></div>
          <div className="stack">
            {([["kalistenik", "Pazartesi · Çarşamba · Cuma", "Sert kuvvet: itiş, çekiş, squat/hamle, kalça, baldır, omuz, karın, bitiriş, kavrama, boyun."],
               ["yuruyus", "Salı · Perşembe · Cumartesi", "Orta şiddette tüm vücut, kısa kondisyon devresi ve tempolu yürüyüş (30 → 60 dk)."],
               ["dinlenme", "Pazar", "Hafif akış, mobilite, rahat yürüyüş ve haftalık kontrol (tartı + test)."]] as [Kind, string, string][]).map(([k, days, desc]) => (
              <div key={k} className="card" style={{ padding: 12, borderLeft: "5px solid " + accent(k) }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: accent(k) }}>{KIND_NAME[k]}</div>
                <div className="muted" style={{ fontSize: 13, fontWeight: 700 }}>{days} · {KIND_TIME[k]}</div>
                <div style={{ fontSize: 14, marginTop: 3 }}>{desc}</div>
              </div>
            ))}
            <div className="muted" style={{ fontSize: 13.5, padding: "0 4px" }}>Her gün 10 dk mobilite. 4. ve 8. haftalar hafif hafta. Sabah 05:00 kalkış, 22:00 yatış.</div>
          </div>

          <div className="banner"><i style={{ background: accent(progKindEff) }} /><span>{progWeek}. hafta hareketleri</span></div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
            {([["kalistenik", "A · Sert"], ["yuruyus", "B · Orta"], ["dinlenme", "C · Hafif"]] as [Kind, string][]).map(([k, lab]) => (
              <button key={k} type="button" onClick={() => setProgKind(k)}
                style={{ minHeight: 48, padding: "10px 4px", borderRadius: 12, cursor: "pointer", fontWeight: 800, fontSize: 14,
                  border: "2px solid " + accent(k), background: progKindEff === k ? accent(k) : "transparent", color: progKindEff === k ? "#fff" : accent(k) }}>{lab}</button>
            ))}
          </div>
          <div className="card" style={{ marginTop: 8, borderTop: "4px solid " + accent(progKindEff) }}>
            <div className="muted" style={{ fontSize: 13, fontWeight: 700 }}>{progWeek}. HAFTA{deload(progWeek) ? " · HAFİF HAFTA" : ""} · {KIND_NAME[progKindEff]}</div>
            {exercisesOf(progDayIndex).map((e) => (
              <div key={e.id} style={{ padding: "8px 0", borderBottom: "1px solid " + theme.line }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{e.name}</div>
                  <div style={{ fontSize: 14, fontWeight: 800, whiteSpace: "nowrap" }}>{e.dose}</div>
                </div>
                {e.rest && <div className="muted" style={{ fontSize: 12.5 }}>Dinlenme: {e.rest}</div>}
                <details style={{ marginTop: 2 }}>
                  <summary style={{ fontSize: 12.5, color: theme.blue, fontWeight: 600 }}>Nasıl yapılır?</summary>
                  <div style={{ fontSize: 13, lineHeight: 1.45, marginTop: 3 }}>{e.cue}</div>
                  {e.id === "isinma" && (
                    <ol style={{ margin: "4px 0 0 18px", padding: 0, fontSize: 13, lineHeight: 1.5 }}>
                      {WARMUP_STEPS.map((s) => <li key={s}>{s}</li>)}
                    </ol>
                  )}
                </details>
              </div>
            ))}
          </div>
          <details className="card" style={{ marginTop: 8, padding: 12 }}>
            <summary style={{ fontSize: 15, fontWeight: 800, gap: 8 }}><IconLeaf size={18} /> Günlük 10 dk mobilite</summary>
            {MOBILITY.map((m) => (
              <div key={m.name} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "5px 0", fontSize: 14 }}>
                <div><div>{m.name}</div>{m.note && <div className="muted" style={{ fontSize: 12 }}>{m.note}</div>}</div>
                <div style={{ fontWeight: 700, whiteSpace: "nowrap" }}>{m.dose}</div>
              </div>
            ))}
          </details>

          <div className="banner"><i style={{ background: theme.orange }} /><span>12 haftalık yol haritası</span></div>
          <div className="card">
            {ROADMAP.map((r) => (
              <div key={r.lead + r.title} className="row-item">
                <div className="lead">{r.lead}</div>
                <div className="title">{r.title}</div>
                <div className="detail">{r.detail}</div>
              </div>
            ))}
          </div>

          <div className="banner"><i style={{ background: theme.blue }} /><span>Hareket ipuçları</span></div>
          <div className="card">
            {MOVE_TIPS.map((r) => (
              <div key={r.title} className="row-item">
                <div className="lead">{r.lead}</div>
                <div className="title">{r.title}</div>
                <div className="detail">{r.detail}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === "ilerleme" && (
        <>
          <div className="banner"><i style={{ background: theme.teal }} /><span>İlerleme</span></div>
          <div className="stats">
            {statCard(<IconFlame size={20} />, String(stats.cur), "Güncel seri", theme.orange)}
            {statCard(<IconTrophy size={20} />, String(stats.longest), "En uzun seri", theme.gold)}
            {statCard(<IconCalendar size={20} />, stats.total + " / 84", "Kaydedilen gün", theme.teal)}
            {statCard(<IconPages size={20} />, String(stats.pages), "Okunan sayfa", theme.purple)}
          </div>
          {scorePts.length > 0 ? (
            <div className="card" style={{ marginTop: 10 }}>
              <MiniChart points={scorePts} color={theme.orange} label="Puan gidişatı (10 üzerinden)" xMax={TOTAL} yMin={0} yMax={10}
                xTicks={[{ x: 1, label: "1. gün" }, { x: 28, label: "28" }, { x: 56, label: "56" }, { x: 84, label: "84" }]}
                ink={theme.ink} inkSoft={theme.inkSoft} grid={theme.paperEdge} />
              {avgScore !== null && <div className="muted" style={{ fontSize: 13.5, marginTop: 4 }}>Genel ortalama: <b style={{ color: theme.ink }}>{fmtScore(Math.round(avgScore * 10) / 10)}</b> / 10</div>}
            </div>
          ) : (
            <div className="card muted" style={{ marginTop: 10, fontSize: 14 }}>Puan gidişatın ilk günün kaydedilince burada görünecek.</div>
          )}

          <div className="banner"><i style={{ background: theme.teal }} /><span>Gelişim</span></div>
          <p style={{ marginTop: 0 }}>Haftada bir kez, pazar sabahı aç karnına tartıl; şınav ve çekiş testini yap. Sonuçları o günün görevlerinde kaydet.</p>
          {store.body.length > 0 ? (
            <div className="card" style={{ overflowX: "auto" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr repeat(3, 1fr)", gap: 6, alignItems: "center" }}>
                <div className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Tarih</div>
                <div className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Kilo (kg)</div>
                <div className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Maks. şınav</div>
                <div className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Maks. çekiş</div>
                {[...store.body].sort((a, b) => (a.date < b.date ? -1 : 1)).map((b) => {
                  const idx = indexOfKey(b.date);
                  const cell: CSSProperties = { fontSize: 14, textAlign: "left", padding: "5px 0", borderBottom: "1px solid " + theme.line };
                  return [
                    <div key={"d" + b.date} style={{ ...cell, fontWeight: 600 }}>{idx >= 0 && idx < TOTAL ? shortDate(idx) + " · " + weekOf(idx) + ". hf" : b.date}</div>,
                    <div key={"w" + b.date} style={cell}>{typeof b.weight === "number" ? fmtNum(b.weight) : "–"}</div>,
                    <div key={"p" + b.date} style={cell}>{typeof b.pushupMax === "number" ? String(b.pushupMax) : "–"}</div>,
                    <div key={"r" + b.date} style={cell}>{typeof b.rowMax === "number" ? String(b.rowMax) : "–"}</div>,
                  ];
                })}
              </div>
            </div>
          ) : (
            <div className="card muted" style={{ fontSize: 14 }}>Henüz ölçüm kaydedilmedi. İlk tartı ve test sonuçların gelince burada görünecek.</div>
          )}
          {(weightPts.length > 0 || pushPts.length > 0 || rowPts.length > 0) && (
            <div className="card" style={{ marginTop: 10, display: "grid", gap: 18 }}>
              {weightPts.length > 0 && <MiniChart points={weightPts} color={theme.orange} label="Kilo (kg)" xMax={12} xTicks={WEEK_TICKS} ink={theme.ink} inkSoft={theme.inkSoft} grid={theme.paperEdge} />}
              {pushPts.length > 0 && <MiniChart points={pushPts} color={theme.teal} label="Maksimum şınav" xMax={12} xTicks={WEEK_TICKS} ink={theme.ink} inkSoft={theme.inkSoft} grid={theme.paperEdge} />}
              {rowPts.length > 0 && <MiniChart points={rowPts} color={theme.purple} label="Maksimum masa altı çekiş" xMax={12} xTicks={WEEK_TICKS} ink={theme.ink} inkSoft={theme.inkSoft} grid={theme.paperEdge} />}
            </div>
          )}
        </>
      )}

      {tab === "rehber" && (
        <>
          <div className="banner"><i style={{ background: theme.purple }} /><span>Okuma planın</span></div>
          <div className="card" style={{ borderTop: "4px solid " + theme.purple }}>
            <div style={{ fontSize: 13, color: theme.purple, fontWeight: 800 }}>1. KİTAP · 1–18. GÜNLER</div>
            <div style={{ fontSize: 20, fontWeight: 800, marginTop: 2 }}>{BOOKS[0].title}</div>
            <div style={{ fontSize: 15 }}>{BOOKS[0].author} · Türkçesi: {BOOKS[0].tr}</div>
            <div style={{ fontSize: 14.5, lineHeight: 1.5, marginTop: 8 }}>
              Hercule Poirot'nun ilk vakası. Zengin bir malikanede yaşlı bir kadın zehirlenerek ölür; herkesin bir sebebi ve bir sırrı vardır. İpuçları okurun önüne açıkça serilir, katili son açıklamadan önce kendin tahmin edebilirsin. Ölüler Konuşamaz gibi katili kendin çözmekten hoşlanıyorsan tam sana göre.
            </div>
            <div style={{ fontSize: 14.5, marginTop: 8 }}><a href={BOOKS[0].url} target="_blank" rel="noreferrer">Project Gutenberg'de ücretsiz oku</a></div>
            <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>
              Kitap İngilizce ve kamu malı; Gutenberg yasal ve ücretsiz bir kaynak. Ücretsiz, yasal bir Türkçe dijital baskı yok. İngilizce okurken yanına bir sözlük açmak işini kolaylaştırır, bu aynı zamanda iyi bir İngilizce çalışması olur. Türkçe basılı baskısı "Styles'taki Esrarengiz Vaka" adıyla aranabilir.
            </div>
            <div style={{ marginTop: 14, fontSize: 13, color: theme.purple, fontWeight: 800 }}>SONRAKİ KİTAPLAR</div>
            <div style={{ fontSize: 14.5, marginTop: 4 }}>
              <div style={{ padding: "6px 0" }}><b>19–41. günler:</b> {BOOKS[1].title} · {BOOKS[1].author} ({BOOKS[1].tr}). Klasik kilitli oda gizemi. <a href={BOOKS[1].url} target="_blank" rel="noreferrer">Gutenberg'de aç</a></div>
              <div style={{ padding: "6px 0" }}><b>42–55. günler:</b> {BOOKS[2].title} · {BOOKS[2].author} ({BOOKS[2].tr}). Sherlock Holmes'un ilk romanı. <a href={BOOKS[2].url} target="_blank" rel="noreferrer">Gutenberg'de aç</a></div>
              <div style={{ padding: "6px 0" }}><b>56–84. günler:</b> Kendi seçtiğin kitap.</div>
            </div>
            <div className="muted" style={{ marginTop: 8, fontSize: 13.5 }}>Günde yaklaşık bir bölüm (uzun bölümler ikiye bölündü). Bugünün okuma görevi: <b style={{ color: theme.ink }}>{readingOf(today >= 0 && today < TOTAL ? today : sel).book ? readingOf(today >= 0 && today < TOTAL ? today : sel).book!.title + " · " : ""}{readingOf(today >= 0 && today < TOTAL ? today : sel).label}</b></div>
          </div>

          <div className="banner"><i style={{ background: theme.gold }} /><span>Kurallar ve düzen</span></div>
          <div className="card" style={{ borderTop: "4px solid " + theme.gold }}>
            {RULES.map((r) => (
              <div key={r.title} className="row-item">
                <div className="lead">{r.lead}</div>
                <div className="title">{r.title}</div>
                <div className="detail">{r.detail}</div>
              </div>
            ))}
            <div style={{ marginTop: 14, fontSize: 15, fontWeight: 800 }}>Buğdaysız tabak rehberi</div>
            <div className="plate">
              <div style={{ width: "50%", background: theme.teal }}>½ sebze</div>
              <div style={{ width: "25%", background: theme.red }}>¼ protein</div>
              <div style={{ width: "25%", background: theme.gold }}>¼ tahıl</div>
            </div>
            <div style={{ fontSize: 13.5, lineHeight: 1.5, marginTop: 8 }}>
              <div><b>½ tabak sebze:</b> salata, yeşillik, pişmiş sebze.</div>
              <div><b>¼ tabak protein:</b> yumurta, tavuk, balık, et, yoğurt, peynir, mercimek, nohut, kuru fasulye.</div>
              <div><b>¼ tabak buğdaysız karbonhidrat:</b> pirinç, patates, mısır, karabuğday, buğdaysız olduğu yazan yulaf.</div>
              <div className="muted" style={{ marginTop: 4 }}>Buğday alerjin var. Ekmek, makarna, bulgur ve börek gibi buğday ürünlerinden uzak dur. Porsiyonları biraz küçük tut, gün boyu su iç.</div>
            </div>
          </div>

          <div className="banner"><i style={{ background: theme.teal }} /><span>Buğdaysız beslenme notları</span></div>
          <div className="card" style={{ borderLeft: "4px solid " + theme.red }}>
            <b>Buğday ve buğday ürünlerinden uzak dur.</b>
            <div style={{ marginTop: 6, fontSize: 14.5 }}>Ekmek, makarna, bulgur, irmik, börek, çoğu bisküvi ve hazır sos gibi ürünlerde buğday olabilir; paketlerin içindekiler kısmına bak.</div>
          </div>
          <div className="card" style={{ marginTop: 8 }}>
            {FOOD_NOTES.map((r) => (
              <div key={r.title} className="row-item">
                <div className="lead">{r.lead}</div>
                <div className="title">{r.title}</div>
                <div className="detail">{r.detail}</div>
              </div>
            ))}
          </div>

          <div className="banner"><i style={{ background: theme.teal }} /><span>Renkler ne anlatıyor?</span></div>
          <div className="card" style={{ display: "grid", gap: 6, fontSize: 14 }}>
            <div><span style={{ color: theme.accentA }}>●</span> A · Sert tüm vücut (Pzt, Çar, Cum)</div>
            <div><span style={{ color: theme.accentB }}>●</span> B · Orta tüm vücut + yürüyüş (Sal, Per, Cmt)</div>
            <div><span style={{ color: theme.accentC }}>●</span> C · Hafif akış (Paz)</div>
            <div><span style={{ color: theme.marker }}>✕</span> Kaydedilen gün, altında puanı</div>
            <div><span style={{ display: "inline-block", width: 10, height: 10, border: "2.5px solid " + theme.todayRing, borderRadius: 3 }} /> Bugün</div>
            <div><span style={{ color: theme.teal, fontWeight: 800 }}>✓</span> Yaptım · <span style={{ color: theme.red, fontWeight: 800 }}>✗</span> Yapamadım</div>
          </div>
        </>
      )}

      {tab === "ayarlar" && (
        <>
          <div className="banner"><i style={{ background: theme.orange }} /><span>Ayarlar</span></div>
          <div className="card">
            <div style={{ fontWeight: 800, marginBottom: 8 }}>Tema</div>
            <div className="theme-grid">
              {THEMES.map((th) => (
                <button key={th.id} type="button" className={"theme-opt" + (store.settings.theme === th.id ? " on" : "")}
                  onClick={() => { persist({ ...store, settings: { ...store.settings, theme: th.id } }); applyTheme(th.id); }}>
                  {th.name}
                </button>
              ))}
            </div>
          </div>
          <div className="card" style={{ marginTop: 8 }}>
            <div style={{ fontWeight: 800 }}>Yedek</div>
            <p className="muted" style={{ fontSize: 14 }}>Kayıtların yalnızca bu telefonda durur. Ara sıra bir yedek dosyası indirmen iyi olur.</p>
            <div className="muted" style={{ fontSize: 13, marginBottom: 8 }}>
              Son yedek: {store.settings.lastBackupAt ? store.settings.lastBackupAt.slice(0, 10) : "henüz yok"}
            </div>
            <button type="button" className="btn" style={{ width: "100%" }} onClick={() => {
              downloadBackup(store);
              persist({ ...store, settings: { ...store.settings, lastBackupAt: new Date().toISOString() } });
            }}>Yedeği indir</button>
            <button type="button" className="btn" style={{ width: "100%", marginTop: 8 }} onClick={() => {
              void copyBackup(store).then((ok) => {
                setCopied(ok);
                if (ok) persist({ ...store, settings: { ...store.settings, lastBackupAt: new Date().toISOString() } });
              });
            }}>{copied ? "Panoya kopyalandı ✓" : "Yedeği panoya kopyala"}</button>
          </div>
          <div className="card" style={{ marginTop: 8 }}>
            <div style={{ fontWeight: 800 }}>Yedekten geri yükle</div>
            <p className="muted" style={{ fontSize: 14 }}>Birleştir: mevcut günlerin kalır, yedekteki yeni kayıtlar eklenir. Değiştir: telefondaki kayıtların yedekle değişir.</p>
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <button type="button" className="small-btn" style={{ flex: 1, outline: importMode === "merge" ? "2px solid " + theme.orange : "none" }} onClick={() => setImportMode("merge")}>Birleştir</button>
              <button type="button" className="small-btn" style={{ flex: 1, outline: importMode === "replace" ? "2px solid " + theme.orange : "none" }} onClick={() => setImportMode("replace")}>Değiştir</button>
            </div>
            <input ref={fileRef} type="file" accept="application/json,.json" hidden
              onChange={(e) => { const f = e.target.files?.[0]; if (f) void applyImport(f); e.target.value = ""; }} />
            <button type="button" className="btn" style={{ width: "100%" }} onClick={() => fileRef.current?.click()}>Yedek dosyası seç</button>
            {importMsg && <div style={{ marginTop: 8, fontSize: 14 }}>{importMsg}</div>}
          </div>
          <div className="card muted" style={{ marginTop: 8, fontSize: 13 }}>
            Sürüm {typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "1.1.0"} · Veriler bu cihazda saklanır. Hesap yok, sunucu yok.
          </div>
        </>
      )}

      <p className="muted" style={{ fontSize: 12, marginTop: 18, textAlign: "center" }}>Kerim için hazırlandı. Genel bir antrenman planıdır, tıbbi tavsiye değildir.</p>
    </div>
  );
}
