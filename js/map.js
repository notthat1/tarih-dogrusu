// =========================================================================
// 10c. ETKİLEŞİMLİ TARİHSEL DÜNYA HARİTASI (ZAMAN KAYDIRICILI HAKİMİYET ALANLARI)
// =========================================================================
const mapState = {
  open: false,
  map: null,
  tileLayer: null,
  modernLabelsLayer: null,
  basemapMode: "atlas", // "atlas" | "satellite"
  showModernLabels: true,
  otherLayerGroup: null,
  focusLayerGroup: null,
  citiesLayerGroup: null,
  eventsLayerGroup: null,
  focusCivId: null,
  focusFigureId: null,
  currentYear: 0,
  rangeMode: "civ", // "civ" | "all" | "prehistory" | "figure"
  playing: false,
  playTimer: null,
  playSpeed: 1,
  playFloatYear: 0,
  playLastTs: 0
};

function getModernCityLocation(cityName) {
  const entry = window.CITY_MODERN_LOCATIONS && window.CITY_MODERN_LOCATIONS[cityName];
  if (!entry) return "";
  const lang = getLang();
  return entry[lang] || entry.tr || entry.en || "";
}

function getShortModernCityLabel(fullModern) {
  if (!fullModern) return "";
  // Parantez içi uzun detayları kısaltıp net "Bugünkü Yer, Ülke" özetini döndür
  const cleaned = fullModern.replace(/\s*\([^)]*\)/g, "").replace(/\s+,/g, ",").trim();
  return cleaned.length > 28 ? cleaned.slice(0, 27) + "…" : cleaned;
}

function updateMapBasemapControlsUI() {
  const btnAtlas = document.getElementById("btnMapBasemapAtlas");
  const btnSat = document.getElementById("btnMapBasemapSatellite");
  const btnMod = document.getElementById("btnMapModernLabels");
  const isSat = mapState.basemapMode === "satellite";
  const clsAct = "px-2 py-1 rounded-md font-medium bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer transition";
  const clsIdle = "px-2 py-1 rounded-md font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer transition";
  if (btnAtlas) btnAtlas.className = isSat ? clsIdle : clsAct;
  if (btnSat) btnSat.className = isSat ? clsAct : clsIdle;
  if (btnMod) {
    btnMod.className = mapState.showModernLabels
      ? "px-2 py-1.5 rounded-lg border border-emerald-500/50 bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 cursor-pointer transition"
      : "px-2 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--accent)] text-xs font-medium cursor-pointer transition";
  }
}

function resampleRing(ring, n = 44) {
  if (!ring || ring.length < 3) return ring || [];
  let area = 0;
  for (let i = 0; i < ring.length; i++) {
    const p1 = ring[i], p2 = ring[(i + 1) % ring.length];
    area += (p1[1] * p2[0] - p2[1] * p1[0]);
  }
  const pts = area < 0 ? [...ring].reverse() : [...ring];
  let northIdx = 0;
  for (let i = 1; i < pts.length; i++) {
    if (pts[i][0] > pts[northIdx][0] || (pts[i][0] === pts[northIdx][0] && pts[i][1] < pts[northIdx][1])) {
      northIdx = i;
    }
  }
  const ordered = pts.slice(northIdx).concat(pts.slice(0, northIdx));
  const segLens = [];
  let total = 0;
  for (let i = 0; i < ordered.length; i++) {
    const a = ordered[i], b = ordered[(i + 1) % ordered.length];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segLens.push(d);
    total += d;
  }
  if (total <= 1e-6) return ordered;
  const out = [];
  let seg = 0, acc = 0;
  for (let k = 0; k < n; k++) {
    const target = (k / n) * total;
    while (seg < segLens.length - 1 && acc + segLens[seg] < target) {
      acc += segLens[seg];
      seg++;
    }
    const a = ordered[seg], b = ordered[(seg + 1) % ordered.length];
    const t = segLens[seg] > 1e-9 ? (target - acc) / segLens[seg] : 0;
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
}

function smoothRingChaikin(ring) {
  if (!ring || ring.length < 4 || ring.length > 96) return ring;
  const out = [];
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n];
    out.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]]);
    out.push([0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
  }
  return out;
}

function morphRings(ringsA, ringsB, t) {
  if (t <= 0.001) return ringsA;
  if (t >= 0.999) return ringsB;
  if (ringsA.length === 1 && ringsB.length === 1) {
    const a = resampleRing(ringsA[0], 64);
    const b = resampleRing(ringsB[0], 64);
    const morphed = a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t]);
    return [smoothRingChaikin(morphed)];
  }
  const common = Math.min(ringsA.length, ringsB.length);
  const res = [];
  for (let i = 0; i < common; i++) {
    const a = resampleRing(ringsA[i], 48);
    const b = resampleRing(ringsB[i], 48);
    const morphed = a.map((p, j) => [p[0] + (b[j][0] - p[0]) * t, p[1] + (b[j][1] - p[1]) * t]);
    res.push(smoothRingChaikin(morphed));
  }
  if (t < 0.5 && ringsA.length > common) {
    for (let i = common; i < ringsA.length; i++) res.push(ringsA[i]);
  } else if (t >= 0.5 && ringsB.length > common) {
    for (let i = common; i < ringsB.length; i++) res.push(ringsB[i]);
  }
  return res;
}

function getTerritoryAtYear(terr, year) {
  if (!terr || !terr.stages || !terr.stages.length) return null;
  const stages = terr.stages;
  if (stages.length === 1 || year <= stages[0].year) {
    return { rings: stages[0].rings, label: stages[0].label };
  }
  const last = stages[stages.length - 1];
  if (year >= last.year) {
    return { rings: last.rings, label: last.label };
  }
  for (let i = 0; i < stages.length - 1; i++) {
    const a = stages[i], b = stages[i + 1];
    if (year >= a.year && year <= b.year) {
      const span = Math.max(1, b.year - a.year);
      const t = (year - a.year) / span;
      const activeLabel = t < 0.5 ? a.label : b.label;
      return { rings: morphRings(a.rings, b.rings, t), label: activeLabel };
    }
  }
  return { rings: last.rings, label: last.label };
}

function getRingCentroid(ring) {
  if (!ring || !ring.length) return [20, 20];
  let la = 0, lo = 0;
  for (const p of ring) { la += p[0]; lo += p[1]; }
  return [la / ring.length, lo / ring.length];
}

function updateMapBasemapTheme() {
  if (!mapState.map || typeof L === "undefined") return;
  const isDark = document.documentElement.classList.contains("dark");
  const isSat = mapState.basemapMode === "satellite";
  const tileUrl = isSat
    ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
    : (isDark
        ? "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
        : "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}");

  if (mapState.tileLayer) mapState.map.removeLayer(mapState.tileLayer);
  if (mapState.modernLabelsLayer) {
    mapState.map.removeLayer(mapState.modernLabelsLayer);
    mapState.modernLabelsLayer = null;
  }

  mapState.tileLayer = L.tileLayer(tileUrl, {
    maxZoom: isSat ? 16 : 12,
    minZoom: 2,
    attribution: isSat ? "Imagery &copy; Esri, Maxar, Earthstar Geographics" : "Tiles &copy; Esri"
  }).addTo(mapState.map);

  if (mapState.showModernLabels) {
    const refUrl = isSat
      ? "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
      : (isDark
          ? "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
          : "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}");
    mapState.modernLabelsLayer = L.tileLayer(refUrl, {
      maxZoom: isSat ? 16 : 12,
      minZoom: 2,
      opacity: isSat ? 0.88 : 0.72,
      pane: "overlayPane"
    }).addTo(mapState.map);
  }

  updateMapBasemapControlsUI();
}

function setMapBasemapMode(mode) {
  if (mode !== "atlas" && mode !== "satellite") return;
  mapState.basemapMode = mode;
  try { localStorage.setItem("tarih_dogrusu_map_basemap", mode); } catch {}
  updateMapBasemapTheme();
  if (mapState.open) renderMapAtYear();
}

function toggleMapModernLabels() {
  mapState.showModernLabels = !mapState.showModernLabels;
  try { localStorage.setItem("tarih_dogrusu_map_modern_labels", mapState.showModernLabels ? "1" : "0"); } catch {}
  updateMapBasemapTheme();
  if (mapState.open) renderMapAtYear();
}

function ensureLeafletMap() {
  if (mapState.map || typeof L === "undefined") return;
  mapState.map = L.map("historyMapContainer", {
    center: [32, 35],
    zoom: 3,
    minZoom: 2,
    maxZoom: 15,
    worldCopyJump: true,
    zoomControl: true
  });
  updateMapBasemapTheme();
  mapState.otherLayerGroup = L.layerGroup().addTo(mapState.map);
  mapState.focusLayerGroup = L.layerGroup().addTo(mapState.map);
  mapState.citiesLayerGroup = L.layerGroup().addTo(mapState.map);
  mapState.eventsLayerGroup = L.layerGroup().addTo(mapState.map);
  mapState.routesLayerGroup = L.layerGroup().addTo(mapState.map);
}

const PREHISTORY_SLIDER_STOPS = [
  [0, -7000000],
  [280, -1850000],
  [480, -315000],
  [760, -40000],
  [1000, -3400]
];

function prehistorySliderToYear(pos) {
  const p = Math.max(0, Math.min(1000, Number(pos)));
  for (let i = 0; i < PREHISTORY_SLIDER_STOPS.length - 1; i++) {
    const [p0, y0] = PREHISTORY_SLIDER_STOPS[i];
    const [p1, y1] = PREHISTORY_SLIDER_STOPS[i + 1];
    if (p >= p0 && p <= p1) {
      const f = (p - p0) / Math.max(1, p1 - p0);
      return Math.round(y0 + (y1 - y0) * f);
    }
  }
  return -3400;
}

function yearToPrehistorySlider(year) {
  const y = Math.max(-7000000, Math.min(-3400, Number(year)));
  for (let i = 0; i < PREHISTORY_SLIDER_STOPS.length - 1; i++) {
    const [p0, y0] = PREHISTORY_SLIDER_STOPS[i];
    const [p1, y1] = PREHISTORY_SLIDER_STOPS[i + 1];
    if (y >= y0 && y <= y1) {
      const f = (y - y0) / Math.max(1, y1 - y0);
      return Math.round(p0 + (p1 - p0) * f);
    }
  }
  return 1000;
}

const PREHISTORY_MIGRATION_ROUTES = [
  {
    id: "route-erectus",
    startYear: -1850000,
    color: "#ea580c",
    label: { tr: "Afrika'dan İlk Çıkış (Homo erectus, ~1,85M)", en: "Out of Africa I (Homo erectus, ~1.85 Ma)", ru: "Первый выход из Африки (Homo erectus, ~1,85 млн)" },
    pts: [[4.0, 36.0], [12.5, 43.3], [31.5, 35.5], [41.3, 44.2], [32.0, 68.0], [23.0, 95.0], [-7.2, 110.5]]
  },
  {
    id: "route-ooa-sapiens",
    startYear: -70000,
    color: "#2563eb",
    label: { tr: "Büyük Afrika'dan Çıkış (Homo sapiens, ~70B)", en: "Out of Africa II (Homo sapiens, ~70 ka)", ru: "Великий исход из Африки (Homo sapiens, ~70 тыс.)" },
    pts: [[9.0, 39.0], [12.6, 43.3], [22.0, 56.0], [21.0, 78.0], [14.0, 102.0], [34.0, 110.0]]
  },
  {
    id: "route-sahul",
    startYear: -65000,
    color: "#0891b2",
    label: { tr: "Sahul / Avustralya Deniz Geçişi (~65B)", en: "Sahul / Australia Maritime Crossing (~65 ka)", ru: "Морской переход в Сахул / Австралию (~65 тыс.)" },
    pts: [[10.0, 104.0], [-4.9, 119.6], [-8.5, 121.0], [-12.5, 133.0], [-25.0, 138.0]]
  },
  {
    id: "route-europe",
    startYear: -45000,
    color: "#7c3aed",
    label: { tr: "Avrupa'ya Yayılım (~45B)", en: "Dispersal into Europe (~45 ka)", ru: "Расселение в Европу (~45 тыс.)" },
    pts: [[32.0, 35.5], [40.5, 29.0], [43.0, 25.4], [45.0, 21.9], [46.0, 10.0], [44.5, 1.5], [43.4, -4.1]]
  },
  {
    id: "route-siberia",
    startYear: -45000,
    color: "#0284c7",
    label: { tr: "Orta Asya & Arktik Sibirya (~45B–32B)", en: "Central Asia & Arctic Siberia (~45–32 ka)", ru: "Средняя Азия и Арктическая Сибирь (~45–32 тыс.)" },
    pts: [[34.0, 62.0], [51.4, 84.7], [57.7, 71.2], [70.7, 135.4], [66.0, 175.0]]
  },
  {
    id: "route-americas",
    startYear: -18000,
    color: "#059669",
    label: { tr: "Beringia & Amerika'nın İskânı (~18B–12B)", en: "Beringia & Peopling of the Americas (~18–12 ka)", ru: "Берингия и заселение Америки (~18–12 тыс.)" },
    pts: [[66.0, -168.0], [60.0, -145.0], [46.0, -124.0], [32.8, -106.3], [19.4, -99.1], [-13.5, -72.0], [-47.2, -70.8]]
  }
];

function getMapYearsPerSec() {
  if (mapState.rangeMode === "prehistory") {
    // Slider units per second (0..1000 in ~20s at 1x)
    return Math.max(8, 50 * (mapState.playSpeed || 1));
  }
  const slider = document.getElementById("mapYearSlider");
  const minY = slider ? Number(slider.min) : -4500;
  const maxY = slider ? Number(slider.max) : 2026;
  const span = Math.max(10, maxY - minY);
  const baseRate = mapState.rangeMode === "figure"
    ? Math.max(1.5, span / 16)
    : Math.max(2, span / 18);
  return Math.max(0.5, baseRate * (mapState.playSpeed || 1));
}

function updateMapSpeedUI() {
  const spd = mapState.playSpeed || 1;
  document.querySelectorAll("#mapSpeedControls button[data-map-speed]").forEach(btn => {
    const val = Number(btn.dataset.mapSpeed);
    const active = Math.abs(val - spd) < 0.001;
    btn.className = `map-speed-btn px-1.5 py-0.5 rounded font-mono cursor-pointer transition ${
      active
        ? "bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold"
        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
    }`;
  });
  const rateLbl = document.getElementById("mapSpeedRateLbl");
  if (rateLbl) {
    if (mapState.rangeMode === "prehistory") {
      rateLbl.textContent = `${spd}× log`;
    } else {
      const yps = getMapYearsPerSec();
      const formatted = yps >= 10 ? Math.round(yps) : (Math.round(yps * 10) / 10);
      rateLbl.textContent = `~${formatted} ${t("yearsPerSecUnit")}`;
    }
  }
}

function setMapPlaySpeed(speed) {
  const val = Number(speed);
  if (!Number.isFinite(val) || val <= 0) return;
  mapState.playSpeed = val;
  try { localStorage.setItem("tarih_dogrusu_map_speed", String(val)); } catch {}
  if (mapState.playing) {
    mapState.playLastTs = performance.now();
  }
  updateMapSpeedUI();
}

function stopMapAnimation() {
  mapState.playing = false;
  if (mapState.playTimer) { clearInterval(mapState.playTimer); mapState.playTimer = null; }
  const icon = document.getElementById("mapPlayIcon");
  if (icon) icon.innerHTML = `<polygon points="6 4 20 12 6 20 6 4"/>`;
}

function toggleMapAnimation() {
  if (mapState.playing) { stopMapAnimation(); return; }
  const slider = document.getElementById("mapYearSlider");
  const minVal = Number(slider.min), maxVal = Number(slider.max);
  mapState.playing = true;
  if (mapState.rangeMode === "prehistory") {
    let pos = yearToPrehistorySlider(mapState.currentYear);
    if (pos >= maxVal) pos = minVal;
    mapState.playFloatYear = pos;
  } else {
    if (mapState.currentYear >= maxVal) mapState.currentYear = minVal;
    mapState.playFloatYear = mapState.currentYear;
  }
  mapState.playLastTs = performance.now();
  const icon = document.getElementById("mapPlayIcon");
  if (icon) icon.innerHTML = `<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>`;
  mapState.playTimer = setInterval(() => {
    const now = performance.now();
    const dt = Math.min(0.25, Math.max(0.01, (now - mapState.playLastTs) / 1000));
    mapState.playLastTs = now;
    const curMax = Number(slider.max);
    mapState.playFloatYear = Math.min(curMax, mapState.playFloatYear + getMapYearsPerSec() * dt);
    if (mapState.rangeMode === "prehistory") {
      const nextY = prehistorySliderToYear(mapState.playFloatYear);
      if (nextY !== mapState.currentYear) setMapYear(nextY);
      if (mapState.playFloatYear >= curMax) { setMapYear(-3400); stopMapAnimation(); }
    } else {
      const nextY = Math.round(mapState.playFloatYear);
      if (nextY !== mapState.currentYear) setMapYear(nextY);
      if (mapState.playFloatYear >= curMax) { setMapYear(curMax); stopMapAnimation(); }
    }
  }, 50);
}

function syncMapSliderBounds() {
  const slider = document.getElementById("mapYearSlider");
  const minLbl = document.getElementById("mapSliderMinLbl");
  const maxLbl = document.getElementById("mapSliderMaxLbl");
  const btnCiv = document.getElementById("btnMapRangeCiv");
  const btnAll = document.getElementById("btnMapRangeAll");
  const btnPre = document.getElementById("btnMapRangePrehistory");
  const btnFig = document.getElementById("btnMapRangeFigure");
  const focusEv = state.events.find(e => e.id === mapState.focusCivId);
  const focusFig = state.events.find(e => e.id === mapState.focusFigureId && isFigureRecord(e));

  if (btnFig) btnFig.classList.toggle("hidden", !focusFig);

  const useFig = mapState.rangeMode === "figure" && Boolean(focusFig);
  const usePre = !useFig && mapState.rangeMode === "prehistory";
  const useCiv = !useFig && !usePre && mapState.rangeMode === "civ" && focusEv && focusEv.endYear !== undefined && focusEv.endYear !== null;

  if (useFig) {
    const minY = Math.floor(focusFig.year);
    const maxY = Math.ceil((focusFig.endYear !== undefined && focusFig.endYear !== null) ? focusFig.endYear : focusFig.year + 50);
    slider.min = String(minY);
    slider.max = String(maxY);
    slider.step = "1";
    if (mapState.currentYear < minY) mapState.currentYear = minY;
    if (mapState.currentYear > maxY) mapState.currentYear = maxY;
    slider.value = String(Math.round(mapState.currentYear));
    minLbl.textContent = formatYearLabel(minY);
    maxLbl.textContent = formatYearLabel(maxY);
  } else if (usePre) {
    slider.min = "0";
    slider.max = "1000";
    slider.step = "1";
    if (mapState.currentYear > -3400 || mapState.currentYear < -7000000) mapState.currentYear = -7000000;
    slider.value = String(yearToPrehistorySlider(mapState.currentYear));
    minLbl.textContent = formatYearLabel(-7000000);
    maxLbl.textContent = formatYearLabel(-3400);
  } else {
    const minY = useCiv ? Math.floor(focusEv.year) : -4500;
    const maxY = useCiv ? Math.ceil(focusEv.endYear) : 2026;
    slider.min = String(minY);
    slider.max = String(maxY);
    slider.step = "1";
    if (mapState.currentYear < minY) mapState.currentYear = minY;
    if (mapState.currentYear > maxY) mapState.currentYear = maxY;
    slider.value = String(Math.round(mapState.currentYear));
    minLbl.textContent = formatYearLabel(minY);
    maxLbl.textContent = formatYearLabel(maxY);
  }

  const clsActive = "px-2.5 py-1 rounded-md font-medium cursor-pointer transition bg-[var(--primary)] text-[var(--primary-foreground)]";
  const clsIdle = "px-2.5 py-1 rounded-md font-medium cursor-pointer transition text-[var(--muted-foreground)] hover:text-[var(--foreground)]";
  if (btnCiv) btnCiv.className = useCiv ? clsActive : clsIdle;
  if (btnAll) btnAll.className = (!useFig && !useCiv && !usePre) ? clsActive : clsIdle;
  if (btnPre) btnPre.className = usePre ? clsActive : clsIdle;
  if (btnFig) btnFig.className = `${focusFig ? "" : "hidden "}px-2.5 py-1 rounded-md font-medium cursor-pointer transition ${useFig ? "bg-rose-600 text-white" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"}`;
  updateMapSpeedUI();
}

function setMapYear(year) {
  mapState.currentYear = Math.round(year);
  const slider = document.getElementById("mapYearSlider");
  if (slider) {
    slider.value = mapState.rangeMode === "prehistory"
      ? String(yearToPrehistorySlider(mapState.currentYear))
      : String(mapState.currentYear);
  }
  renderMapAtYear();
}

function renderPrehistoryMapAtYear() {
  const Y = mapState.currentYear;
  const lang = getLang();
  const flagEl = document.getElementById("mapFocusFlag");
  const stageCap = document.getElementById("mapStageCaption");
  const outsideNotice = document.getElementById("mapOutsideNotice");
  const eventsOverlay = document.getElementById("mapYearEventsOverlay");
  if (flagEl) flagEl.classList.add("hidden");
  if (outsideNotice) outsideNotice.classList.add("hidden");
  document.getElementById("mapModalTitle").textContent = t("mapRangePrehistory");
  document.getElementById("mapYearBadge").textContent = formatYearLabel(Y);

  // 1) Draw active migration routes up to year Y
  if (mapState.routesLayerGroup && typeof L.polyline === "function") {
    for (const rt of PREHISTORY_MIGRATION_ROUTES) {
      if (Y >= rt.startYear) {
        const recent = Math.abs(Y - rt.startYear) <= Math.max(20000, Math.abs(rt.startYear) * 0.25);
        const line = L.polyline(rt.pts, {
          color: rt.color,
          weight: recent ? 3.5 : 2.2,
          opacity: recent ? 0.9 : 0.48,
          dashArray: "8 6"
        }).addTo(mapState.routesLayerGroup);
        line.bindTooltip(`<strong>🧭 ${escapeHtml(rt.label[lang] || rt.label.tr)}</strong>`, { sticky: true });
      }
    }
  }

  // 2) Draw all geocoded prehistory records discovered up to year Y
  const preEvents = state.events
    .filter(ev => isPrehistoryRecord(ev) && ev.year <= Y && window.EVENT_COORDS && window.EVENT_COORDS[ev.id])
    .sort((a, b) => b.year - a.year);

  const highlightSpan = Y < -1000000 ? 600000 : (Y < -100000 ? 90000 : (Y < -20000 ? 15000 : 3000));
  const recentHits = [];

  for (const ev of preEvents) {
    const gc = window.EVENT_COORDS[ev.id];
    const endY = (ev.endYear !== undefined && ev.endYear !== null) ? ev.endYear : ev.year;
    const isFresh = (Y >= ev.year && Y <= endY + highlightSpan);
    if (isFresh) recentHits.push(ev);
    const pIcon = ev.prehistoryType === "art" ? "🎨" : (ev.prehistoryType === "migration" ? "🧭" : (ev.prehistoryType === "encounter" ? "🧬" : "🦴"));
    const col = ev.color || "#c2410c";
    const locTitle = getLocalizedTitle(ev);
    const locNote = getLocalizedNote(ev);
    const shortNote = locNote.length > 150 ? locNote.slice(0, 149) + "…" : locNote;

    const icon = L.divIcon({
      className: "map-prehistory-pin",
      html: `<div style="display:inline-flex;align-items:center;gap:4px;padding:${isFresh ? "3px 7px" : "2px 5px"};border-radius:999px;background:${isFresh ? col : "rgba(15,23,42,0.72)"};color:#fff;font-size:${isFresh ? "10.5px" : "9.5px"};font-weight:${isFresh ? "700" : "500"};opacity:${isFresh ? "1" : "0.62"};border:${isFresh ? "2px solid #fff" : "1px solid rgba(255,255,255,0.45)"};box-shadow:0 2px 8px rgba(0,0,0,0.35);white-space:nowrap;"><span>${pIcon}</span>${isFresh ? `<span>${escapeHtml(locTitle.split("(")[0].trim().slice(0, 22))}</span>` : ""}</div>`,
      iconSize: [0, 0],
      iconAnchor: [10, 10]
    });
    const mk = L.marker([gc.lat, gc.lng], { icon }).addTo(mapState.eventsLayerGroup);
    mk.bindTooltip(
      `<div class="font-bold">${pIcon} ${escapeHtml(locTitle)}</div><div class="text-[10.5px] font-semibold text-emerald-500">📍 ${escapeHtml(getLocalizedPlace(gc.place))}</div><div class="text-[11px] opacity-80">${escapeHtml(formatEventDate(ev))}${ev.endYear ? " – " + escapeHtml(formatEventDate(ev, true)) : ""}</div>${shortNote ? `<div class="text-[11px] mt-0.5 max-w-[240px] whitespace-normal">${escapeHtml(shortNote)}</div>` : ""}`,
      { direction: "top", offset: [0, -8] }
    );
    mk.on("click", () => {
      closeHistoryMap();
      selectEvent(ev.id, true);
      flyToYear(ev.year, Math.max(state.cam.zoom, 0.002));
    });
  }

  stageCap.textContent = `${t("mapPrehistoryCaption")} · ${preEvents.length} ${t("eventsShort")}`;

  if (eventsOverlay) {
    const showList = recentHits.length ? recentHits.slice(0, 5) : preEvents.slice(0, 4);
    if (showList.length) {
      eventsOverlay.classList.remove("hidden");
      eventsOverlay.innerHTML = `<div class="font-bold text-[11px] uppercase tracking-wide text-[var(--muted-foreground)] mb-1.5 flex items-center justify-between"><span>🦴 ${escapeHtml(formatYearLabel(Y))}</span><span>${preEvents.length}</span></div>` +
        `<div class="space-y-1 max-h-40 overflow-y-auto thin-scroll">${showList.map(ev => {
          const gc = window.EVENT_COORDS[ev.id];
          return `<div class="p-1.5 rounded-lg bg-[var(--background)]/90 border border-[var(--border)] leading-snug"><div class="font-semibold text-[var(--foreground)]">${escapeHtml(getLocalizedTitle(ev))}</div><div class="text-[10px] text-[var(--muted-foreground)]">${escapeHtml(formatEventDate(ev))} · 📍 ${escapeHtml(getLocalizedPlace(gc.place))}</div></div>`;
        }).join("")}</div>`;
    } else {
      eventsOverlay.classList.add("hidden");
    }
  }

  // Epoch quick-jump chips for Prehistory
  const epochBox = document.getElementById("mapEpochChips");
  const preStops = [-7000000, -4400000, -3200000, -1850000, -1000000, -315000, -70000, -40000, -15000, -9600, -4100];
  epochBox.innerHTML = `<span class="text-[var(--muted-foreground)] shrink-0 font-medium">${escapeHtml(t("periodsLabel"))}:</span>` +
    preStops.map(sy => {
      const near = Math.abs(yearToPrehistorySlider(sy) - yearToPrehistorySlider(Y)) <= 22;
      return `<button type="button" data-pre-year="${sy}" class="px-2 py-0.5 rounded-md border whitespace-nowrap cursor-pointer transition ${
        near ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent font-semibold"
             : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
      }">${escapeHtml(formatYearLabel(sy))}</button>`;
    }).join("");
  epochBox.querySelectorAll("button[data-pre-year]").forEach(btn => {
    btn.addEventListener("click", () => { stopMapAnimation(); setMapYear(Number(btn.dataset.preYear)); });
  });
  const otherBar = document.getElementById("mapOtherCivsBar");
  if (otherBar) otherBar.innerHTML = "";
}

function renderFigureJourneyMapAtYear() {
  const fig = state.events.find(e => e.id === mapState.focusFigureId && isFigureRecord(e));
  if (!fig) return;
  const Y = mapState.currentYear;
  const lang = getLang();
  const fg = getFigureGroupInfo(fig);
  const col = fg.color || "#dc2626";
  const flagEl = document.getElementById("mapFocusFlag");
  const stageCap = document.getElementById("mapStageCaption");
  const outsideNotice = document.getElementById("mapOutsideNotice");
  const eventsOverlay = document.getElementById("mapYearEventsOverlay");
  const legendDot = document.getElementById("mapLegendFocusDot");
  if (flagEl) flagEl.classList.add("hidden");
  if (outsideNotice) outsideNotice.classList.add("hidden");
  if (legendDot) {
    legendDot.style.background = col;
    legendDot.style.borderColor = col;
  }

  const figTitle = getLocalizedTitle(fig);
  document.getElementById("mapModalTitle").textContent = `${fg.icon} ${figTitle}`;
  document.getElementById("mapYearBadge").textContent = formatYearLabel(Y);

  // 1) Subtle background civilizations active at year Y for geopolitical context
  const terrMap = window.CIVILIZATION_TERRITORIES || {};
  const civEvents = state.events.filter(e => isCivilizationRecord(e) && terrMap[e.id]);
  for (const ev of civEvents) {
    const startY = ev.year;
    const endY = (ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== "") ? ev.endYear : ev.year + 50;
    if (Y < startY || Y > endY) continue;
    const snap = getTerritoryAtYear(terrMap[ev.id], Y);
    if (!snap || !snap.rings || !snap.rings.length) continue;
    const cCol = theme.catColors[ev.category] || theme.muted;
    for (const ring of snap.rings) {
      const poly = L.polygon(ring, {
        color: cCol,
        weight: 1,
        opacity: 0.28,
        dashArray: "4 4",
        fillColor: cCol,
        fillOpacity: 0.08,
        smoothFactor: 0.4,
        interactive: true
      });
      poly.bindTooltip(`<div class="font-semibold">${escapeHtml(getLocalizedTitle(ev))}</div><div class="text-[11px] opacity-75">${escapeHtml(formatYearLabel(ev.year))}–${ev.status === "ongoing" ? escapeHtml(t("present")) : escapeHtml(formatYearLabel(ev.endYear))}</div>`, { sticky: true, className: "map-civ-tooltip" });
      poly.addTo(mapState.otherLayerGroup);
    }
  }

  // 2) Sort chronological geocoded milestones
  const stops = (Array.isArray(fig.milestones) ? fig.milestones : [])
    .filter(m => Number.isFinite(m.lat) && Number.isFinite(m.lng))
    .map((m, idx) => ({ ...m, idx, decYear: dateToDecimalYear(m.year, m.month, m.day) }))
    .sort((a, b) => a.decYear - b.decYear);

  if (stops.length === 0) {
    stageCap.textContent = `${getFigureGroupLabel(fg)} · ${formatYearLabel(fig.year)}–${formatYearLabel(fig.endYear ?? fig.year)}`;
    if (eventsOverlay) { eventsOverlay.classList.add("hidden"); eventsOverlay.innerHTML = ""; }
    return;
  }

  const allPts = stops.map(s => [s.lat, s.lng]);

  // 2a) Full route dashed backdrop
  if (mapState.routesLayerGroup && typeof L.polyline === "function" && allPts.length > 1) {
    L.polyline(allPts, {
      color: col,
      weight: 2.5,
      opacity: 0.34,
      dashArray: "7 7",
      lineJoin: "round",
      lineCap: "round"
    }).addTo(mapState.routesLayerGroup);
  }

  // 2b) Compute elapsed path & smoothly interpolated moving position at year Y
  let curPos = [stops[0].lat, stops[0].lng];
  let activeIdx = 0;
  const elapsedPts = [[stops[0].lat, stops[0].lng]];

  for (let i = 0; i < stops.length; i++) {
    if (Y >= stops[i].year) {
      activeIdx = i;
      if (i > 0) elapsedPts.push([stops[i].lat, stops[i].lng]);
      curPos = [stops[i].lat, stops[i].lng];
    } else {
      if (i > 0) {
        const prev = stops[i - 1], next = stops[i];
        const span = Math.max(0.5, next.year - prev.year);
        const frac = Math.max(0, Math.min(1, (Y - prev.year) / span));
        curPos = [
          prev.lat + (next.lat - prev.lat) * frac,
          prev.lng + (next.lng - prev.lng) * frac
        ];
        elapsedPts.push(curPos);
      }
      break;
    }
  }

  if (mapState.routesLayerGroup && typeof L.polyline === "function" && elapsedPts.length > 1) {
    L.polyline(elapsedPts, {
      color: col,
      weight: 4,
      opacity: 0.94,
      lineJoin: "round",
      lineCap: "round"
    }).addTo(mapState.routesLayerGroup);
  }

  // 3) Draw numbered stop markers (with small offset when two stops share the exact same city!)
  const kindIconMap = { birth: "🎂", work: "✍", action: "✊", exile: "⛓", death: "🕊" };
  const coordCounts = new Map();
  const stopCoords = stops.map(st => {
    const key = `${Math.round(st.lat * 10)}:${Math.round(st.lng * 10)}`;
    const dup = coordCounts.get(key) || 0;
    coordCounts.set(key, dup + 1);
    if (dup === 0) return [st.lat, st.lng];
    const ang = dup * 1.9;
    const rad = 0.22 + dup * 0.11;
    return [st.lat + Math.sin(ang) * rad, st.lng + Math.cos(ang) * rad * 1.25];
  });

  stops.forEach((st, i) => {
    const reached = Y >= st.year;
    const isCurrent = i === activeIdx;
    const ic = kindIconMap[st.kind] || "•";
    const mTitle = (st.title && typeof st.title === "object") ? (st.title[lang] || st.title.tr || st.title.en || "") : String(st.title || "");
    const mPlace = (st.place && typeof st.place === "object") ? (st.place[lang] || st.place.tr || st.place.en || "") : String(st.place || "");
    const mNote = (st.note && typeof st.note === "object") ? (st.note[lang] || st.note.tr || st.note.en || "") : String(st.note || "");
    const dateStr = formatEventDate({ year: st.year, month: st.month, day: st.day });
    const pinBg = isCurrent ? col : (reached ? "#0f172a" : "rgba(51,65,85,0.58)");
    const pinBorder = isCurrent ? "#fef08a" : (reached ? col : "rgba(255,255,255,0.45)");

    const icon = L.divIcon({
      className: "map-focus-badge",
      html: `<div style="transform:translate(-50%,-50%);display:inline-flex;align-items:center;gap:3px;padding:${isCurrent ? "3px 8px" : "2px 6px"};border-radius:999px;background:${pinBg};color:#fff;font-size:${isCurrent ? "11px" : "10px"};font-weight:${isCurrent ? "700" : "600"};opacity:${reached ? "1" : "0.68"};border:2px solid ${pinBorder};box-shadow:0 2px 8px rgba(0,0,0,0.42);white-space:nowrap;">
        <span style="display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;border-radius:999px;background:rgba(255,255,255,0.2);font-size:9.5px;font-family:monospace;">${i + 1}</span>
        <span>${ic}</span>
        <span>${escapeHtml(mPlace.split(",")[0].slice(0, 18))}</span>
      </div>`,
      iconSize: [0, 0]
    });
    const mk = L.marker(stopCoords[i], { icon, zIndexOffset: isCurrent ? 760 : (reached ? 520 : 320) }).addTo(mapState.eventsLayerGroup);
    mk.bindTooltip(
      `<div class="font-bold">${i + 1}. ${ic} ${escapeHtml(mTitle)}</div>
       <div class="text-[10.5px] font-semibold text-emerald-500">📍 ${escapeHtml(mPlace)} · ${escapeHtml(dateStr)}</div>
       <div class="text-[10px] opacity-75">${escapeHtml(getMilestoneKindLabel(st.kind))}</div>
       ${mNote ? `<div class="text-[11px] mt-0.5 max-w-[250px] whitespace-normal">${escapeHtml(mNote)}</div>` : ""}`,
      { direction: "top", offset: [0, -8], className: "map-civ-tooltip" }
    );
    mk.on("click", () => {
      stopMapAnimation();
      setMapYear(st.year);
    });
  });

  // 4) Animated live-position traveler marker along the path
  const activeStop = stops[activeIdx] || stops[0];
  const activePlace = (activeStop.place && typeof activeStop.place === "object") ? (activeStop.place[lang] || activeStop.place.tr || "") : String(activeStop.place || "");
  const travelerIcon = L.divIcon({
    className: "map-focus-badge",
    html: `<div style="transform:translate(-50%,-135%);display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;background:${col};color:#ffffff;font-size:11.5px;font-weight:800;border:2px solid #ffffff;box-shadow:0 4px 14px rgba(0,0,0,0.45);white-space:nowrap;">
      <span>${fg.icon}</span>
      <span>${escapeHtml(figTitle.split("(")[0].trim())}</span>
      <span style="font-family:monospace;font-size:10px;background:rgba(0,0,0,0.28);padding:1px 5px;border-radius:999px;">${escapeHtml(formatYearLabel(Y))}</span>
    </div>`,
    iconSize: [0, 0]
  });
  L.marker(curPos, { icon: travelerIcon, interactive: false, zIndexOffset: 950 }).addTo(mapState.focusLayerGroup);

  stageCap.textContent = `${t("mapFigureCaption")} · ${getFigureGroupLabel(fg)} · ${formatYearLabel(fig.year)}–${formatYearLabel(fig.endYear ?? fig.year)} · 📍 ${activePlace}`;

  // 5) Left-bottom overlay: current stop details + clickable chronological itinerary
  if (eventsOverlay) {
    const aTitle = (activeStop.title && typeof activeStop.title === "object") ? (activeStop.title[lang] || activeStop.title.tr || "") : String(activeStop.title || "");
    const aNote = (activeStop.note && typeof activeStop.note === "object") ? (activeStop.note[lang] || activeStop.note.tr || "") : String(activeStop.note || "");
    const aDate = formatEventDate({ year: activeStop.year, month: activeStop.month, day: activeStop.day });
    const wUrl = getWikiUrl(fig);
    eventsOverlay.innerHTML = `
      <div class="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-[var(--border)]">
        <span class="font-bold text-[11px] text-[var(--foreground)] truncate">${fg.icon} ${escapeHtml(figTitle)} · ${escapeHtml(formatYearLabel(Y))}</span>
        ${wUrl ? `<a href="${escapeHtml(wUrl)}" target="_blank" rel="noopener noreferrer" class="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--accent)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white shrink-0">W↗</a>` : ""}
      </div>
      <div class="p-2 rounded-lg border mb-1.5" style="border-color:${col}66;background:${col}14;">
        <div class="flex items-center gap-1.5 text-[11px] font-bold text-[var(--foreground)]">
          <span>${kindIconMap[activeStop.kind] || "•"}</span>
          <span>${escapeHtml(aTitle)}</span>
        </div>
        <div class="text-[10.5px] font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">📍 ${escapeHtml(activePlace)} · <span class="font-mono">${escapeHtml(aDate)}</span></div>
        ${aNote ? `<p class="text-[10.5px] text-[var(--muted-foreground)] mt-0.5 leading-snug">${escapeHtml(aNote)}</p>` : ""}
      </div>
      <div class="space-y-1 max-h-36 overflow-y-auto thin-scroll pr-0.5">
        ${stops.map((st, idx) => {
          const isAct = idx === activeIdx;
          const stPlace = (st.place && typeof st.place === "object") ? (st.place[lang] || st.place.tr || "") : String(st.place || "");
          const stTitle = (st.title && typeof st.title === "object") ? (st.title[lang] || st.title.tr || "") : String(st.title || "");
          return `<button type="button" data-fig-stop-idx="${idx}" class="w-full text-left flex items-center gap-1.5 px-1.5 py-1 rounded-md text-[10.5px] transition cursor-pointer ${
            isAct ? "bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold"
                  : "hover:bg-[var(--accent)] text-[var(--foreground)]"
          }">
            <span class="font-mono text-[9.5px] opacity-80 shrink-0">${idx + 1}.</span>
            <span class="shrink-0">${kindIconMap[st.kind] || "•"}</span>
            <span class="font-mono text-[10px] shrink-0">${escapeHtml(formatYearLabel(st.year))}</span>
            <span class="truncate flex-1">${escapeHtml(stPlace.split(",")[0])} — ${escapeHtml(stTitle)}</span>
          </button>`;
        }).join("")}
      </div>`;
    eventsOverlay.querySelectorAll("button[data-fig-stop-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        const st = stops[Number(btn.dataset.figStopIdx)];
        if (!st) return;
        stopMapAnimation();
        setMapYear(st.year);
        if (mapState.map) mapState.map.panTo([st.lat, st.lng], { animate: true, duration: 0.45 });
      });
    });
    eventsOverlay.classList.remove("hidden");
  }

  // 6) Bottom epoch chips: every stop as a quick-jump pill
  const epochBox = document.getElementById("mapEpochChips");
  if (epochBox) {
    epochBox.innerHTML = `<span class="text-[var(--muted-foreground)] shrink-0 font-medium">${escapeHtml(t("lifeMilestonesTitle"))}:</span>` +
      stops.map((st, idx) => {
        const isAct = idx === activeIdx;
        const stPlace = (st.place && typeof st.place === "object") ? (st.place[lang] || st.place.tr || "") : String(st.place || "");
        return `<button type="button" data-fig-ep-idx="${idx}" class="px-2 py-0.5 rounded-md border whitespace-nowrap cursor-pointer transition ${
          isAct ? "bg-rose-600 text-white border-transparent font-semibold"
                : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
        }">${idx + 1}. ${escapeHtml(formatYearLabel(st.year))} · ${escapeHtml(stPlace.split(",")[0])}</button>`;
      }).join("");
    epochBox.querySelectorAll("button[data-fig-ep-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        const st = stops[Number(btn.dataset.figEpIdx)];
        if (!st) return;
        stopMapAnimation();
        setMapYear(st.year);
      });
    });
  }

  // 7) Bottom bar: quick switch to other Historical Figures' routes
  const otherBar = document.getElementById("mapOtherCivsBar");
  if (otherBar) {
    const otherFigs = state.events.filter(e => isFigureRecord(e) && e.id !== fig.id);
    otherBar.innerHTML = `<span class="text-[var(--muted-foreground)] shrink-0">👤 ${escapeHtml(t("figuresShort"))}:</span>` +
      otherFigs.map(of => {
        const ofg = getFigureGroupInfo(of);
        return `<button type="button" data-other-fig="${of.id}" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--accent)] whitespace-nowrap cursor-pointer transition">
          <span>${ofg.icon}</span><span>${escapeHtml(getLocalizedTitle(of).split("(")[0].trim())}</span>
        </button>`;
      }).join("");
    otherBar.querySelectorAll("button[data-other-fig]").forEach(btn => {
      btn.addEventListener("click", () => openFigureJourneyMap(btn.dataset.otherFig));
    });
  }
}

function renderMapAtYear() {
  if (!mapState.map || !window.CIVILIZATION_TERRITORIES) return;
  const Y = mapState.currentYear;
  const terrMap = window.CIVILIZATION_TERRITORIES;
  mapState.otherLayerGroup.clearLayers();
  mapState.focusLayerGroup.clearLayers();
  if (mapState.citiesLayerGroup) mapState.citiesLayerGroup.clearLayers();
  if (mapState.eventsLayerGroup) mapState.eventsLayerGroup.clearLayers();
  if (mapState.routesLayerGroup) mapState.routesLayerGroup.clearLayers();

  if (mapState.rangeMode === "figure" && mapState.focusFigureId) {
    renderFigureJourneyMapAtYear();
    return;
  }

  if (mapState.rangeMode === "prehistory") {
    renderPrehistoryMapAtYear();
    return;
  }

  document.getElementById("mapYearBadge").textContent = formatYearLabel(Y);

  const focusEv = state.events.find(e => e.id === mapState.focusCivId);
  const focusTerr = focusEv ? terrMap[focusEv.id] : null;
  const focusCol = focusEv ? (theme.catColors[focusEv.category] || theme.primary) : theme.primary;
  const focusTitle = focusEv ? getLocalizedTitle(focusEv) : t("mapTitle");

  // Üst başlık & bayrak
  document.getElementById("mapModalTitle").textContent = focusTitle;
  const flagEl = document.getElementById("mapFocusFlag");
  if (focusEv && focusEv.image) {
    flagEl.src = normalizeWikimediaUrl(focusEv.image);
    flagEl.alt = focusTitle;
    flagEl.classList.remove("hidden");
  } else {
    flagEl.classList.add("hidden");
  }
  const legendDot = document.getElementById("mapLegendFocusDot");
  if (legendDot) {
    legendDot.style.background = focusCol;
    legendDot.style.borderColor = focusCol;
  }

  // 1) Aynı tarihte (Y) yaşayan DİĞER medeniyetleri daha silik şekilde çiz
  const otherActiveCivs = [];
  const civEvents = state.events.filter(e => !isWarRecord(e) && !isWorkRecord(e) && !isUprisingRecord(e) && !isReligionRecord(e) && !isPrehistoryRecord(e) && !isFigureRecord(e) && terrMap[e.id]);

  for (const ev of civEvents) {
    if (ev.id === mapState.focusCivId) continue;
    const hasEnd = ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== "";
    const startY = ev.year;
    const endY = hasEnd ? ev.endYear : ev.year + 50;
    if (Y < startY || Y > endY) continue;

    const snap = getTerritoryAtYear(terrMap[ev.id], Y);
    if (!snap || !snap.rings || !snap.rings.length) continue;
    const col = theme.catColors[ev.category] || theme.muted;
    const locTitle = getLocalizedTitle(ev);
    otherActiveCivs.push({ ev, col, label: getLocalizedStageLabel(snap.label), locTitle });

    for (const ring of snap.rings) {
      const poly = L.polygon(ring, {
        color: col,
        weight: 1.2,
        opacity: 0.42,
        dashArray: "4 4",
        fillColor: col,
        fillOpacity: 0.14,
        smoothFactor: 0.35,
        lineJoin: "round",
        lineCap: "round",
        interactive: true
      });
      poly.bindTooltip(
        `<div class="font-semibold">${escapeHtml(locTitle)}</div><div class="text-[11px] opacity-75">${escapeHtml(formatYearLabel(ev.year))}–${ev.status === "ongoing" ? escapeHtml(t("present")) : escapeHtml(formatYearLabel(ev.endYear))} · ${escapeHtml(t("clickToFocus"))}</div>`,
        { sticky: true, className: "map-civ-tooltip" }
      );
      poly.on("click", () => focusCivOnMap(ev.id, Y, true));
      poly.addTo(mapState.otherLayerGroup);
    }
  }

  // 2) Seçili (odak) medeniyeti belirgin & parlak şekilde çiz + önde gelen şehirler & verili yıldaki eser/olaylar
  const outsideNotice = document.getElementById("mapOutsideNotice");
  const outsideText = document.getElementById("mapOutsideText");
  const stageCap = document.getElementById("mapStageCaption");
  const eventsOverlay = document.getElementById("mapYearEventsOverlay");

  let focusCentroid = null;
  let activeCities = [];

  if (focusEv && focusTerr) {
    const hasEnd = focusEv.endYear !== undefined && focusEv.endYear !== null && focusEv.endYear !== "";
    const inLife = hasEnd ? (Y >= focusEv.year && Y <= focusEv.endYear) : Math.abs(Y - focusEv.year) <= 500;
    const clampedY = hasEnd ? Math.max(focusEv.year, Math.min(focusEv.endYear, Y)) : focusEv.year;
    const snap = getTerritoryAtYear(focusTerr, clampedY);

    if (inLife && snap) {
      const locStageLabel = getLocalizedStageLabel(snap.label);
      outsideNotice.classList.add("hidden");
      stageCap.textContent = `${locStageLabel} (${formatYearLabel(focusEv.year)} – ${focusEv.status === "ongoing" ? t("present") : formatYearLabel(focusEv.endYear)})`;
      for (const ring of snap.rings) {
        const poly = L.polygon(ring, {
          color: focusCol,
          weight: 2.6,
          opacity: 0.96,
          fillColor: focusCol,
          fillOpacity: 0.38,
          smoothFactor: 0.3,
          lineJoin: "round",
          lineCap: "round"
        });
        poly.bindTooltip(
          `<div class="font-bold">${escapeHtml(focusTitle)}</div><div class="text-[11px] opacity-80">${escapeHtml(locStageLabel)}</div>`,
          { sticky: true, className: "map-civ-tooltip" }
        );
        poly.addTo(mapState.focusLayerGroup);
      }
      focusCentroid = getRingCentroid(snap.rings[0]);
      const lblIcon = L.divIcon({
        className: "map-focus-badge",
        html: `<div style="transform:translate(-50%,-50%);white-space:nowrap;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:700;background:${focusCol};color:#ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.35);border:1.5px solid rgba(255,255,255,0.85);">${escapeHtml(focusTitle)}</div>`,
        iconSize: [0, 0]
      });
      L.marker(focusCentroid, { icon: lblIcon, interactive: false }).addTo(mapState.focusLayerGroup);

      // 2b) Verili yılda aktif önde gelen şehirler & başkentler + bugünkü karşılıkları
      const tlSpec = window.CIVILIZATION_TIMELINES && window.CIVILIZATION_TIMELINES[focusEv.id];
      if (tlSpec && Array.isArray(tlSpec.cities) && mapState.citiesLayerGroup) {
        activeCities = tlSpec.cities.filter(c => {
          const sy = (c.startYear !== undefined && c.startYear !== null) ? c.startYear : focusEv.year;
          const ey = (c.endYear !== undefined && c.endYear !== null) ? c.endYear : (focusEv.endYear || 2026);
          return Y >= sy && Y <= ey;
        });
        for (const city of activeCities) {
          const isCap = Boolean(city.capital);
          const modernFull = getModernCityLocation(city.name);
          const modernShort = getShortModernCityLabel(modernFull);
          const showModernSub = mapState.showModernLabels && Boolean(modernShort);
          const cityIcon = L.divIcon({
            className: "map-focus-badge",
            html: `<div style="transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:1px;white-space:nowrap;">
              <div style="display:flex;align-items:center;gap:3px;padding:${isCap ? "2px 7px" : "1.5px 6px"};border-radius:999px;font-size:${isCap ? "11px" : "10px"};font-weight:${isCap ? "700" : "600"};background:${isCap ? "#111827" : "rgba(15,23,42,0.88)"};color:#ffffff;border:1.5px solid ${isCap ? "#fbbf24" : "rgba(255,255,255,0.78)"};box-shadow:0 2px 6px rgba(0,0,0,0.42);"><span>${isCap ? "★" : "•"}</span><span>${escapeHtml(city.name)}</span></div>
              ${showModernSub ? `<div style="padding:0.5px 5px;border-radius:6px;font-size:9px;font-weight:600;background:rgba(6,78,59,0.9);color:#d1fae5;border:1px solid rgba(52,211,153,0.55);box-shadow:0 1px 4px rgba(0,0,0,0.35);">📍 ${escapeHtml(modernShort)}</div>` : ""}
            </div>`,
            iconSize: [0, 0]
          });
          const m = L.marker([city.lat, city.lng], { icon: cityIcon, zIndexOffset: isCap ? 500 : 350 });
          m.bindTooltip(
            `<div class="font-bold">${isCap ? "★ " : ""}${escapeHtml(city.name)}</div>${modernFull ? `<div class="text-[11px] font-semibold text-emerald-500 mt-0.5">📍 ${escapeHtml(t("modernLocationLabel"))}: ${escapeHtml(modernFull)}</div>` : ""}<div class="text-[11px] opacity-80">${isCap ? escapeHtml(t("capitalCity")) : escapeHtml(t("majorCity"))} · ${escapeHtml(formatYearLabel(city.startYear ?? focusEv.year))}–${escapeHtml(formatYearLabel(city.endYear ?? (focusEv.endYear || 2026)))}</div><div class="text-[10px] font-mono opacity-65 mt-0.5">${city.lat.toFixed(2)}°N, ${city.lng.toFixed(2)}°E</div>`,
            { direction: "top", offset: [0, -6], className: "map-civ-tooltip" }
          );
          m.on("click", () => {
            if (mapState.map) {
              mapState.map.flyTo([city.lat, city.lng], Math.max(mapState.map.getZoom(), 9), { duration: 0.6 });
            }
          });
          m.addTo(mapState.citiesLayerGroup);
        }
      }
    } else if (snap) {
      outsideNotice.classList.remove("hidden");
      outsideText.textContent = Y < focusEv.year
        ? `${focusTitle} — ${formatYearLabel(focusEv.year)}`
        : `${focusTitle} — ${formatYearLabel(focusEv.endYear)}`;
      stageCap.textContent = `${formatYearLabel(Y)} · ${otherActiveCivs.length} ${t("activeCivsShort")}`;
      for (const ring of snap.rings) {
        L.polygon(ring, {
          color: focusCol,
          weight: 1.5,
          opacity: 0.35,
          dashArray: "6 6",
          fillColor: focusCol,
          fillOpacity: 0.06,
          smoothFactor: 0.35,
          lineJoin: "round",
          lineCap: "round",
          interactive: false
        }).addTo(mapState.focusLayerGroup);
      }
    }

    // 2c) Verili yılda aktif yazılı eserler, savaşlar, isyanlar ve olaylar (süre zarfı geçince otomatik kaybolur!)
    if (eventsOverlay) {
      const focusData = (state.civFocusId === focusEv.id && state.civFocusData)
        ? state.civFocusData
        : buildCivFocusData(focusEv);
      const civEndY = (focusEv.endYear !== undefined && focusEv.endYear !== null && focusEv.endYear !== "") ? focusEv.endYear : 2026;
      const civDur = Math.max(20, civEndY - focusEv.year);
      const winY = Math.max(4, Math.min(35, Math.round(civDur * 0.04)));

      const activeTimedEvents = (focusData && focusData.events ? focusData.events : []).filter(ev => {
        const hasEvEnd = ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== "";
        if (hasEvEnd) return Y >= ev.year && Y <= ev.endYear;
        return Math.abs(Y - ev.year) <= winY;
      }).sort((a, b) => Math.abs(a.year - Y) - Math.abs(b.year - Y));

      if (inLife && activeTimedEvents.length > 0) {
        const capCity = activeCities.find(c => c.capital) || activeCities[0];
        const baseLat = capCity ? capCity.lat : (focusCentroid ? focusCentroid[0] : (focusTerr.center ? focusTerr.center[0] : 32));
        const baseLng = capCity ? capCity.lng : (focusCentroid ? focusCentroid[1] : (focusTerr.center ? focusTerr.center[1] : 35));

        // Harita üzerinde aktif eser/olay rozetleri (GERÇEK coğrafi koordinatlarından window.EVENT_COORDS ile yerleştirilir!)
        if (mapState.eventsLayerGroup) {
          const coordMap = window.EVENT_COORDS || {};
          const usedCoordCounts = new Map();
          activeTimedEvents.slice(0, 8).forEach((ev, idx) => {
            const isWar = isWarRecord(ev), isWork = isWorkRecord(ev), isUp = isUprisingRecord(ev), isRel = isReligionRecord(ev);
            const iconChar = isWar ? "⚔" : (isWork ? getWorkGroupInfo(ev).icon : (isUp ? "✊" : (isRel ? getReligionSymbolChar(ev) : "⭐")));
            const badgeBg = isWar ? "#dc2626" : (isWork ? getWorkGroupInfo(ev).main : (isUp ? "#c026d3" : (isRel ? "#0d9488" : "#ca8a04")));
            const geo = coordMap[ev.id];
            let lat, lng, placeLabel = "";
            if (geo && Number.isFinite(geo.lat) && Number.isFinite(geo.lng)) {
              const bucket = `${Math.round(geo.lat * 2)}:${Math.round(geo.lng * 2)}`;
              const dupIdx = usedCoordCounts.get(bucket) || 0;
              usedCoordCounts.set(bucket, dupIdx + 1);
              // Aynı kentte birden çok olay varsa yalnızca minik 0.35° spiral kaydırma yap
              const jitterR = dupIdx === 0 ? 0 : (0.35 + dupIdx * 0.18);
              const jitterAng = dupIdx * 2.15;
              lat = geo.lat + Math.sin(jitterAng) * jitterR;
              lng = geo.lng + Math.cos(jitterAng) * jitterR * 1.2;
              placeLabel = getLocalizedPlace(geo.place || "");
            } else {
              const angle = (idx / Math.max(1, Math.min(8, activeTimedEvents.length))) * Math.PI * 2 + 0.5;
              const spread = activeCities.length > 1 ? 1.2 : 1.8;
              lat = baseLat + Math.sin(angle) * spread * 0.72;
              lng = baseLng + Math.cos(angle) * spread * 1.05;
            }
            const locEvTitle = getLocalizedTitle(ev);
            const locEvNote = getLocalizedNote(ev);
            const isReadable = Boolean(window.READABLE_TEXTS && window.READABLE_TEXTS[ev.id]);
            const evIcon = L.divIcon({
              className: "map-focus-badge",
              html: `<div style="transform:translate(-50%,-50%);display:flex;align-items:center;gap:3px;white-space:nowrap;padding:2px 7px;border-radius:8px;font-size:10.5px;font-weight:700;background:${badgeBg};color:#ffffff;border:1.5px solid rgba(255,255,255,0.92);box-shadow:0 3px 10px rgba(0,0,0,0.38);"><span>${isReadable ? "📖" : iconChar}</span><span>${escapeHtml(locEvTitle.length > 22 ? locEvTitle.slice(0, 21) + "…" : locEvTitle)}</span></div>`,
              iconSize: [0, 0]
            });
            const mk = L.marker([lat, lng], { icon: evIcon, zIndexOffset: 650 });
            const evUrl = getWikiUrl(ev);
            mk.bindTooltip(
              `<div class="font-bold">${iconChar} ${escapeHtml(locEvTitle)}</div>${placeLabel ? `<div class="text-[10.5px] font-semibold text-emerald-500">📍 ${escapeHtml(placeLabel)}</div>` : ""}<div class="text-[11px] opacity-80">${escapeHtml(formatEventDate(ev))}${ev.endYear ? "–" + escapeHtml(formatEventDate(ev, true)) : ""}</div>${isReadable ? `<div class="text-[10.5px] font-semibold text-amber-400 mt-0.5">${escapeHtml(t("readTextBtn"))}</div>` : ""}${locEvNote ? `<div class="text-[11px] mt-0.5 max-w-[240px] whitespace-normal">${escapeHtml(locEvNote.slice(0, 130))}${locEvNote.length > 130 ? "…" : ""}</div>` : ""}`,
              { direction: "top", className: "map-civ-tooltip" }
            );
            if (isReadable && typeof openTextReaderModal === "function") {
              mk.on("click", () => openTextReaderModal(ev.id));
            } else if (evUrl) {
              mk.on("click", () => window.open(evUrl, "_blank", "noopener,noreferrer"));
            }
            mk.addTo(mapState.eventsLayerGroup);
          });
        }

        // Sol alt zaman pencereli olaylar & eserler kartı
        const coordMapList = window.EVENT_COORDS || {};
        eventsOverlay.innerHTML = `
          <div class="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-[var(--border)]">
            <span class="font-semibold text-[11px] text-[var(--foreground)]">✨ ${escapeHtml(formatYearLabel(Y))} · ${escapeHtml(t("mapYearEventsTitle"))} (${activeTimedEvents.length})</span>
            <span class="text-[10px] font-mono text-[var(--muted-foreground)]">±${winY} ${escapeHtml(t("yearUnitShort"))}</span>
          </div>
          <div class="space-y-1 max-h-40 overflow-y-auto thin-scroll pr-0.5">
            ${activeTimedEvents.slice(0, 10).map(ev => {
              const isWar = isWarRecord(ev), isWork = isWorkRecord(ev), isUp = isUprisingRecord(ev), isRel = isReligionRecord(ev);
              const ic = isWar ? "⚔" : (isWork ? getWorkGroupInfo(ev).icon : (isUp ? "✊" : (isRel ? getReligionSymbolChar(ev) : "⭐")));
              const locT = getLocalizedTitle(ev);
              const wUrl = getWikiUrl(ev);
              const geo = coordMapList[ev.id];
              const isReadable = Boolean(window.READABLE_TEXTS && window.READABLE_TEXTS[ev.id]);
              return `<div class="flex items-start justify-between gap-1.5 text-[11px] leading-snug py-0.5">
                <div class="min-w-0">
                  <span class="mr-1">${ic}</span>
                  <span class="font-semibold text-[var(--foreground)]">${escapeHtml(locT)}</span>
                  <span class="ml-1 font-mono text-[10px] text-[var(--muted-foreground)]">(${escapeHtml(formatYearLabel(ev.year))}${ev.endYear ? "–" + escapeHtml(formatYearLabel(ev.endYear)) : ""})</span>
                  ${geo && geo.place ? `<span class="ml-1 text-[10px] text-emerald-600 dark:text-emerald-400">📍${escapeHtml(getLocalizedPlace(geo.place))}</span>` : ""}
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  ${isReadable ? `<button type="button" data-map-read="${ev.id}" class="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-amber-600 text-white hover:bg-amber-700 cursor-pointer" title="${escapeHtml(t("readTextBtn"))}">📖</button>` : ""}
                  ${wUrl ? `<a href="${escapeHtml(wUrl)}" target="_blank" rel="noopener noreferrer" class="px-1 py-0.2 rounded text-[10px] font-mono bg-[var(--accent)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white">W↗</a>` : ""}
                </div>
              </div>`;
            }).join("")}
          </div>`;
        eventsOverlay.querySelectorAll("button[data-map-read]").forEach(btn => {
          btn.addEventListener("click", () => {
            if (typeof openTextReaderModal === "function") openTextReaderModal(btn.dataset.mapRead);
          });
        });
        eventsOverlay.classList.remove("hidden");
      } else {
        eventsOverlay.classList.add("hidden");
        eventsOverlay.innerHTML = "";
      }
    }
  } else {
    outsideNotice.classList.add("hidden");
    if (eventsOverlay) { eventsOverlay.classList.add("hidden"); eventsOverlay.innerHTML = ""; }
    stageCap.textContent = `${formatYearLabel(Y)} · ${otherActiveCivs.length} ${t("activeCivsShort")}`;
  }

  // 3) Alt çubuk: Dönem hızlı atlama chipleri
  const epochBox = document.getElementById("mapEpochChips");
  if (focusTerr && focusTerr.stages && focusTerr.stages.length > 1) {
    epochBox.innerHTML = `<span class="text-[var(--muted-foreground)] shrink-0 font-medium">${escapeHtml(t("periodsLabel"))}:</span>` +
      focusTerr.stages.map(st => {
        const near = Math.abs(st.year - Y) <= 8;
        return `<button type="button" data-ep-year="${st.year}" class="px-2 py-0.5 rounded-md border whitespace-nowrap cursor-pointer transition ${
          near ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent font-semibold"
               : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
        }" title="${escapeHtml(getLocalizedStageLabel(st.label))}">${escapeHtml(formatYearLabel(st.year))}</button>`;
      }).join("");
    epochBox.querySelectorAll("button[data-ep-year]").forEach(btn => {
      btn.addEventListener("click", () => {
        stopMapAnimation();
        setMapYear(Number(btn.dataset.epYear));
      });
    });
  } else {
    epochBox.innerHTML = "";
  }

  // 4) Aynı yıldaki diğer aktif medeniyet chipleri
  const otherBar = document.getElementById("mapOtherCivsBar");
  if (otherActiveCivs.length) {
    otherBar.innerHTML = `<span class="text-[var(--muted-foreground)] shrink-0">${escapeHtml(t("sameYearLabel"))} (${otherActiveCivs.length}):</span>` +
      otherActiveCivs.slice(0, 12).map(o =>
        `<button type="button" data-other-civ="${o.ev.id}" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--accent)] whitespace-nowrap cursor-pointer transition">
          <span class="w-2 h-2 rounded-full shrink-0" style="background:${o.col}"></span><span>${escapeHtml(o.locTitle.split("(")[0].trim())}</span>
        </button>`
      ).join("");
    otherBar.querySelectorAll("button[data-other-civ]").forEach(btn => {
      btn.addEventListener("click", () => focusCivOnMap(btn.dataset.otherCiv, Y, true));
    });
  } else {
    otherBar.innerHTML = `<span class="text-[var(--muted-foreground)]">${escapeHtml(t("noOtherCivs"))}</span>`;
  }
}

function focusCivOnMap(civId, keepYear = null, panToCiv = true) {
  stopMapAnimation();
  mapState.focusCivId = civId;
  const ev = state.events.find(e => e.id === civId);
  const terr = ev && window.CIVILIZATION_TERRITORIES ? window.CIVILIZATION_TERRITORIES[ev.id] : null;
  if (ev) {
    if (keepYear !== null) {
      mapState.currentYear = keepYear;
    } else if (terr && terr.stages && terr.stages.length > 1) {
      const peakStage = terr.stages[Math.min(1, terr.stages.length - 1)];
      mapState.currentYear = peakStage.year;
    } else {
      mapState.currentYear = ev.year;
    }
  }
  syncMapSliderBounds();
  renderMapAtYear();
  if (panToCiv && terr && mapState.map) {
    mapState.map.flyTo(terr.center || [32, 35], terr.zoom || 4, { duration: 0.65 });
  }
}

function openFigureJourneyMap(figId, initialYear = null) {
  const fig = state.events.find(e => e.id === figId && isFigureRecord(e));
  if (!fig) return;
  const modal = document.getElementById("mapModal");
  modal.classList.remove("hidden");
  mapState.open = true;
  stopMapAnimation();
  ensureLeafletMap();

  mapState.focusFigureId = fig.id;
  mapState.rangeMode = "figure";
  const minY = Math.floor(fig.year);
  const maxY = Math.ceil((fig.endYear !== undefined && fig.endYear !== null) ? fig.endYear : fig.year + 50);
  mapState.currentYear = (initialYear !== null && Number.isFinite(Number(initialYear)))
    ? Math.max(minY, Math.min(maxY, Math.round(Number(initialYear))))
    : minY;

  syncMapSliderBounds();
  renderMapAtYear();

  const stops = (Array.isArray(fig.milestones) ? fig.milestones : []).filter(m => Number.isFinite(m.lat) && Number.isFinite(m.lng));
  if (mapState.map && stops.length) {
    if (stops.length === 1) {
      mapState.map.setView([stops[0].lat, stops[0].lng], 5);
    } else if (typeof mapState.map.fitBounds === "function") {
      mapState.map.fitBounds(stops.map(s => [s.lat, s.lng]), { padding: [55, 55], maxZoom: 6 });
    }
  }
  setTimeout(() => { if (mapState.map) mapState.map.invalidateSize(); }, 60);
}

function openHistoryMap(civId = null) {
  const evById = civId ? state.events.find(e => e.id === civId) : null;
  if (evById && isFigureRecord(evById)) {
    openFigureJourneyMap(evById.id);
    return;
  }
  const modal = document.getElementById("mapModal");
  modal.classList.remove("hidden");
  mapState.open = true;
  ensureLeafletMap();

  if (evById && isPrehistoryRecord(evById)) {
    mapState.focusCivId = null;
    mapState.rangeMode = "prehistory";
    mapState.currentYear = Math.max(-7000000, Math.min(-3400, Math.round(evById.year)));
    syncMapSliderBounds();
    renderMapAtYear();
    const gc = window.EVENT_COORDS && window.EVENT_COORDS[evById.id];
    if (mapState.map) mapState.map.setView(gc ? [gc.lat, gc.lng] : [18, 30], gc ? 4 : 2);
  } else if (civId && window.CIVILIZATION_TERRITORIES && window.CIVILIZATION_TERRITORIES[civId]) {
    mapState.rangeMode = "civ";
    focusCivOnMap(civId, null, true);
  } else {
    mapState.focusCivId = null;
    const centerWorld = screenToWorld(canvasW / 2, canvasH / 2);
    const rawCurY = Math.round(arcCmToYear(closestPointOnCurve(state.geom, centerWorld.x, centerWorld.y).s));
    if (rawCurY < -4500) {
      mapState.rangeMode = "prehistory";
      mapState.currentYear = Math.max(-7000000, Math.min(-3400, rawCurY));
      syncMapSliderBounds();
      renderMapAtYear();
      if (mapState.map) mapState.map.setView([18, 30], 2);
    } else {
      mapState.rangeMode = "all";
      mapState.currentYear = Math.max(-4500, Math.min(2026, rawCurY));
      syncMapSliderBounds();
      renderMapAtYear();
      if (mapState.map) mapState.map.setView([28, 30], 2);
    }
  }
  setTimeout(() => { if (mapState.map) mapState.map.invalidateSize(); }, 60);
}

function closeHistoryMap() {
  stopMapAnimation();
  mapState.open = false;
  document.getElementById("mapModal").classList.add("hidden");
}


document.getElementById("btnCloseMapModal").addEventListener("click", closeHistoryMap);
document.getElementById("mapModal").addEventListener("click", (e) => {
  if (e.target.id === "mapModal") closeHistoryMap();
});
document.getElementById("mapYearSlider").addEventListener("input", (e) => {
  stopMapAnimation();
  const rawVal = Number(e.target.value);
  setMapYear(mapState.rangeMode === "prehistory" ? prehistorySliderToYear(rawVal) : rawVal);
});
document.getElementById("btnMapPlay").addEventListener("click", toggleMapAnimation);
try {
  const savedSpeed = Number(localStorage.getItem("tarih_dogrusu_map_speed"));
  if (Number.isFinite(savedSpeed) && savedSpeed >= 0.25 && savedSpeed <= 8) {
    mapState.playSpeed = savedSpeed;
  }
  const savedBase = localStorage.getItem("tarih_dogrusu_map_basemap");
  if (savedBase === "atlas" || savedBase === "satellite") mapState.basemapMode = savedBase;
  const savedMod = localStorage.getItem("tarih_dogrusu_map_modern_labels");
  if (savedMod === "0") mapState.showModernLabels = false;
} catch {}
document.querySelectorAll("#mapSpeedControls button[data-map-speed]").forEach(btn => {
  btn.addEventListener("click", () => setMapPlaySpeed(Number(btn.dataset.mapSpeed)));
});
updateMapSpeedUI();
updateMapBasemapControlsUI();
const btnMapBasemapAtlas = document.getElementById("btnMapBasemapAtlas");
if (btnMapBasemapAtlas) btnMapBasemapAtlas.addEventListener("click", () => setMapBasemapMode("atlas"));
const btnMapBasemapSatellite = document.getElementById("btnMapBasemapSatellite");
if (btnMapBasemapSatellite) btnMapBasemapSatellite.addEventListener("click", () => setMapBasemapMode("satellite"));
const btnMapModernLabels = document.getElementById("btnMapModernLabels");
if (btnMapModernLabels) btnMapModernLabels.addEventListener("click", () => toggleMapModernLabels());
document.getElementById("btnMapRangeCiv").addEventListener("click", () => {
  stopMapAnimation();
  mapState.rangeMode = "civ";
  syncMapSliderBounds();
  renderMapAtYear();
});
document.getElementById("btnMapRangeAll").addEventListener("click", () => {
  stopMapAnimation();
  mapState.rangeMode = "all";
  syncMapSliderBounds();
  renderMapAtYear();
});
const btnMapRangePrehistory = document.getElementById("btnMapRangePrehistory");
if (btnMapRangePrehistory) {
  btnMapRangePrehistory.addEventListener("click", () => {
    stopMapAnimation();
    mapState.rangeMode = "prehistory";
    if (mapState.currentYear > -3400 || mapState.currentYear < -7000000) mapState.currentYear = -70000;
    syncMapSliderBounds();
    renderMapAtYear();
    if (mapState.map) mapState.map.setView([18, 30], 2);
  });
}
const btnMapRangeFigure = document.getElementById("btnMapRangeFigure");
if (btnMapRangeFigure) {
  btnMapRangeFigure.addEventListener("click", () => {
    if (mapState.focusFigureId) {
      openFigureJourneyMap(mapState.focusFigureId, mapState.currentYear);
    }
  });
}
document.getElementById("btnMapReturnFocus").addEventListener("click", () => {
  if (mapState.focusCivId) {
    mapState.rangeMode = "civ";
    focusCivOnMap(mapState.focusCivId, null, true);
  }
});
document.getElementById("btnMapJumpTimeline").addEventListener("click", () => {
  const y = mapState.currentYear;
  closeHistoryMap();
  flyToYear(y, y < -10000 ? 0.002 : Math.max(state.cam.zoom, 0.14));
});

