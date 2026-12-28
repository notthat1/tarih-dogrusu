// =========================================================================
// 10c. ETKİLEŞİMLİ TARİHSEL DÜNYA HARİTASI (ZAMAN KAYDIRICILI HAKİMİYET ALANLARI)
// =========================================================================
const mapState = {
  open: false,
  map: null,
  tileLayer: null,
  otherLayerGroup: null,
  focusLayerGroup: null,
  citiesLayerGroup: null,
  eventsLayerGroup: null,
  focusCivId: null,
  currentYear: 0,
  rangeMode: "civ", // "civ" | "all"
  playing: false,
  playTimer: null,
  playSpeed: 1,
  playFloatYear: 0,
  playLastTs: 0
};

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
  const tileUrl = isDark
    ? "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
    : "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}";
  if (mapState.tileLayer) mapState.map.removeLayer(mapState.tileLayer);
  mapState.tileLayer = L.tileLayer(tileUrl, {
    maxZoom: 10,
    minZoom: 2,
    attribution: "Tiles &copy; Esri"
  }).addTo(mapState.map);
}

function ensureLeafletMap() {
  if (mapState.map || typeof L === "undefined") return;
  mapState.map = L.map("historyMapContainer", {
    center: [32, 35],
    zoom: 3,
    minZoom: 2,
    maxZoom: 9,
    worldCopyJump: true,
    zoomControl: true
  });
  updateMapBasemapTheme();
  mapState.otherLayerGroup = L.layerGroup().addTo(mapState.map);
  mapState.focusLayerGroup = L.layerGroup().addTo(mapState.map);
  mapState.citiesLayerGroup = L.layerGroup().addTo(mapState.map);
  mapState.eventsLayerGroup = L.layerGroup().addTo(mapState.map);
}

function getMapYearsPerSec() {
  const slider = document.getElementById("mapYearSlider");
  const minY = slider ? Number(slider.min) : -4500;
  const maxY = slider ? Number(slider.max) : 2026;
  const span = Math.max(10, maxY - minY);
  // Base 1x sweeps the current range in ~18 seconds (min 2 yr/s), scaled by playSpeed
  const baseRate = Math.max(2, span / 18);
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
    const yps = getMapYearsPerSec();
    const formatted = yps >= 10 ? Math.round(yps) : (Math.round(yps * 10) / 10);
    rateLbl.textContent = `~${formatted} ${t("yearsPerSecUnit")}`;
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
  const minY = Number(slider.min), maxY = Number(slider.max);
  if (mapState.currentYear >= maxY) mapState.currentYear = minY;
  mapState.playing = true;
  mapState.playFloatYear = mapState.currentYear;
  mapState.playLastTs = performance.now();
  const icon = document.getElementById("mapPlayIcon");
  if (icon) icon.innerHTML = `<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>`;
  mapState.playTimer = setInterval(() => {
    const now = performance.now();
    const dt = Math.min(0.25, Math.max(0.01, (now - mapState.playLastTs) / 1000));
    mapState.playLastTs = now;
    const curMax = Number(slider.max);
    mapState.playFloatYear = Math.min(curMax, mapState.playFloatYear + getMapYearsPerSec() * dt);
    const nextY = Math.round(mapState.playFloatYear);
    if (nextY !== mapState.currentYear) {
      setMapYear(nextY);
    }
    if (mapState.playFloatYear >= curMax) {
      setMapYear(curMax);
      stopMapAnimation();
    }
  }, 50);
}

function syncMapSliderBounds() {
  const slider = document.getElementById("mapYearSlider");
  const minLbl = document.getElementById("mapSliderMinLbl");
  const maxLbl = document.getElementById("mapSliderMaxLbl");
  const btnCiv = document.getElementById("btnMapRangeCiv");
  const btnAll = document.getElementById("btnMapRangeAll");
  const focusEv = state.events.find(e => e.id === mapState.focusCivId);

  const useCiv = mapState.rangeMode === "civ" && focusEv && focusEv.endYear !== undefined && focusEv.endYear !== null;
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

  btnCiv.className = `px-2.5 py-1 rounded-md font-medium cursor-pointer transition ${
    useCiv ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
  }`;
  btnAll.className = `px-2.5 py-1 rounded-md font-medium cursor-pointer transition ${
    !useCiv ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
  }`;
  updateMapSpeedUI();
}

function setMapYear(year) {
  mapState.currentYear = Math.round(year);
  const slider = document.getElementById("mapYearSlider");
  if (slider) slider.value = String(mapState.currentYear);
  renderMapAtYear();
}

function renderMapAtYear() {
  if (!mapState.map || !window.CIVILIZATION_TERRITORIES) return;
  const Y = mapState.currentYear;
  const terrMap = window.CIVILIZATION_TERRITORIES;
  mapState.otherLayerGroup.clearLayers();
  mapState.focusLayerGroup.clearLayers();
  if (mapState.citiesLayerGroup) mapState.citiesLayerGroup.clearLayers();
  if (mapState.eventsLayerGroup) mapState.eventsLayerGroup.clearLayers();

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
  const civEvents = state.events.filter(e => !isWarRecord(e) && !isWorkRecord(e) && !isUprisingRecord(e) && !isReligionRecord(e) && !isPrehistoryRecord(e) && terrMap[e.id]);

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
    otherActiveCivs.push({ ev, col, label: snap.label, locTitle });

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
      outsideNotice.classList.add("hidden");
      stageCap.textContent = `${snap.label} (${formatYearLabel(focusEv.year)} – ${focusEv.status === "ongoing" ? t("present") : formatYearLabel(focusEv.endYear)})`;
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
          `<div class="font-bold">${escapeHtml(focusTitle)}</div><div class="text-[11px] opacity-80">${escapeHtml(snap.label)}</div>`,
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

      // 2b) Verili yılda aktif önde gelen şehirler & başkentler
      const tlSpec = window.CIVILIZATION_TIMELINES && window.CIVILIZATION_TIMELINES[focusEv.id];
      if (tlSpec && Array.isArray(tlSpec.cities) && mapState.citiesLayerGroup) {
        activeCities = tlSpec.cities.filter(c => {
          const sy = (c.startYear !== undefined && c.startYear !== null) ? c.startYear : focusEv.year;
          const ey = (c.endYear !== undefined && c.endYear !== null) ? c.endYear : (focusEv.endYear || 2026);
          return Y >= sy && Y <= ey;
        });
        for (const city of activeCities) {
          const isCap = Boolean(city.capital);
          const cityIcon = L.divIcon({
            className: "map-focus-badge",
            html: `<div style="transform:translate(-50%,-50%);display:flex;align-items:center;gap:3px;white-space:nowrap;padding:${isCap ? "2px 7px" : "1.5px 6px"};border-radius:999px;font-size:${isCap ? "11px" : "10px"};font-weight:${isCap ? "700" : "600"};background:${isCap ? "#111827" : "rgba(15,23,42,0.86)"};color:#ffffff;border:1.5px solid ${isCap ? "#fbbf24" : "rgba(255,255,255,0.75)"};box-shadow:0 2px 6px rgba(0,0,0,0.38);"><span>${isCap ? "★" : "•"}</span><span>${escapeHtml(city.name)}</span></div>`,
            iconSize: [0, 0]
          });
          const m = L.marker([city.lat, city.lng], { icon: cityIcon, zIndexOffset: isCap ? 500 : 350 });
          m.bindTooltip(
            `<div class="font-bold">${isCap ? "★ " : ""}${escapeHtml(city.name)}</div><div class="text-[11px] opacity-80">${isCap ? escapeHtml(t("capitalCity")) : escapeHtml(t("majorCity"))} · ${escapeHtml(formatYearLabel(city.startYear ?? focusEv.year))}–${escapeHtml(formatYearLabel(city.endYear ?? (focusEv.endYear || 2026)))}</div>`,
            { direction: "top", className: "map-civ-tooltip" }
          );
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
              placeLabel = geo.place || "";
            } else {
              const angle = (idx / Math.max(1, Math.min(8, activeTimedEvents.length))) * Math.PI * 2 + 0.5;
              const spread = activeCities.length > 1 ? 1.2 : 1.8;
              lat = baseLat + Math.sin(angle) * spread * 0.72;
              lng = baseLng + Math.cos(angle) * spread * 1.05;
            }
            const locEvTitle = getLocalizedTitle(ev);
            const locEvNote = getLocalizedNote(ev);
            const evIcon = L.divIcon({
              className: "map-focus-badge",
              html: `<div style="transform:translate(-50%,-50%);display:flex;align-items:center;gap:3px;white-space:nowrap;padding:2px 7px;border-radius:8px;font-size:10.5px;font-weight:700;background:${badgeBg};color:#ffffff;border:1.5px solid rgba(255,255,255,0.92);box-shadow:0 3px 10px rgba(0,0,0,0.38);"><span>${iconChar}</span><span>${escapeHtml(locEvTitle.length > 22 ? locEvTitle.slice(0, 21) + "…" : locEvTitle)}</span></div>`,
              iconSize: [0, 0]
            });
            const mk = L.marker([lat, lng], { icon: evIcon, zIndexOffset: 650 });
            const evUrl = getWikiUrl(ev);
            mk.bindTooltip(
              `<div class="font-bold">${iconChar} ${escapeHtml(locEvTitle)}</div>${placeLabel ? `<div class="text-[10.5px] font-semibold text-emerald-500">📍 ${escapeHtml(placeLabel)}</div>` : ""}<div class="text-[11px] opacity-80">${escapeHtml(formatEventDate(ev))}${ev.endYear ? "–" + escapeHtml(formatEventDate(ev, true)) : ""}</div>${locEvNote ? `<div class="text-[11px] mt-0.5 max-w-[240px] whitespace-normal">${escapeHtml(locEvNote.slice(0, 130))}${locEvNote.length > 130 ? "…" : ""}</div>` : ""}`,
              { direction: "top", className: "map-civ-tooltip" }
            );
            if (evUrl) {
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
              return `<div class="flex items-start justify-between gap-1.5 text-[11px] leading-snug py-0.5">
                <div class="min-w-0">
                  <span class="mr-1">${ic}</span>
                  <span class="font-semibold text-[var(--foreground)]">${escapeHtml(locT)}</span>
                  <span class="ml-1 font-mono text-[10px] text-[var(--muted-foreground)]">(${escapeHtml(formatYearLabel(ev.year))}${ev.endYear ? "–" + escapeHtml(formatYearLabel(ev.endYear)) : ""})</span>
                  ${geo && geo.place ? `<span class="ml-1 text-[10px] text-emerald-600 dark:text-emerald-400">📍${escapeHtml(geo.place)}</span>` : ""}
                </div>
                ${wUrl ? `<a href="${escapeHtml(wUrl)}" target="_blank" rel="noopener noreferrer" class="shrink-0 px-1 py-0.2 rounded text-[10px] font-mono bg-[var(--accent)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white">W↗</a>` : ""}
              </div>`;
            }).join("")}
          </div>`;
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
        }" title="${escapeHtml(st.label)}">${escapeHtml(formatYearLabel(st.year))}</button>`;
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

function openHistoryMap(civId = null) {
  const modal = document.getElementById("mapModal");
  modal.classList.remove("hidden");
  mapState.open = true;
  ensureLeafletMap();

  if (civId && window.CIVILIZATION_TERRITORIES && window.CIVILIZATION_TERRITORIES[civId]) {
    mapState.rangeMode = "civ";
    focusCivOnMap(civId, null, true);
  } else {
    mapState.focusCivId = null;
    mapState.rangeMode = "all";
    const centerWorld = screenToWorld(canvasW / 2, canvasH / 2);
    const curY = Math.max(-4500, Math.min(2026, Math.round(arcCmToYear(closestPointOnCurve(state.geom, centerWorld.x, centerWorld.y).s))));
    mapState.currentYear = curY;
    syncMapSliderBounds();
    renderMapAtYear();
    if (mapState.map) mapState.map.setView([28, 30], 2);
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
  setMapYear(Number(e.target.value));
});
document.getElementById("btnMapPlay").addEventListener("click", toggleMapAnimation);
try {
  const savedSpeed = Number(localStorage.getItem("tarih_dogrusu_map_speed"));
  if (Number.isFinite(savedSpeed) && savedSpeed >= 0.25 && savedSpeed <= 8) {
    mapState.playSpeed = savedSpeed;
  }
} catch {}
document.querySelectorAll("#mapSpeedControls button[data-map-speed]").forEach(btn => {
  btn.addEventListener("click", () => setMapPlaySpeed(Number(btn.dataset.mapSpeed)));
});
updateMapSpeedUI();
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
document.getElementById("btnMapReturnFocus").addEventListener("click", () => {
  if (mapState.focusCivId) {
    mapState.rangeMode = "civ";
    focusCivOnMap(mapState.focusCivId, null, true);
  }
});
document.getElementById("btnMapJumpTimeline").addEventListener("click", () => {
  const y = mapState.currentYear;
  closeHistoryMap();
  flyToYear(y, Math.max(state.cam.zoom, 0.14));
});

