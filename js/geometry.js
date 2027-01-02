// =========================================================================
// 3. BİREBİR YAY UZUNLUĞU PARAMETRELİ S-KIVRIM GEOMETRİ MOTORU
// =========================================================================
function buildSerpentineGeometry(cfg) {
  const totalYears = Math.max(1, cfg.endYear - cfg.startYear);
  const totalCm = totalYears * cfg.cmPerYear;
  const R = Math.max(4, Number(cfg.bendRadiusCm) || 52);
  const defaultL = Math.max(10, Number(cfg.rowLengthCm) || 1200);
  const bendArcCm = Math.PI * R;

  const customBendCms = (cfg.customBendYears || [])
    .map(y => (Number(y) - cfg.startYear) * cfg.cmPerYear)
    .filter(cm => Number.isFinite(cm) && cm > 4 && cm < totalCm - 4)
    .sort((a, b) => a - b);

  const segments = [];
  let s = 0, curX = 0, curY = 0, dir = 1, rowIndex = 0, bendCursor = 0, safety = 0;

  while (s < totalCm - 1e-6 && safety < 5000) {
    safety++;
    let straightLen = defaultL;
    if (customBendCms.length > 0) {
      while (bendCursor < customBendCms.length && customBendCms[bendCursor] <= s + 4) bendCursor++;
      if (bendCursor < customBendCms.length) {
        straightLen = customBendCms[bendCursor] - s;
        bendCursor++;
      } else {
        straightLen = Math.min(defaultL, totalCm - s);
        if (totalCm - s <= defaultL * 1.35) straightLen = totalCm - s;
      }
    }

    const actualStraight = Math.min(straightLen, totalCm - s);
    const x1 = curX, y1 = curY;
    const x2 = curX + dir * actualStraight, y2 = curY;
    segments.push({ kind: "straight", rowIndex, dir, s0: s, s1: s + actualStraight, length: actualStraight, x1, y1, x2, y2 });
    s += actualStraight;
    curX = x2; curY = y2;
    if (s >= totalCm - 1e-6) break;

    const actualBend = Math.min(bendArcCm, totalCm - s);
    const cx = curX, cy = curY + R;
    const startAngle = -Math.PI / 2;
    const sweepDir = dir;
    const sweepAngle = sweepDir * (actualBend / R);
    segments.push({ kind: "arc", rowIndex, dir, sweepDir, s0: s, s1: s + actualBend, length: actualBend, cx, cy, R, startAngle, endAngle: startAngle + sweepAngle });

    const endAng = startAngle + sweepAngle;
    curX = cx + R * Math.cos(endAng);
    curY = cy + R * Math.sin(endAng);
    s += actualBend;
    dir = -dir;
    rowIndex++;
  }

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const seg of segments) {
    if (seg.kind === "straight") {
      minX = Math.min(minX, seg.x1, seg.x2); maxX = Math.max(maxX, seg.x1, seg.x2);
      minY = Math.min(minY, seg.y1, seg.y2); maxY = Math.max(maxY, seg.y1, seg.y2);
    } else {
      minX = Math.min(minX, seg.cx - seg.R); maxX = Math.max(maxX, seg.cx + seg.R);
      minY = Math.min(minY, seg.cy - seg.R); maxY = Math.max(maxY, seg.cy + seg.R);
    }
  }
  return { totalCm, totalYears, cmPerYear: cfg.cmPerYear, R, segments, bounds: { minX, maxX, minY, maxY } };
}

function evalCurveAtCm(geom, rawS) {
  const s = Math.max(0, Math.min(geom.totalCm, rawS));
  const segs = geom.segments;
  let lo = 0, hi = segs.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (segs[mid].s1 < s) lo = mid + 1; else hi = mid;
  }
  const seg = segs[lo];
  const u = Math.max(0, Math.min(seg.length, s - seg.s0));

  if (seg.kind === "straight") {
    return { x: seg.x1 + seg.dir * u, y: seg.y1, tx: seg.dir, ty: 0, nx: 0, ny: -1, kind: "straight", dir: seg.dir, rowIndex: seg.rowIndex, s };
  } else {
    const angle = seg.startAngle + seg.sweepDir * (u / seg.R);
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    return { x: seg.cx + seg.R * cosA, y: seg.cy + seg.R * sinA, tx: -seg.sweepDir * sinA, ty: seg.sweepDir * cosA, nx: cosA, ny: sinA, kind: "arc", dir: seg.dir, sweepDir: seg.sweepDir, rowIndex: seg.rowIndex, s };
  }
}

function getVisibleArcIntervals(geom, vMinX, vMaxX, vMinY, vMaxY) {
  const intervals = [];
  const vCx = (vMinX + vMaxX) / 2, vCy = (vMinY + vMaxY) / 2;
  const vDiag = Math.hypot(vMaxX - vMinX, vMaxY - vMinY);

  for (const seg of geom.segments) {
    if (seg.kind === "straight") {
      if (seg.y1 < vMinY || seg.y1 > vMaxY) continue;
      const segMinX = Math.min(seg.x1, seg.x2), segMaxX = Math.max(seg.x1, seg.x2);
      if (segMaxX < vMinX || segMinX > vMaxX) continue;
      const xLo = Math.max(segMinX, vMinX), xHi = Math.min(segMaxX, vMaxX);
      const uA = (xLo - seg.x1) * seg.dir, uB = (xHi - seg.x1) * seg.dir;
      const u0 = Math.max(0, Math.min(uA, uB)), u1 = Math.min(seg.length, Math.max(uA, uB));
      if (u1 > u0) intervals.push({ seg, s0: seg.s0 + u0, s1: seg.s0 + u1, u0, u1 });
    } else {
      if (seg.cx + seg.R < vMinX || seg.cx - seg.R > vMaxX || seg.cy + seg.R < vMinY || seg.cy - seg.R > vMaxY) continue;
      const span = Math.abs(seg.endAngle - seg.startAngle);
      const ang = Math.atan2(vCy - seg.cy, vCx - seg.cx);
      let rel = (ang - seg.startAngle) * seg.sweepDir;
      while (rel < -Math.PI) rel += 2 * Math.PI;
      while (rel > Math.PI) rel -= 2 * Math.PI;
      let clampedRel;
      if (rel < 0) clampedRel = (Math.abs(rel) < Math.abs(2 * Math.PI + rel - span)) ? 0 : span;
      else if (rel > span) clampedRel = (rel - span < 2 * Math.PI - rel) ? span : 0;
      else clampedRel = rel;
      const uCenter = clampedRel * seg.R;
      const halfU = 1.65 * vDiag + 1;
      const u0 = Math.max(0, uCenter - halfU), u1 = Math.min(seg.length, uCenter + halfU);
      if (u1 > u0) intervals.push({ seg, s0: seg.s0 + u0, s1: seg.s0 + u1, u0, u1 });
    }
  }
  return intervals;
}

function closestPointOnCurve(geom, wx, wy) {
  let bestDistSq = Infinity, bestS = 0, bestX = 0, bestY = 0;
  for (const seg of geom.segments) {
    if (seg.kind === "straight") {
      const u = Math.max(0, Math.min(seg.length, (wx - seg.x1) * seg.dir));
      const px = seg.x1 + seg.dir * u, py = seg.y1;
      const dSq = (wx - px) ** 2 + (wy - py) ** 2;
      if (dSq < bestDistSq) { bestDistSq = dSq; bestS = seg.s0 + u; bestX = px; bestY = py; }
    } else {
      const ang = Math.atan2(wy - seg.cy, wx - seg.cx);
      const span = Math.abs(seg.endAngle - seg.startAngle);
      let rel = (ang - seg.startAngle) * seg.sweepDir;
      while (rel < -Math.PI) rel += 2 * Math.PI;
      while (rel > Math.PI) rel -= 2 * Math.PI;
      let clampedRel;
      if (rel < 0) clampedRel = (Math.abs(rel) < Math.abs(2 * Math.PI + rel - span)) ? 0 : span;
      else if (rel > span) clampedRel = (rel - span < 2 * Math.PI - rel) ? span : 0;
      else clampedRel = rel;
      const u = clampedRel * seg.R;
      const clampedAng = seg.startAngle + seg.sweepDir * clampedRel;
      const px = seg.cx + seg.R * Math.cos(clampedAng), py = seg.cy + seg.R * Math.sin(clampedAng);
      const dSq = (wx - px) ** 2 + (wy - py) ** 2;
      if (dSq < bestDistSq) { bestDistSq = dSq; bestS = seg.s0 + u; bestX = px; bestY = py; }
    }
  }
  const pt = evalCurveAtCm(geom, bestS);
  const signedNormalCm = (wx - bestX) * pt.ty + (wy - bestY) * (-pt.tx);
  return { s: bestS, x: bestX, y: bestY, distCm: Math.sqrt(bestDistSq), signedNormalCm };
}

// =========================================================================
// 4. BÖLGE İÇİ ÇAKIŞMASIZ ALT-ŞERİT YERLEŞİMİ & DURUM YÖNETİMİ
// =========================================================================
const STORAGE_KEY = "tarih_dogrusu_state_v4";

function buildHistoricalFigureEvents() {
  if (!Array.isArray(window.HISTORICAL_FIGURES)) return [];
  return window.HISTORICAL_FIGURES.map(f => ({
    id: f.id,
    title: (f.title && f.title.tr) || f.id,
    titleI18n: f.title,
    note: (f.summary && f.summary.tr) || "",
    noteI18n: f.summary,
    year: f.year,
    month: f.month,
    day: f.day,
    endYear: f.endYear,
    endMonth: f.endMonth,
    endDay: f.endDay,
    recordType: "figure",
    category: "figur",
    figureGroup: f.figureGroup || "devrimci_teorisyen",
    wiki: f.wiki,
    ruWiki: f.ruWiki,
    priority: 9,
    periods: f.periods || [],
    milestones: f.milestones || []
  }));
}

function loadInitialState() {
  let config = { ...CANONICAL_CONFIG, customBendYears: [...CANONICAL_CONFIG.customBendYears] };
  let events = [...CANONICAL_EVENTS.map(e => ({ ...e })), ...buildHistoricalFigureEvents()];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && saved.revision === DATA_REVISION) {
        if (saved.config) config = { ...config, ...saved.config };
        if (Array.isArray(saved.events)) events = saved.events;
      }
    }
  } catch (_) {}
  return { config, events };
}

function loadInitialLang() {
  try {
    const saved = localStorage.getItem("tarih_dogrusu_lang");
    if (saved && I18N[saved]) return saved;
  } catch (_) {}
  return "tr";
}

const loaded = loadInitialState();

const state = {
  lang: loadInitialLang(),
  beliefModalOpen: false,
  config: loaded.config,
  events: loaded.events,
  geom: null,
  subLaneMeta: {},
  warLaneMeta: {},
  warColorMeta: {},
  workLaneMeta: {},
  uprisingLaneMeta: {},
  religionLaneMeta: {},
  prehistoryLaneMeta: {},
  figureLaneMeta: {},
  milestoneLaneMeta: {},
  cam: { zoom: 0.02, panX: 80, panY: 80 },
  targetCam: null,
  targetCamSpeed: 0.22,
  selectedEventId: null,
  isolatedEventId: null,
  hoveredEventId: null,
  hoveredWikiId: null,
  hoverCurve: null,
  measureMode: false,
  measureA: null,
  measureB: null,
  drawerOpen: false,
  drawerTab: "list",
  filterCategory: "all",
  showCivs: true,
  civCategoryFilters: {
    mezopotamya: true,
    afrika: true,
    avrupa: true,
    asya_bati: true,
    asya_dogu: true,
    amerika: true
  },
  civsMenuOpen: false,
  civsMenuAnchorId: "btnToggleCivsHeader",
  civPickerSearch: "",
  civFocusId: null,
  civFocusData: null,
  civFocusLayers: { periods: true, milestones: true, wars: true, works: true, uprisings: true, religions: true },
  savedWorldState: null,
  showWars: false,
  showWorks: false,
  workGroupFilters: {
    edebi: true,
    felsefi: true,
    bilimsel: true,
    dinsel: true,
    kayit: true,
    tarih: true
  },
  worksMenuOpen: false,
  worksMenuAnchorId: "btnToggleWorksHeader",
  showUprisings: false,
  uprisingGroupFilters: {
    kole_koylu: true,
    isci_emek: true,
    komunal: true,
    siyasi_devrim: true
  },
  uprisingsMenuOpen: false,
  uprisingsMenuAnchorId: "btnToggleUprisingsHeader",
  showReligions: false,
  showPrehistory: true,
  showFigures: false,
  figureGroupFilters: {
    devrimci_teorisyen: true,
    devrimci_onder: true,
    edebiyat_sanat: true,
    devlet_kurucu: true,
    peygamber_inanc: true
  },
  figureHiddenIds: {},
  figureMaxAbsSlot: 1,
  figuresMenuOpen: false,
  figuresMenuAnchorId: "btnToggleFiguresHeader",
  figurePickerSearch: "",
  listSearch: "",
  zenMode: false,
  hitTargets: [],
  wikiHitTargets: [],
  wikiMediaCache: {}
};

function isWarRecord(ev) { return ev && (ev.recordType === "war" || ev.recordType === "battle" || ev.category === "savas"); }
function isOngoingWar(ev) { return ev && ev.recordType === "war" && ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== ""; }
function isSingleBattle(ev) { return ev && ev.recordType === "battle"; }
function isWorkRecord(ev) { return ev && (ev.recordType === "work" || ev.category === "eser"); }
function isUprisingRecord(ev) { return ev && (ev.recordType === "uprising" || ev.category === "isyan"); }
function isOngoingUprising(ev) { return isUprisingRecord(ev) && ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== ""; }
function isReligionRecord(ev) { return ev && (ev.recordType === "religion" || ev.category === "din"); }
function isOngoingReligion(ev) { return isReligionRecord(ev) && ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== ""; }
function isPrehistoryRecord(ev) { return ev && (ev.recordType === "prehistory" || ev.category === "tarih_oncesi"); }
function isOngoingPrehistory(ev) { return isPrehistoryRecord(ev) && ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== ""; }
function isFigureRecord(ev) { return ev && (ev.recordType === "figure" || ev.category === "figur"); }
function isMilestoneRecord(ev) { return ev && (ev.recordType === "milestone" || ev.category === "olay"); }
function isCivilizationRecord(ev) {
  return ev && !isWarRecord(ev) && !isWorkRecord(ev) && !isUprisingRecord(ev) && !isReligionRecord(ev) && !isPrehistoryRecord(ev) && !isFigureRecord(ev) && !isMilestoneRecord(ev);
}
function getFigureGroupInfo(ev) {
  const list = Array.isArray(window.FIGURE_GROUPS) ? window.FIGURE_GROUPS : [];
  const gid = (ev && ev.figureGroup) || "devrimci_teorisyen";
  return list.find(g => g.id === gid) || list[0] || { id: "devrimci_teorisyen", icon: "🚩", color: "#dc2626", tr: "Devrimci Teorisyenler", en: "Revolutionary Theorists", ru: "Революционные теоретики" };
}
function isFigureGroupEnabled(ev) {
  if (!isFigureRecord(ev)) return true;
  const gid = ev.figureGroup || "devrimci_teorisyen";
  return Boolean(state.figureGroupFilters && state.figureGroupFilters[gid]);
}
function isFigureVisible(ev) {
  if (!isFigureRecord(ev)) return true;
  if (!isFigureGroupEnabled(ev)) return false;
  return !(state.figureHiddenIds && state.figureHiddenIds[ev.id]);
}
function getEnabledFigureGroups() {
  const list = Array.isArray(window.FIGURE_GROUPS) ? window.FIGURE_GROUPS : [];
  return list.filter(g => state.figureGroupFilters && state.figureGroupFilters[g.id]);
}
function isCivCategoryEnabled(ev) {
  return Boolean(ev && state.civCategoryFilters && state.civCategoryFilters[ev.category]);
}
function getEnabledCivCategories() {
  return CATEGORIES.filter(c => state.civCategoryFilters && state.civCategoryFilters[c.id]);
}
function getSourceEvents() {
  return (state.civFocusId && state.civFocusData) ? state.civFocusData.events : state.events;
}
function findEventById(id) {
  if (!id) return null;
  if (state.civFocusId && state.civFocusData) {
    const hit = state.civFocusData.events.find(e => e.id === id);
    if (hit) return hit;
  }
  return state.events.find(e => e.id === id) || null;
}
function isRegionFilterActive() {
  return state.filterCategory !== "all" && state.filterCategory !== "medeniyetler" && state.filterCategory !== "savas" && state.filterCategory !== "eser" && state.filterCategory !== "isyan" && state.filterCategory !== "figur" && state.filterCategory !== "din" && state.filterCategory !== "tarih_oncesi";
}
const MILESTONE_COLOR = { main: "#ca8a04", bright: "#eab308", light: "#fef9c3", dark: "#854d0e" };
const WORK_COLOR = { main: "#b45309", bright: "#d97706", light: "#fef3c7", dark: "#78350f" };
const WORK_GROUPS = [
  { id: "edebi",    label: "Edebi",    icon: "📖", desc: "Destan, şiir, roman, tiyatro",          main: "#d97706", bright: "#f59e0b", light: "#fef3c7" },
  { id: "felsefi",  label: "Felsefi",  icon: "🦉", desc: "Antik ve modern filozoflar, düşünce",   main: "#4f46e5", bright: "#818cf8", light: "#e0e7ff" },
  { id: "bilimsel", label: "Bilimsel", icon: "🔬", desc: "Matematik, astronomi, tıp, doğa",       main: "#0284c7", bright: "#38bdf8", light: "#e0f2fe" },
  { id: "dinsel",   label: "Dinsel",   icon: "🕊", desc: "Kutsal metinler, teoloji, ayinler",     main: "#059669", bright: "#10b981", light: "#d1fae5" },
  { id: "kayit",    label: "Kayıt",    icon: "🏺", desc: "Kil tabletler, yasalar, ticaret, arşiv", main: "#92400e", bright: "#b45309", light: "#fef3c7" },
  { id: "tarih",    label: "Tarih",    icon: "🏛", desc: "Vakayinameler, kronikler, tarih yazımı", main: "#be123c", bright: "#f43f5e", light: "#ffe4e6" }
];
const WORK_GROUP_MAP = Object.fromEntries(WORK_GROUPS.map(g => [g.id, g]));
function getWorkGroupId(ev) {
  const g = ev && ev.workGroup;
  return (g && WORK_GROUP_MAP[g]) ? g : "edebi";
}
function getWorkGroupInfo(ev) {
  return WORK_GROUP_MAP[getWorkGroupId(ev)] || WORK_GROUPS[0];
}
function isWorkGroupEnabled(ev) {
  const gid = getWorkGroupId(ev);
  return Boolean(state.workGroupFilters && state.workGroupFilters[gid]);
}
function getEnabledWorkGroups() {
  return WORK_GROUPS.filter(g => state.workGroupFilters && state.workGroupFilters[g.id]);
}
const UPRISING_COLOR = { main: "#c026d3", bright: "#d946ef", light: "#fae8ff", dark: "#86198f" };
const UPRISING_GROUPS = [
  { id: "kole_koylu",    label: "Köle, Köylü & Sömürge Karşıtı",  icon: "⛓", desc: "Köle, köylü ve sömürge karşıtı ayaklanmalar", main: "#be185d", bright: "#ec4899" },
  { id: "isci_emek",     label: "İşçi, Kadın & Ekoloji",          icon: "✊", desc: "Grevler, kadın hakları ve ekolojik direnişler", main: "#c026d3", bright: "#e879f9" },
  { id: "komunal",       label: "Komünal & Eşitlikçi Özyönetim",  icon: "🌿", desc: "Karmatîler, komünler, meclisler, Zapatistalar", main: "#059669", bright: "#34d399" },
  { id: "siyasi_devrim", label: "Siyasi & Ulusal Devrimler",      icon: "🔥", desc: "Anayasal, cumhuriyetçi ve bağımsızlık devrimleri", main: "#7c3aed", bright: "#a78bfa" }
];
const UPRISING_GROUP_MAP = Object.fromEntries(UPRISING_GROUPS.map(g => [g.id, g]));
function getUprisingGroupId(ev) {
  const g = ev && ev.uprisingGroup;
  return (g && UPRISING_GROUP_MAP[g]) ? g : "siyasi_devrim";
}
function isUprisingGroupEnabled(ev) {
  const gid = getUprisingGroupId(ev);
  return Boolean(!state.uprisingGroupFilters || state.uprisingGroupFilters[gid]);
}
function getEnabledUprisingGroups() {
  return UPRISING_GROUPS.filter(g => !state.uprisingGroupFilters || state.uprisingGroupFilters[g.id]);
}
const RELIGION_DEFAULT_COLOR = "#0d9488";
const PREHISTORY_DEFAULT_COLOR = "#c2410c";
const PREHISTORY_SYMBOL_CHARS = {
  fossil: "🦴",
  art: "🖐",
  migration: "🧭",
  encounter: "🧬"
};
function getPrehistorySymbolChar(ev) {
  return (ev && ev.prehistoryType && PREHISTORY_SYMBOL_CHARS[ev.prehistoryType]) || "🦴";
}
function getPrehistoryColor(ev) {
  return (ev && ev.prehistoryColor) || PREHISTORY_DEFAULT_COLOR;
}
const RELIGION_SYMBOL_CHARS = {
  crescent: "☪",
  cross: "✝",
  star_david: "✡",
  dharmachakra: "☸",
  om: "ॐ",
  faravahar: "☀",
  yinyang: "☯",
  khanda: "☬",
  torii: "⛩",
  ankh: "☥",
  jain: "☸",
  bahai: "✴"
};
function getReligionSymbolChar(ev) {
  return (ev && ev.religionSymbol && RELIGION_SYMBOL_CHARS[ev.religionSymbol]) || "☯";
}
function getReligionColor(ev) {
  return (ev && ev.religionColor) || RELIGION_DEFAULT_COLOR;
}

// Tek başına gerçekleşen savaş/muharebeler kırmızı (#dc2626); aynı anda çakışanlar yüksek kontrastlı farklı renkler alır
const WAR_PALETTE = [
  { main: "#dc2626", bright: "#ef4444", dark: "#991b1b" }, // 0: Kırmızı (tekil/varsayılan)
  { main: "#7c3aed", bright: "#8b5cf6", dark: "#4c1d95" }, // 1: Mor
  { main: "#d97706", bright: "#f59e0b", dark: "#92400e" }, // 2: Kehribar Turuncu
  { main: "#2563eb", bright: "#3b82f6", dark: "#1e40af" }, // 3: Kobalt Mavi
  { main: "#0d9488", bright: "#14b8a6", dark: "#115e59" }, // 4: Turkuaz
  { main: "#db2777", bright: "#ec4899", dark: "#9d174d" }, // 5: Fuşya
  { main: "#16a34a", bright: "#22c55e", dark: "#166534" }, // 6: Zümrüt Yeşil
  { main: "#0891b2", bright: "#06b6d4", dark: "#155e75" }  // 7: Camgöbeği
];

function getWarInterval(ev) {
  const s = dateToDecimalYear(ev.year, ev.month, ev.day);
  if (isOngoingWar(ev)) {
    const ey = ev.endYear;
    const em = ev.endMonth || (ey === ev.year && !ev.month ? 12 : (ev.month || 1));
    const ed = ev.endDay || (ey === ev.year && !ev.day ? 28 : (ev.day || 1));
    const e = Math.max(s, dateToDecimalYear(ey, em, ed));
    return { s, e };
  }
  return { s, e: s };
}

function getWarColorInfo(ev) {
  return (ev && state.warColorMeta && state.warColorMeta[ev.id]) || { ...WAR_PALETTE[0], isConcurrent: false };
}

// Birbirini takip eden medeniyet zincirleri (aynı yatay şeritte yan yana dizilir + araya dönüşüm/devrim sembolü konur)
const SUCCESSION_CHAINS = {
  mezopotamya: [
    ["civ-sumer", "civ-babil"],
    ["civ-akad", "civ-asur"]
  ],
  afrika: [
    ["civ-misir", "civ-ptolemaios"],
    ["civ-gana", "civ-mali", "civ-songhay"]
  ],
  avrupa: [
    ["civ-minos", "civ-miken", "civ-antik-yunan", "civ-makedonya-helenistik"],
    ["civ-etrusk", "civ-roma-cumhuriyet", "civ-roma-imp", "civ-bizans"],
    ["civ-frank-karolenj", "civ-fransa"],
    ["civ-kiev", "civ-rus-imp", "civ-sscb"],
    ["civ-kutsal-roma", "civ-alman-imp", "civ-ab"]
  ],
  asya_bati: [
    ["civ-med", "civ-ahamenis", "civ-part", "civ-sasani", "civ-safevi"],
    ["civ-buyuk-hun", "civ-avrupa-hun", "civ-gokturk", "civ-uygur", "civ-karahanli-gazneli"],
    ["civ-rasidun-emevi", "civ-abbasi", "civ-memluk"],
    ["civ-selcuklu", "civ-osmanli", "civ-turkiye"]
  ],
  asya_dogu: [
    ["civ-indus", "civ-vedik", "civ-maurya", "civ-gupta", "civ-delhi", "civ-babur"],
    ["civ-sang-cou", "civ-qin", "civ-han", "civ-sui-tang", "civ-song", "civ-ming", "civ-qing", "civ-chc"]
  ],
  amerika: [
    ["civ-olmek", "civ-teotihuacan-toltek", "civ-aztek"]
  ]
};

const SUCCESSION_OVERRIDES = {
  "civ-rus-imp->civ-sscb":   { kind: "revolution", symbol: "☭", color: "#dc2626" },
  "civ-osmanli->civ-turkiye": { kind: "revolution", symbol: "★", color: "#dc2626" },
  "civ-qing->civ-chc":        { kind: "revolution", symbol: "★", color: "#dc2626" }
};

const SUCCESSION_LINKS = [];
for (const chains of Object.values(SUCCESSION_CHAINS)) {
  for (const chain of chains) {
    for (let i = 0; i < chain.length - 1; i++) {
      const key = `${chain[i]}->${chain[i + 1]}`;
      const ov = SUCCESSION_OVERRIDES[key] || { kind: "transformation", symbol: "⇄" };
      SUCCESSION_LINKS.push({ from: chain[i], to: chain[i + 1], ...ov });
    }
  }
}

// Medeniyetleri ana iskeletin üstüne (3 bölge) ve altına (3 bölge) ayırıp ardışık medeniyetleri aynı şeritte yan yana paketler
function computeSubLanes() {
  const meta = {};
  const REGION_GAP_SLOTS = 1.3;
  const SPINE_HALF_CLEARANCE = 1.4;

  function packGroup(indices, sign) {
    let cursor = SPINE_HALF_CLEARANCE;
    for (let gi = 0; gi < indices.length; gi++) {
      const cat = CATEGORIES[indices[gi]];
      const spans = state.events
        .filter(ev => !isWarRecord(ev) && !isWorkRecord(ev) && !isUprisingRecord(ev) && !isReligionRecord(ev) && !isPrehistoryRecord(ev) && !isFigureRecord(ev) && ev.category === cat.id && ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== "")
        .sort((a, b) => a.year - b.year);

      const byId = new Map(spans.map(e => [e.id, e]));
      const placed = new Set();
      const laneRanges = []; // Her şeritteki [startYear, endYear] aralıkları

      // 1) Önce ardışık medeniyet zincirlerini kendi kesintisiz şeritlerine yan yana yerleştir
      const chains = SUCCESSION_CHAINS[cat.id] || [];
      for (const chain of chains) {
        const members = chain.map(id => byId.get(id)).filter(Boolean);
        if (!members.length) continue;
        const cMin = Math.min(...members.map(m => m.year));
        const cMax = Math.max(...members.map(m => m.endYear));
        let laneIdx = -1;
        for (let i = 0; i < laneRanges.length; i++) {
          const conflict = laneRanges[i].some(r => !(cMax + 35 <= r[0] || cMin >= r[1] + 35));
          if (!conflict) { laneIdx = i; break; }
        }
        if (laneIdx === -1) {
          laneIdx = laneRanges.length;
          laneRanges.push([]);
        }
        laneRanges[laneIdx].push([cMin, cMax]);
        for (const m of members) {
          placed.add(m.id);
          meta[m.id] = { subIndex: laneIdx, subCount: 1, centeredGlobal: sign * (cursor + laneIdx) };
        }
      }

      // 2) Zincir dışındaki kalan medeniyetleri çakışmasız şeritlere yerleştir
      for (const ev of spans) {
        if (placed.has(ev.id)) continue;
        let assigned = -1;
        for (let i = 0; i < laneRanges.length; i++) {
          const conflict = laneRanges[i].some(r => !(ev.endYear + 35 <= r[0] || ev.year >= r[1] + 35));
          if (!conflict) { assigned = i; break; }
        }
        if (assigned === -1) {
          assigned = laneRanges.length;
          laneRanges.push([]);
        }
        laneRanges[assigned].push([ev.year, ev.endYear]);
        meta[ev.id] = { subIndex: assigned, subCount: 1, centeredGlobal: sign * (cursor + assigned) };
      }

      const total = Math.max(1, laneRanges.length);
      for (const ev of spans) {
        if (meta[ev.id]) meta[ev.id].subCount = total;
      }
      cursor += total + (gi < indices.length - 1 ? REGION_GAP_SLOTS : 0);
    }
    return cursor;
  }

  const topReach = packGroup([2, 1, 0], 1);    // Anadolu/Avrupa iskelete en yakın, Mezopotamya en dışta
  const bottomReach = packGroup([3, 4, 5], -1); // İran/Türk-İslam iskelete en yakın, Amerika en dışta
  state.subLaneMeta = meta;
  state.totalGlobalSlots = Math.max(topReach, bottomReach) * 2;

  const srcEvents = getSourceEvents();
  const spanScale = Math.max(10, (state.config.endYear - state.config.startYear));

  // Ana iskelet üzerindeki süregelen savaşları (war) çakışmasız kompakt şeritlere yerleştir (0, +1, -1, +2, -2...)
  const warMeta = {};
  const ongoingWars = srcEvents
    .filter(ev => isOngoingWar(ev))
    .sort((a, b) => dateToDecimalYear(a.year, a.month, a.day) - dateToDecimalYear(b.year, b.month, b.day));
  const warLaneEnds = [];
  const slotOrder = (idx) => (idx === 0 ? 0 : (idx % 2 === 1 ? Math.ceil(idx / 2) : -Math.ceil(idx / 2)));

  for (const w of ongoingWars) {
    const yStart = dateToDecimalYear(w.year, w.month, w.day);
    const yEnd = dateToDecimalYear(w.endYear, w.endMonth, w.endDay);
    let assigned = -1;
    for (let i = 0; i < warLaneEnds.length; i++) {
      if (yStart >= warLaneEnds[i] + 2) {
        assigned = i;
        warLaneEnds[i] = yEnd;
        break;
      }
    }
    if (assigned === -1) {
      assigned = warLaneEnds.length;
      warLaneEnds.push(yEnd);
    }
    warMeta[w.id] = { slot: slotOrder(assigned) };
  }
  state.warLaneMeta = warMeta;

  // Eşzamanlı savaş/muharebelere grafik boyama ile farklı renkler ver; tek başına olanlar kırmızı kalır
  const warColorMeta = {};
  const allWars = srcEvents
    .filter(ev => isWarRecord(ev))
    .map(ev => {
      const iv = getWarInterval(ev);
      return { ev, s: iv.s, e: iv.e, isBattle: isSingleBattle(ev) };
    })
    .sort((a, b) => (a.s - b.s) || ((b.e - b.s) - (a.e - a.s)));

  const warAdj = new Map();
  for (const item of allWars) warAdj.set(item.ev.id, new Set());
  for (let i = 0; i < allWars.length; i++) {
    const a = allWars[i];
    for (let j = i + 1; j < allWars.length; j++) {
      const b = allWars[j];
      const tol = (a.isBattle && b.isBattle) ? 1.5 : 0.05;
      if (b.s <= a.e + tol && a.s <= b.e + tol) {
        warAdj.get(a.ev.id).add(b.ev.id);
        warAdj.get(b.ev.id).add(a.ev.id);
      }
    }
  }

  const assignedColorIdx = new Map();
  for (const item of allWars) {
    const neighbors = warAdj.get(item.ev.id);
    if (!neighbors || neighbors.size === 0) {
      assignedColorIdx.set(item.ev.id, 0);
      warColorMeta[item.ev.id] = { ...WAR_PALETTE[0], isConcurrent: false };
      continue;
    }
    const used = new Set();
    for (const nbId of neighbors) {
      if (assignedColorIdx.has(nbId)) used.add(assignedColorIdx.get(nbId));
    }
    let cIdx = 0;
    while (used.has(cIdx)) cIdx++;
    assignedColorIdx.set(item.ev.id, cIdx);
    const pal = WAR_PALETTE[cIdx % WAR_PALETTE.length];
    warColorMeta[item.ev.id] = { ...pal, isConcurrent: true };
  }
  state.warColorMeta = warColorMeta;

  // Yakın tarihli yazılı eserleri ana iskelet koridorunda (alt/üst kompakt kademelerle) üst üste binmeden diz
  const workMeta = {};
  const works = srcEvents
    .filter(ev => isWorkRecord(ev))
    .sort((a, b) => dateToDecimalYear(a.year, a.month, a.day) - dateToDecimalYear(b.year, b.month, b.day));
  const workSlotLastYear = [];
  const workSlotPattern = [0, -1, 1, -2, 2];
  const workGapY = state.civFocusId ? Math.max(3, Math.min(35, spanScale * 0.03)) : 35;
  for (const wk of works) {
    const y = dateToDecimalYear(wk.year, wk.month, wk.day);
    let assigned = -1;
    for (let i = 0; i < workSlotLastYear.length; i++) {
      if (y >= workSlotLastYear[i] + workGapY) {
        assigned = i;
        workSlotLastYear[i] = y;
        break;
      }
    }
    if (assigned === -1) {
      assigned = workSlotLastYear.length;
      workSlotLastYear.push(y);
    }
    const slot = assigned < workSlotPattern.length ? workSlotPattern[assigned] : ((assigned % 2 === 0 ? 1 : -1) * Math.ceil(assigned / 2));
    workMeta[wk.id] = { slot };
  }
  state.workLaneMeta = workMeta;

  // İsyan, devrim ve halk mücadelelerini ana iskelet koridorunda kompakt ve çakışmasız şeritlere diz
  const upMeta = {};
  const uprisings = srcEvents
    .filter(ev => isUprisingRecord(ev))
    .sort((a, b) => dateToDecimalYear(a.year, a.month, a.day) - dateToDecimalYear(b.year, b.month, b.day));
  const upEnds = [];
  const upPattern = [1, -1, 2, -2, 0];
  const upGapY = state.civFocusId ? Math.max(2, Math.min(10, spanScale * 0.015)) : 6;
  for (const u of uprisings) {
    const y0 = dateToDecimalYear(u.year, u.month, u.day);
    const y1 = isOngoingUprising(u) ? dateToDecimalYear(u.endYear, u.endMonth, u.endDay) : y0;
    let assigned = -1;
    for (let i = 0; i < upEnds.length; i++) {
      if (y0 >= upEnds[i] + upGapY) {
        assigned = i;
        upEnds[i] = y1;
        break;
      }
    }
    if (assigned === -1) {
      assigned = upEnds.length;
      upEnds.push(y1);
    }
    const slot = assigned < upPattern.length ? upPattern[assigned] : ((assigned % 2 === 0 ? 1 : -1) * Math.ceil(assigned / 2));
    upMeta[u.id] = { slot };
  }
  state.uprisingLaneMeta = upMeta;

  // Dinler, peygamberler ve dinsel hareketleri ana iskelet koridorunda çakışmasız şeritlere diz
  const relMeta = {};
  const rels = srcEvents
    .filter(ev => isReligionRecord(ev))
    .sort((a, b) => dateToDecimalYear(a.year, a.month, a.day) - dateToDecimalYear(b.year, b.month, b.day));
  const relEnds = [];
  const relPattern = [-1, 1, -2, 2, 0];
  const relGapY = state.civFocusId ? Math.max(3, Math.min(18, spanScale * 0.02)) : 18;
  for (const r of rels) {
    const y0 = dateToDecimalYear(r.year, r.month, r.day);
    const y1 = isOngoingReligion(r) ? dateToDecimalYear(r.endYear, r.endMonth, r.endDay) : y0;
    let assigned = -1;
    for (let i = 0; i < relEnds.length; i++) {
      if (y0 >= relEnds[i] + relGapY) {
        assigned = i;
        relEnds[i] = y1;
        break;
      }
    }
    if (assigned === -1) {
      assigned = relEnds.length;
      relEnds.push(y1);
    }
    const slot = assigned < relPattern.length ? relPattern[assigned] : ((assigned % 2 === 0 ? -1 : 1) * Math.ceil(assigned / 2));
    relMeta[r.id] = { slot };
  }
  state.religionLaneMeta = relMeta;

  // Tarih öncesi (fosil, mağara sanatı, göç, karşılaşma) kayıtlarını çakışmasız şeritlere diz
  const preMeta = {};
  const pres = srcEvents
    .filter(ev => isPrehistoryRecord(ev))
    .sort((a, b) => dateToDecimalYear(a.year, a.month, a.day) - dateToDecimalYear(b.year, b.month, b.day));
  const preEnds = [];
  const prePattern = [0, 1, -1, 2, -2];
  for (const p of pres) {
    const y0 = dateToDecimalYear(p.year, p.month, p.day);
    const y1 = isOngoingPrehistory(p) ? dateToDecimalYear(p.endYear, p.endMonth, p.endDay) : y0;
    let assigned = -1;
    for (let i = 0; i < preEnds.length; i++) {
      if (y0 >= preEnds[i] + 1500) {
        assigned = i;
        preEnds[i] = y1;
        break;
      }
    }
    if (assigned === -1) {
      assigned = preEnds.length;
      preEnds.push(y1);
    }
    const slot = assigned < prePattern.length ? prePattern[assigned] : ((assigned % 2 === 0 ? 1 : -1) * Math.ceil(assigned / 2));
    preMeta[p.id] = { slot };
  }
  state.prehistoryLaneMeta = preMeta;

  // Tarihi figürleri (👤) çakışmasız biyografi şeritlerine yerleştir
  recomputeFigureLanes();

  // Medeniyet iç doğrusundaki önemli olayları (⭐) çakışmasız şeritlere diz
  const msMeta = {};
  const milestones = srcEvents
    .filter(ev => isMilestoneRecord(ev))
    .sort((a, b) => dateToDecimalYear(a.year, a.month, a.day) - dateToDecimalYear(b.year, b.month, b.day));
  const msEnds = [];
  const msPattern = [0, 1, -1, 2, -2];
  const msGapY = Math.max(3, Math.min(24, spanScale * 0.025));
  for (const m of milestones) {
    const y0 = dateToDecimalYear(m.year, m.month, m.day);
    let assigned = -1;
    for (let i = 0; i < msEnds.length; i++) {
      if (y0 >= msEnds[i] + msGapY) {
        assigned = i;
        msEnds[i] = y0;
        break;
      }
    }
    if (assigned === -1) {
      assigned = msEnds.length;
      msEnds.push(y0);
    }
    const slot = assigned < msPattern.length ? msPattern[assigned] : ((assigned % 2 === 0 ? 1 : -1) * Math.ceil(assigned / 2));
    msMeta[m.id] = { slot };
  }
  state.milestoneLaneMeta = msMeta;
}

function recomputeFigureLanes() {
  const figMeta = {};
  const allFigs = (state.events || [])
    .filter(ev => isFigureRecord(ev))
    .sort((a, b) => dateToDecimalYear(a.year, a.month, a.day) - dateToDecimalYear(b.year, b.month, b.day));
  const visibleFigs = allFigs.filter(ev => isFigureVisible(ev));
  const packList = visibleFigs.length ? visibleFigs : allFigs;
  const figEnds = [];
  const figPattern = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 9, -9, 10, -10];
  const figGapY = 65;
  let maxAbs = 1;
  for (const f of packList) {
    const y0 = dateToDecimalYear(f.year, f.month, f.day);
    const y1 = (f.endYear !== undefined && f.endYear !== null) ? dateToDecimalYear(f.endYear, f.endMonth, f.endDay) : y0 + 60;
    let assigned = -1;
    for (let i = 0; i < figEnds.length; i++) {
      if (y0 >= figEnds[i] + figGapY) {
        assigned = i;
        figEnds[i] = y1;
        break;
      }
    }
    if (assigned === -1) {
      assigned = figEnds.length;
      figEnds.push(y1);
    }
    const slot = assigned < figPattern.length ? figPattern[assigned] : ((assigned % 2 === 0 ? 1 : -1) * Math.ceil((assigned + 1) / 2));
    figMeta[f.id] = { slot };
    if (Math.abs(slot) > maxAbs) maxAbs = Math.abs(slot);
  }
  state.figureLaneMeta = figMeta;
  state.figureMaxAbsSlot = maxAbs;
}

function getWarLaneOffsetPx(ev) {
  if (isSingleBattle(ev)) return 0;
  const m = state.warLaneMeta[ev.id];
  if (!m) return 0;
  const step = Math.max(7, Math.min(17, getLaneStepPx() * 0.48));
  return m.slot * step;
}

function getWorkLaneOffsetPx(ev) {
  const m = state.workLaneMeta[ev.id];
  if (!m) return 0;
  // Ana iskelet ile savaş çizgilerinden net ayrılması için ferah dikey kademe
  const step = Math.max(10, Math.min(22, getLaneStepPx() * 0.62));
  return m.slot * step;
}

function getUprisingLaneOffsetPx(ev) {
  const m = state.uprisingLaneMeta[ev.id];
  if (!m) return 0;
  const step = Math.max(9, Math.min(19, getLaneStepPx() * 0.56));
  return m.slot * step;
}

function getReligionLaneOffsetPx(ev) {
  const m = state.religionLaneMeta[ev.id];
  if (!m) return 0;
  const step = Math.max(11, Math.min(24, getLaneStepPx() * 0.68));
  return m.slot * step;
}

function getPrehistoryLaneOffsetPx(ev) {
  const m = state.prehistoryLaneMeta[ev.id];
  if (!m) return 0;
  const step = Math.max(14, Math.min(30, getLaneStepPx() * 0.80));
  return m.slot * step;
}

function getFigureLaneOffsetPx(ev) {
  const m = state.figureLaneMeta[ev.id];
  if (!m) return 0;
  const usableH = Math.max(400, canvasH - 100);
  const maxAbs = Math.max(1, state.figureMaxAbsSlot || 1);
  const fitStep = (usableH * 0.92) / (maxAbs * 2 + 1);
  // Yakınlaştırdıkça figür çizgileri daha da ferahlasın (38px -> 56px); etiketler ve duraklar çakışmasın
  const zoomBoost = state.cam.zoom > 0.02
    ? Math.min(1, Math.log10(state.cam.zoom / 0.02) / 1.3)
    : 0;
  const baseStep = Math.max(38, Math.min(48, fitStep * 1.45));
  const targetStep = Math.min(56, baseStep + zoomBoost * 12);
  const rowSpacingPx = state.geom ? (state.geom.R * 2 * PX_PER_CM * state.cam.zoom) : 99999;
  const rowCap = (rowSpacingPx * 0.84) / (maxAbs * 2 + 1);
  const step = Math.max(10, Math.min(targetStep, rowCap));
  const sign = m.slot >= 0 ? 1 : -1;
  // Ana tarih omurgasındaki yıl etiketlerinden temiz ayrışma tamponu
  const spinePad = Math.min(14, step * 0.28);
  return m.slot * step + sign * spinePad;
}

function getMilestoneLaneOffsetPx(ev) {
  const m = state.milestoneLaneMeta[ev.id];
  if (!m) return 0;
  const step = Math.max(12, Math.min(24, getLaneStepPx() * 0.66));
  return m.slot * step;
}

function getZoomBounds() {
  const minZoom = 0.000006;
  const maxZoom = Math.max(400, (64 * 365.25) / (Math.max(0.05, state.config.cmPerYear) * PX_PER_CM));
  return { minZoom, maxZoom };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      revision: DATA_REVISION,
      config: state.savedWorldState ? state.savedWorldState.config : state.config,
      events: state.events
    }));
  } catch (_) {}
}

function rebuildGeometry() {
  state.geom = buildSerpentineGeometry(state.config);
  computeSubLanes();
  updateHeaderInfo();
}

// =========================================================================
// 5. TEMA RENKLERİ
// =========================================================================
function readThemeColors() {
  const cs = getComputedStyle(document.documentElement);
  const get = (name, fb) => cs.getPropertyValue(name).trim() || fb;
  const isLight = document.documentElement.classList.contains("light") ||
    (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches && !document.documentElement.classList.contains("dark"));
  const catColors = {};
  for (const c of CATEGORIES) catColors[c.id] = get(c.cssVar, c.fallback);
  return {
    isLight,
    bg: get("--background", isLight ? "#f8fafc" : "#0f172a"),
    card: get("--card", isLight ? "#ffffff" : "#1e293b"),
    border: get("--border", isLight ? "#cbd5e1" : "#334155"),
    fg: get("--foreground", isLight ? "#0f172a" : "#f1f5f9"),
    muted: get("--muted-foreground", isLight ? "#64748b" : "#94a3b8"),
    primary: get("--primary", "#2563eb"),
    primaryFg: get("--primary-foreground", "#ffffff"),
    accent: get("--accent", isLight ? "#f1f5f9" : "#1e293b"),
    catColors
  };
}

let theme = readThemeColors();

// =========================================================================
// 6. KOORDİNATLAR, GENİŞ ŞERİT ARALIKLARI & KAMERA
// =========================================================================
const canvas = document.getElementById("timelineCanvas");
const ctx = canvas.getContext("2d");
const container = document.getElementById("canvasContainer");
let canvasW = 800, canvasH = 600, dpr = 1;

function worldToScreen(wx, wy) {
  const k = PX_PER_CM * state.cam.zoom;
  return { x: wx * k + state.cam.panX, y: wy * k + state.cam.panY };
}

function screenToWorld(sx, sy) {
  const k = PX_PER_CM * state.cam.zoom;
  return { x: (sx - state.cam.panX) / k, y: (sy - state.cam.panY) / k };
}

function yearToArcCm(yearDec) { return (yearDec - state.config.startYear) * state.config.cmPerYear; }
function arcCmToYear(s) { return state.config.startYear + s / state.config.cmPerYear; }

function getViewportWorldBounds(padPx = 280) {
  const tl = screenToWorld(-padPx, -padPx);
  const br = screenToWorld(canvasW + padPx, canvasH + padPx);
  return { minX: Math.min(tl.x, br.x), maxX: Math.max(tl.x, br.x), minY: Math.min(tl.y, br.y), maxY: Math.max(tl.y, br.y) };
}

// Tüm medeniyet şeritlerinin ekrana sığarak kronolojik sıralamayı net göstermesi için ekran yüksekliği bütçeli şerit aralığı
function getLaneStepPx() {
  const rowSpacingPx = state.geom.R * 2 * PX_PER_CM * state.cam.zoom;
  const usableH = Math.max(320, canvasH - 96);
  if (state.filterCategory !== "all") {
    return Math.max(14, Math.min(34, (usableH * 0.72) / 10, rowSpacingPx * 0.16));
  }
  const totalSlots = Math.max(10, state.totalGlobalSlots || 36);
  const fitStep = (usableH * 0.90) / totalSlots;
  const zoomBoost = state.cam.zoom > 0.025
    ? Math.min(1, Math.log10(state.cam.zoom / 0.025) / 1.4)
    : 0;
  const viewportCap = Math.min(28, fitStep * (1 + zoomBoost * 0.45));
  const rowCap = (rowSpacingPx * 0.84) / totalSlots;
  return Math.max(0.8, Math.min(viewportCap, rowCap));
}

function getEventLaneOffsetPx(ev) {
  const meta = state.subLaneMeta[ev.id] || { subIndex: 0, subCount: 1, centeredGlobal: 0 };
  const step = getLaneStepPx();

  if (state.filterCategory !== "all") {
    const centeredSub = meta.subIndex - (meta.subCount - 1) / 2;
    return centeredSub * step;
  }
  return meta.centeredGlobal * step;
}

function fitAll(animate = true) {
  const b = state.geom.bounds;
  const padCmX = Math.max(20, state.geom.R * 1.3);
  const padCmY = Math.max(20, state.geom.R * 1.4);
  const worldW = Math.max(20, (b.maxX - b.minX) + padCmX * 2);
  const worldH = Math.max(20, (b.maxY - b.minY) + padCmY * 2);

  const availW = Math.max(200, canvasW - 40);
  const availH = Math.max(200, canvasH - 90);
  const { minZoom, maxZoom } = getZoomBounds();
  const zoom = Math.max(minZoom, Math.min(maxZoom, Math.min(availW / (worldW * PX_PER_CM), availH / (worldH * PX_PER_CM))));

  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  const panX = canvasW / 2 - cx * PX_PER_CM * zoom;
  const panY = canvasH / 2 - cy * PX_PER_CM * zoom - 6;

  if (animate) {
    state.targetCamSpeed = 0.22;
    state.targetCam = { zoom, panX, panY };
    requestRender();
  } else {
    state.cam = { zoom, panX, panY };
    state.targetCam = null;
    requestRender();
  }
}

// Medeniyetler Çağı (MÖ 5.500 – MS 2030) odaklı başlangıç / tek tık görünümü (1 cm = 1 yıl bozulmadan!)
function fitCivilizationsEra(animate = true) {
  if (!state.geom) return;
  const sStart = yearToArcCm(-5500);
  const sEnd = yearToArcCm(2030);
  const pA = evalCurveAtCm(state.geom, sStart);
  const pB = evalCurveAtCm(state.geom, sEnd);
  const spanW = Math.max(400, Math.abs(pB.x - pA.x) + 1200);
  const availW = Math.max(240, canvasW - 60);
  const { minZoom, maxZoom } = getZoomBounds();
  const zoom = Math.max(minZoom, Math.min(maxZoom, availW / (spanW * PX_PER_CM)));
  const cx = (pA.x + pB.x) / 2;
  const cy = (pA.y + pB.y) / 2;
  const panX = canvasW / 2 - cx * PX_PER_CM * zoom;
  const panY = canvasH / 2 - cy * PX_PER_CM * zoom - 8;

  if (animate) {
    state.targetCamSpeed = 0.22;
    state.targetCam = { zoom, panX, panY };
    requestRender();
  } else {
    state.cam = { zoom, panX, panY };
    state.targetCam = null;
    requestRender();
  }
}

function flyToYear(yearDec, desiredZoom = null) {
  const s = yearToArcCm(yearDec);
  const pt = evalCurveAtCm(state.geom, s);
  const { minZoom, maxZoom } = getZoomBounds();
  const zoom = Math.max(minZoom, Math.min(maxZoom, desiredZoom !== null ? desiredZoom : Math.max(state.cam.zoom, 0.16)));
  const panX = canvasW / 2 - pt.x * PX_PER_CM * zoom;
  const panY = canvasH / 2 - pt.y * PX_PER_CM * zoom;
  state.targetCamSpeed = 0.22;
  state.targetCam = { zoom, panX, panY };
  requestRender();
}

// Mıknatıslı akıcı yakınlaştırma: fare doğruya yakınsa yakınlaşırken doğruyu imleçte sabit tutar
function zoomAround(screenX, screenY, factor, smooth = false, magnetic = false) {
  const { minZoom, maxZoom } = getZoomBounds();
  const baseCam = (smooth && state.targetCam) ? state.targetCam : state.cam;
  let anchorX = screenX, anchorY = screenY;

  if (magnetic && factor > 1) {
    const kBase = PX_PER_CM * baseCam.zoom;
    const wx = (screenX - baseCam.panX) / kBase;
    const wy = (screenY - baseCam.panY) / kBase;
    const closest = closestPointOnCurve(state.geom, wx, wy);
    if (closest.distCm * kBase <= 52) {
      anchorX = closest.x * kBase + baseCam.panX;
      anchorY = closest.y * kBase + baseCam.panY;
    }
  }

  const oldZoom = baseCam.zoom;
  const newZoom = Math.max(minZoom, Math.min(maxZoom, oldZoom * factor));
  const ratio = newZoom / oldZoom;
  const nextPanX = anchorX - (anchorX - baseCam.panX) * ratio;
  const nextPanY = anchorY - (anchorY - baseCam.panY) * ratio;

  if (smooth) {
    state.targetCamSpeed = 0.36;
    state.targetCam = { zoom: newZoom, panX: nextPanX, panY: nextPanY };
  } else {
    state.targetCam = null;
    state.cam = { zoom: newZoom, panX: nextPanX, panY: nextPanY };
  }
  requestRender();
}

