export type TaskStatus = "done" | "x";
export type Mark = "ok" | "no";
export type Kind = "kalistenik" | "yuruyus" | "dinlenme";
export type Cat = "wake" | "work" | "mob" | "read" | "study" | "bed" | "habit" | "makeup";

export type DayLog = {
  tasks: Record<string, TaskStatus>;
  reasons?: Record<string, string>;
  external?: Record<string, boolean>;
  study?: string;
  book?: string;
  pageFrom?: number;
  pageTo?: number;
  score?: number;
  comment?: string;
  gratitude?: string;
  achievement?: string;
  correction?: string;
  closedAt?: string;
};

export type BodyEntry = { date: string; weight?: number; pushupMax?: number; rowMax?: number };

export type Draft = {
  m: Record<string, Mark>;
  r: Record<string, string>;
  x: Record<string, boolean>;
  konu: string;
  kitap: string;
  s1: string;
  s2: string;
  gratitude: string;
  achievement: string;
  correction: string;
  weight: string;
  pushupMax: string;
  rowMax: string;
};

export const emptyDraft = (): Draft => ({
  m: {},
  r: {},
  x: {},
  konu: "",
  kitap: "",
  s1: "",
  s2: "",
  gratitude: "",
  achievement: "",
  correction: "",
  weight: "",
  pushupMax: "",
  rowMax: "",
});

export const START = Date.UTC(2026, 11, 24);
export const TOTAL = 84;
export const DAY = 86400000;
export const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
export const WD_LONG = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
export const WD_SHORT = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
export const COLS = [1, 2, 3, 4, 5, 6, 0];

export function dateOf(i: number): Date {
  return new Date(START + i * DAY);
}
export function keyOf(i: number): string {
  const d = dateOf(i);
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return d.getUTCFullYear() + "-" + m + "-" + dd;
}
export function shortDate(i: number): string {
  const d = dateOf(i);
  return d.getUTCDate() + " " + MONTHS[d.getUTCMonth()].slice(0, 3);
}
export function longDate(i: number): string {
  const d = dateOf(i);
  return d.getUTCDate() + " " + MONTHS[d.getUTCMonth()] + " " + WD_LONG[d.getUTCDay()];
}
export function weekOf(i: number): number {
  return Math.floor(i / 7) + 1;
}
export function todayIndex(now = new Date()): number {
  const t = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((t - START) / DAY);
}
export function indexOfKey(key: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) return -1;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Math.round((t - START) / DAY);
}
export function pagesOfLog(log: DayLog | undefined): number {
  if (!log || typeof log.pageFrom !== "number" || typeof log.pageTo !== "number" || log.pageTo < log.pageFrom) return 0;
  return log.pageTo - log.pageFrom + 1;
}
export function fmtNum(v: number): string {
  return (Math.round(v * 10) / 10).toString().replace(".", ",");
}
export function fmtScore(v: number): string {
  return v.toFixed(1).replace(".", ",");
}
export function marksFromLog(log: DayLog): Record<string, Mark> {
  const out: Record<string, Mark> = {};
  for (const k of Object.keys(log.tasks ?? {})) out[k] = log.tasks[k] === "done" ? "ok" : "no";
  return out;
}

export function kindOf(i: number): Kind {
  const wd = dateOf(i).getUTCDay();
  if (wd === 1 || wd === 3 || wd === 5) return "kalistenik";
  if (wd === 0) return "dinlenme";
  return "yuruyus";
}
export const KIND_NAME: Record<Kind, string> = {
  kalistenik: "A · Sert tüm vücut",
  yuruyus: "B · Orta tüm vücut + yürüyüş",
  dinlenme: "C · Hafif akış",
};
export const KIND_TIME: Record<Kind, string> = {
  kalistenik: "45–50 dk",
  yuruyus: "antrenman 25–30 dk + yürüyüş",
  dinlenme: "35–40 dk",
};

export type Move = { name: string; dose: string; note?: string };
export const deload = (w: number) => w === 4 || w === 8;
export const phaseOf = (w: number): number => (w <= 4 ? 0 : w <= 8 ? 1 : 2);
const SETS_A = [3, 3, 4, 2, 3, 4, 4, 2, 4, 4, 4, 3];
const SETS_B = [3, 3, 3, 2, 3, 3, 3, 2, 3, 3, 4, 3];
const WALK = [30, 35, 40, 30, 45, 50, 55, 35, 60, 60, 60, 45];

export type Ex = { id: string; name: string; dose: string; rest?: string; cue: string; group: string };

export const CUE = {
  isinma: "Sırayla: 1) yerinde tempolu yürüyüş ya da hafif koşu 2 dk, 2) kol çevirme öne ve arkaya 10'ar, 3) jumping jack 30 sn, 4) vücut ağırlığıyla squat 10, 5) dünyanın en iyi esnemesi her taraf 5, 6) kedi–deve 8, 7) kalça köprüsü 10. Sonunda nabzın hafif yükselsin, eklemlerin ısınsın.",
  sinav: "Eller omuz genişliğinde, vücut baştan topuğa tek çizgi. Göğsünü yere bir yumruk kalana kadar indir, dirsekler gövdeye yaklaşık 45 derece. İtişte kürek kemiklerin doğal hareket etsin.",
  darSinav: "Eller omuzdan biraz daha dar. Dirsekler gövdeye yakın kalsın; kol arkası ve iç göğüs daha çok çalışır.",
  elmas: "Başparmak ve işaret parmakların yerde elmas şekli yapsın, eller göğüs altında. Dirsekler geriye doğru kapalı insin. Zorsa dizler yerde yap.",
  yuksek: "Ayaklarını sağlam bir sandalye ya da koltuğa koy, eller yerde. Kalçan düşmesin, göğsünü yere yaklaştır. Üst göğüs ve omuz daha çok çalışır.",
  pike: "Kalçanı yukarı kaldır, vücudun ters V olsun. Başını ellerinin arasına, yere doğru indir, sonra iterek kalk. Omuzları çalıştırır.",
  dizustu: "Dizler yerde, kalçadan dize tek çizgi. Göğsünü yere yaklaştır, tam açıyla it. Form bozulmadan yap.",
  genis: "Eller omuzdan biraz geniş, dirsekler yana değil geriye doğru açılsın. Göğsü daha çok çalıştırır.",
  tempo: "Aşağı 3 saniyede in, aşağıda 1 saniye bekle, güçlüce it. Aynı tekrar sayısıyla daha zor olur.",
  masa: "Sağlam bir masanın altına sırtüstü uzan, kenarı göğüs hizasında iki elinle tut. Topuklarından destek al, vücudun düz, göğsünü masaya çek, kürek kemiklerini sık. Yavaşça in.",
  masaAyak: "Masa altı çekişin aynısı, ama topukların bir sandalyede. Gövde yere paralel olur, daha zorlaşır.",
  havlu: "Sağlam ve kilitli bir kapının üstünden kalın bir havlu geçir, iki ucunu tut. Ayakların kapıya yakın, geriye yaslan ve kendini kapıya doğru çek. Başlamadan kapıyı ve kilidi kontrol et; kapı açılabiliyorsa yapma.",
  squat: "Ayaklar omuz genişliğinde, ayak uçları hafif dışa. Kalçanı geriye ve aşağı indir, dizler ayak ucu yönünde. Topuklar yerde, göğüs dik; rahat indiğin kadar in.",
  tempoSquat: "3 saniyede in, aşağıda 1 saniye bekle, güçlüce kalk.",
  split: "Uzun bir adım at, arka topuk havada. İki diz 90 dereceye gelene kadar dik aşağı in, ön topuktan güç alarak kalk. Sonra bacak değiştir ya da önce bir bacağı bitir.",
  bulgar: "Arka ayağının üstünü arkandaki sandalyeye koy. Ön bacağınla dik aşağı in, diz ayak ucunu geçmesin. Dengeni kaybedersen bir yere tutun.",
  hamle: "Ayakta dur, bir bacağını geriye doğru adım at, iki diz 90 dereceye gelene kadar in. Ön topuktan güç alıp başlangıca dön, sonra bacak değiştir.",
  yanHamle: "Yana geniş bir adım at, o bacağın kalçasını geriye göndererek dizini bük, diğer bacak düz kalsın. İçe dönen bacakla geri it.",
  tabanca: "Bir sandalyenin önünde dur, bir bacağını öne uzat. Sandalyeye yavaşça otur ve tek bacakla kalk. Zorlaşınca sandalyeye dokunmadan yap.",
  kopru: "Sırtüstü yat, dizler bükülü, ayaklar kalçaya yakın. Topuklarından iterek kalçanı kaldır, yukarıda kalçanı 1 saniye sık, yavaşça in. Belini aşırı çukurlaştırma.",
  tekKopru: "Kalça köprüsü pozisyonunda bir bacağını düz uzat, diğer topuktan iterek kalçanı kaldır. Kalçan yana düşmesin.",
  hipThrust: "Sırtının üst kısmını koltuğa daya, ayaklar yerde. Kalçanı kaldır, yukarıda kalçanı sık ve diz–kalça–omuz aynı hizada olsun.",
  tekHipThrust: "Hip thrust'ı tek bacakla yap, diğer bacak havada. Kalçan düz kalsın.",
  kalf: "Bir basamağın kenarında ya da düz yerde, parmak uçlarına yüksel, yukarıda 1 saniye sık, topuklarını yavaşça indir. Dengeni korumak için duvara dokunabilirsin.",
  tekKalf: "Tek ayak üstünde parmak ucuna yüksel, yavaşça in. Diğer ayak yerden hafif kalkık.",
  ytw: "Yüzüstü yat, alın yerde ya da hafif kalkık. Kollarını önce Y, sonra T, sonra W şeklinde kaldır, kürek kemiklerini sık, 1 saniye tut ve indir. Her şekil bir tekrar sayılır; başparmak yukarı baksın.",
  band: "Kürek kemiklerini sık, kolların yana açıkken dirseklerini geriye çek; havlu ya da direnç bandı varsa iki ucundan tutup göğüs hizasında yana aç. Yoksa kollar yana açık, başparmaklar yukarı, küçük daireler çiz.",
  deadbug: "Sırtüstü yat, kollar tavana, dizler 90 derece havada. Belini yere yapıştır; karşı kol ve bacağı yavaşça uzat, geri getir, taraf değiştir.",
  pallof: "Yan yat, alt kolunla desteklen, üstteki elini göğsünden öne doğru uzat ve geri çek; gövden dönmesin. Ya da yan plankta üst elini göğsüne çekip ileri uzat.",
  kus: "Eller ve dizler üstünde dur. Karşı kol ve bacağı aynı anda uzat, bel çukurlaşmasın, 1 saniye tut ve değiştir.",
  plank: "Dirsekler omuz altında, vücut tek çizgi. Kalçanı düşürme, karnını ve kalçanı sık, nefes almaya devam et.",
  yanPlank: "Dirsek omuz altında, yan yat, kalçanı kaldır; vücut tek çizgi. Bel çevresini çalıştırır.",
  hollow: "Sırtüstü yat, belini yere yapıştır, omuzlarını ve bacaklarını yerden biraz kaldır, kollar başının üstünde. Bel yerden kalkarsa bacakları daha yukarıda tut.",
  bacakKaldir: "Sırtüstü yat, eller kalçanın yanında. Bacaklarını düz olarak yukarı kaldır, belini yerden ayırmadan yavaşça indir. Zorsa dizleri bükük yap.",
  tirmanis: "Şınav pozisyonunda dizlerini sırayla göğsüne çek, kalçan yukarı kalkmasın. Tempolu ama kontrollü.",
  russian: "Otur, gövdeni biraz geriye yatır, ayaklar yerde ya da havada. Ellerini birleştirip gövdeni sağa ve sola döndür. Sırtını yuvarlama.",
  burpee: "Çömel, ellerini yere koy, ayaklarını geriye atıp şınav pozisyonuna gel, geri çek ve zıplayarak kalk. Zorsa zıplamadan ve şınavsız yap.",
  jj: "Zıplayarak ayaklarını yana aç ve kollarını başının üstünde birleştir, sonra geri dön. Tempolu.",
  squatJump: "Squat'a in, yukarı doğru zıpla, yumuşak ve dizlerini hafif bükerek in. Dizlerin ağrırsa zıplamadan hızlı squat yap.",
  yuksekDiz: "Yerinde koşarken dizlerini kalça hizasına kadar kaldır, kollarını koşar gibi salla.",
  tersMekik: "Yüzüstü yat, kollar öne uzanmış. Göğsünü ve kollarını yerden biraz kaldır, kürek kemiklerini sık, 1 saniye tut, yavaşça in.",
  superman: "Yüzüstü yat, kollar önde. Kollarını ve bacaklarını aynı anda yerden kaldır, 1–2 saniye tut, yavaşça indir.",
  duvar: "Sırtın, kalçan ve başın duvara değsin, ayakların biraz önde. Kollarını W şeklinde duvara yasla, başının üstüne doğru kaydır ve geri indir. Bel çukurlaşmasın.",
  havluAsil: "Sağlam, kilitli bir kapının üstünden havlu geçir, iki ucunu tut, ayakların yerde kalacak şekilde geriye yaslan ve kollarını düz tutarak asıl. Kapı açılabiliyorsa yapma.",
  havluCekisAyakta: "Ayakta, havlunun iki ucunu tut, havluyu iki yana doğru çekerek ger ve 5 saniye sık. Ön kol ve kavrama çalışır.",
  boyun: "Dik otur ya da ayakta dur. Çeneni geriye, boğazına doğru çek (çift çene gibi), 3 saniye tut, bırak. Başını yukarı kaldırma.",
  akis: "Yavaş ve nefesle yap: 1) ayakta kollarla büyük daireler, 2) squat'a in, ellerini yere koy, 3) şınav pozisyonuna geç, 4) kalçanı yukarı kaldır (ters V), 5) dizlerini yere koy, kedi–deve, 6) dünyanın en iyi esnemesi, 7) ayağa kalk. 1 tur yaklaşık 1 dakika.",
  mobilite: "Aşağıdaki mobilite listesini sırayla, yavaş ve ağrı sınırına gelmeden yap. Tutulma olan bölgede biraz daha uzun kal.",
  su: "Gün boyunca yaklaşık 2,5–3 litre su iç. Sabah kalkınca bir bardak, antrenmandan önce ve sonra birer bardak. İdrar rengin açık sarıysa yeterli içiyorsun demektir.",
  adim: "Gün içinde adımlarını telefonundaki adımsayar ya da sağlık uygulamasından takip et. Yürüyüşler ve kısa molalar sayılır.",
  telafi: "Sabah yapamadıysan atlamak yok: seansı en geç 12:00'ye kadar yap. Geç kaldığın için telafi olarak +10 dk tempolu yürüyüş ya da 50 squat ekle ve akşam notuna 'geç yaptım' diye yaz.",
  pazar: "Sabah aç karnına, tuvaletten sonra tartıl. Isındıktan sonra form bozulana kadar maksimum şınav ve maksimum masa altı çekiş yap. Üç sonucu aşağıdaki haftalık kontrol alanına yaz.",
};

export function aDay(w: number): Ex[] {
  const k = w - 1, p = phaseOf(w), s = SETS_A[k], dl = deload(w);
  const S = s + " × ";
  const out: Ex[] = [];
  out.push({ id: "isinma", name: "Isınma", dose: "6 dk", cue: CUE.isinma, group: "A · Isınma" });
  const push = p === 0
    ? { name: w === 3 ? "Şınav, son tekrarlarda 2 sn iniş" : "Şınav", dose: S + ["8–10", "10–12", "12", "10"][k], cue: CUE.sinav }
    : p === 1
      ? { name: w === 7 ? "Elmas şınav" : "Dar şınav (eller omuzdan biraz dar)", dose: S + (w === 7 ? "6–8" : "8–10"), cue: w === 7 ? CUE.elmas : CUE.darSinav }
      : { name: w === 12 ? "Ayaklar yüksekte şınav + pike şınav" : "Ayaklar yüksekte şınav", dose: S + (w === 12 ? "8 + 6" : ["8–10", "8–10", "10", "8"][k - 8]), cue: w === 12 ? CUE.yuksek + " " + CUE.pike : CUE.yuksek };
  out.push({ id: "itis", ...push, rest: "90 sn", group: "A · İtiş" });
  const pull = p === 0
    ? { name: w === 3 ? "Masa altı çekiş, 3 sn iniş" : "Masa altı çekiş", dose: S + ["6–8", "8–10", "8", "6"][k], cue: CUE.masa }
    : p === 1
      ? { name: w === 7 ? "Ayaklar sandalyede masa altı çekiş, 3 sn iniş" : "Ayaklar sandalyede masa altı çekiş", dose: S + ["6–8", "8–10", "6–8", "6"][k - 4], cue: CUE.masaAyak }
      : { name: w === 10 ? "Havlu ile kapı çekişi, 3 sn iniş" : "Havlu ile kapı çekişi", dose: S + ["8–10", "8", "8–10", "10"][k - 8], cue: CUE.havlu };
  out.push({ id: "cekis", ...pull, rest: "90 sn", group: "A · Çekiş" });
  const leg = p === 0
    ? { name: w === 3 ? "Squat, 3 sn iniş" : "Squat", dose: S + ["15", "15–18", "15", "12"][k], cue: w === 3 ? CUE.tempoSquat : CUE.squat }
    : p === 1
      ? w <= 6 ? { name: "Split squat (makas duruşu)", dose: S + (w === 5 ? "her bacak 8" : "her bacak 10"), cue: CUE.split }
        : { name: "Bulgar split squat (arka ayak sandalyede)", dose: S + (w === 7 ? "her bacak 8" : "her bacak 6"), cue: CUE.bulgar }
      : w <= 10 ? { name: "Bulgar split squat (arka ayak sandalyede)", dose: S + "her bacak 10", cue: CUE.bulgar }
        : { name: "Destekli tabanca squat (sandalyeye otur-kalk)", dose: S + "her bacak 5–6", cue: CUE.tabanca };
  out.push({ id: "bacak", ...leg, rest: "90 sn", group: "A · Bacak" });
  const hinge = p === 0
    ? { name: "Kalça köprüsü", dose: S + ["15", "18", "20", "12"][k], cue: CUE.kopru }
    : p === 1
      ? { name: "Tek bacak kalça köprüsü", dose: S + "her bacak " + (dl ? "6" : "10"), cue: CUE.tekKopru }
      : w <= 10 ? { name: "Hip thrust (sırt koltukta)", dose: S + "12–15", cue: CUE.hipThrust }
        : { name: "Tek bacak hip thrust", dose: S + "her bacak 8", cue: CUE.tekHipThrust };
  out.push({ id: "kalca", ...hinge, rest: "60 sn", group: "A · Kalça (hinge)" });
  out.push({ id: "kalf", name: p === 2 ? "Tek ayak baldır kaldırma" : "Baldır kaldırma (parmak ucuna yükselme)", dose: S + (p === 0 ? "15–20" : p === 1 ? "20" : "her ayak 12"), rest: "45 sn", cue: p === 2 ? CUE.tekKalf : CUE.kalf, group: "A · Baldır" });
  out.push({ id: "omuz", name: "Yüzüstü Y-T-W", dose: (dl ? 2 : 3) + " × her şekil " + (p === 0 ? "6" : "8"), rest: "45 sn", cue: CUE.ytw, group: "A · Omuz ve arka omuz" });
  out.push({ id: "karin", name: p === 0 ? "Dead bug" : p === 1 ? "Pallof press benzeri (yan yatışta uzanma)" : "Bird dog (kuş–köpek)", dose: (dl ? 2 : 3) + " × " + (p === 0 ? "her taraf 8" : p === 1 ? "her taraf 10" : "her taraf 10, 2 sn tut"), rest: "30–45 sn", cue: p === 0 ? CUE.deadbug : p === 1 ? CUE.pallof : CUE.kus, group: "A · Karın · dönmeye direnç" });
  out.push({ id: "bitiris", name: p === 0 ? "Plank" : p === 1 ? "Hollow hold (çukur tutuş)" : "Plank + yan plank", dose: (dl ? 2 : 3) + " × " + (p === 0 ? ["30 sn", "35 sn", "40 sn", "25 sn"][k] : p === 1 ? "25–30 sn" : "40 sn + her taraf 25 sn"), rest: "30–45 sn", cue: p === 1 ? CUE.hollow : CUE.plank, group: "A · Bitiriş" });
  out.push(p === 2
    ? { id: "kavrama", name: "Havlu asılma (ayaklar yerde, kapıda)", dose: "3 × 20–30 sn", rest: "45 sn", cue: CUE.havluAsil, group: "A · Kavrama" }
    : { id: "kavrama", name: "Havlu sıkma (izometrik)", dose: "3 × 20 sn", rest: "30 sn", cue: CUE.havluCekisAyakta, group: "A · Kavrama" });
  out.push({ id: "boyun", name: "Çene geri çekme (postür)", dose: "2 × 10, 3 sn tut", cue: CUE.boyun, group: "A · Boyun ve postür" });
  return out;
}

export function bDay(w: number): Ex[] {
  const k = w - 1, p = phaseOf(w), s = SETS_B[k], dl = deload(w);
  const S = s + " × ";
  const out: Ex[] = [];
  out.push({ id: "isinma", name: "Isınma", dose: "5 dk", cue: CUE.isinma, group: "B · Isınma" });
  const push = p === 0
    ? { name: "Dizüstü şınav (kontrollü)", dose: S + "10–12", cue: CUE.dizustu }
    : p === 1
      ? { name: "Geniş şınav", dose: S + (dl ? "8" : "10–12"), cue: CUE.genis }
      : { name: "Pike şınav", dose: S + "6–8", cue: CUE.pike };
  out.push({ id: "itis", ...push, rest: "60 sn", group: "B · İtiş" });
  const pull = p === 0
    ? { name: "Masa altı çekiş", dose: S + "8", cue: CUE.masa }
    : p === 1
      ? { name: "Masa altı çekiş, 3 sn iniş", dose: S + (dl ? "6" : "8"), cue: CUE.masa }
      : { name: "Ayaklar sandalyede masa altı çekiş", dose: S + "8", cue: CUE.masaAyak };
  out.push({ id: "cekis", ...pull, rest: "60 sn", group: "B · Çekiş" });
  const leg = p === 0
    ? { name: "Geri hamle (reverse lunge)", dose: S + "her bacak 10", cue: CUE.hamle }
    : p === 1
      ? { name: "Yan hamle", dose: S + "her taraf " + (dl ? "6" : "8"), cue: CUE.yanHamle }
      : { name: "Tempo squat (3 sn iniş)", dose: S + "12", cue: CUE.tempoSquat };
  out.push({ id: "bacak", ...leg, rest: "60 sn", group: "B · Bacak" });
  out.push({ id: "kalca", name: p === 2 ? "Tek bacak kalça köprüsü" : "Kalça köprüsü, yukarıda 2 sn sık", dose: S + (p === 2 ? "her bacak 10" : "15"), rest: "45 sn", cue: p === 2 ? CUE.tekKopru : CUE.kopru, group: "B · Kalça (hinge)" });
  out.push({ id: "kalf", name: "Baldır kaldırma", dose: S + "20", rest: "30 sn", cue: CUE.kalf, group: "B · Baldır" });
  out.push({ id: "omuz", name: "Omuz ve arka omuz açma (havlu/bant ile ya da kol çevirme)", dose: "2 × 12", rest: "30 sn", cue: CUE.band, group: "B · Omuz ve arka omuz" });
  out.push({ id: "karin", name: p === 0 ? "Yan plank" : p === 1 ? "Dead bug" : "Russian twist (sağa–sola dönüş)", dose: (dl ? 2 : 3) + " × " + (p === 0 ? "her taraf 20–25 sn" : "her taraf 10"), rest: "30 sn", cue: p === 0 ? CUE.yanPlank : p === 1 ? CUE.deadbug : CUE.russian, group: "B · Karın" });
  const rounds = dl ? 2 : p === 0 ? 3 : p === 1 ? 4 : 5;
  const cg = "B · Kondisyon devresi · " + rounds + " tur";
  out.push({ id: "devre0", name: "Jumping jack", dose: rounds + " × 30 sn", cue: CUE.jj, group: cg });
  out.push({ id: "devre1", name: p === 2 ? "Squat jump (çömelip zıplama)" : "Squat", dose: rounds + " × " + (p === 2 ? "10" : "15"), cue: p === 2 ? CUE.squatJump : CUE.squat, group: cg });
  out.push({ id: "devre2", name: "Mountain climber (dağ tırmanışı)", dose: rounds + " × 30 sn", cue: CUE.tirmanis, group: cg });
  out.push({ id: "devre3", name: dl ? "Yerinde yüksek diz" : "Burpee", dose: rounds + " × " + (dl ? "30 sn" : p === 2 ? "10" : "6–8"), cue: dl ? CUE.yuksekDiz : CUE.burpee, group: cg });
  out.push({ id: "yuruyus", name: "Tempolu yürüyüş", dose: WALK[k] + " dk", cue: "Konuşabilecek ama şarkı söyleyemeyecek tempoda yürü. Dışarıda yürümek sabah gün ışığı için de iyi gelir. Antrenmandan hemen sonra ya da gün içinde yapabilirsin.", group: "B · Yürüyüş" });
  return out;
}

export function cDay(w: number): Ex[] {
  const p = phaseOf(w);
  const tur = deload(w) ? 3 : 4 + p;
  return [
    { id: "akis", name: "Hafif tüm vücut akışı", dose: tur + " tur, yavaş tempoda", cue: CUE.akis, group: "C · Hafif akış" },
    { id: "kopru", name: "Kalça köprüsü (rahat)", dose: "2 × 12", rest: "30 sn", cue: CUE.kopru, group: "C · Hafif kuvvet" },
    { id: "superman", name: "Superman (yüzüstü kaldırma)", dose: "2 × 10", rest: "30 sn", cue: CUE.superman, group: "C · Hafif kuvvet" },
    { id: "duvar", name: "Duvarda kaydırma (wall slide)", dose: "2 × 10", rest: "30 sn", cue: CUE.duvar, group: "C · Hafif kuvvet" },
    { id: "boyun", name: "Çene geri çekme (postür)", dose: "2 × 10, 3 sn tut", cue: CUE.boyun, group: "C · Hafif kuvvet" },
    { id: "hafif", name: "Rahat tempoda yürüyüş", dose: "20–30 dk", cue: "Konuşarak yürüyebileceğin rahat tempo. Açık havada yaparsan daha iyi.", group: "C · Yürüyüş" },
    { id: "pazar", name: "Haftalık kontrol: tartı + maksimum şınav ve çekiş testi", dose: "Sonuçları aşağıya yaz", cue: CUE.pazar, group: "C · Haftalık kontrol" },
  ];
}

export function exercisesOf(i: number): Ex[] {
  const w = weekOf(i);
  const k = kindOf(i);
  return k === "kalistenik" ? aDay(w) : k === "yuruyus" ? bDay(w) : cDay(w);
}

export const MOBILITY: Move[] = [
  { name: "Kedi–deve", dose: "10 tekrar", note: "Omurga" },
  { name: "Dünyanın en iyi esnemesi", dose: "her taraf 5", note: "Kalça ve kalça önü" },
  { name: "90/90 kalça geçişi", dose: "her taraf 6", note: "Kalça" },
  { name: "Oturarak öne uzanma", dose: "30 sn", note: "Arka bacak; sırtını yuvarlama, kalçadan eğil" },
  { name: "Duvar kaydırma (wall slide)", dose: "10 tekrar", note: "Omuz" },
  { name: "Kapı kenarında göğüs açma", dose: "her taraf 20 sn", note: "Omuz ve göğüs" },
  { name: "Sırtüstü dizleri sağa–sola yatırma", dose: "her taraf 6", note: "Bel ve omurga" },
];

export const WARMUP_STEPS: string[] = [
  "Yerinde tempolu yürüyüş ya da hafif koşu · 2 dk",
  "Kol çevirme, öne ve arkaya · 10'ar",
  "Jumping jack · 30 sn",
  "Vücut ağırlığıyla squat · 10",
  "Dünyanın en iyi esnemesi · her taraf 5",
  "Kedi–deve · 8",
  "Kalça köprüsü · 10",
];

export const FOCUS = [
  "Bugün zincire bir halka daha. İlk görev: alarm çalınca kalkmak.",
  "Motivasyon beklemez, sen başlarsın. Hareket ettikçe istek gelir.",
  "Bel çevresi bir günde gitmez, ama her gün yapılan iş onu götürür.",
  "Eski esnekliğin geri gelir; bugünkü 10 dakika mobiliteni atlama.",
  "Zor gün mü? Yine de yap. Disiplin tam olarak budur.",
  "Kendine verdiğin sözü tut. Akşam aynaya bakınca farkı göreceksin.",
  "Hafif gün de görev günüdür. Akışı yap, yürü, haftayı değerlendir.",
];
export function focusOf(i: number): string {
  const wd = dateOf(i).getUTCDay();
  return FOCUS[(wd + 6) % 7];
}

export type Book = { title: string; tr: string; author: string; url: string; chapters: string };
export const BOOKS: Book[] = [
  { title: "The Mysterious Affair at Styles", tr: "Styles'taki Esrarengiz Vaka", author: "Agatha Christie", url: "https://www.gutenberg.org/ebooks/863", chapters: "13 bölüm" },
  { title: "The Mystery of the Yellow Room", tr: "Sarı Oda'nın Esrarı", author: "Gaston Leroux", url: "https://www.gutenberg.org/ebooks/1685", chapters: "29 bölüm" },
  { title: "A Study in Scarlet", tr: "Kızıl Bir Çalışma (Kızıl Dosya)", author: "Arthur Conan Doyle", url: "https://www.gutenberg.org/ebooks/244", chapters: "2 kısım, 14 bölüm" },
];
export const PLAN: [number, string][] = [[1,"1. Bölüm"],[1,"2. Bölüm"],[1,"3. Bölüm"],[1,"4. Bölüm (ilk yarısı)"],[1,"4. Bölüm (ikinci yarısı)"],[1,"5. Bölüm (ilk yarısı)"],[1,"5. Bölüm (ikinci yarısı)"],[1,"6. Bölüm"],[1,"7. Bölüm"],[1,"8. Bölüm (ilk yarısı)"],[1,"8. Bölüm (ikinci yarısı)"],[1,"9. Bölüm"],[1,"10. Bölüm (ilk yarısı)"],[1,"10. Bölüm (ikinci yarısı)"],[1,"11. Bölüm (ilk yarısı)"],[1,"11. Bölüm (ikinci yarısı)"],[1,"12. Bölüm"],[1,"13. Bölüm"],[2,"1. Bölüm"],[2,"2. Bölüm"],[2,"3. Bölüm"],[2,"4–5. Bölümler"],[2,"6. Bölüm"],[2,"7. Bölüm"],[2,"8. Bölüm"],[2,"9. Bölüm"],[2,"10. Bölüm"],[2,"11. Bölüm (ilk yarısı)"],[2,"11. Bölüm (ikinci yarısı)"],[2,"12. Bölüm"],[2,"13. Bölüm"],[2,"14. Bölüm"],[2,"15. Bölüm"],[2,"16–18. Bölümler"],[2,"19. Bölüm"],[2,"20–21. Bölümler"],[2,"22–24. Bölümler"],[2,"25–26. Bölümler"],[2,"27. Bölüm (ilk yarısı)"],[2,"27. Bölüm (ikinci yarısı)"],[2,"28–29. Bölümler"],[3,"1. Kısım, 1. Bölüm"],[3,"1. Kısım, 2. Bölüm"],[3,"1. Kısım, 3. Bölüm"],[3,"1. Kısım, 4. Bölüm"],[3,"1. Kısım, 5. Bölüm"],[3,"1. Kısım, 6. Bölüm"],[3,"1. Kısım, 7. Bölüm"],[3,"2. Kısım, 1. Bölüm"],[3,"2. Kısım, 2. Bölüm"],[3,"2. Kısım, 3. Bölüm"],[3,"2. Kısım, 4. Bölüm"],[3,"2. Kısım, 5. Bölüm"],[3,"2. Kısım, 6. Bölüm"],[3,"2. Kısım, 7. Bölüm"]];

export type Reading = { book: Book | null; label: string; task: string };
export function readingOf(i: number): Reading {
  if (i < PLAN.length) {
    const [b, t] = PLAN[i];
    const book = BOOKS[b - 1];
    return { book, label: t, task: "Okuma: " + book.title + " · " + t };
  }
  return { book: null, label: "Kendi seçtiğin kitap", task: "Okuma: kendi seçtiğin kitap" };
}

export type Task = { id: string; cat: Cat; group: string; name: string; dose?: string; note?: string; cue?: string; rest?: string };
export const CAT_WEIGHT: Record<Cat, number> = { work: 0.4, wake: 0.15, bed: 0.15, read: 0.15, study: 0.1, mob: 0.05, habit: 0, makeup: 0 };

export function tasksOf(i: number): Task[] {
  const out: Task[] = [{ id: "wake", cat: "wake", group: "Sabah", name: "05:00'te kalk" }];
  for (const e of exercisesOf(i)) {
    out.push({ id: e.id, cat: "work", group: e.group, name: e.name, dose: e.dose, cue: e.cue, rest: e.rest });
  }
  out.push({ id: "mobilite", cat: "mob", group: "Mobilite", name: "10 dk mobilite", dose: "10 dk", note: "Kalça, arka bacak, omuz, omurga", cue: CUE.mobilite });
  out.push({ id: "su", cat: "habit", group: "Günlük alışkanlıklar · puana katılmaz", name: "Su: gün boyu 2,5–3 litre", cue: CUE.su });
  out.push({ id: "adim", cat: "habit", group: "Günlük alışkanlıklar · puana katılmaz", name: "Adım hedefi: en az 8.000 adım", cue: CUE.adim });
  const rd = readingOf(i);
  out.push({ id: "okuma", cat: "read", group: "Okuma", name: rd.task, note: rd.book ? rd.book.author + " · " + rd.book.tr + " (İngilizce, ücretsiz)" : "Plan bitti; sevdiğin bir polisiyeyi seç" });
  out.push({ id: "konu", cat: "study", group: "Çalışma", name: "Bugün çalıştığım konu" });
  out.push({ id: "telafi", cat: "makeup", group: "Telafi · yalnızca sabah kaçtıysa · puana katılmaz", name: "Sabah kaçtıysa: seansı 12:00'ye kadar yap + telafi", note: "Sabah yaptıysan boş bırak", cue: CUE.telafi });
  out.push({ id: "yat", cat: "bed", group: "Akşam", name: "22:00'de yat" });
  return out;
}

export type ScoreInfo = { score: number; ok: number; no: number; unmarked: number };
export function scoreOf(i: number, marks: Record<string, Mark>, ext: Record<string, boolean>): ScoreInfo {
  const tasks = tasksOf(i);
  const workN = tasks.filter((t) => t.cat === "work").length;
  let got = 0, total = 0, ok = 0, no = 0, unmarked = 0;
  for (const t of tasks) {
    if (CAT_WEIGHT[t.cat] === 0) continue;
    const w = t.cat === "work" ? CAT_WEIGHT.work / workN : CAT_WEIGHT[t.cat];
    total += w;
    const mk = marks[t.id];
    if (mk === "ok") { got += w; ok++; }
    else if (mk === "no") {
      no++;
      if (ext[t.id]) got += w / 2;
    } else unmarked++;
  }
  const score = Math.round((got / total) * 100) / 10;
  return { score, ok, no, unmarked };
}
export function commentOf(s: number): string {
  if (s >= 9.5) return "Kusursuza çok yakın. Kırılmaz rutin tam olarak bu.";
  if (s >= 8) return "Güçlü bir gün. Bu tempoyu koru, zincir sağlam.";
  if (s >= 6) return "İyi gün, ama birkaç görev kaçtı. Yarın o boşlukları kapat.";
  if (s >= 4) return "Yarım bir gün. Sebepleri oku, yarın ilk iş onları çöz.";
  return "Bugün olmadı. Kendine kızma, yarın 05:00'te yeniden başla. Zinciri bugün yeniden kur.";
}

export function recordedScore(log: DayLog | undefined, i: number): number | null {
  if (!log) return null;
  if (typeof log.score === "number") return log.score;
  return scoreOf(i, marksFromLog(log), log.external ?? {}).score;
}

export function parseNum(s: string): number | undefined {
  const t = s.trim().replace(",", ".");
  if (!t) return undefined;
  const n = Number(t);
  return Number.isFinite(n) ? n : undefined;
}

export function calendarRows(): (number | null)[][] {
  const rows: (number | null)[][] = [];
  let cur: (number | null)[] = [];
  const firstCol = COLS.indexOf(dateOf(0).getUTCDay());
  for (let c = 0; c < firstCol; c++) cur.push(null);
  for (let i = 0; i < TOTAL; i++) {
    cur.push(i);
    if (cur.length === 7) { rows.push(cur); cur = []; }
  }
  if (cur.length) { while (cur.length < 7) cur.push(null); rows.push(cur); }
  return rows;
}

export const ROADMAP = [
  { lead: "1–3. hf", title: "Temeli kur", detail: "Her gün tüm vücut. Şınav, masa altı çekiş, squat, kalça köprüsü; yürüyüş 30 → 40 dk" },
  { lead: "4. hf", title: "Hafif hafta", detail: "Setler 2'ye, devre 2 tura iner; hareketler aynı, vücut toparlanır" },
  { lead: "5–7. hf", title: "Zorlaş", detail: "Dar ve elmas şınav, ayaklar sandalyede çekiş, split squat ve Bulgar split squat, tek bacak köprü; yürüyüş 45 → 55 dk" },
  { lead: "8. hf", title: "Hafif hafta", detail: "Tekrar toparlanma, ritmi koru" },
  { lead: "9–12. hf", title: "Yeni seviyeler", detail: "Ayaklar yüksekte ve pike şınav, havlu ile kapı çekişi ve havlu asılma, destekli tabanca squat, tek bacak hip thrust; yürüyüş 60 dk" },
  { lead: "12. hf", title: "Sonuç haftası", detail: "Pazar kontrolünde son test: maksimum şınav ve çekiş, ilk haftayla karşılaştır" },
];

export const MOVE_TIPS = [
  { lead: "Çekiş", title: "Masa altı çekiş", detail: "Sağlam bir masanın altına sırtüstü uzan, kenarı göğüs hizasında tut, topuklarından destek alıp göğsünü masaya çek. Ayaklarını sandalyeye koyunca zorlaşır." },
  { lead: "Kapı", title: "Havlu ile kapı çekişi", detail: "Sağlam, kilitli bir kapının iki yanından kalın bir havlunun uçlarını tut, ayakların kapıya yakın, geriye yaslanıp kendini kapıya çek. Başlamadan kapının ve kilidin sağlam olduğunu kontrol et." },
  { lead: "Ağrı", title: "Ne zaman durmalı", detail: "Kasta yanma normaldir. Keskin ya da ekleme vuran bir ağrı olursa o hareketi bırak." },
  { lead: "Tutulma", title: "Eski esnekliğin", detail: "Mobiliteyi her gün, acele etmeden yap. Esneklik yavaş ama düzenli çalışmayla geri gelir." },
];

export const RULES = [
  { lead: "Sabah", title: "05:00'te kalk, antrenmana hemen başla", detail: "Alarm çalınca erteleme yok. Suyu iç, ısın, başla." },
  { lead: "Kaçarsa", title: "Sabah kaçtıysa atlamak yok", detail: "Seansı en geç 12:00'ye kadar yap. Telafi: +10 dk tempolu yürüyüş ya da 50 squat. Akşam notuna 'geç yaptım' diye yaz." },
  { lead: "Ağrı", title: "Tutulma ile keskin ağrıyı ayır", detail: "Kas yanması ve hafif tutulma normaldir; ısınma ve mobiliteyle azalır. Keskin ya da ekleme vuran ağrıda o hareketi bırak." },
  { lead: "Pazar", title: "Haftalık kontrol", detail: "Sabah aç karnına tartıl, maksimum şınav ve masa altı çekiş testini yap, sonuçları uygulamaya kaydet." },
  { lead: "Akşam", title: "Günü kapat ve 22:00 yatış", detail: "Günü kapatırken üç kısa notunu yaz. Kayıtlar bu telefonda kalır. Ekranı bırak, 22:00'de yat." },
];

export const FOOD_NOTES = [
  { lead: "Denge", title: "Hafif kalori açığı", detail: "Bel çevresi için porsiyonları biraz küçültmek yeterli; çok aç kalmak antrenmanı ve motivasyonu düşürür." },
  { lead: "Protein", title: "Her öğünde protein", detail: "Yumurta, yoğurt, peynir, tavuk, balık, et, mercimek, nohut ve kuru fasulye kasların için iyi bir temel." },
  { lead: "Karbonhidrat", title: "Buğdaysız seçenekler", detail: "Pirinç, patates, mısır, karabuğday, yulaf (buğdaysız üretildiği yazan). Buğday içeren ekmek, makarna ve benzeri ürünlerden uzak dur." },
  { lead: "Su", title: "Gün boyu su", detail: "Sabah kalkınca bir bardak su iç, antrenmanda ve yürüyüşte yanında su olsun." },
  { lead: "Sebze", title: "Tabağın yarısı", detail: "Sebze ve salata tok tutar, öğünü hafifletir." },
  { lead: "Akşam", title: "Geç saatte ağır yemek yok", detail: "22:00'de yatacağın için akşam yemeğini erken ve hafif bitir." },
];
