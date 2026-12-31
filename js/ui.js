// =========================================================================
// 8. ETKİLEŞİM (KOLAY FARE YAKINLAŞTIRMA, ÇİFT TIK ZOOM, SAĞ TIK NOT)
// =========================================================================
let isDragging = false, dragMoved = false, dragStartX = 0, dragStartY = 0, panStartX = 0, panStartY = 0;
const activePointers = new Map();
let lastPinchDist = null, lastPinchMid = null;

function hitTestWikiPill(sx, sy) {
  for (let i = state.wikiHitTargets.length - 1; i >= 0; i--) {
    const wt = state.wikiHitTargets[i];
    const b = wt.box;
    if (sx >= b.x - 2 && sx <= b.x + b.w + 2 && sy >= b.y - 2 && sy <= b.y + b.h + 2) return wt;
  }
  return null;
}

function hitTestEvents(sx, sy, closestCurve) {
  for (let i = state.hitTargets.length - 1; i >= 0; i--) {
    const ht = state.hitTargets[i];
    const b = ht.box;
    if (b && sx >= b.x - 3 && sx <= b.x + b.w + 3 && sy >= b.y - 3 && sy <= b.y + b.h + 3) return ht.id;
    const r = ht.dotR || 13;
    if ((sx - ht.dotX) ** 2 + (sy - ht.dotY) ** 2 <= r * r) return ht.id;
  }

  if (closestCurve) {
    const k = PX_PER_CM * state.cam.zoom;
    const normalPx = closestCurve.signedNormalCm * k;
    const s = closestCurve.s;
    let bestId = null, bestDist = 11;

    for (const ev of getActiveEvents()) {
      if (ev.endYear === undefined || ev.endYear === null || ev.endYear === "") continue;
      const s0 = yearToArcCm(dateToDecimalYear(ev.year, ev.month, ev.day));
      const s1 = yearToArcCm(dateToDecimalYear(ev.endYear, ev.endMonth, ev.endDay));
      if (s < s0 - (8 / k) || s > s1 + (8 / k)) continue;
      const lanePx = isWarRecord(ev) ? getWarLaneOffsetPx(ev) : (isUprisingRecord(ev) ? getUprisingLaneOffsetPx(ev) : (isReligionRecord(ev) ? getReligionLaneOffsetPx(ev) : (isPrehistoryRecord(ev) ? getPrehistoryLaneOffsetPx(ev) : (isMilestoneRecord(ev) ? getMilestoneLaneOffsetPx(ev) : (isFigureRecord(ev) ? getFigureLaneOffsetPx(ev) : getEventLaneOffsetPx(ev))))));
      const d = Math.abs(normalPx - lanePx);
      if (d < bestDist) { bestDist = d; bestId = ev.id; }
    }
    if (bestId) return bestId;
  }
  return null;
}

function updateHoverTooltip(eventId) {
  const tip = document.getElementById("hoverTooltip");
  if (!eventId) { tip.classList.add("hidden"); return; }
  const ev = findEventById(eventId);
  if (!ev) { tip.classList.add("hidden"); return; }

  const isWar = isWarRecord(ev);
  const isWork = isWorkRecord(ev);
  const isUp = isUprisingRecord(ev);
  const isRel = isReligionRecord(ev);
  const isPre = isPrehistoryRecord(ev);
  const isMs = isMilestoneRecord(ev);
  const isFig = isFigureRecord(ev);
  const wg = isWork ? getWorkGroupInfo(ev) : null;
  const fg = isFig ? getFigureGroupInfo(ev) : null;
  const relSym = isRel ? getReligionSymbolChar(ev) : "";
  const preSym = isPre ? getPrehistorySymbolChar(ev) : "";
  const col = isWar ? getWarColorInfo(ev).main : (isWork ? wg.bright : (isUp ? UPRISING_COLOR.main : (isRel ? getReligionColor(ev) : (isPre ? getPrehistoryColor(ev) : (isMs ? MILESTONE_COLOR.bright : (isFig ? fg.color : (theme.catColors[ev.category] || theme.primary)))))));
  const hasEnd = ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== "";
  const durYears = hasEnd ? Math.abs(dateToDecimalYear(ev.endYear, ev.endMonth, ev.endDay) - dateToDecimalYear(ev.year, ev.month, ev.day)) : 0;

  document.getElementById("htDot").style.background = col;
  document.getElementById("htTitle").textContent = (isWar ? "⚔ " : (isWork ? wg.icon + " " : (isUp ? "✊ " : (isRel ? relSym + " " : (isPre ? preSym + " " : (isMs ? "⭐ " : (isFig ? fg.icon + " " : ""))))))) + getLocalizedTitle(ev);
  const locGenre = getLocalizedGenre(ev);
  document.getElementById("htDates").textContent = hasEnd
    ? `${isFig ? getFigureGroupLabel(fg) + " · " : ((isUp || isRel || isPre || isMs) && locGenre ? locGenre + " · " : "")}${formatEventDate(ev)} – ${formatEventDate(ev, true)} · ${formatCmLength(durYears * state.config.cmPerYear)}`
    : `${isSingleBattle(ev) ? t("battleShort") + " · " : (isWork ? `${getWorkGroupLabel(wg)}${locGenre ? " · " + locGenre : ""} · ` : ((isUp || isRel || isPre || isMs) ? (locGenre ? locGenre + " · " : "") : ""))}${formatEventDate(ev)}`;
  const locNote = getLocalizedNote(ev);
  const locTrans = getLocalizedTransition(ev);
  document.getElementById("htTransition").textContent = locTrans || (locNote ? locNote.slice(0, 125) + (locNote.length > 125 ? "…" : "") : "");
  const wikiHint = document.getElementById("htWikiHint");
  if (getWikiUrl(ev)) {
    wikiHint.classList.remove("hidden");
    wikiHint.textContent = state.hoveredWikiId === ev.id ? t("wikiHoverOpen") : t("wikiHoverHint");
  } else {
    wikiHint.classList.add("hidden");
  }
  tip.classList.remove("hidden");
}

function getMaxBandPx() {
  const slots = state.filterCategory === "all" ? (state.totalGlobalSlots || 28) : 8;
  return Math.max(90, (slots / 2) * getLaneStepPx() + 30);
}

function updateHoverFromScreen(sx, sy) {
  const w = screenToWorld(sx, sy);
  const closest = closestPointOnCurve(state.geom, w.x, w.y);
  const distPx = closest.distCm * PX_PER_CM * state.cam.zoom;
  const maxBand = getMaxBandPx();

  const wikiHit = hitTestWikiPill(sx, sy);
  state.hoveredWikiId = wikiHit ? wikiHit.id : null;
  const hitId = wikiHit ? wikiHit.id : hitTestEvents(sx, sy, distPx <= maxBand ? closest : null);
  state.hoveredEventId = hitId;
  updateHoverTooltip(hitId);

  const readout = document.getElementById("cursorReadout");
  const geoEl = document.getElementById("cursorGeo");
  if (distPx <= maxBand || state.measureMode) {
    const yearDec = arcCmToYear(closest.s);
    state.hoverCurve = { s: closest.s, x: closest.x, y: closest.y, yearDec };
    readout.classList.remove("hidden");
    document.getElementById("cursorDate").textContent = formatFullDateFromDecimal(yearDec);
    document.getElementById("cursorCm").textContent = formatCmLength(closest.s);
    if (geoEl) {
      if (state.showPrehistory && !state.civFocusId && typeof getGeologicalPeriodAtYear === "function") {
        const gp = getGeologicalPeriodAtYear(yearDec);
        if (gp && gp.epoch) {
          const lang = getLang();
          const pTitle = (gp.epoch.title && (gp.epoch.title[lang] || gp.epoch.title.tr)) || "";
          const subTitle = gp.sub && gp.sub.title ? (gp.sub.title[lang] || gp.sub.title.tr || "") : "";
          const showSub = subTitle && state.cam.zoom >= 0.008;
          const geoTxt = showSub ? (subTitle.startsWith(pTitle) ? subTitle : `${pTitle} · ${subTitle}`) : pTitle;
          geoEl.textContent = `${gp.epoch.icon || "🪨"} ${geoTxt}`;
          geoEl.style.background = `${gp.epoch.color}22`;
          geoEl.style.color = gp.epoch.color;
          geoEl.style.border = `1px solid ${gp.epoch.color}55`;
          geoEl.classList.remove("hidden");
        } else {
          geoEl.classList.add("hidden");
        }
      } else {
        geoEl.classList.add("hidden");
      }
    }
  } else {
    state.hoverCurve = null;
    readout.classList.add("hidden");
    if (geoEl) geoEl.classList.add("hidden");
  }

  canvas.classList.toggle("pointer-mode", !isDragging && !state.measureMode && Boolean(hitId));
  canvas.classList.toggle("measure-mode", state.measureMode);
  if (state.measureMode && state.measureA && !state.measureB && state.hoverCurve) updateMeasureBanner();
  requestRender();
}

canvas.addEventListener("pointerdown", (e) => {
  if (e.button === 2) return; // Sağ tık ayrı ele alınır
  canvas.setPointerCapture(e.pointerId);
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
  activePointers.set(e.pointerId, { x: sx, y: sy });

  if (activePointers.size === 1) {
    isDragging = true; dragMoved = false;
    dragStartX = sx; dragStartY = sy;
    panStartX = state.cam.panX; panStartY = state.cam.panY;
    state.targetCam = null;
    canvas.classList.add("dragging");
  } else if (activePointers.size === 2) {
    isDragging = false;
    const pts = [...activePointers.values()];
    lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    lastPinchMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
  }
});

canvas.addEventListener("pointermove", (e) => {
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
  if (activePointers.has(e.pointerId)) activePointers.set(e.pointerId, { x: sx, y: sy });

  if (activePointers.size === 2) {
    const pts = [...activePointers.values()];
    const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
    if (lastPinchDist && dist > 10) zoomAround(mid.x, mid.y, dist / lastPinchDist, false, true);
    if (lastPinchMid) { state.cam.panX += mid.x - lastPinchMid.x; state.cam.panY += mid.y - lastPinchMid.y; }
    lastPinchDist = dist; lastPinchMid = mid;
    requestRender();
    return;
  }

  if (isDragging) {
    const dx = sx - dragStartX, dy = sy - dragStartY;
    if (Math.hypot(dx, dy) > 4) dragMoved = true;
    state.cam.panX = panStartX + dx;
    state.cam.panY = panStartY + dy;
    requestRender();
  } else {
    updateHoverFromScreen(sx, sy);
  }
});

canvas.addEventListener("pointerup", (e) => {
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) { lastPinchDist = null; lastPinchMid = null; }
  if (isDragging) {
    isDragging = false;
    canvas.classList.remove("dragging");
    if (!dragMoved) handleCanvasClick(sx, sy);
  }
});

canvas.addEventListener("pointercancel", (e) => {
  activePointers.delete(e.pointerId);
  isDragging = false;
  canvas.classList.remove("dragging");
});

canvas.addEventListener("pointerleave", () => {
  if (!state.measureMode) {
    state.hoverCurve = null; state.hoveredEventId = null;
    document.getElementById("cursorReadout").classList.add("hidden");
    document.getElementById("hoverTooltip").classList.add("hidden");
    requestRender();
  }
});

// Güçlendirilmiş, akıcı ve doğruya mıknatıslı fare tekerleği yakınlaştırması
canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
  let dy = e.deltaY;
  if (e.deltaMode === 1) dy *= 32;
  else if (e.deltaMode === 2) dy *= 300;
  const factor = Math.max(0.42, Math.min(2.35, Math.exp(-dy * 0.0055)));
  zoomAround(sx, sy, factor, true, true);
}, { passive: false });

// Çift tıklama: her zaman o noktaya 4x akıcı yakınlaşır!
canvas.addEventListener("dblclick", (e) => {
  if (state.measureMode) return;
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
  zoomAround(sx, sy, 4.0, true, true);
});

// Sağ tıklama: o tarihe doğrudan yeni not ekle
canvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const w = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
  const closest = closestPointOnCurve(state.geom, w.x, w.y);
  openEventModal(null, decimalYearToDate(arcCmToYear(closest.s)));
});

function handleCanvasClick(sx, sy) {
  const w = screenToWorld(sx, sy);
  const closest = closestPointOnCurve(state.geom, w.x, w.y);
  const distPx = closest.distCm * PX_PER_CM * state.cam.zoom;

  if (state.measureMode) {
    const point = { s: closest.s, yearDec: arcCmToYear(closest.s) };
    if (!state.measureA || (state.measureA && state.measureB)) { state.measureA = point; state.measureB = null; }
    else state.measureB = point;
    updateMeasureBanner();
    requestRender();
    return;
  }

  const wikiHit = hitTestWikiPill(sx, sy);
  if (wikiHit && wikiHit.url) {
    window.open(wikiHit.url, "_blank", "noopener,noreferrer");
    return;
  }
  const hitId = hitTestEvents(sx, sy, distPx <= getMaxBandPx() ? closest : null);
  if (hitId) selectEvent(hitId, true);
  else {
    state.selectedEventId = null;
    if (state.drawerOpen && state.drawerTab === "detail") renderDetailView();
    requestRender();
  }
}

// Zoom sürgüsü (logaritmik: Binyıl ↔ Gün)
zoomSlider.addEventListener("pointerdown", () => { sliderDragging = true; });
zoomSlider.addEventListener("pointerup", () => { sliderDragging = false; });
zoomSlider.addEventListener("input", () => {
  const { minZoom, maxZoom } = getZoomBounds();
  const t = Number(zoomSlider.value) / 1000;
  const targetZoom = Math.exp(Math.log(minZoom) + t * (Math.log(maxZoom) - Math.log(minZoom)));
  const factor = targetZoom / state.cam.zoom;
  zoomAround(canvasW / 2, canvasH / 2, factor, false, true);
});

// =========================================================================
// 9. TAM EKRAN / TAM TUVAL MODU
// =========================================================================
async function toggleFullscreen(force = null) {
  const wantOn = force !== null ? force : !state.zenMode;
  state.zenMode = wantOn;
  document.body.classList.toggle("zen-mode", wantOn);

  try {
    if (wantOn && !document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
    } else if (!wantOn && document.fullscreenElement && document.exitFullscreen) {
      await document.exitFullscreen();
    }
  } catch (_) {
    // Iframe içinde native Fullscreen izinli değilse bile Tam Tuval (Zen) modu %100 alanı açar
  }
  setTimeout(resizeCanvas, 40);
}

document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && state.zenMode) {
    state.zenMode = false;
    document.body.classList.remove("zen-mode");
    setTimeout(resizeCanvas, 40);
  }
});

document.getElementById("btnFullscreen").addEventListener("click", () => toggleFullscreen(true));
document.getElementById("btnExitFullscreen").addEventListener("click", () => toggleFullscreen(false));
document.getElementById("btnZenRegions").addEventListener("click", () => setDrawer(!state.drawerOpen, "list"));
document.getElementById("btnZenAdd").addEventListener("click", () => openEventModal());

// =========================================================================
// 9a. MEDENİYETLER AÇILIR MENÜSÜ (KATEGORİ & TEKİL MEDENİYET SEÇİCİ)
// =========================================================================
function getCivsButtonLabelText() {
  if (state.civFocusId && state.civFocusData) {
    const shortT = getLocalizedTitle(state.civFocusData.civ).split("(")[0].trim();
    return `${t("focusPrefix")}: ${shortT.length > 14 ? shortT.slice(0, 13) + "…" : shortT}`;
  }
  if (state.isolatedEventId) {
    const iso = state.events.find(e => e.id === state.isolatedEventId);
    if (iso && isCivilizationRecord(iso)) {
      const shortT = getLocalizedTitle(iso).split("(")[0].trim();
      return `${t("civSingular")}: ${shortT.length > 13 ? shortT.slice(0, 12) + "…" : shortT}`;
    }
  }
  const enabled = getEnabledCivCategories();
  if (!state.showCivs || enabled.length === 0) return `${t("civsShort")}: ${t("offLabel")}`;
  if (enabled.length === CATEGORIES.length) return `${t("civsShort")}: ${t("onLabel")}`;
  if (enabled.length === 1) return `${t("civsShort")}: ${getCatShort(enabled[0])}`;
  return `${t("civsShort")}: ${enabled.length}/${CATEGORIES.length}`;
}

function updateCivToggleButtons() {
  const enabled = getEnabledCivCategories();
  const inFocus = Boolean(state.civFocusId);
  const on = inFocus || (state.showCivs && enabled.length > 0);
  const labelTxt = getCivsButtonLabelText();
  const hdrBtn = document.getElementById("btnToggleCivsHeader");
  const hdrArrow = document.getElementById("btnCivsMenuArrow");
  const hdrLbl = document.getElementById("btnToggleCivsLabel");
  const colorCls = inFocus
    ? "bg-indigo-600 text-white border-transparent hover:bg-indigo-700"
    : (on
      ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/40 hover:bg-indigo-500/25"
      : "bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] hover:bg-[var(--accent)] opacity-85");
  if (hdrBtn && hdrLbl) {
    hdrBtn.setAttribute("aria-pressed", String(on));
    hdrLbl.textContent = labelTxt;
    hdrBtn.className = `inline-flex items-center gap-1.5 pl-2.5 pr-2 py-1.5 rounded-l-lg text-xs font-medium border transition cursor-pointer ${colorCls}`;
  }
  if (hdrArrow) {
    hdrArrow.setAttribute("aria-expanded", String(Boolean(state.civsMenuOpen)));
    hdrArrow.className = `inline-flex items-center justify-center px-1.5 py-1.5 rounded-r-lg text-xs font-medium border border-l-0 transition cursor-pointer ${colorCls}`;
  }
  const zenBtn = document.getElementById("btnZenCivs");
  if (zenBtn) {
    zenBtn.textContent = `🏛 ${labelTxt} ▾`;
    zenBtn.className = `px-2.5 py-1 rounded-lg border transition cursor-pointer ${
      inFocus
        ? "border-transparent bg-indigo-600 text-white font-medium hover:bg-indigo-700"
        : (on
          ? "border-indigo-500/40 bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-medium hover:bg-indigo-500/25"
          : "border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:bg-[var(--accent)]")
    }`;
  }
  const zenExitBtn = document.getElementById("btnZenExitCivFocus");
  if (zenExitBtn) zenExitBtn.classList.toggle("hidden", !inFocus);
}

function applyCivFilterChange() {
  updateCivToggleButtons();
  renderCivsDropdownMenu();
  renderRegionBar();
  renderCategoryFilters();
  if (state.drawerOpen) { renderEventList(); renderDetailView(); }
  requestRender();
}

function toggleCivsVisibility(force = null) {
  if (state.civFocusId) { exitCivilizationTimeline(); return; }
  const next = force !== null ? Boolean(force) : !state.showCivs;
  state.showCivs = next;
  state.isolatedEventId = null;
  if (state.showCivs && getEnabledCivCategories().length === 0) {
    for (const c of CATEGORIES) state.civCategoryFilters[c.id] = true;
  }
  if (!state.showCivs && (state.filterCategory === "medeniyetler" || isRegionFilterActive())) {
    state.filterCategory = "all";
  }
  applyCivFilterChange();
}

function setAllCivCategories(enableAll = true) {
  if (state.civFocusId) exitCivilizationTimeline(false);
  state.isolatedEventId = null;
  for (const c of CATEGORIES) state.civCategoryFilters[c.id] = Boolean(enableAll);
  state.showCivs = Boolean(enableAll);
  if (isRegionFilterActive()) state.filterCategory = "all";
  if (!state.showCivs && state.filterCategory === "medeniyetler") state.filterCategory = "all";
  applyCivFilterChange();
}

function toggleCivCategory(catId) {
  if (!CATEGORY_MAP[catId]) return;
  if (state.civFocusId) exitCivilizationTimeline(false);
  state.isolatedEventId = null;
  if (isRegionFilterActive()) state.filterCategory = "all";
  if (!state.showCivs) {
    state.showCivs = true;
    state.civCategoryFilters[catId] = true;
  } else {
    state.civCategoryFilters[catId] = !state.civCategoryFilters[catId];
    if (getEnabledCivCategories().length === 0) {
      state.showCivs = false;
      if (state.filterCategory === "medeniyetler") state.filterCategory = "all";
    }
  }
  applyCivFilterChange();
}

function isolateCivCategory(catId) {
  if (!CATEGORY_MAP[catId]) return;
  if (state.civFocusId) exitCivilizationTimeline(false);
  state.isolatedEventId = null;
  if (isRegionFilterActive()) state.filterCategory = "all";
  const enabled = getEnabledCivCategories();
  const alreadySole = state.showCivs && enabled.length === 1 && enabled[0].id === catId;
  if (alreadySole) {
    for (const c of CATEGORIES) state.civCategoryFilters[c.id] = true;
    state.showCivs = true;
  } else {
    for (const c of CATEGORIES) state.civCategoryFilters[c.id] = (c.id === catId);
    state.showCivs = true;
  }
  applyCivFilterChange();
}

function selectSingleCivilization(civId) {
  const civ = state.events.find(e => e.id === civId);
  if (!civ) return;
  if (state.civFocusId) exitCivilizationTimeline(false);
  if (state.isolatedEventId === civId) {
    state.isolatedEventId = null;
    applyCivFilterChange();
    return;
  }
  state.showCivs = true;
  if (state.civCategoryFilters[civ.category] !== undefined) state.civCategoryFilters[civ.category] = true;
  state.filterCategory = "all";
  state.isolatedEventId = civId;
  state.selectedEventId = civId;
  closeCivsDropdown();
  applyCivFilterChange();
  setDrawer(true, "detail");
  const midY = civ.endYear !== undefined && civ.endYear !== null && civ.endYear !== ""
    ? (civ.year + civ.endYear) / 2
    : civ.year;
  const spanY = Math.max(40, Math.abs((civ.endYear || civ.year) - civ.year));
  const targetZoom = Math.max(0.015, Math.min(0.35, (canvasW * 0.55) / (spanY * state.config.cmPerYear * PX_PER_CM)));
  flyToYear(midY, targetZoom);
}

function positionCivsDropdown() {
  const menu = document.getElementById("civsDropdownMenu");
  if (!menu) return;
  const anchor = document.getElementById(state.civsMenuAnchorId || "btnToggleCivsHeader") || document.getElementById("btnToggleCivsHeader");
  if (!anchor || !anchor.getBoundingClientRect) return;
  const rect = anchor.getBoundingClientRect();
  const menuW = Math.min(368, Math.max(280, window.innerWidth - 16));
  menu.style.width = `${menuW}px`;
  let left = rect.left;
  if (left + menuW > window.innerWidth - 8) left = window.innerWidth - menuW - 8;
  if (left < 8) left = 8;
  const top = Math.min(window.innerHeight - 80, rect.bottom + 6);
  menu.style.left = `${Math.round(left)}px`;
  menu.style.top = `${Math.round(top)}px`;
}

function openCivsDropdown(anchorId = "btnToggleCivsHeader") {
  closeWorksDropdown();
  if (typeof closeUprisingsDropdown === "function") closeUprisingsDropdown();
  if (typeof closeFiguresDropdown === "function") closeFiguresDropdown();
  state.civsMenuOpen = true;
  state.civsMenuAnchorId = anchorId;
  renderCivsDropdownMenu();
  const menu = document.getElementById("civsDropdownMenu");
  if (menu) {
    menu.classList.remove("hidden");
    positionCivsDropdown();
  }
  updateCivToggleButtons();
}

function closeCivsDropdown() {
  if (!state.civsMenuOpen) return;
  state.civsMenuOpen = false;
  const menu = document.getElementById("civsDropdownMenu");
  if (menu) menu.classList.add("hidden");
  updateCivToggleButtons();
}

function toggleCivsDropdown(anchorId = "btnToggleCivsHeader") {
  if (state.civsMenuOpen && state.civsMenuAnchorId === anchorId) closeCivsDropdown();
  else openCivsDropdown(anchorId);
}

function renderCivPickerList() {
  const listEl = document.getElementById("civPickerList");
  if (!listEl) return;
  const q = (state.civPickerSearch || "").trim().toLowerCase();
  const allCivs = state.events
    .filter(e => isCivilizationRecord(e) && e.id && e.id.startsWith("civ-"))
    .sort((a, b) => a.year - b.year);
  const filtered = q
    ? allCivs.filter(c => matchesSearchQuery(c, q) || getCatLabel(CATEGORY_MAP[c.category]).toLowerCase().includes(q))
    : allCivs.filter(c => !state.showCivs || isCivCategoryEnabled(c));

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="py-3 text-center text-[11px] text-[var(--muted-foreground)]">${escapeHtml(t("noMatch"))}</div>`;
    return;
  }

  listEl.innerHTML = filtered.map(c => {
    const col = theme.catColors[c.category] || (CATEGORY_MAP[c.category]?.fallback || "#6366f1");
    const isIso = state.isolatedEventId === c.id;
    const isFoc = state.civFocusId === c.id;
    const yrs = `${formatYearLabel(c.year)}–${c.status === "ongoing" ? t("present") : formatYearLabel(c.endYear)}`;
    return `
      <div class="flex items-center gap-1 rounded-lg px-1.5 py-1 border transition ${
        isFoc ? "bg-indigo-600/15 border-indigo-500/50" : (isIso ? "bg-emerald-600/15 border-emerald-500/50" : "border-transparent hover:bg-[var(--accent)]")
      }">
        <button type="button" data-civ-pick="${c.id}" class="flex-1 min-w-0 flex items-center gap-1.5 text-left cursor-pointer">
          <span class="w-2 h-2 rounded-full shrink-0" style="background:${col}"></span>
          <span class="truncate text-[11px] font-medium text-[var(--foreground)]">${escapeHtml(getLocalizedTitle(c))}</span>
          <span class="shrink-0 text-[10px] font-mono text-[var(--muted-foreground)]">${escapeHtml(yrs)}</span>
        </button>
        <button type="button" data-civ-enter="${c.id}" class="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white transition cursor-pointer" title="${escapeHtml(t("enterCivTimeline"))}">🔭 ${escapeHtml(t("timelineBtnShort"))}</button>
      </div>`;
  }).join("");

  listEl.querySelectorAll("button[data-civ-pick]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      selectSingleCivilization(btn.dataset.civPick);
    });
  });
  listEl.querySelectorAll("button[data-civ-enter]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeCivsDropdown();
      enterCivilizationTimeline(btn.dataset.civEnter);
    });
  });
}

function renderCivsDropdownMenu() {
  const menu = document.getElementById("civsDropdownMenu");
  if (!menu) return;
  const allCivs = state.events.filter(e => isCivilizationRecord(e));
  const counts = {};
  for (const c of CATEGORIES) counts[c.id] = 0;
  for (const civ of allCivs) {
    if (counts[civ.category] !== undefined) counts[civ.category]++;
  }
  const enabled = getEnabledCivCategories();
  const activeTotal = state.showCivs ? allCivs.filter(e => isCivCategoryEnabled(e)).length : 0;
  const allOn = !state.isolatedEventId && !state.civFocusId && state.showCivs && enabled.length === CATEGORIES.length;
  const onlyCivsMode = !state.isolatedEventId && !state.civFocusId && state.filterCategory === "medeniyetler";

  menu.innerHTML = `
    <div class="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[var(--border)]">
      <div class="font-semibold text-xs text-[var(--foreground)] flex items-center gap-1.5">
        <span>🏛</span>
        <span>${escapeHtml(t("civsMenuTitle"))}</span>
      </div>
      <span class="px-1.5 py-0.5 rounded-md font-mono text-[11px] bg-[var(--accent)] text-[var(--foreground)]">${state.civFocusId ? t("focusPrefix") : (state.isolatedEventId ? t("singleShort") : (state.showCivs ? `${activeTotal}/${allCivs.length}` : t("offLabel")))}</span>
    </div>
    ${state.civFocusId && state.civFocusData ? `
      <button type="button" data-cm-action="exit-focus" class="w-full mb-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition cursor-pointer flex items-center justify-center gap-1.5">
        <span>←</span>
        <span>${escapeHtml(t("backToWorld"))}</span>
      </button>` : ""}
    <div class="grid grid-cols-3 gap-1.5 mb-2">
      <button type="button" data-cm-action="all" class="px-2 py-1.5 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
        allOn ? "bg-indigo-600 text-white border-transparent" : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
      }">✓ ${escapeHtml(t("allLabel"))}</button>
      <button type="button" data-cm-action="hide" class="px-2 py-1.5 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
        !state.showCivs && !state.civFocusId ? "bg-slate-700 text-white border-transparent" : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
      }">✕ ${escapeHtml(t("hideLabel"))}</button>
      <button type="button" data-cm-action="only-layer" class="px-2 py-1.5 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
        onlyCivsMode ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent" : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
      }">🎯 ${escapeHtml(t("onlyLabel"))}</button>
    </div>
    <div class="space-y-1 mb-2.5">
      ${CATEGORIES.map(c => {
        const col = theme.catColors[c.id] || c.fallback;
        const checked = !state.isolatedEventId && state.showCivs && Boolean(state.civCategoryFilters[c.id]);
        const isSole = checked && enabled.length === 1;
        const cnt = counts[c.id] || 0;
        return `
          <div class="flex items-center gap-1.5 rounded-xl border px-2 py-1.5 transition ${
            checked ? "bg-[var(--accent)]/70 border-[var(--border)]" : "bg-[var(--background)] border-[var(--border)]/70 opacity-75 hover:opacity-100"
          }">
            <button type="button" data-cc-toggle="${c.id}" class="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer">
              <span class="w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold shrink-0 border transition" style="${
                checked ? `background:${col};border-color:${col};color:#fff;` : "border-color:var(--border);color:transparent;"
              }">✓</span>
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${col}"></span>
              <span class="min-w-0 flex-1">
                <span class="flex items-center gap-1 text-xs font-semibold text-[var(--foreground)] truncate">
                  <span class="truncate">${escapeHtml(getCatLabel(c))}</span>
                  <span class="font-mono text-[11px] font-normal text-[var(--muted-foreground)] shrink-0">(${cnt})</span>
                </span>
              </span>
            </button>
            <button type="button" data-cc-only="${c.id}" class="shrink-0 px-2 py-1 rounded-md text-[10px] font-medium border transition cursor-pointer ${
              isSole
                ? "text-white border-transparent"
                : "bg-[var(--card)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] hover:border-transparent"
            }" style="${isSole ? `background:${col};` : ""}">${isSole ? escapeHtml(t("allLabel")) : escapeHtml(t("onlyLabel"))}</button>
          </div>`;
      }).join("")}
    </div>
    <div class="pt-2 border-t border-[var(--border)]">
      <div class="flex items-center justify-between gap-2 mb-1.5">
        <span class="text-[11px] font-semibold text-[var(--foreground)]">🎯 ${escapeHtml(t("singleCivPickerTitle"))}</span>
        ${state.isolatedEventId ? `<button type="button" data-cm-action="clear-iso" class="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold hover:underline cursor-pointer">${escapeHtml(t("clearSingle"))} ✕</button>` : ""}
      </div>
      <input id="civPickerSearch" type="text" value="${escapeHtml(state.civPickerSearch || "")}" placeholder="${escapeHtml(t("civSearchPlaceholder"))}" class="w-full px-2.5 py-1.5 mb-1.5 text-xs rounded-lg bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] placeholder:text-[var(--placeholder)] focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      <div id="civPickerList" class="max-h-48 overflow-y-auto thin-scroll space-y-0.5 pr-0.5"></div>
    </div>
  `;

  renderCivPickerList();

  const searchInput = menu.querySelector("#civPickerSearch");
  if (searchInput) {
    searchInput.addEventListener("click", (e) => e.stopPropagation());
    searchInput.addEventListener("input", (e) => {
      state.civPickerSearch = e.target.value;
      renderCivPickerList();
    });
  }

  menu.querySelectorAll("button[data-cm-action]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const act = btn.dataset.cmAction;
      if (act === "exit-focus") { closeCivsDropdown(); exitCivilizationTimeline(); }
      else if (act === "all") setAllCivCategories(true);
      else if (act === "hide") toggleCivsVisibility(false);
      else if (act === "clear-iso") {
        state.isolatedEventId = null;
        applyCivFilterChange();
      } else if (act === "only-layer") {
        if (state.civFocusId) exitCivilizationTimeline(false);
        state.isolatedEventId = null;
        if (state.filterCategory === "medeniyetler") {
          state.filterCategory = "all";
        } else {
          state.filterCategory = "medeniyetler";
          state.showCivs = true;
          if (getEnabledCivCategories().length === 0) {
            for (const c of CATEGORIES) state.civCategoryFilters[c.id] = true;
          }
        }
        applyCivFilterChange();
      }
    });
  });

  menu.querySelectorAll("button[data-cc-toggle]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleCivCategory(btn.dataset.ccToggle);
    });
  });

  menu.querySelectorAll("button[data-cc-only]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      isolateCivCategory(btn.dataset.ccOnly);
    });
  });
}

// Üst taba 1. tık açar, 2. tık kapatır; sağdaki ▾ oku kategori/tekil medeniyet menüsünü açar!
document.getElementById("btnToggleCivsHeader").addEventListener("click", (e) => {
  e.stopPropagation();
  closeCivsDropdown();
  toggleCivsVisibility();
});
const btnCivsArrow = document.getElementById("btnCivsMenuArrow");
if (btnCivsArrow) {
  btnCivsArrow.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleCivsDropdown("btnToggleCivsHeader");
  });
}
document.getElementById("btnZenCivs").addEventListener("click", (e) => {
  e.stopPropagation();
  toggleCivsDropdown("btnZenCivs");
});
document.getElementById("btnZenExitCivFocus").addEventListener("click", () => exitCivilizationTimeline());
document.addEventListener("click", (e) => {
  if (!state.civsMenuOpen) return;
  const menu = document.getElementById("civsDropdownMenu");
  const hdrBtn = document.getElementById("btnToggleCivsHeader");
  const arrowBtn = document.getElementById("btnCivsMenuArrow");
  const zenBtn = document.getElementById("btnZenCivs");
  if (menu && menu.contains(e.target)) return;
  if (hdrBtn && hdrBtn.contains(e.target)) return;
  if (arrowBtn && arrowBtn.contains(e.target)) return;
  if (zenBtn && zenBtn.contains(e.target)) return;
  closeCivsDropdown();
});

// =========================================================================
// 9b. MEDENİYETİN KENDİ TARİH DOĞRUSUNA GİRME MODU (DEEP-DIVE TIMELINE)
// =========================================================================
function escapeRegexStr(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function inferMilestoneWorkGroup(ms) {
  const txt = `${ms.title || ""} ${ms.note || ""}`.toLowerCase();
  if (/(kanun|anayasa|ferman|tablet|kayıt|sözleşme|alfabe|yazı|kipu|matbaa|vergi|şart|bildirge|antlaşma)/.test(txt)) return "kayit";
  if (/(felsef|okul|düşün|siyaset|ahlak|bilgelik|hikmet|konfüçyüs|upanişad)/.test(txt)) return "felsefi";
  if (/(tıp|matemat|astronom|rasathane|harita|sismograf|pusula|optik|cebir|sıfır|bilim|kuantum|gramer)/.test(txt)) return "bilimsel";
  if (/(kur'an|tevrat|incil|rigveda|sutra|ilah|kutsal|din|budist|tapınak)/.test(txt)) return "dinsel";
  if (/(tarih|vakayiname|kronik|seyahatname|shiji|babürname|nutuk|gözlem)/.test(txt)) return "tarih";
  return "edebi";
}

function inferFigureWorkGroup(fig, ms) {
  const txt = `${(ms.title && (ms.title.tr || ms.title.en)) || ""} ${(ms.note && (ms.note.tr || ms.note.en)) || ""}`.toLowerCase();
  if (fig && fig.figureGroup === "peygamber_inanc") return "dinsel";
  if (fig && fig.figureGroup === "edebiyat_sanat") return "edebi";
  if (/(nutuk|tarih|anı|hatıra|memoir|chronicle)/.test(txt)) return "tarih";
  if (/(teori|manifesto|kapital|karşılıklı|devlet|devrim|anayasa|felsefe|ekonomi|bilim|sosyalizm|anarşizm|komün|emperyalizm|sermaye|kök|varidat)/.test(txt)) return "felsefi";
  return (fig && fig.figureGroup === "devrimci_teorisyen") ? "felsefi" : "edebi";
}

function buildFigureFocusData(fig) {
  const fg = getFigureGroupInfo(fig);
  const fStart = fig.year;
  const fEnd = (fig.endYear !== undefined && fig.endYear !== null && fig.endYear !== "") ? fig.endYear : fStart + 60;
  const periods = (Array.isArray(fig.periods) && fig.periods.length)
    ? fig.periods.map((p, idx) => ({
        id: `${fig.id}-p${idx + 1}`,
        title: p.title,
        startYear: p.startYear,
        endYear: p.endYear,
        color: p.color || fg.color,
        summary: (p.summary && typeof p.summary === "object") ? (p.summary[getLang()] || p.summary.tr || "") : (p.summary || "")
      }))
    : [{
        id: `${fig.id}-p1`,
        title: fig.titleI18n || fig.title,
        startYear: fStart,
        endYear: fEnd,
        color: fg.color,
        summary: getLocalizedNote(fig)
      }];

  const events = (Array.isArray(fig.milestones) ? fig.milestones : []).map((ms, idx) => {
    const kind = ms.kind || "action";
    const placeObj = (ms.place && typeof ms.place === "object") ? ms.place : { tr: String(ms.place || ""), en: String(ms.place || ""), ru: String(ms.place || "") };
    const titleObj = (ms.title && typeof ms.title === "object") ? ms.title : { tr: String(ms.title || ""), en: String(ms.title || ""), ru: String(ms.title || "") };
    const noteObj = (ms.note && typeof ms.note === "object") ? ms.note : { tr: String(ms.note || ""), en: String(ms.note || ""), ru: String(ms.note || "") };

    let recordType = "milestone";
    let category = "olay";
    const extra = {};
    if (kind === "work") {
      recordType = "work";
      category = "eser";
      extra.workGroup = inferFigureWorkGroup(fig, ms);
    } else if (kind === "action" && (fig.figureGroup === "devrimci_teorisyen" || fig.figureGroup === "devrimci_onder")) {
      recordType = "uprising";
      category = "isyan";
      extra.uprisingGroup = "devrim";
    } else if (kind === "action" && fig.figureGroup === "peygamber_inanc") {
      recordType = "religion";
      category = "din";
      extra.religionSymbol = "yinyang";
      extra.religionColor = fg.color;
    }

    const kindIcon = kind === "birth" ? "🎂" : (kind === "work" ? "✍" : (kind === "exile" ? "⛓" : (kind === "death" ? "🕊" : "✊")));
    return {
      id: `${fig.id}-ms-${idx + 1}`,
      parentFigureId: fig.id,
      milestoneIndex: idx,
      milestoneKind: kind,
      title: titleObj.tr || titleObj.en || "",
      titleI18n: titleObj,
      note: noteObj.tr || noteObj.en || "",
      noteI18n: noteObj,
      placeI18n: placeObj,
      lat: ms.lat,
      lng: ms.lng,
      year: ms.year,
      month: ms.month || null,
      day: ms.day || null,
      recordType,
      category,
      genre: `${kindIcon} ${placeObj[getLang()] || placeObj.tr || ""}`,
      wiki: fig.wiki || "",
      ruWiki: fig.ruWiki || "",
      priority: (kind === "birth" || kind === "death" || kind === "work") ? 9 : 8,
      isFigureMilestone: true,
      ...extra
    };
  }).sort((a, b) => dateToDecimalYear(a.year, a.month, a.day) - dateToDecimalYear(b.year, b.month, b.day));

  return { civ: fig, periods, events, isFigure: true };
}

function buildCivFocusData(civ) {
  if (isFigureRecord(civ)) return buildFigureFocusData(civ);
  const spec = (window.CIVILIZATION_TIMELINES && window.CIVILIZATION_TIMELINES[civ.id]) || null;
  const civStart = civ.year;
  const civEnd = (civ.endYear !== undefined && civ.endYear !== null && civ.endYear !== "") ? civ.endYear : 2026;
  const civTitleTr = civ.title || "";
  const civI18n = (window.I18N_TITLES && window.I18N_TITLES[civ.id]) || null;
  const civTitleEn = (civI18n && civI18n.en) || civTitleTr;
  const civTitleRu = (civI18n && civI18n.ru) || civTitleEn;

  const periods = spec && Array.isArray(spec.periods) && spec.periods.length
    ? spec.periods
    : [{
        id: `${civ.id}-p1`,
        title: { tr: `${civTitleTr} Dönemi`, en: `${civTitleEn} Era`, ru: `${civTitleRu}` },
        startYear: civStart,
        endYear: civEnd,
        color: theme.catColors[civ.category] || theme.primary,
        summary: civ.note || ""
      }];

  const keywords = (spec && Array.isArray(spec.keywords) && spec.keywords.length)
    ? spec.keywords
    : [civ.title.split("(")[0].trim().toLowerCase()];

  const regexes = keywords.filter(Boolean).map(kw => new RegExp(`(?:^|[^a-zçğıöşü0-9])${escapeRegexStr(kw)}`, "i"));
  const relatedIdSet = new Set((spec && Array.isArray(spec.relatedIds)) ? spec.relatedIds : []);

  const matchedGlobals = [];
  for (const ev of state.events) {
    if (!isWarRecord(ev) && !isWorkRecord(ev) && !isUprisingRecord(ev) && !isReligionRecord(ev)) continue;
    if (relatedIdSet.has(ev.id)) {
      matchedGlobals.push(ev);
      continue;
    }
    const evEnd = (ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== "") ? ev.endYear : ev.year;
    if (evEnd < civStart - 15 || ev.year > civEnd + 15) continue;
    const blob = `${ev.title || ""} ${ev.note || ""} ${ev.genre || ""} ${ev.transition || ""}`;
    if (regexes.some(re => re.test(blob))) {
      matchedGlobals.push(ev);
    }
  }

  const normTokens = (str) => String(str || "").toLowerCase().replace(/[^a-zçğıöşü0-9\s]/g, " ").split(/\s+/).filter(w => w.length >= 4);
  const curatedEvents = [];
  const rawMilestones = (spec && Array.isArray(spec.milestones)) ? spec.milestones : [];

  for (const ms of rawMilestones) {
    const msTokens = normTokens(ms.title);
    const dup = matchedGlobals.some(g => {
      if (Math.abs(g.year - ms.year) > 3) return false;
      const gTokens = new Set(normTokens(g.title));
      return msTokens.some(t => gTokens.has(t));
    });
    if (dup) continue;

    const kind = ms.kind || "event";
    let recordType = "milestone";
    let category = "olay";
    let genre = `Önemli Olay · ${civTitleTr}`;
    let genreI18n = { tr: `Önemli Olay · ${civTitleTr}`, en: `Key Event · ${civTitleEn}`, ru: `Ключевое событие · ${civTitleRu}` };
    let extra = {};
    if (kind === "war") {
      recordType = (ms.endYear !== undefined && ms.endYear !== null) ? "war" : "battle";
      category = "savas";
      genre = `Savaş / Muharebe · ${civTitleTr}`;
      genreI18n = { tr: genre, en: `War / Battle · ${civTitleEn}`, ru: `Война / Битва · ${civTitleRu}` };
    } else if (kind === "work") {
      recordType = "work";
      category = "eser";
      extra.workGroup = inferMilestoneWorkGroup(ms);
      const wgTr = (I18N.tr.workGroups && I18N.tr.workGroups[extra.workGroup]) || "Yazılı";
      const wgEn = (I18N.en.workGroups && I18N.en.workGroups[extra.workGroup]) || "Written";
      const wgRu = (I18N.ru.workGroups && I18N.ru.workGroups[extra.workGroup]) || "Письменный";
      genre = `${wgTr} Eser · ${civTitleTr}`;
      genreI18n = { tr: genre, en: `${wgEn} Work · ${civTitleEn}`, ru: `${wgRu} · ${civTitleRu}` };
    } else if (kind === "uprising") {
      recordType = "uprising";
      category = "isyan";
      genre = `İsyan / Devrim · ${civTitleTr}`;
      genreI18n = { tr: genre, en: `Uprising / Revolution · ${civTitleEn}`, ru: `Восстание / Революция · ${civTitleRu}` };
    } else if (kind === "religion") {
      recordType = "religion";
      category = "din";
      extra.religionSymbol = "yinyang";
      extra.religionColor = RELIGION_DEFAULT_COLOR;
      genre = `Din & İnanç · ${civTitleTr}`;
      genreI18n = { tr: genre, en: `Religion & Belief · ${civTitleEn}`, ru: `Религия и вера · ${civTitleRu}` };
    }

    curatedEvents.push({
      id: ms.id,
      title: ms.title,
      year: ms.year,
      endYear: ms.endYear,
      recordType,
      category,
      genre,
      genreI18n,
      note: ms.note || "",
      wiki: ms.wiki || civ.wiki,
      priority: kind === "event" ? 9 : 8,
      isCivMilestone: true,
      ...extra
    });
  }

  const events = [...matchedGlobals, ...curatedEvents]
    .sort((a, b) => dateToDecimalYear(a.year, a.month, a.day) - dateToDecimalYear(b.year, b.month, b.day));

  return { civ, periods, events };
}

function computeCivFocusConfig(civ, baseCmPerYear) {
  const cmPerYear = baseCmPerYear || 1.0;
  const cStart = civ.year;
  const cEnd = (civ.endYear !== undefined && civ.endYear !== null && civ.endYear !== "") ? civ.endYear : 2026;
  const dur = Math.max(10, cEnd - cStart);
  const pad = isFigureRecord(civ)
    ? Math.max(2, Math.min(10, Math.round(dur * 0.08)))
    : Math.max(4, Math.min(80, Math.round(dur * 0.06)));
  const roundUnit = dur > 1000 ? 25 : (dur > 200 ? 10 : (dur > 100 ? 5 : 2));
  const startYear = Math.floor((cStart - pad) / roundUnit) * roundUnit;
  const endYear = Math.ceil((cEnd + pad) / roundUnit) * roundUnit;
  const totalCm = Math.max(20, (endYear - startYear) * cmPerYear);

  let rowLengthCm, bendRadiusCm;
  if (totalCm <= 70) {
    rowLengthCm = Math.max(40, Math.ceil(totalCm + 12));
    bendRadiusCm = Math.max(8, Math.round(rowLengthCm * 0.18));
  } else if (totalCm <= 260) {
    rowLengthCm = Math.max(50, Math.round(totalCm / 2.2));
    bendRadiusCm = Math.max(12, Math.round(rowLengthCm * 0.17));
  } else if (totalCm <= 1200) {
    rowLengthCm = Math.max(90, Math.round(totalCm / 3.4));
    bendRadiusCm = Math.max(18, Math.round(rowLengthCm * 0.17));
  } else {
    rowLengthCm = Math.max(240, Math.round(totalCm / 4.4));
    bendRadiusCm = Math.max(30, Math.round(rowLengthCm * 0.17));
  }

  return {
    startYear,
    endYear,
    cmPerYear,
    rowLengthCm,
    bendRadiusCm,
    customBendYears: []
  };
}

function renderCivFocusBanner() {
  const banner = document.getElementById("civFocusBanner");
  if (!banner) return;
  if (!state.civFocusId || !state.civFocusData) {
    banner.classList.add("hidden");
    if (typeof renderEraMinimapBar === "function") renderEraMinimapBar();
    return;
  }
  const { civ, periods, events } = state.civFocusData;
  const isFig = isFigureRecord(civ);
  const fg = isFig ? getFigureGroupInfo(civ) : null;
  const col = isFig ? fg.color : (theme.catColors[civ.category] || theme.primary);
  const cEnd = (civ.endYear !== undefined && civ.endYear !== null && civ.endYear !== "") ? civ.endYear : 2026;
  const durYears = Math.max(1, cEnd - civ.year);
  const cntMs = events.filter(isMilestoneRecord).length;
  const cntWar = events.filter(isWarRecord).length;
  const cntWork = events.filter(isWorkRecord).length;
  const cntUp = events.filter(isUprisingRecord).length;
  const cntRel = events.filter(isReligionRecord).length;
  const hasTerritory = !isFig && window.CIVILIZATION_TERRITORIES && Boolean(window.CIVILIZATION_TERRITORIES[civ.id]);
  const hasFigureRoute = isFig && Array.isArray(civ.milestones) && civ.milestones.length > 0;
  const beliefSpec = (!isFig && typeof getLocalizedBelief === "function") ? getLocalizedBelief(civ.id) : (!isFig && window.CIVILIZATION_BELIEFS && window.CIVILIZATION_BELIEFS[civ.id]);

  const allLayers = [
    { key: "periods",    label: `📊 ${t("periodsLabel")} (${periods.length})`, count: periods.length },
    { key: "milestones", label: `⭐ ${t("eventsShort")} (${cntMs})`, count: cntMs },
    { key: "wars",       label: `⚔ ${t("warsShort")} (${cntWar})`, count: cntWar },
    { key: "works",      label: `📜 ${t("worksShort")} (${cntWork})`, count: cntWork },
    { key: "uprisings",  label: `✊ ${t("uprisingsShort")} (${cntUp})`, count: cntUp },
    { key: "religions",  label: `☯ ${t("religionsShort")} (${cntRel})`, count: cntRel }
  ];
  const layers = isFig ? allLayers.filter(l => l.key === "periods" || l.key === "milestones" || l.count > 0) : allLayers;

  banner.classList.remove("hidden");
  banner.className = "shrink-0 z-10 bg-indigo-500/10 border-b border-indigo-500/35 px-3 py-1.5 flex flex-col gap-1.5";
  banner.innerHTML = `
    <div class="flex items-center gap-2 overflow-x-auto thin-scroll">
      <button id="btnExitCivFocus" type="button" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition cursor-pointer shrink-0 shadow-sm">
        <span>←</span>
        <span>${escapeHtml(t("backToWorld"))}</span>
      </button>
      <div class="flex items-center gap-2 min-w-0 shrink-0 pl-1">
        ${isFig ? `<span class="text-sm leading-none shrink-0">${fg.icon}</span>` : `<span class="w-3 h-3 rounded-full shrink-0" style="background:${col}"></span>`}
        <span class="text-xs font-bold text-[var(--foreground)] whitespace-nowrap">${escapeHtml(getLocalizedTitle(civ))}</span>
        <span class="text-[11px] font-mono text-[var(--muted-foreground)] whitespace-nowrap">${escapeHtml(formatYearLabel(civ.year))}–${civ.status === "ongoing" ? escapeHtml(t("present")) : escapeHtml(formatYearLabel(cEnd))} · ${durYears.toLocaleString(getLocaleCode())} ${escapeHtml(t("yearUnitShort"))} (${formatCmLength(durYears * state.config.cmPerYear)})</span>
      </div>
      <span class="h-4 w-px bg-[var(--border)] shrink-0 mx-0.5"></span>
      <div class="flex items-center gap-1 shrink-0">
        ${layers.map(l => {
          const on = Boolean(state.civFocusLayers[l.key]);
          return `<button type="button" data-focus-layer="${l.key}" class="px-2 py-1 rounded-lg text-xs whitespace-nowrap border transition cursor-pointer ${
            on ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent font-medium"
               : "bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] opacity-65 hover:opacity-100"
          }">${l.label}</button>`;
        }).join("")}
      </div>
      <div class="ml-auto flex items-center gap-1.5 shrink-0">
        ${beliefSpec ? `<button id="btnCivFocusBelief" type="button" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-violet-600 text-white hover:bg-violet-700 transition cursor-pointer shrink-0 shadow-xs" title="${escapeHtml(beliefSpec.summary || beliefSpec.title)}">⚡ ${escapeHtml(beliefSpec.title.length > 26 ? beliefSpec.title.slice(0, 25) + "…" : beliefSpec.title)}</button>` : ""}
        ${hasFigureRoute ? `<button id="btnCivFocusFigureMap" type="button" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 transition cursor-pointer shrink-0 shadow-xs">🧭 ${escapeHtml(t("viewLifeRouteMap"))}</button>` : ""}
        ${hasTerritory ? `<button id="btnCivFocusMap" type="button" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition cursor-pointer shrink-0">🗺 ${escapeHtml(t("viewOnMap"))}</button>` : ""}
      </div>
    </div>
    ${periods.length ? `
      <div class="flex items-center gap-1.5 overflow-x-auto thin-scroll pt-0.5 border-t border-indigo-500/20">
        <span class="text-[11px] font-semibold text-[var(--muted-foreground)] shrink-0">${escapeHtml(t("periodsLabel"))}:</span>
        ${periods.map(p => {
          const pCol = p.color || col;
          const pTitle = getLocalizedPeriodTitle(p);
          return `<button type="button" data-focus-period-mid="${(p.startYear + p.endYear) / 2}" data-focus-period-span="${Math.max(4, p.endYear - p.startYear)}" class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--card)]/90 border border-[var(--border)] hover:border-[var(--primary)] text-[var(--foreground)] whitespace-nowrap cursor-pointer transition" title="${escapeHtml(p.summary || pTitle)}">
            <span class="w-2 h-2 rounded-full shrink-0" style="background:${pCol}"></span>
            <span class="font-semibold">${escapeHtml(pTitle)}</span>
            <span class="font-mono text-[10px] text-[var(--muted-foreground)]">${escapeHtml(formatYearLabel(p.startYear))}–${escapeHtml(formatYearLabel(p.endYear))}</span>
          </button>`;
        }).join("")}
      </div>` : ""}
  `;

  if (typeof renderEraMinimapBar === "function") renderEraMinimapBar();

  const exitBtn = document.getElementById("btnExitCivFocus");
  if (exitBtn) exitBtn.addEventListener("click", () => exitCivilizationTimeline());
  const beliefBtn = document.getElementById("btnCivFocusBelief");
  if (beliefBtn) beliefBtn.addEventListener("click", () => openBeliefModal(civ.id));
  const figMapBtn = document.getElementById("btnCivFocusFigureMap");
  if (figMapBtn) figMapBtn.addEventListener("click", () => openFigureJourneyMap(civ.id));
  const mapBtn = document.getElementById("btnCivFocusMap");
  if (mapBtn) mapBtn.addEventListener("click", () => openHistoryMap(civ.id));
  banner.querySelectorAll("button[data-focus-layer]").forEach(btn => {
    btn.addEventListener("click", () => toggleCivFocusLayer(btn.dataset.focusLayer));
  });
  banner.querySelectorAll("button[data-focus-period-mid]").forEach(btn => {
    btn.addEventListener("click", () => {
      const mid = Number(btn.dataset.focusPeriodMid);
      const span = Number(btn.dataset.focusPeriodSpan) || 20;
      const z = Math.max(0.02, Math.min(2.5, (canvasW * 0.6) / (span * state.config.cmPerYear * PX_PER_CM)));
      flyToYear(mid, z);
    });
  });
}

function toggleCivFocusLayer(layerKey) {
  if (!(layerKey in state.civFocusLayers)) return;
  state.civFocusLayers[layerKey] = !state.civFocusLayers[layerKey];
  renderCivFocusBanner();
  renderCategoryFilters();
  if (state.drawerOpen) { renderEventList(); renderDetailView(); }
  requestRender();
}

function enterCivilizationTimeline(civId) {
  const civ = state.events.find(e => e.id === civId);
  if (!civ) return;
  closeCivsDropdown();
  closeWorksDropdown();
  if (typeof closeUprisingsDropdown === "function") closeUprisingsDropdown();
  if (typeof closeFiguresDropdown === "function") closeFiguresDropdown();
  if (!state.savedWorldState) {
    state.savedWorldState = {
      config: { ...state.config },
      cam: { ...state.cam },
      filterCategory: state.filterCategory,
      isolatedEventId: state.isolatedEventId,
      selectedEventId: state.selectedEventId
    };
  }
  state.civFocusId = civ.id;
  state.isolatedEventId = null;
  state.hoveredEventId = null;
  state.selectedEventId = null;
  state.civFocusLayers = { periods: true, milestones: true, wars: true, works: true, uprisings: true, religions: true };
  state.civFocusData = buildCivFocusData(civ);
  state.config = computeCivFocusConfig(civ, state.savedWorldState.config.cmPerYear);
  rebuildGeometry();
  updateCivToggleButtons();
  renderCivsDropdownMenu();
  if (typeof updateFigureToggleButtons === "function") updateFigureToggleButtons();
  if (typeof renderFiguresDropdownMenu === "function") renderFiguresDropdownMenu();
  renderRegionBar();
  renderCivFocusBanner();
  renderCategoryFilters();
  if (state.drawerOpen) { renderEventList(); renderDetailView(); }
  resizeCanvas();
  fitAll(false);
}

function exitCivilizationTimeline(restoreCam = true) {
  if (!state.civFocusId) return;
  const saved = state.savedWorldState;
  state.civFocusId = null;
  state.civFocusData = null;
  state.hoveredEventId = null;
  if (saved) {
    state.config = { ...saved.config };
    state.filterCategory = saved.filterCategory;
    state.isolatedEventId = saved.isolatedEventId;
    state.selectedEventId = saved.selectedEventId;
    state.savedWorldState = null;
  }
  rebuildGeometry();
  updateCivToggleButtons();
  renderCivsDropdownMenu();
  if (typeof updateFigureToggleButtons === "function") updateFigureToggleButtons();
  if (typeof renderFiguresDropdownMenu === "function") renderFiguresDropdownMenu();
  renderCivFocusBanner();
  renderRegionBar();
  renderCategoryFilters();
  if (state.drawerOpen) { renderEventList(); renderDetailView(); }
  resizeCanvas();
  if (restoreCam && saved && saved.cam) {
    state.cam = { ...saved.cam };
    state.targetCam = null;
    requestRender();
  } else {
    fitAll(false);
  }
}

function updateWarToggleButtons() {
  const on = state.showWars;
  const hdrBtn = document.getElementById("btnToggleWarsHeader");
  const hdrLbl = document.getElementById("btnToggleWarsLabel");
  if (hdrBtn && hdrLbl) {
    hdrBtn.setAttribute("aria-pressed", String(on));
    hdrLbl.textContent = `${t("warsShort")}: ${on ? t("onLabel") : t("offLabel")}`;
    hdrBtn.className = `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
      on
        ? "bg-red-600/15 text-red-500 border-red-500/40 hover:bg-red-600/25"
        : "bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] hover:bg-[var(--accent)] opacity-85"
    }`;
  }
  const zenBtn = document.getElementById("btnZenWars");
  if (zenBtn) {
    zenBtn.textContent = `⚔ ${t("warsShort")}: ${on ? t("onLabel") : t("offLabel")}`;
    zenBtn.className = `px-2.5 py-1 rounded-lg border transition cursor-pointer ${
      on
        ? "border-red-500/40 bg-red-600/15 text-red-500 font-medium hover:bg-red-600/25"
        : "border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:bg-[var(--accent)]"
    }`;
  }
}

function toggleWarsVisibility(force = null) {
  state.showWars = force !== null ? Boolean(force) : !state.showWars;
  if (!state.showWars && state.filterCategory === "savas") {
    state.filterCategory = "all";
  }
  updateWarToggleButtons();
  renderRegionBar();
  renderCategoryFilters();
  if (state.drawerOpen) renderEventList();
  requestRender();
}

document.getElementById("btnToggleWarsHeader").addEventListener("click", () => toggleWarsVisibility());
document.getElementById("btnZenWars").addEventListener("click", () => toggleWarsVisibility());

function getWorksButtonLabelText() {
  const enabled = getEnabledWorkGroups();
  if (!state.showWorks || enabled.length === 0) return `${t("worksShort")}: ${t("offLabel")}`;
  if (enabled.length === WORK_GROUPS.length) return `${t("worksShort")}: ${t("onLabel")}`;
  if (enabled.length === 1) return `${t("worksShort")}: ${getWorkGroupLabel(enabled[0])}`;
  return `${t("worksShort")}: ${enabled.length}/${WORK_GROUPS.length}`;
}

function updateWorkToggleButtons() {
  const enabled = getEnabledWorkGroups();
  const on = state.showWorks && enabled.length > 0;
  const labelTxt = getWorksButtonLabelText();
  const hdrBtn = document.getElementById("btnToggleWorksHeader");
  const hdrArrow = document.getElementById("btnWorksMenuArrow");
  const hdrLbl = document.getElementById("btnToggleWorksLabel");
  const colorCls = on
    ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/40 hover:bg-amber-500/25"
    : "bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] hover:bg-[var(--accent)] opacity-85";
  if (hdrBtn && hdrLbl) {
    hdrBtn.setAttribute("aria-pressed", String(on));
    hdrLbl.textContent = labelTxt;
    hdrBtn.className = `inline-flex items-center gap-1.5 pl-2.5 pr-2 py-1.5 rounded-l-lg text-xs font-medium border transition cursor-pointer ${colorCls}`;
  }
  if (hdrArrow) {
    hdrArrow.setAttribute("aria-expanded", String(Boolean(state.worksMenuOpen)));
    hdrArrow.className = `inline-flex items-center justify-center px-1.5 py-1.5 rounded-r-lg text-xs font-medium border border-l-0 transition cursor-pointer ${colorCls}`;
  }
  const zenBtn = document.getElementById("btnZenWorks");
  if (zenBtn) {
    zenBtn.textContent = `📜 ${labelTxt} ▾`;
    zenBtn.className = `px-2.5 py-1 rounded-lg border transition cursor-pointer ${
      on
        ? "border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-400 font-medium hover:bg-amber-500/25"
        : "border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:bg-[var(--accent)]"
    }`;
  }
}

function applyWorkFilterChange() {
  updateWorkToggleButtons();
  renderWorksDropdownMenu();
  renderRegionBar();
  renderCategoryFilters();
  if (state.drawerOpen) { renderEventList(); renderDetailView(); }
  requestRender();
}

function toggleWorksVisibility(force = null) {
  const next = force !== null ? Boolean(force) : !state.showWorks;
  state.showWorks = next;
  if (state.showWorks && getEnabledWorkGroups().length === 0) {
    for (const g of WORK_GROUPS) state.workGroupFilters[g.id] = true;
  }
  if (!state.showWorks && state.filterCategory === "eser") {
    state.filterCategory = "all";
  }
  applyWorkFilterChange();
}

function setAllWorkGroups(enableAll = true) {
  for (const g of WORK_GROUPS) state.workGroupFilters[g.id] = Boolean(enableAll);
  state.showWorks = Boolean(enableAll);
  if (!state.showWorks && state.filterCategory === "eser") {
    state.filterCategory = "all";
  }
  applyWorkFilterChange();
}

function toggleWorkGroup(groupId) {
  if (!WORK_GROUP_MAP[groupId]) return;
  if (!state.showWorks) {
    for (const g of WORK_GROUPS) state.workGroupFilters[g.id] = (g.id === groupId);
    state.showWorks = true;
  } else {
    state.workGroupFilters[groupId] = !state.workGroupFilters[groupId];
    if (getEnabledWorkGroups().length === 0) {
      state.showWorks = false;
      if (state.filterCategory === "eser") state.filterCategory = "all";
    }
  }
  applyWorkFilterChange();
}

function isolateWorkGroup(groupId) {
  if (!WORK_GROUP_MAP[groupId]) return;
  const enabled = getEnabledWorkGroups();
  const alreadySole = state.showWorks && enabled.length === 1 && enabled[0].id === groupId;
  if (alreadySole) {
    for (const g of WORK_GROUPS) state.workGroupFilters[g.id] = true;
    state.showWorks = true;
  } else {
    for (const g of WORK_GROUPS) state.workGroupFilters[g.id] = (g.id === groupId);
    state.showWorks = true;
  }
  applyWorkFilterChange();
}

function positionWorksDropdown() {
  const menu = document.getElementById("worksDropdownMenu");
  if (!menu) return;
  const anchor = document.getElementById(state.worksMenuAnchorId || "btnToggleWorksHeader") || document.getElementById("btnToggleWorksHeader");
  if (!anchor || !anchor.getBoundingClientRect) return;
  const rect = anchor.getBoundingClientRect();
  const menuW = Math.min(336, Math.max(260, window.innerWidth - 16));
  menu.style.width = `${menuW}px`;
  let left = rect.left;
  if (left + menuW > window.innerWidth - 8) left = window.innerWidth - menuW - 8;
  if (left < 8) left = 8;
  const top = Math.min(window.innerHeight - 80, rect.bottom + 6);
  menu.style.left = `${Math.round(left)}px`;
  menu.style.top = `${Math.round(top)}px`;
}

function openWorksDropdown(anchorId = "btnToggleWorksHeader") {
  closeCivsDropdown();
  if (typeof closeUprisingsDropdown === "function") closeUprisingsDropdown();
  if (typeof closeFiguresDropdown === "function") closeFiguresDropdown();
  state.worksMenuOpen = true;
  state.worksMenuAnchorId = anchorId;
  renderWorksDropdownMenu();
  const menu = document.getElementById("worksDropdownMenu");
  if (menu) {
    menu.classList.remove("hidden");
    positionWorksDropdown();
  }
  updateWorkToggleButtons();
}

function closeWorksDropdown() {
  if (!state.worksMenuOpen) return;
  state.worksMenuOpen = false;
  const menu = document.getElementById("worksDropdownMenu");
  if (menu) menu.classList.add("hidden");
  updateWorkToggleButtons();
}

function toggleWorksDropdown(anchorId = "btnToggleWorksHeader") {
  if (state.worksMenuOpen && state.worksMenuAnchorId === anchorId) {
    closeWorksDropdown();
  } else {
    openWorksDropdown(anchorId);
  }
}

function renderWorksDropdownMenu() {
  const menu = document.getElementById("worksDropdownMenu");
  if (!menu) return;
  const allWorks = state.events.filter(e => isWorkRecord(e));
  const counts = {};
  for (const g of WORK_GROUPS) counts[g.id] = 0;
  for (const w of allWorks) {
    const gid = getWorkGroupId(w);
    counts[gid] = (counts[gid] || 0) + 1;
  }
  const enabled = getEnabledWorkGroups();
  const activeTotal = state.showWorks ? allWorks.filter(e => isWorkGroupEnabled(e)).length : 0;
  const allOn = state.showWorks && enabled.length === WORK_GROUPS.length;
  const onlyWorksMode = !state.isolatedEventId && state.filterCategory === "eser";

  menu.innerHTML = `
    <div class="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[var(--border)]">
      <div class="font-semibold text-xs text-[var(--foreground)] flex items-center gap-1.5">
        <span>📜</span>
        <span>${escapeHtml(t("worksMenuTitle"))}</span>
      </div>
      <span class="px-1.5 py-0.5 rounded-md font-mono text-[11px] bg-[var(--accent)] text-[var(--foreground)]">${state.showWorks ? `${activeTotal}/${allWorks.length}` : t("offLabel")}</span>
    </div>
    <div class="grid grid-cols-3 gap-1.5 mb-2">
      <button type="button" data-wm-action="all" class="px-2 py-1.5 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
        allOn ? "bg-amber-600 text-white border-transparent" : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
      }">✓ ${escapeHtml(t("allLabel"))}</button>
      <button type="button" data-wm-action="hide" class="px-2 py-1.5 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
        !state.showWorks ? "bg-slate-700 text-white border-transparent" : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
      }">✕ ${escapeHtml(t("hideLabel"))}</button>
      <button type="button" data-wm-action="only-layer" class="px-2 py-1.5 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
        onlyWorksMode ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent" : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
      }">🎯 ${escapeHtml(t("onlyLabel"))}</button>
    </div>
    <div class="space-y-1">
      ${WORK_GROUPS.map(g => {
        const checked = state.showWorks && Boolean(state.workGroupFilters[g.id]);
        const isSole = checked && enabled.length === 1;
        const cnt = counts[g.id] || 0;
        return `
          <div class="flex items-center gap-1.5 rounded-xl border px-2 py-1.5 transition ${
            checked ? "bg-[var(--accent)]/70 border-[var(--border)]" : "bg-[var(--background)] border-[var(--border)]/70 opacity-75 hover:opacity-100"
          }">
            <button type="button" data-wg-toggle="${g.id}" class="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer">
              <span class="w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold shrink-0 border transition" style="${
                checked ? `background:${g.main};border-color:${g.main};color:#fff;` : "border-color:var(--border);color:transparent;"
              }">✓</span>
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${g.bright}"></span>
              <span class="min-w-0 flex-1">
                <span class="flex items-center gap-1 text-xs font-semibold text-[var(--foreground)]">
                  <span>${g.icon}</span>
                  <span>${escapeHtml(getWorkGroupLabel(g))}</span>
                  <span class="font-mono text-[11px] font-normal text-[var(--muted-foreground)]">(${cnt})</span>
                </span>
                <span class="block text-[10px] text-[var(--muted-foreground)] truncate">${escapeHtml(getWorkGroupDesc(g))}</span>
              </span>
            </button>
            <button type="button" data-wg-only="${g.id}" class="shrink-0 px-2 py-1 rounded-md text-[10px] font-medium border transition cursor-pointer ${
              isSole
                ? "text-white border-transparent"
                : "bg-[var(--card)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] hover:border-transparent"
            }" style="${isSole ? `background:${g.main};` : ""}">${isSole ? escapeHtml(t("allLabel")) : escapeHtml(t("onlyLabel"))}</button>
          </div>`;
      }).join("")}
    </div>
  `;

  menu.querySelectorAll("button[data-wm-action]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const act = btn.dataset.wmAction;
      if (act === "all") setAllWorkGroups(true);
      else if (act === "hide") toggleWorksVisibility(false);
      else if (act === "only-layer") {
        state.isolatedEventId = null;
        if (state.filterCategory === "eser") {
          state.filterCategory = "all";
        } else {
          state.filterCategory = "eser";
          state.showWorks = true;
          if (getEnabledWorkGroups().length === 0) {
            for (const g of WORK_GROUPS) state.workGroupFilters[g.id] = true;
          }
        }
        applyWorkFilterChange();
      }
    });
  });

  menu.querySelectorAll("button[data-wg-toggle]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleWorkGroup(btn.dataset.wgToggle);
    });
  });

  menu.querySelectorAll("button[data-wg-only]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      isolateWorkGroup(btn.dataset.wgOnly);
    });
  });
}

// Üst taba 1. tık açar, 2. tık kapatır; sağdaki ▾ oku yazılı eser grup menüsünü açar!
document.getElementById("btnToggleWorksHeader").addEventListener("click", (e) => {
  e.stopPropagation();
  closeWorksDropdown();
  toggleWorksVisibility();
});
const btnWorksArrow = document.getElementById("btnWorksMenuArrow");
if (btnWorksArrow) {
  btnWorksArrow.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleWorksDropdown("btnToggleWorksHeader");
  });
}
document.getElementById("btnZenWorks").addEventListener("click", (e) => {
  e.stopPropagation();
  toggleWorksDropdown("btnZenWorks");
});
document.addEventListener("click", (e) => {
  if (!state.worksMenuOpen) return;
  const menu = document.getElementById("worksDropdownMenu");
  const hdrBtn = document.getElementById("btnToggleWorksHeader");
  const arrowBtn = document.getElementById("btnWorksMenuArrow");
  const zenBtn = document.getElementById("btnZenWorks");
  if (menu && menu.contains(e.target)) return;
  if (hdrBtn && hdrBtn.contains(e.target)) return;
  if (arrowBtn && arrowBtn.contains(e.target)) return;
  if (zenBtn && zenBtn.contains(e.target)) return;
  closeWorksDropdown();
});

function updateUprisingToggleButtons() {
  const on = state.showUprisings;
  const enabledGroups = getEnabledUprisingGroups();
  const isPartial = on && enabledGroups.length > 0 && enabledGroups.length < UPRISING_GROUPS.length;
  const labelSuffix = !on ? t("offLabel") : (isPartial ? `${enabledGroups.length}/${UPRISING_GROUPS.length}` : t("onLabel"));
  const hdrBtn = document.getElementById("btnToggleUprisingsHeader");
  const hdrLbl = document.getElementById("btnToggleUprisingsLabel");
  const arrowBtn = document.getElementById("btnUprisingsMenuArrow");
  const activeCls = on
    ? "bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400 border-fuchsia-500/40 hover:bg-fuchsia-500/25"
    : "bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] hover:bg-[var(--accent)] opacity-85";
  if (hdrBtn && hdrLbl) {
    hdrBtn.setAttribute("aria-pressed", String(on));
    hdrLbl.textContent = `${t("uprisingsShort")}: ${labelSuffix}`;
    hdrBtn.className = `inline-flex items-center gap-1.5 pl-2.5 pr-2 py-1 rounded-l-lg text-xs font-medium border transition cursor-pointer ${activeCls}`;
  }
  if (arrowBtn) {
    arrowBtn.setAttribute("aria-expanded", String(state.uprisingsMenuOpen));
    arrowBtn.className = `inline-flex items-center justify-center px-1.5 py-1 rounded-r-lg text-xs font-medium border border-l-0 transition cursor-pointer ${activeCls}`;
  }
  const zenBtn = document.getElementById("btnZenUprisings");
  if (zenBtn) {
    zenBtn.textContent = `✊ ${t("uprisingsShort")}: ${labelSuffix}`;
    zenBtn.className = `px-2.5 py-1 rounded-lg border transition cursor-pointer ${
      on
        ? "border-fuchsia-500/40 bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400 font-medium hover:bg-fuchsia-500/25"
        : "border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:bg-[var(--accent)]"
    }`;
  }
}

function renderUprisingsDropdownMenu() {
  const menu = document.getElementById("uprisingsDropdownMenu");
  if (!menu) return;
  const allUps = state.events.filter(isUprisingRecord);
  const allOn = state.showUprisings && getEnabledUprisingGroups().length === UPRISING_GROUPS.length;

  menu.innerHTML = `
    <div class="flex items-center justify-between gap-2 pb-2 mb-1.5 border-b border-[var(--border)]">
      <div class="font-semibold text-[var(--foreground)]">✊ ${escapeHtml(t("uprisingsMenuTitle"))}</div>
      <div class="flex items-center gap-1">
        <button type="button" data-up-action="all" class="px-2 py-0.5 rounded-md border text-[11px] font-medium cursor-pointer transition ${
          allOn ? "bg-fuchsia-600 text-white border-transparent" : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
        }">${escapeHtml(t("allLabel"))} (${allUps.length})</button>
        <button type="button" data-up-action="none" class="px-2 py-0.5 rounded-md border text-[11px] font-medium cursor-pointer transition ${
          !state.showUprisings ? "bg-slate-600 text-white border-transparent" : "bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
        }">${escapeHtml(t("hideLabel"))}</button>
      </div>
    </div>
    <div class="space-y-1">
      ${UPRISING_GROUPS.map(ug => {
        const cnt = allUps.filter(e => getUprisingGroupId(e) === ug.id).length;
        const checked = state.showUprisings && Boolean(state.uprisingGroupFilters[ug.id]);
        return `
          <div class="flex items-center gap-1.5 px-2 py-1.5 rounded-lg border transition ${
            checked ? "bg-[var(--background)] border-[var(--border)]" : "border-transparent opacity-65 hover:opacity-100 hover:bg-[var(--accent)]/60"
          }">
            <button type="button" data-up-toggle="${ug.id}" class="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer">
              <span class="w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold shrink-0 border ${
                checked ? "text-white border-transparent" : "border-[var(--border)] bg-[var(--background)] text-transparent"
              }" style="${checked ? `background:${ug.main}` : ""}">✓</span>
              <span class="text-sm leading-none shrink-0">${ug.icon}</span>
              <div class="min-w-0 flex-1">
                <div class="font-medium text-[var(--foreground)] truncate">${escapeHtml(getUprisingGroupLabel(ug))}</div>
              </div>
              <span class="font-mono text-[11px] text-[var(--muted-foreground)] shrink-0">${cnt}</span>
            </button>
            <button type="button" data-up-only="${ug.id}" class="px-1.5 py-0.5 rounded border border-[var(--border)] text-[10px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--accent)] cursor-pointer shrink-0">${escapeHtml(t("onlyLabel"))}</button>
          </div>`;
      }).join("")}
    </div>
  `;

  menu.querySelectorAll("button[data-up-action]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.dataset.upAction === "all") {
        state.showUprisings = true;
        UPRISING_GROUPS.forEach(g => { state.uprisingGroupFilters[g.id] = true; });
      } else {
        state.showUprisings = false;
        if (state.filterCategory === "isyan") state.filterCategory = "all";
      }
      updateUprisingToggleButtons();
      renderUprisingsDropdownMenu();
      renderRegionBar();
      renderCategoryFilters();
      if (state.drawerOpen) renderEventList();
      requestRender();
    });
  });

  menu.querySelectorAll("button[data-up-toggle]").forEach(btn => {
    btn.addEventListener("click", () => {
      const gid = btn.dataset.upToggle;
      if (!state.showUprisings) {
        state.showUprisings = true;
        UPRISING_GROUPS.forEach(g => { state.uprisingGroupFilters[g.id] = (g.id === gid); });
      } else {
        state.uprisingGroupFilters[gid] = !state.uprisingGroupFilters[gid];
        if (getEnabledUprisingGroups().length === 0) state.showUprisings = false;
      }
      updateUprisingToggleButtons();
      renderUprisingsDropdownMenu();
      renderRegionBar();
      renderCategoryFilters();
      if (state.drawerOpen) renderEventList();
      requestRender();
    });
  });

  menu.querySelectorAll("button[data-up-only]").forEach(btn => {
    btn.addEventListener("click", () => {
      const gid = btn.dataset.upOnly;
      state.showUprisings = true;
      UPRISING_GROUPS.forEach(g => { state.uprisingGroupFilters[g.id] = (g.id === gid); });
      updateUprisingToggleButtons();
      renderUprisingsDropdownMenu();
      renderRegionBar();
      renderCategoryFilters();
      if (state.drawerOpen) renderEventList();
      requestRender();
    });
  });
}

function positionUprisingsDropdown() {
  const menu = document.getElementById("uprisingsDropdownMenu");
  const anchor = document.getElementById(state.uprisingsMenuAnchorId) || document.getElementById("btnToggleUprisingsHeader");
  if (!menu || !anchor) return;
  const r = anchor.getBoundingClientRect();
  const menuW = Math.min(320, window.innerWidth - 16);
  const left = Math.max(8, Math.min(window.innerWidth - menuW - 8, r.left));
  menu.style.left = `${left}px`;
  menu.style.top = `${Math.min(window.innerHeight - 60, r.bottom + 6)}px`;
}

function openUprisingsDropdown(anchorId = "btnToggleUprisingsHeader") {
  closeCivsDropdown();
  closeWorksDropdown();
  if (typeof closeFiguresDropdown === "function") closeFiguresDropdown();
  state.uprisingsMenuAnchorId = anchorId;
  state.uprisingsMenuOpen = true;
  renderUprisingsDropdownMenu();
  const menu = document.getElementById("uprisingsDropdownMenu");
  if (menu) menu.classList.remove("hidden");
  positionUprisingsDropdown();
  updateUprisingToggleButtons();
}

function closeUprisingsDropdown() {
  if (!state.uprisingsMenuOpen) return;
  state.uprisingsMenuOpen = false;
  const menu = document.getElementById("uprisingsDropdownMenu");
  if (menu) menu.classList.add("hidden");
  updateUprisingToggleButtons();
}

function toggleUprisingsVisibility(force = null) {
  state.showUprisings = force !== null ? Boolean(force) : !state.showUprisings;
  if (state.showUprisings && getEnabledUprisingGroups().length === 0) {
    UPRISING_GROUPS.forEach(g => { state.uprisingGroupFilters[g.id] = true; });
  }
  if (!state.showUprisings && state.filterCategory === "isyan") {
    state.filterCategory = "all";
  }
  updateUprisingToggleButtons();
  renderUprisingsDropdownMenu();
  renderRegionBar();
  renderCategoryFilters();
  if (state.drawerOpen) renderEventList();
  requestRender();
}

document.getElementById("btnToggleUprisingsHeader").addEventListener("click", (e) => {
  e.stopPropagation();
  toggleUprisingsVisibility();
});
const btnUprisingsMenuArrow = document.getElementById("btnUprisingsMenuArrow");
if (btnUprisingsMenuArrow) {
  btnUprisingsMenuArrow.addEventListener("click", (e) => {
    e.stopPropagation();
    if (state.uprisingsMenuOpen) closeUprisingsDropdown();
    else openUprisingsDropdown("btnToggleUprisingsHeader");
  });
}
document.getElementById("btnZenUprisings").addEventListener("click", () => toggleUprisingsVisibility());
document.addEventListener("pointerdown", (e) => {
  if (!state.uprisingsMenuOpen) return;
  const menu = document.getElementById("uprisingsDropdownMenu");
  const hdrBtn = document.getElementById("btnToggleUprisingsHeader");
  const arrowBtn = document.getElementById("btnUprisingsMenuArrow");
  if (menu && menu.contains(e.target)) return;
  if (hdrBtn && hdrBtn.contains(e.target)) return;
  if (arrowBtn && arrowBtn.contains(e.target)) return;
  closeUprisingsDropdown();
});

// =========================================================================
// 9b-2. TARİHİ FİGÜRLER AÇ/KAPA + KİMLİK GRUPLARI & KİŞİ SEÇİCİ MENÜSÜ
// =========================================================================
function updateFigureToggleButtons() {
  const on = state.showFigures;
  const allFigs = state.events.filter(isFigureRecord);
  const visCount = on ? allFigs.filter(isFigureVisible).length : 0;
  const isPartial = on && allFigs.length > 0 && visCount > 0 && visCount < allFigs.length;
  const labelSuffix = (!on || visCount === 0) ? t("offLabel") : (isPartial ? `${visCount}/${allFigs.length}` : t("onLabel"));
  const hdrBtn = document.getElementById("btnToggleFiguresHeader");
  const hdrLbl = document.getElementById("btnToggleFiguresLabel");
  const arrowBtn = document.getElementById("btnFiguresMenuArrow");
  const activeCls = (on && visCount > 0)
    ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/40 hover:bg-rose-500/25"
    : "bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] hover:bg-[var(--accent)] opacity-85";
  if (hdrBtn && hdrLbl) {
    hdrBtn.setAttribute("aria-pressed", String(on && visCount > 0));
    hdrLbl.textContent = `${t("figuresShort")}: ${labelSuffix}`;
    hdrBtn.className = `inline-flex items-center gap-1.5 pl-2.5 pr-2 py-1 rounded-l-lg text-xs font-medium border transition cursor-pointer ${activeCls}`;
  }
  if (arrowBtn) {
    arrowBtn.setAttribute("aria-expanded", String(state.figuresMenuOpen));
    arrowBtn.className = `inline-flex items-center justify-center px-1.5 py-1 rounded-r-lg text-xs font-medium border border-l-0 transition cursor-pointer ${activeCls}`;
  }
  const zenBtn = document.getElementById("btnZenFigures");
  if (zenBtn) {
    zenBtn.textContent = `👤 ${t("figuresShort")}: ${labelSuffix}`;
    zenBtn.className = `px-2.5 py-1 rounded-lg border transition cursor-pointer ${
      (on && visCount > 0)
        ? "border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-400 font-medium hover:bg-rose-500/25"
        : "border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:bg-[var(--accent)]"
    }`;
  }
}

function positionFiguresDropdown() {
  const menu = document.getElementById("figuresDropdownMenu");
  if (!menu) return;
  const anchor = document.getElementById(state.figuresMenuAnchorId || "btnToggleFiguresHeader") || document.getElementById("btnToggleFiguresHeader");
  if (!anchor || !anchor.getBoundingClientRect) return;
  const r = anchor.getBoundingClientRect();
  const menuW = Math.min(392, Math.max(300, window.innerWidth - 16));
  menu.style.width = `${menuW}px`;
  const left = Math.max(8, Math.min(window.innerWidth - menuW - 8, r.left));
  menu.style.left = `${Math.round(left)}px`;
  menu.style.top = `${Math.round(Math.min(window.innerHeight - 80, r.bottom + 6))}px`;
}

function openFiguresDropdown(anchorId = "btnToggleFiguresHeader") {
  closeCivsDropdown();
  closeWorksDropdown();
  closeUprisingsDropdown();
  state.figuresMenuAnchorId = anchorId;
  state.figuresMenuOpen = true;
  renderFiguresDropdownMenu();
  const menu = document.getElementById("figuresDropdownMenu");
  if (menu) menu.classList.remove("hidden");
  positionFiguresDropdown();
  updateFigureToggleButtons();
}

function closeFiguresDropdown() {
  if (!state.figuresMenuOpen) return;
  state.figuresMenuOpen = false;
  const menu = document.getElementById("figuresDropdownMenu");
  if (menu) menu.classList.add("hidden");
  updateFigureToggleButtons();
}

function applyFigureFilterChange() {
  if (typeof recomputeFigureLanes === "function") recomputeFigureLanes();
  updateFigureToggleButtons();
  renderFiguresDropdownMenu();
  renderRegionBar();
  renderCategoryFilters();
  if (state.drawerOpen) { renderEventList(); renderDetailView(); }
  requestRender();
}

function toggleFiguresVisibility(force = null) {
  state.showFigures = force !== null ? Boolean(force) : !state.showFigures;
  const groups = window.FIGURE_GROUPS || [];
  if (state.showFigures) {
    if (getEnabledFigureGroups().length === 0) {
      groups.forEach(g => { state.figureGroupFilters[g.id] = true; });
    }
    const anyVis = state.events.some(e => isFigureRecord(e) && isFigureVisible(e));
    if (!anyVis) {
      groups.forEach(g => { state.figureGroupFilters[g.id] = true; });
      state.figureHiddenIds = {};
    }
  } else if (state.filterCategory === "figur") {
    state.filterCategory = "all";
  }
  applyFigureFilterChange();
}

function setAllFigureGroups(on) {
  const groups = window.FIGURE_GROUPS || [];
  state.showFigures = Boolean(on);
  if (on) {
    groups.forEach(g => { state.figureGroupFilters[g.id] = true; });
    state.figureHiddenIds = {};
  } else if (state.filterCategory === "figur") {
    state.filterCategory = "all";
  }
  applyFigureFilterChange();
}

function toggleFigureGroup(gid) {
  const groups = window.FIGURE_GROUPS || [];
  const groupFigs = state.events.filter(e => isFigureRecord(e) && e.figureGroup === gid);
  if (!state.showFigures) {
    state.showFigures = true;
    groups.forEach(g => { state.figureGroupFilters[g.id] = (g.id === gid); });
    groupFigs.forEach(f => { delete state.figureHiddenIds[f.id]; });
  } else {
    const anyVisInGroup = groupFigs.some(f => isFigureVisible(f));
    if (anyVisInGroup) {
      state.figureGroupFilters[gid] = false;
    } else {
      state.figureGroupFilters[gid] = true;
      groupFigs.forEach(f => { delete state.figureHiddenIds[f.id]; });
    }
    const anyVis = state.events.some(e => isFigureRecord(e) && isFigureVisible(e));
    if (!anyVis) state.showFigures = false;
  }
  applyFigureFilterChange();
}

function isolateFigureGroup(gid) {
  const groups = window.FIGURE_GROUPS || [];
  const enabled = getEnabledFigureGroups();
  const groupFigs = state.events.filter(e => isFigureRecord(e) && e.figureGroup === gid);
  const allInGroupVis = groupFigs.every(f => isFigureVisible(f));
  const isAlreadySole = state.showFigures && enabled.length === 1 && enabled[0].id === gid && allInGroupVis;
  state.showFigures = true;
  state.figureHiddenIds = {};
  if (isAlreadySole) {
    groups.forEach(g => { state.figureGroupFilters[g.id] = true; });
  } else {
    groups.forEach(g => { state.figureGroupFilters[g.id] = (g.id === gid); });
  }
  applyFigureFilterChange();
}

function toggleIndividualFigure(figId) {
  const fig = state.events.find(e => e.id === figId && isFigureRecord(e));
  if (!fig) return;
  state.isolatedEventId = null;
  if (!state.figureHiddenIds) state.figureHiddenIds = {};
  const currentlyOn = state.showFigures && isFigureVisible(fig);
  if (!state.showFigures) {
    // Katman kapalıyken tek bir kişiyi açarsak sadece o kişiyle katmanı aç
    state.showFigures = true;
    (window.FIGURE_GROUPS || []).forEach(g => { state.figureGroupFilters[g.id] = true; });
    state.events.filter(isFigureRecord).forEach(f => {
      if (f.id === fig.id) delete state.figureHiddenIds[f.id];
      else state.figureHiddenIds[f.id] = true;
    });
  } else if (currentlyOn) {
    state.figureHiddenIds[fig.id] = true;
    const anyVis = state.events.some(e => isFigureRecord(e) && isFigureVisible(e));
    if (!anyVis) state.showFigures = false;
  } else {
    if (fig.figureGroup) state.figureGroupFilters[fig.figureGroup] = true;
    delete state.figureHiddenIds[fig.id];
  }
  applyFigureFilterChange();
}

function selectSingleFigure(figId) {
  const fig = state.events.find(e => e.id === figId && isFigureRecord(e));
  if (!fig) return;
  if (state.civFocusId) exitCivilizationTimeline(false);
  state.showFigures = true;
  if (fig.figureGroup) state.figureGroupFilters[fig.figureGroup] = true;
  if (state.figureHiddenIds) delete state.figureHiddenIds[fig.id];
  state.isolatedEventId = null;
  state.selectedEventId = fig.id;
  if (typeof recomputeFigureLanes === "function") recomputeFigureLanes();
  closeFiguresDropdown();
  updateFigureToggleButtons();
  renderFiguresDropdownMenu();
  renderRegionBar();
  renderCategoryFilters();
  setDrawer(true, "detail");
  const midY = (fig.year + (fig.endYear ?? fig.year)) / 2;
  const spanY = Math.max(20, Math.abs((fig.endYear ?? fig.year) - fig.year));
  const z = Math.max(0.18, Math.min(2.2, (canvasW * 0.45) / (spanY * state.config.cmPerYear * PX_PER_CM)));
  flyToYear(midY, z);
}

function renderFigurePickerList() {
  const listEl = document.getElementById("figurePickerList");
  if (!listEl) return;
  const q = (state.figurePickerSearch || "").trim().toLowerCase();
  const groups = window.FIGURE_GROUPS || [];
  const groupOrder = new Map(groups.map((g, i) => [g.id, i]));
  const allFigs = state.events
    .filter(e => isFigureRecord(e))
    .sort((a, b) => {
      const ga = groupOrder.has(a.figureGroup) ? groupOrder.get(a.figureGroup) : 99;
      const gb = groupOrder.has(b.figureGroup) ? groupOrder.get(b.figureGroup) : 99;
      if (ga !== gb) return ga - gb;
      return a.year - b.year;
    });
  const filtered = q
    ? allFigs.filter(f => matchesSearchQuery(f, q) || getFigureGroupLabel(getFigureGroupInfo(f)).toLowerCase().includes(q))
    : allFigs;

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="py-3 text-center text-[11px] text-[var(--muted-foreground)]">${escapeHtml(t("noMatch"))}</div>`;
    return;
  }

  listEl.innerHTML = filtered.map(f => {
    const fg = getFigureGroupInfo(f);
    const isOn = state.showFigures && isFigureVisible(f);
    const isFoc = state.civFocusId === f.id;
    const isSel = state.selectedEventId === f.id;
    const yrs = `${formatYearLabel(f.year)}–${formatYearLabel(f.endYear ?? f.year)}`;
    return `
      <div class="flex items-center gap-1 rounded-lg px-1.5 py-1 border transition ${
        isFoc ? "bg-indigo-600/15 border-indigo-500/50" : (isSel ? "bg-rose-600/10 border-rose-500/40" : (isOn ? "border-transparent hover:bg-[var(--accent)]" : "border-transparent opacity-60 hover:opacity-100 hover:bg-[var(--accent)]"))
      }">
        <button type="button" data-fig-toggle="${f.id}" class="w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold shrink-0 border transition cursor-pointer" style="${
          isOn ? `background:${fg.color};border-color:${fg.color};color:#fff;` : "border-color:var(--border);color:transparent;"
        }" title="${escapeHtml(getLocalizedTitle(f))}">✓</button>
        <button type="button" data-fig-pick="${f.id}" class="flex-1 min-w-0 flex items-center gap-1.5 text-left cursor-pointer">
          <span class="text-xs leading-none shrink-0">${fg.icon}</span>
          <span class="truncate text-[11px] font-medium text-[var(--foreground)]">${escapeHtml(getLocalizedTitle(f))}</span>
          <span class="shrink-0 text-[10px] font-mono text-[var(--muted-foreground)]">${escapeHtml(yrs)}</span>
        </button>
        <button type="button" data-fig-route="${f.id}" class="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-medium bg-rose-600/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-600 hover:text-white transition cursor-pointer" title="${escapeHtml(t("viewLifeRouteMap"))}">🧭</button>
        <button type="button" data-fig-enter="${f.id}" class="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white transition cursor-pointer" title="${escapeHtml(t("enterFigureTimeline"))}">🔭</button>
      </div>`;
  }).join("");

  listEl.querySelectorAll("button[data-fig-toggle]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleIndividualFigure(btn.dataset.figToggle);
    });
  });
  listEl.querySelectorAll("button[data-fig-pick]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      selectSingleFigure(btn.dataset.figPick);
    });
  });
  listEl.querySelectorAll("button[data-fig-route]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeFiguresDropdown();
      openFigureJourneyMap(btn.dataset.figRoute);
    });
  });
  listEl.querySelectorAll("button[data-fig-enter]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeFiguresDropdown();
      enterCivilizationTimeline(btn.dataset.figEnter);
    });
  });
}

function renderFiguresDropdownMenu() {
  const menu = document.getElementById("figuresDropdownMenu");
  if (!menu) return;
  const groups = window.FIGURE_GROUPS || [];
  const allFigs = state.events.filter(isFigureRecord);
  const enabled = getEnabledFigureGroups();
  const activeTotal = state.showFigures ? allFigs.filter(isFigureVisible).length : 0;
  const allOn = state.showFigures && activeTotal === allFigs.length;
  const onlyFiguresMode = !state.isolatedEventId && state.filterCategory === "figur";

  menu.innerHTML = `
    <div class="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[var(--border)]">
      <div class="font-semibold text-xs text-[var(--foreground)] flex items-center gap-1.5">
        <span>👤</span>
        <span>${escapeHtml(t("figuresMenuTitle"))}</span>
      </div>
      <span class="px-1.5 py-0.5 rounded-md font-mono text-[11px] bg-[var(--accent)] text-[var(--foreground)]">${state.showFigures ? `${activeTotal}/${allFigs.length}` : t("offLabel")}</span>
    </div>
    <div class="grid grid-cols-3 gap-1.5 mb-2">
      <button type="button" data-fm-action="all" class="px-2 py-1.5 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
        allOn ? "bg-rose-600 text-white border-transparent" : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
      }">✓ ${escapeHtml(t("allLabel"))}</button>
      <button type="button" data-fm-action="hide" class="px-2 py-1.5 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
        !state.showFigures ? "bg-slate-700 text-white border-transparent" : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
      }">✕ ${escapeHtml(t("hideLabel"))}</button>
      <button type="button" data-fm-action="only-layer" class="px-2 py-1.5 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
        onlyFiguresMode ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent" : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
      }">🎯 ${escapeHtml(t("onlyLabel"))}</button>
    </div>
    <div class="space-y-1 mb-2.5">
      ${groups.map(fg => {
        const gFigs = allFigs.filter(e => e.figureGroup === fg.id);
        const cnt = gFigs.length;
        const visCnt = state.showFigures ? gFigs.filter(isFigureVisible).length : 0;
        const checked = visCnt > 0;
        const isPartial = visCnt > 0 && visCnt < cnt;
        const isSole = checked && enabled.length === 1 && visCnt === cnt;
        return `
          <div class="flex items-center gap-1.5 rounded-xl border px-2 py-1.5 transition ${
            checked ? "bg-[var(--accent)]/70 border-[var(--border)]" : "bg-[var(--background)] border-[var(--border)]/70 opacity-75 hover:opacity-100"
          }">
            <button type="button" data-fg-toggle="${fg.id}" class="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer">
              <span class="w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold shrink-0 border transition" style="${
                checked ? `background:${fg.color};border-color:${fg.color};color:#fff;` : "border-color:var(--border);color:transparent;"
              }">${isPartial ? "–" : "✓"}</span>
              <span class="text-sm leading-none shrink-0">${fg.icon}</span>
              <span class="min-w-0 flex-1 flex items-center gap-1 text-xs font-semibold text-[var(--foreground)] truncate">
                <span class="truncate">${escapeHtml(getFigureGroupLabel(fg))}</span>
                <span class="font-mono text-[11px] font-normal text-[var(--muted-foreground)] shrink-0">(${isPartial ? `${visCnt}/${cnt}` : cnt})</span>
              </span>
            </button>
            <button type="button" data-fg-only="${fg.id}" class="shrink-0 px-2 py-0.5 rounded-md text-[10px] font-medium border transition cursor-pointer ${
              isSole
                ? "text-white border-transparent"
                : "bg-[var(--card)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] hover:border-transparent"
            }" style="${isSole ? `background:${fg.color};` : ""}">${isSole ? escapeHtml(t("allLabel")) : escapeHtml(t("onlyLabel"))}</button>
          </div>`;
      }).join("")}
    </div>
    <div class="pt-2 border-t border-[var(--border)]">
      <div class="flex items-center justify-between gap-2 mb-1.5">
        <span class="text-[11px] font-semibold text-[var(--foreground)]">👤 ${escapeHtml(t("figurePickerTitle"))}</span>
        <span class="text-[10px] text-[var(--muted-foreground)]">✓ / 🧭 / 🔭</span>
      </div>
      <input id="figurePickerSearch" type="text" value="${escapeHtml(state.figurePickerSearch || "")}" placeholder="${escapeHtml(t("figureSearchPlaceholder"))}" class="w-full px-2.5 py-1.5 mb-1.5 text-xs rounded-lg bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] placeholder:text-[var(--placeholder)] focus:outline-none focus:ring-2 focus:ring-rose-500" />
      <div id="figurePickerList" class="max-h-56 overflow-y-auto thin-scroll space-y-0.5 pr-0.5"></div>
    </div>
  `;

  renderFigurePickerList();

  const searchInp = menu.querySelector("#figurePickerSearch");
  if (searchInp) {
    searchInp.addEventListener("click", (e) => e.stopPropagation());
    searchInp.addEventListener("input", (e) => {
      state.figurePickerSearch = e.target.value;
      renderFigurePickerList();
    });
  }

  menu.querySelectorAll("button[data-fm-action]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const act = btn.dataset.fmAction;
      if (act === "all") setAllFigureGroups(true);
      else if (act === "hide") setAllFigureGroups(false);
      else if (act === "only-layer") {
        state.isolatedEventId = null;
        if (state.filterCategory === "figur") {
          state.filterCategory = "all";
        } else {
          state.filterCategory = "figur";
          state.showFigures = true;
          if (getEnabledFigureGroups().length === 0) {
            (window.FIGURE_GROUPS || []).forEach(g => { state.figureGroupFilters[g.id] = true; });
          }
        }
        applyFigureFilterChange();
      }
    });
  });

  menu.querySelectorAll("button[data-fg-toggle]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFigureGroup(btn.dataset.fgToggle);
    });
  });

  menu.querySelectorAll("button[data-fg-only]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      isolateFigureGroup(btn.dataset.fgOnly);
    });
  });
}

const btnToggleFiguresHeader = document.getElementById("btnToggleFiguresHeader");
if (btnToggleFiguresHeader) {
  btnToggleFiguresHeader.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleFiguresVisibility();
  });
}
const btnFiguresMenuArrow = document.getElementById("btnFiguresMenuArrow");
if (btnFiguresMenuArrow) {
  btnFiguresMenuArrow.addEventListener("click", (e) => {
    e.stopPropagation();
    if (state.figuresMenuOpen) closeFiguresDropdown();
    else openFiguresDropdown("btnToggleFiguresHeader");
  });
}
const btnZenFigures = document.getElementById("btnZenFigures");
if (btnZenFigures) {
  btnZenFigures.addEventListener("click", () => toggleFiguresVisibility());
}
document.addEventListener("pointerdown", (e) => {
  if (!state.figuresMenuOpen) return;
  const menu = document.getElementById("figuresDropdownMenu");
  const hdrBtn = document.getElementById("btnToggleFiguresHeader");
  const arrowBtn = document.getElementById("btnFiguresMenuArrow");
  if (menu && menu.contains(e.target)) return;
  if (hdrBtn && hdrBtn.contains(e.target)) return;
  if (arrowBtn && arrowBtn.contains(e.target)) return;
  closeFiguresDropdown();
});

function updateReligionToggleButtons() {
  const on = state.showReligions;
  const hdrBtn = document.getElementById("btnToggleReligionsHeader");
  const hdrLbl = document.getElementById("btnToggleReligionsLabel");
  if (hdrBtn && hdrLbl) {
    hdrBtn.setAttribute("aria-pressed", String(on));
    hdrLbl.textContent = `${t("religionsShort")}: ${on ? t("onLabel") : t("offLabel")}`;
    hdrBtn.className = `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
      on
        ? "bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/40 hover:bg-teal-500/25"
        : "bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] hover:bg-[var(--accent)] opacity-85"
    }`;
  }
  const zenBtn = document.getElementById("btnZenReligions");
  if (zenBtn) {
    zenBtn.textContent = `☯ ${t("religionsShort")}: ${on ? t("onLabel") : t("offLabel")}`;
    zenBtn.className = `px-2.5 py-1 rounded-lg border transition cursor-pointer ${
      on
        ? "border-teal-500/40 bg-teal-500/15 text-teal-600 dark:text-teal-400 font-medium hover:bg-teal-500/25"
        : "border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:bg-[var(--accent)]"
    }`;
  }
}

function toggleReligionsVisibility(force = null) {
  state.showReligions = force !== null ? Boolean(force) : !state.showReligions;
  if (!state.showReligions && state.filterCategory === "din") {
    state.filterCategory = "all";
  }
  updateReligionToggleButtons();
  renderRegionBar();
  renderCategoryFilters();
  if (state.drawerOpen) renderEventList();
  requestRender();
}

document.getElementById("btnToggleReligionsHeader").addEventListener("click", () => toggleReligionsVisibility());
document.getElementById("btnZenReligions").addEventListener("click", () => toggleReligionsVisibility());

function updatePrehistoryToggleButtons() {
  const on = state.showPrehistory;
  const hdrBtn = document.getElementById("btnTogglePrehistoryHeader");
  const hdrLbl = document.getElementById("btnTogglePrehistoryLabel");
  if (hdrBtn && hdrLbl) {
    hdrBtn.setAttribute("aria-pressed", String(on));
    hdrLbl.textContent = `${t("prehistoryShort")}: ${on ? t("onLabel") : t("offLabel")}`;
    hdrBtn.className = `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
      on
        ? "bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/40 hover:bg-orange-500/25"
        : "bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] hover:bg-[var(--accent)] opacity-85"
    }`;
  }
  const zenBtn = document.getElementById("btnZenPrehistory");
  if (zenBtn) {
    zenBtn.textContent = `🦴 ${t("prehistoryShort")}: ${on ? t("onLabel") : t("offLabel")}`;
    zenBtn.className = `px-2.5 py-1 rounded-lg border transition cursor-pointer ${
      on
        ? "border-orange-500/40 bg-orange-500/15 text-orange-700 dark:text-orange-400 font-medium hover:bg-orange-500/25"
        : "border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:bg-[var(--accent)]"
    }`;
  }
}

function togglePrehistoryVisibility(force = null) {
  state.showPrehistory = force !== null ? Boolean(force) : !state.showPrehistory;
  if (!state.showPrehistory && state.filterCategory === "tarih_oncesi") {
    state.filterCategory = "all";
  }
  updatePrehistoryToggleButtons();
  renderRegionBar();
  renderCategoryFilters();
  if (state.drawerOpen) renderEventList();
  requestRender();
}

document.getElementById("btnTogglePrehistoryHeader").addEventListener("click", () => togglePrehistoryVisibility());
document.getElementById("btnZenPrehistory").addEventListener("click", () => togglePrehistoryVisibility());
document.getElementById("btnOpenMapHeader").addEventListener("click", () => {
  const sel = state.events.find(e => e.id === state.selectedEventId && (isCivilizationRecord(e) || isFigureRecord(e) || isPrehistoryRecord(e)));
  openHistoryMap(state.civFocusId || (sel ? sel.id : null));
});

// =========================================================================
// 9c. ÇOKLU DİL DEĞİŞTİRME MOTORU (TR / EN / RU)
// =========================================================================
function setLanguage(lang) {
  if (!I18N[lang]) return;
  state.lang = lang;
  try { localStorage.setItem("tarih_dogrusu_lang", lang); } catch (_) {}
  applyLanguageToUI();
  if (lang !== "tr") {
    ensureLocaleLoaded(lang).then((loadedBundle) => {
      if (loadedBundle && state.lang === lang) applyLanguageToUI();
    });
  }
}

function applyLanguageToUI() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll("#langSwitcher button[data-lang]").forEach(btn => {
    const active = btn.dataset.lang === state.lang;
    btn.className = `px-1.5 py-0.5 rounded text-[11px] font-semibold cursor-pointer transition ${
      active ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
             : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
    }`;
  });
  const setText = (id, key) => { const el = document.getElementById(id); if (el) el.textContent = t(key); };
  setText("appTitle", "appTitle");
  setText("btnAddEventLabel", "addNote");
  setText("btnOpenMapLabel", "mapBtn");
  setText("btnMeasureLabel", "measureBtn");
  setText("btnToggleListLabel", "recordsBtn");
  setText("btnFullscreenLabel", "fullscreenBtn");
  setText("tabList", "allRecordsTab");
  setText("tabDetail", "detailTab");
  setText("btnMapRangeCiv", "mapRangeCiv");
  setText("btnMapRangeAll", "mapRangeAll");
  setText("btnMapRangePrehistory", "mapRangePrehistory");
  setText("btnMapRangeFigure", "mapRangeFigure");
  setText("btnMapBasemapAtlas", "mapBasemapAtlas");
  setText("btnMapBasemapSatellite", "mapBasemapSatellite");
  setText("btnMapModernLabels", "mapModernLabelsBtn");
  setText("btnMapJumpTimeline", "mapJumpTimeline");
  setText("mapSpeedTitle", "mapSpeed");
  if (typeof updateMapSpeedUI === "function") updateMapSpeedUI();
  setText("btnFitAll", "fit7mBtn");
  setText("btnFocusSumer", "sumerShortBtn");
  setText("btnZoomDay", "dayBtn");
  setText("notesSyncHeading", "notesSyncTitle");
  setText("btnShareNotesLink", "shareNotesLinkBtn");
  setText("btnExportMyNotes", "exportMyNotesBtn");
  setText("btnImportMyNotesLabel", "importMyNotesBtn");
  setText("btnSyncLocalFile", "syncLocalFileBtn");

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const k = el.dataset.i18n;
    if (k) el.textContent = t(k);
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => {
    const k = el.dataset.i18nPh;
    if (k) el.placeholder = t(k);
  });
  const zenExitEl = document.getElementById("btnZenExitCivFocus");
  if (zenExitEl) zenExitEl.textContent = `← ${t("backToWorld")}`;
  const evCatSel = document.getElementById("evCategory");
  if (evCatSel) {
    const curVal = evCatSel.value || "mezopotamya";
    evCatSel.innerHTML = CATEGORIES.map(c => `<option value="${c.id}">${escapeHtml(getCatLabel(c))}</option>`).join("");
    evCatSel.value = curVal;
  }
  const months = getMonthsList();
  for (const mId of ["evMonth", "evEndMonth"]) {
    const mSel = document.getElementById(mId);
    if (mSel) {
      const curM = mSel.value || "";
      mSel.innerHTML = `<option value="">—</option>` + months.map((mn, i) => `<option value="${i + 1}">${escapeHtml(mn)}</option>`).join("");
      mSel.value = curM;
    }
  }

  const jumpInp = document.getElementById("jumpInput");
  if (jumpInp) jumpInp.placeholder = t("searchPlaceholder");
  const listInp = document.getElementById("listSearchInput");
  if (listInp) listInp.placeholder = t("listSearchPlaceholder");

  updateHeaderInfo();
  if (typeof updateRulerUI === "function") updateRulerUI();
  updateCivToggleButtons();
  renderCivsDropdownMenu();
  updateWarToggleButtons();
  updateWorkToggleButtons();
  renderWorksDropdownMenu();
  updateUprisingToggleButtons();
  renderUprisingsDropdownMenu();
  updateFigureToggleButtons();
  renderFiguresDropdownMenu();
  updateReligionToggleButtons();
  updatePrehistoryToggleButtons();
  renderRegionBar();
  renderCivFocusBanner();
  renderCategoryFilters();
  renderEraMinimapBar();
  if (state.drawerOpen) { renderEventList(); renderDetailView(); }
  if (mapState.open) { syncMapSliderBounds(); renderMapAtYear(); }
  if (state.beliefModalOpen && typeof renderBeliefModalContent === "function") renderBeliefModalContent();
  if (typeof textReaderState !== "undefined" && textReaderState.open && typeof renderTextReaderModal === "function") renderTextReaderModal();
  requestRender();
}

// =========================================================================
// 10. BÖLGE FİLTRESİ, ÇEKMECE, LİSTE & DETAY
// =========================================================================
function renderRegionBar() {
  const bar = document.getElementById("regionBar");
  if (!bar) return;
  if (state.civFocusId) {
    bar.classList.add("hidden");
    return;
  }
  bar.classList.remove("hidden");
  const allCivs = state.events.filter(e => isCivilizationRecord(e));
  const civCount = allCivs.length;
  const enabledCivCats = getEnabledCivCategories();
  const enabledCivCount = allCivs.filter(e => isCivCategoryEnabled(e)).length;
  const civLabelCount = (enabledCivCats.length > 0 && enabledCivCats.length < CATEGORIES.length)
    ? `${enabledCivCount}/${civCount}`
    : `${civCount}`;
  const warCount = state.events.filter(e => isWarRecord(e)).length;
  const allWorks = state.events.filter(e => isWorkRecord(e));
  const workCount = allWorks.length;
  const enabledWorkGroups = getEnabledWorkGroups();
  const enabledWorkCount = allWorks.filter(e => isWorkGroupEnabled(e)).length;
  const upCount = state.events.filter(e => isUprisingRecord(e)).length;
  const relCount = state.events.filter(e => isReligionRecord(e)).length;
  const preCount = state.events.filter(e => isPrehistoryRecord(e)).length;
  const allFigs = state.events.filter(e => isFigureRecord(e));
  const figCount = allFigs.length;
  const enabledFigGroups = getEnabledFigureGroups();
  const enabledFigCount = allFigs.filter(e => isFigureVisible(e)).length;
  const figGroups = window.FIGURE_GROUPS || [];
  const figLabelCount = (enabledFigCount > 0 && enabledFigCount < figCount)
    ? `${enabledFigCount}/${figCount}`
    : `${figCount}`;
  const workLabelCount = (enabledWorkGroups.length > 0 && enabledWorkGroups.length < WORK_GROUPS.length)
    ? `${enabledWorkCount}/${workCount}`
    : `${workCount}`;
  const items = [
    { id: "all", label: `${t("allLabel")} (${civCount})`, color: null },
    { id: "medeniyetler", label: `🏛 ${t("civsShort")} (${civLabelCount})`, color: "#4f46e5" },
    { id: "tarih_oncesi", label: `🦴 ${t("prehistoryShort")} (${preCount})`, color: PREHISTORY_DEFAULT_COLOR },
    ...CATEGORIES.map(c => ({
      id: c.id,
      label: `${getCatShort(c)} (${allCivs.filter(e => e.category === c.id).length})`,
      color: theme.catColors[c.id] || c.fallback
    })),
    { id: "savas", label: `⚔ ${t("warsShort")} (${warCount})`, color: "#ef4444" },
    { id: "eser", label: `📜 ${t("worksShort")} (${workLabelCount})`, color: WORK_COLOR.bright },
    { id: "isyan", label: `✊ ${t("uprisingsShort")} (${upCount})`, color: UPRISING_COLOR.main },
    { id: "figur", label: `👤 ${t("figuresShort")} (${figLabelCount})`, color: "#dc2626" },
    { id: "din", label: `☯ ${t("religionsShort")} (${relCount})`, color: RELIGION_DEFAULT_COLOR }
  ];

  let isolatedChipHtml = "";
  if (state.isolatedEventId) {
    const isoEv = state.events.find(e => e.id === state.isolatedEventId);
    if (isoEv) {
      const canEnter = (isCivilizationRecord(isoEv) && isoEv.id.startsWith("civ-")) || isFigureRecord(isoEv);
      const isIsoFig = isFigureRecord(isoEv);
      isolatedChipHtml = `<button id="btnClearIsolatedCiv" type="button" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs whitespace-nowrap border border-transparent bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition cursor-pointer">🎯 ${escapeHtml(getLocalizedTitle(isoEv))} <span class="opacity-90">✕</span></button>` +
        (canEnter ? `<button id="btnEnterIsolatedCivTimeline" type="button" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs whitespace-nowrap border border-transparent bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition cursor-pointer shadow-sm">🔭 ${escapeHtml(t("timelineBtnShort"))}</button>` : "") +
        (isIsoFig ? `<button id="btnOpenIsolatedFigRoute" type="button" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs whitespace-nowrap border border-transparent bg-rose-600 text-white font-semibold hover:bg-rose-700 transition cursor-pointer shadow-sm">🧭 ${escapeHtml(t("routeBtnShort"))}</button>` : "");
    }
  }

  let civSubBarHtml = "";
  if (!state.isolatedEventId && state.filterCategory === "medeniyetler") {
    const allOn = enabledCivCats.length === CATEGORIES.length;
    civSubBarHtml = `<span class="mx-1 h-4 w-px bg-[var(--border)] shrink-0"></span>` +
      `<button type="button" data-civ-sub="all" class="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs whitespace-nowrap border transition cursor-pointer ${
        allOn ? "bg-indigo-600 text-white border-transparent font-medium"
              : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
      }">${escapeHtml(t("allLabel"))} (${civCount})</button>` +
      CATEGORIES.map(c => {
        const cOn = Boolean(state.civCategoryFilters[c.id]);
        const isSole = cOn && enabledCivCats.length === 1;
        const col = theme.catColors[c.id] || c.fallback;
        const cnt = allCivs.filter(e => e.category === c.id).length;
        return `<button type="button" data-civ-sub="${c.id}" class="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs whitespace-nowrap border transition cursor-pointer ${
          isSole
            ? "text-white border-transparent font-medium"
            : (cOn ? "bg-[var(--accent)] text-[var(--foreground)] border-[var(--border)] font-medium"
                   : "bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] opacity-60 hover:opacity-100")
        }" style="${isSole ? `background:${col};` : ""}"><span class="w-2 h-2 rounded-full shrink-0" style="background:${isSole ? "#fff" : col}"></span><span>${escapeHtml(getCatShort(c))} (${cnt})</span></button>`;
      }).join("");
  }

  let workSubBarHtml = "";
  if (!state.isolatedEventId && state.filterCategory === "eser") {
    const allOn = enabledWorkGroups.length === WORK_GROUPS.length;
    const groupCounts = {};
    for (const g of WORK_GROUPS) groupCounts[g.id] = 0;
    for (const w of allWorks) {
      const gid = getWorkGroupId(w);
      groupCounts[gid] = (groupCounts[gid] || 0) + 1;
    }
    workSubBarHtml = `<span class="mx-1 h-4 w-px bg-[var(--border)] shrink-0"></span>` +
      `<button type="button" data-work-sub="all" class="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs whitespace-nowrap border transition cursor-pointer ${
        allOn ? "bg-amber-600 text-white border-transparent font-medium"
              : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
      }">${escapeHtml(t("allLabel"))} (${workCount})</button>` +
      WORK_GROUPS.map(g => {
        const gOn = Boolean(state.workGroupFilters[g.id]);
        const isSole = gOn && enabledWorkGroups.length === 1;
        return `<button type="button" data-work-sub="${g.id}" class="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs whitespace-nowrap border transition cursor-pointer ${
          isSole
            ? "text-white border-transparent font-medium"
            : (gOn ? "bg-[var(--accent)] text-[var(--foreground)] border-[var(--border)] font-medium"
                   : "bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] opacity-60 hover:opacity-100")
        }" style="${isSole ? `background:${g.main};` : ""}"><span class="w-2 h-2 rounded-full shrink-0" style="background:${isSole ? "#fff" : g.bright}"></span><span>${g.icon} ${escapeHtml(getWorkGroupLabel(g))} (${groupCounts[g.id] || 0})</span></button>`;
      }).join("");
  }

  let figSubBarHtml = "";
  if (!state.isolatedEventId && state.filterCategory === "figur") {
    const allOn = enabledFigGroups.length === figGroups.length;
    figSubBarHtml = `<span class="mx-1 h-4 w-px bg-[var(--border)] shrink-0"></span>` +
      `<button type="button" data-fig-sub="all" class="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs whitespace-nowrap border transition cursor-pointer ${
        allOn ? "bg-rose-600 text-white border-transparent font-medium"
              : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
      }">${escapeHtml(t("allLabel"))} (${figCount})</button>` +
      figGroups.map(fg => {
        const gOn = Boolean(state.figureGroupFilters[fg.id]);
        const isSole = gOn && enabledFigGroups.length === 1;
        const cnt = allFigs.filter(f => f.figureGroup === fg.id).length;
        return `<button type="button" data-fig-sub="${fg.id}" class="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs whitespace-nowrap border transition cursor-pointer ${
          isSole
            ? "text-white border-transparent font-medium"
            : (gOn ? "bg-[var(--accent)] text-[var(--foreground)] border-[var(--border)] font-medium"
                   : "bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] opacity-60 hover:opacity-100")
        }" style="${isSole ? `background:${fg.color};` : ""}"><span>${fg.icon}</span><span>${escapeHtml(getFigureGroupLabel(fg))} (${cnt})</span></button>`;
      }).join("");
  }

  bar.innerHTML = isolatedChipHtml + items.map(item => {
    const active = !state.isolatedEventId && state.filterCategory === item.id;
    const canToggleOff = active && item.id !== "all";
    return `<button type="button" data-region="${item.id}" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs whitespace-nowrap border transition cursor-pointer ${
      active ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent font-medium"
             : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
    }">${item.color && item.id !== "savas" && item.id !== "eser" && item.id !== "isyan" && item.id !== "figur" && item.id !== "din" && item.id !== "tarih_oncesi" && item.id !== "medeniyetler" ? `<span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${item.color}"></span>` : ""}<span>${escapeHtml(item.label)}</span>${canToggleOff ? `<span class="ml-0.5 opacity-85 font-bold">✕</span>` : ""}</button>`;
  }).join("") + civSubBarHtml + workSubBarHtml + figSubBarHtml;

  const clearIsoBtn = document.getElementById("btnClearIsolatedCiv");
  if (clearIsoBtn) {
    clearIsoBtn.addEventListener("click", () => {
      state.isolatedEventId = null;
      updateCivToggleButtons(); renderCivsDropdownMenu();
      updateFigureToggleButtons(); renderFiguresDropdownMenu();
      renderRegionBar(); renderCategoryFilters();
      if (state.drawerOpen) { renderEventList(); renderDetailView(); }
      requestRender();
    });
  }

  const enterIsoBtn = document.getElementById("btnEnterIsolatedCivTimeline");
  if (enterIsoBtn && state.isolatedEventId) {
    enterIsoBtn.addEventListener("click", () => enterCivilizationTimeline(state.isolatedEventId));
  }
  const routeIsoBtn = document.getElementById("btnOpenIsolatedFigRoute");
  if (routeIsoBtn && state.isolatedEventId) {
    routeIsoBtn.addEventListener("click", () => openFigureJourneyMap(state.isolatedEventId));
  }

  bar.querySelectorAll("button[data-region]").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.region;
      state.isolatedEventId = null;
      if (targetId !== "all" && state.filterCategory === targetId) {
        state.filterCategory = "all";
      } else {
        state.filterCategory = targetId;
        if (state.filterCategory === "medeniyetler" || CATEGORY_MAP[state.filterCategory]) {
          state.showCivs = true;
          if (getEnabledCivCategories().length === 0) {
            for (const c of CATEGORIES) state.civCategoryFilters[c.id] = true;
          }
        }
        if (state.filterCategory === "savas") state.showWars = true;
        if (state.filterCategory === "eser") {
          state.showWorks = true;
          if (getEnabledWorkGroups().length === 0) {
            for (const g of WORK_GROUPS) state.workGroupFilters[g.id] = true;
          }
        }
        if (state.filterCategory === "isyan") state.showUprisings = true;
        if (state.filterCategory === "figur") {
          state.showFigures = true;
          if (getEnabledFigureGroups().length === 0) {
            for (const fg of figGroups) state.figureGroupFilters[fg.id] = true;
          }
        }
        if (state.filterCategory === "din") state.showReligions = true;
        if (state.filterCategory === "tarih_oncesi") state.showPrehistory = true;
      }
      updateCivToggleButtons();
      renderCivsDropdownMenu();
      updateWarToggleButtons();
      updateWorkToggleButtons();
      renderWorksDropdownMenu();
      updateUprisingToggleButtons();
      updateFigureToggleButtons();
      renderFiguresDropdownMenu();
      updateReligionToggleButtons();
      updatePrehistoryToggleButtons();
      renderRegionBar(); renderCategoryFilters();
      if (state.drawerOpen) { renderEventList(); renderDetailView(); }
      requestRender();
    });
  });

  bar.querySelectorAll("button[data-civ-sub]").forEach(btn => {
    btn.addEventListener("click", () => {
      const sub = btn.dataset.civSub;
      if (sub === "all") setAllCivCategories(true);
      else isolateCivCategory(sub);
    });
  });

  bar.querySelectorAll("button[data-work-sub]").forEach(btn => {
    btn.addEventListener("click", () => {
      const sub = btn.dataset.workSub;
      if (sub === "all") setAllWorkGroups(true);
      else isolateWorkGroup(sub);
    });
  });

  bar.querySelectorAll("button[data-fig-sub]").forEach(btn => {
    btn.addEventListener("click", () => {
      const sub = btn.dataset.figSub;
      if (sub === "all") setAllFigureGroups(true);
      else isolateFigureGroup(sub);
    });
  });
}

function updateHeaderInfo() {
  const c = state.config;
  document.getElementById("scaleBadge").textContent = `${c.cmPerYear} cm = 1 ${t("yearUnitShort")}`;
  const totalCm = state.geom ? state.geom.totalCm : 0;
  if (state.civFocusId && state.civFocusData) {
    const civ = state.civFocusData.civ;
    const icon = isFigureRecord(civ) ? getFigureGroupInfo(civ).icon : "🏛";
    document.getElementById("rangeSubtitle").textContent = `${icon} ${getLocalizedTitle(civ)} · ${formatYearLabel(c.startYear)} – ${formatYearLabel(c.endYear)} · ${t("totalLabel")} ${formatCmLength(totalCm)}`;
    document.getElementById("eventCountBadge").textContent = String(state.civFocusData.events.length);
  } else {
    document.getElementById("rangeSubtitle").textContent = `${formatYearLabel(c.startYear)} – ${formatYearLabel(c.endYear)} · ${t("totalLabel")} ${formatCmLength(totalCm)}`;
    document.getElementById("eventCountBadge").textContent = String(state.events.length);
  }
}

function updateMeasureBanner() {
  const banner = document.getElementById("measureBanner");
  const textEl = document.getElementById("measureText");
  if (!state.measureMode) { banner.classList.add("hidden"); return; }
  banner.classList.remove("hidden");
  if (!state.measureA) { textEl.textContent = t("measurePromptStart"); return; }
  const b = state.measureB || state.hoverCurve;
  if (!b) { textEl.textContent = `${t("measureStartLabel")}: ${formatFullDateFromDecimal(state.measureA.yearDec)} — ${t("measurePromptEnd")}`; return; }
  const dCm = Math.abs(b.s - state.measureA.s);
  const dYears = Math.abs(b.yearDec - state.measureA.yearDec);
  const t1 = Math.min(state.measureA.yearDec, b.yearDec), t2 = Math.max(state.measureA.yearDec, b.yearDec);
  textEl.innerHTML = `<span class="font-mono">${formatFullDateFromDecimal(t1)}</span> → <span class="font-mono">${formatFullDateFromDecimal(t2)}</span> · <strong>${formatDurationYears(dYears)}</strong> · <span class="font-mono font-semibold text-[var(--primary)]">${formatCmLength(dCm)}</span>`;
}

function setDrawer(open, tab = null) {
  state.drawerOpen = open;
  if (tab) state.drawerTab = tab;
  document.getElementById("sideDrawer").classList.toggle("hidden", !open);
  const isList = state.drawerTab === "list";
  document.getElementById("drawerListView").classList.toggle("hidden", !isList);
  document.getElementById("drawerDetailView").classList.toggle("hidden", isList);
  document.getElementById("tabList").className = isList
    ? "px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer"
    : "px-2.5 py-1 rounded-md text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer";
  document.getElementById("tabDetail").className = !isList
    ? "px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer"
    : "px-2.5 py-1 rounded-md text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer";
  if (open) { if (isList) renderEventList(); else renderDetailView(); }
  setTimeout(resizeCanvas, 20);
}

function selectEvent(id, openDrawer = false) {
  state.selectedEventId = id;
  const ev = findEventById(id);
  if (ev && openDrawer) setDrawer(true, "detail");
  else if (state.drawerOpen) { renderEventList(); renderDetailView(); }
  requestRender();
}

function renderCategoryFilters() {
  const wrap = document.getElementById("categoryFilters");
  if (!wrap) return;
  if (state.civFocusId && state.civFocusData) {
    const layerItems = [
      { key: "milestones", label: `⭐ ${t("eventsShort")}` },
      { key: "wars",       label: `⚔ ${t("warsShort")}` },
      { key: "works",      label: `📜 ${t("worksShort")}` },
      { key: "uprisings",  label: `✊ ${t("uprisingsShort")}` },
      { key: "religions",  label: `☯ ${t("religionsShort")}` }
    ];
    wrap.innerHTML = layerItems.map(it => {
      const on = Boolean(state.civFocusLayers[it.key]);
      return `<button type="button" data-civ-layer="${it.key}" class="px-2 py-1 rounded-md text-xs whitespace-nowrap cursor-pointer border transition ${
        on ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent"
           : "bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] opacity-65 hover:opacity-100"
      }">${it.label}</button>`;
    }).join("");
    wrap.querySelectorAll("button[data-civ-layer]").forEach(btn => {
      btn.addEventListener("click", () => toggleCivFocusLayer(btn.dataset.civLayer));
    });
    return;
  }

  const items = [
    { id: "all", label: t("allLabel") },
    { id: "medeniyetler", label: `🏛 ${t("civsShort")}` },
    { id: "tarih_oncesi", label: `🦴 ${t("prehistoryShort")}` },
    { id: "savas", label: `⚔ ${t("warsShort")}` },
    { id: "eser", label: `📜 ${t("worksShort")}` },
    { id: "isyan", label: `✊ ${t("uprisingsShort")}` },
    { id: "figur", label: `👤 ${t("figuresShort")}` },
    { id: "din", label: `☯ ${t("religionsShort")}` },
    ...CATEGORIES.map(c => ({ id: c.id, label: getCatShort(c) }))
  ];
  wrap.innerHTML = items.map(c => {
    const active = !state.isolatedEventId && state.filterCategory === c.id;
    return `<button type="button" data-cat="${c.id}" class="px-2 py-1 rounded-md text-xs whitespace-nowrap cursor-pointer border transition ${
      active ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent"
             : "bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] hover:text-[var(--foreground)]"
    }">${c.label}</button>`;
  }).join("");
  wrap.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.cat;
      state.isolatedEventId = null;
      state.filterCategory = (target !== "all" && state.filterCategory === target) ? "all" : target;
      if (state.filterCategory === "medeniyetler" || CATEGORY_MAP[state.filterCategory]) {
        state.showCivs = true;
        if (getEnabledCivCategories().length === 0) {
          for (const c of CATEGORIES) state.civCategoryFilters[c.id] = true;
        }
      }
      if (state.filterCategory === "savas") state.showWars = true;
      if (state.filterCategory === "eser") {
        state.showWorks = true;
        if (getEnabledWorkGroups().length === 0) {
          for (const g of WORK_GROUPS) state.workGroupFilters[g.id] = true;
        }
      }
      if (state.filterCategory === "isyan") state.showUprisings = true;
      if (state.filterCategory === "figur") {
        state.showFigures = true;
        if (getEnabledFigureGroups().length === 0) {
          for (const fg of (window.FIGURE_GROUPS || [])) state.figureGroupFilters[fg.id] = true;
        }
      }
      if (state.filterCategory === "din") state.showReligions = true;
      if (state.filterCategory === "tarih_oncesi") state.showPrehistory = true;
      updateCivToggleButtons(); renderCivsDropdownMenu();
      updateWarToggleButtons(); updateWorkToggleButtons(); renderWorksDropdownMenu(); updateUprisingToggleButtons(); updateFigureToggleButtons(); renderFiguresDropdownMenu(); updateReligionToggleButtons(); updatePrehistoryToggleButtons();
      renderRegionBar(); renderCategoryFilters(); renderEventList(); requestRender();
    });
  });
}

function renderEventList() {
  const containerEl = document.getElementById("eventListContainer");
  const q = state.listSearch.trim().toLowerCase();
  const basePool = state.civFocusId && state.civFocusData
    ? getActiveEvents()
    : [...state.events].filter(ev => {
        if (state.isolatedEventId) return ev.id === state.isolatedEventId;
        if (state.filterCategory === "medeniyetler") return isCivilizationRecord(ev) && isCivCategoryEnabled(ev);
        if (state.filterCategory === "savas") return isWarRecord(ev);
        if (state.filterCategory === "eser") return isWorkRecord(ev) && isWorkGroupEnabled(ev);
        if (state.filterCategory === "isyan") return isUprisingRecord(ev);
        if (state.filterCategory === "figur") return isFigureRecord(ev) && isFigureGroupEnabled(ev);
        if (state.filterCategory === "din") return isReligionRecord(ev);
        if (state.filterCategory === "tarih_oncesi") return isPrehistoryRecord(ev);
        if (state.filterCategory === "all") return true;
        return isCivilizationRecord(ev) && ev.category === state.filterCategory;
      });

  const filtered = basePool
    .filter(ev => !q || matchesSearchQuery(ev, q) || (isWorkRecord(ev) && getWorkGroupInfo(ev).label.toLowerCase().includes(q)) || (isFigureRecord(ev) && getFigureGroupLabel(getFigureGroupInfo(ev)).toLowerCase().includes(q)) || formatEventDate(ev).toLowerCase().includes(q))
    .sort((a, b) => dateToDecimalYear(a.year, a.month, a.day) - dateToDecimalYear(b.year, b.month, b.day));

  if (filtered.length === 0) {
    containerEl.innerHTML = `<div class="text-center py-10 px-4 text-xs text-[var(--muted-foreground)]">${escapeHtml(t("noMatch"))}</div>`;
    return;
  }

  containerEl.innerHTML = filtered.map(ev => {
    const isWar = isWarRecord(ev);
    const isWork = isWorkRecord(ev);
    const isUp = isUprisingRecord(ev);
    const isRel = isReligionRecord(ev);
    const isPre = isPrehistoryRecord(ev);
    const isMs = isMilestoneRecord(ev);
    const isFig = isFigureRecord(ev);
    const isCiv = isCivilizationRecord(ev) && ev.id && ev.id.startsWith("civ-");
    const wg = isWork ? getWorkGroupInfo(ev) : null;
    const fg = isFig ? getFigureGroupInfo(ev) : null;
    const relSym = isRel ? getReligionSymbolChar(ev) : "";
    const preSym = isPre ? getPrehistorySymbolChar(ev) : "";
    const col = isWar ? getWarColorInfo(ev).main : (isWork ? wg.bright : (isUp ? UPRISING_COLOR.main : (isRel ? getReligionColor(ev) : (isPre ? getPrehistoryColor(ev) : (isMs ? MILESTONE_COLOR.bright : (isFig ? fg.color : (theme.catColors[ev.category] || theme.primary)))))));
    const active = ev.id === state.selectedEventId;
    const hasEnd = ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== "";
    const dateText = hasEnd ? `${formatEventDate(ev)} – ${formatEventDate(ev, true)}` : formatEventDate(ev);
    const badgeSym = isSingleBattle(ev) ? "⚔" : (isOngoingWar(ev) ? "⚔━━" : (isWork ? `${wg.icon} ${getWorkGroupLabel(wg)}` : (isUp ? (hasEnd ? "✊━━" : "✊") : (isRel ? (hasEnd ? `${relSym}━━` : relSym) : (isPre ? (hasEnd ? `${preSym}━━` : preSym) : (isMs ? `⭐ ${t("eventShort")}` : (isFig ? `${fg.icon} ${getFigureGroupLabel(fg)}` : statusBadgeInfo(ev.status).symbol)))))));
    const genreColClass = isUp ? "text-fuchsia-600 dark:text-fuchsia-400" : (isRel ? "text-teal-600 dark:text-teal-400" : (isPre ? "text-orange-700 dark:text-orange-400" : (isMs ? "text-amber-600 dark:text-amber-400" : "")));
    const locTitle = getLocalizedTitle(ev);
    const locNote = getLocalizedNote(ev);
    const wUrl = getWikiUrl(ev);
    return `
      <div class="p-2.5 rounded-xl border transition ${active ? "bg-[var(--accent)] border-[var(--primary)]" : "bg-[var(--background)] border-[var(--border)] hover:bg-[var(--accent)]"}">
        <div class="flex items-center justify-between gap-2 mb-0.5">
          <button type="button" data-id="${ev.id}" class="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--muted-foreground)] cursor-pointer text-left">
            <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${col}"></span>
            ${escapeHtml(dateText)}
          </button>
          <div class="flex items-center gap-1.5 shrink-0">
            <span class="text-xs font-mono text-[var(--muted-foreground)] truncate max-w-[110px]">${badgeSym}</span>
            ${!state.civFocusId && isFig ? `<button type="button" data-fig-map-list="${ev.id}" class="px-1.5 py-0.5 rounded text-[11px] font-medium bg-rose-600/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-600 hover:text-white transition cursor-pointer" title="${escapeHtml(t("viewLifeRouteMap"))}">🧭</button>` : ""}
            ${!state.civFocusId && (isCiv || isFig) ? `<button type="button" data-enter-civ="${ev.id}" class="px-1.5 py-0.5 rounded text-[11px] font-medium bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white transition cursor-pointer" title="${escapeHtml(isFig ? t("enterFigureTimeline") : t("enterCivTimeline"))}">🔭</button>` : ""}
            ${wUrl ? `<a href="${escapeHtml(wUrl)}" target="_blank" rel="noopener noreferrer" class="px-1.5 py-0.5 rounded text-xs font-mono font-semibold bg-[var(--accent)] text-[var(--primary)] border border-[var(--border)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition" title="${escapeHtml(t("wikiLinkLabel"))}">W ↗</a>` : ""}
          </div>
        </div>
        <button type="button" data-id="${ev.id}" class="w-full text-left cursor-pointer">
          <div class="text-xs font-semibold text-[var(--foreground)]">${isWar ? "⚔ " : (isWork ? wg.icon + " " : (isUp ? "✊ " : (isRel ? relSym + " " : (isPre ? preSym + " " : (isMs ? "⭐ " : (isFig ? fg.icon + " " : ""))))))}${escapeHtml(locTitle)}</div>
          ${(() => { const lg = getLocalizedGenre(ev); return lg ? `<div class="text-[11px] ${genreColClass} mt-0.5 font-medium" ${isWork ? `style="color:${wg.main}"` : ""}>${escapeHtml(lg)}</div>` : ""; })()}
          ${(() => { const lt = getLocalizedTransition(ev); return lt ? `<p class="text-xs text-[var(--muted-foreground)] mt-1 line-clamp-2">${escapeHtml(lt)}</p>` : (locNote ? `<p class="text-xs text-[var(--muted-foreground)] mt-1 line-clamp-2">${escapeHtml(locNote)}</p>` : ""); })()}
        </button>
      </div>`;
  }).join("");

  containerEl.querySelectorAll("button[data-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const ev = findEventById(btn.dataset.id);
      if (!ev) return;
      state.selectedEventId = ev.id;
      flyToYear(dateToDecimalYear(ev.year, ev.month, ev.day), ev.day ? getDayViewZoom() : Math.max(state.cam.zoom, 0.16));
      setDrawer(true, "detail");
    });
  });

  containerEl.querySelectorAll("button[data-enter-civ]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      enterCivilizationTimeline(btn.dataset.enterCiv);
    });
  });

  containerEl.querySelectorAll("button[data-fig-map-list]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openFigureJourneyMap(btn.dataset.figMapList);
    });
  });
}

// =========================================================================
// 10b. WIKIPEDIA BAYRAK / TEMSİLİ GÖRSEL YÜKLEYİCİ (ANINDA + CANLI YEDEK)
// =========================================================================
function normalizeWikimediaUrl(url) {
  if (!url) return "";
  let u = String(url).trim();
  if (u.startsWith("//")) u = "https:" + u;
  u = u.replace(/^https:\/\/thumb\.wikimedia\.org\//i, "https://upload.wikimedia.org/");
  u = u.replace(/\?.*$/, "");
  return u;
}

function getWikiTitleFromUrl(url) {
  if (!url) return null;
  const m = String(url).match(/wikipedia\.org\/wiki\/([^#?]+)/i);
  if (!m) return null;
  try { return decodeURIComponent(m[1]).replace(/_/g, " "); } catch (_) { return m[1].replace(/_/g, " "); }
}

function cleanWikiFileName(raw) {
  if (!raw) return null;
  let s = String(raw)
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<ref[\s\S]*?<\/ref>/gi, "")
    .replace(/<ref[^>]*\/?>/gi, "")
    .trim();
  const fileLink = s.match(/\[\[\s*(?:File|Image)\s*:\s*([^|\]]+)/i);
  if (fileLink) {
    s = fileLink[1].trim();
  } else {
    s = s.replace(/^(?:File|Image)\s*:\s*/i, "").trim();
    const extMatch = s.match(/([^|{}=<>\[\]\n]+?\.(?:svg|png|jpe?g|webp|gif))/i);
    if (!extMatch) return null;
    s = extMatch[1].trim();
  }
  s = s.split("|")[0].split("}}")[0].trim();
  if (!/\.(svg|png|jpe?g|webp|gif)$/i.test(s)) return null;
  if (/(blank|none|missing|placeholder|question|ambox|commons-logo|no_flag|transparent|flag_icon|stub|red_pog|blue_pog|padlock|speaker|wikisource|wikiquote|wiktionary)/i.test(s)) {
    return null;
  }
  return s;
}

function extractInfoboxFlagOrEmblem(wikitext) {
  if (!wikitext) return null;
  const clean = wikitext.replace(/<!--[\s\S]*?-->/g, "");
  const patterns = [
    { re: /^[ \t]*\|[ \t]*(?:image_flag|flag_image|flag)[ \t]*=[ \t]*([^\n]+)$/im, kind: "flag" },
    { re: /^[ \t]*\|[ \t]*(?:image_coat|image_symbol|image_emblem|coat_of_arms|symbol)[ \t]*=[ \t]*([^\n]+)$/im, kind: "emblem" }
  ];
  for (const p of patterns) {
    const m = clean.match(p.re);
    if (m) {
      const fileName = cleanWikiFileName(m[1]);
      if (fileName && !/(map|territory|location|extent)/i.test(fileName)) return { fileName, kind: p.kind };
    }
  }
  return null;
}

async function resolveWikiFileThumb(fileName) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent("File:" + fileName)}&prop=imageinfo&iiprop=url&iiurlwidth=640&format=json&origin=*`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  const pages = data && data.query && data.query.pages;
  if (!pages) return null;
  const page = Object.values(pages)[0];
  const ii = page && page.imageinfo && page.imageinfo[0];
  if (!ii) return null;
  const chosen = (ii.url && /\.svg$/i.test(ii.url)) ? ii.url : (ii.thumburl || ii.url);
  return normalizeWikimediaUrl(chosen);
}

async function fetchWikiMediaListFallback(canonicalTitle) {
  try {
    const slug = encodeURIComponent(canonicalTitle.replace(/ /g, "_"));
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/media-list/${slug}`);
    if (!res.ok) return null;
    const data = await res.json();
    const items = (data && Array.isArray(data.items)) ? data.items : [];
    const noiseRe = /(commons-logo|ambox|question_book|padlock|speaker|symbol_|stub|disambig|folder|crystal_|nuvola_|gnome-|oojs_|wiki|flag_icon|red_pog|blue_pog|location_dot)/i;
    for (const item of items) {
      if (item.type !== "image" || !item.title) continue;
      if (noiseRe.test(item.title)) continue;
      if (/\.(ogg|ogv|webm|pdf|djvu|tif|tiff)$/i.test(item.title)) continue;
      const srcset = Array.isArray(item.srcset) ? item.srcset : [];
      if (!srcset.length) continue;
      const pick = srcset.length > 1 ? srcset[1].src : srcset[0].src;
      if (!pick) continue;
      return { url: normalizeWikimediaUrl(pick), kind: "image", caption: "" };
    }
  } catch (_) {}
  return null;
}

async function fetchWikiVisual(ev, skipEmbedded = false) {
  if (!ev) return null;
  if (!skipEmbedded && ev.image) {
    return { url: normalizeWikimediaUrl(ev.image), fallbackUrl: null, kind: ev.imageKind || "image", caption: "", fromEmbedded: true };
  }
  if (!ev.wiki) return null;
  const title = getWikiTitleFromUrl(ev.wiki);
  if (!title) return null;
  const preferFlag = !isWarRecord(ev) && !isWorkRecord(ev) && !isUprisingRecord(ev) && !isReligionRecord(ev) && !isPrehistoryRecord(ev) && !isFigureRecord(ev);
  const cacheKey = `${preferFlag ? "civ" : "other"}:${title}`;

  if (state.wikiMediaCache[cacheKey]) return state.wikiMediaCache[cacheKey];
  try {
    const stored = sessionStorage.getItem("wiki_vis_v2_" + cacheKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed && parsed.url) {
        state.wikiMediaCache[cacheKey] = parsed;
        return parsed;
      }
    }
  } catch (_) {}

  const saveCache = (val) => {
    if (!val || !val.url) return null;
    state.wikiMediaCache[cacheKey] = val;
    try { sessionStorage.setItem("wiki_vis_v2_" + cacheKey, JSON.stringify(val)); } catch (_) {}
    return val;
  };

  try {
    const apiUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&redirects=1&prop=revisions|pageimages&rvprop=content&rvslots=main&rvsection=0&piprop=thumbnail&pithumbsize=640&format=json&origin=*`;
    const res = await fetch(apiUrl);
    if (res.ok) {
      const data = await res.json();
      const pages = data && data.query && data.query.pages;
      const page = pages ? Object.values(pages)[0] : null;
      if (page && page.missing === undefined) {
        const canonicalTitle = page.title || title;
        const pageThumb = page.thumbnail && page.thumbnail.source ? normalizeWikimediaUrl(page.thumbnail.source) : null;
        const wikitext = (page.revisions && page.revisions[0] && page.revisions[0].slots && page.revisions[0].slots.main && page.revisions[0].slots.main["*"]) || "";

        if (preferFlag && wikitext) {
          const flagInfo = extractInfoboxFlagOrEmblem(wikitext);
          if (flagInfo) {
            const flagUrl = await resolveWikiFileThumb(flagInfo.fileName);
            if (flagUrl) {
              return saveCache({ url: flagUrl, fallbackUrl: pageThumb, kind: flagInfo.kind, caption: "" });
            }
          }
        }
        if (pageThumb) {
          return saveCache({ url: pageThumb, fallbackUrl: null, kind: "image", caption: "" });
        }
        const mediaFallback = await fetchWikiMediaListFallback(canonicalTitle);
        if (mediaFallback) return saveCache(mediaFallback);
      }
    }
  } catch (_) {}

  try {
    const slug = encodeURIComponent(title.replace(/ /g, "_"));
    const sRes = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`);
    if (sRes.ok) {
      const sData = await sRes.json();
      const src = (sData.thumbnail && sData.thumbnail.source) || (sData.originalimage && sData.originalimage.source);
      if (src) return saveCache({ url: normalizeWikimediaUrl(src), fallbackUrl: null, kind: "image", caption: "" });
    }
  } catch (_) {}

  return null;
}

function renderWikiVisualInto(containerEl, ev, visual) {
  if (!containerEl) return;
  if (!visual || !visual.url) {
    containerEl.classList.add("hidden");
    containerEl.innerHTML = "";
    return;
  }
  const badgeLabel = visual.kind === "flag"
    ? t("wikiFlagLabel")
    : (visual.kind === "emblem" ? t("wikiEmblemLabel") : t("wikiImageLabel"));
  const isEmblemOrFlag = visual.kind === "flag" || visual.kind === "emblem";
  const wUrl = getWikiUrl(ev) || "#";
  const locTitle = getLocalizedTitle(ev);

  containerEl.classList.remove("hidden");
  containerEl.innerHTML = `
    <a href="${escapeHtml(wUrl)}" target="_blank" rel="noopener noreferrer" class="group block rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)] transition">
      <div class="relative flex items-center justify-center ${isEmblemOrFlag ? "p-3 min-h-[112px]" : "p-2 min-h-[124px]"} bg-[var(--accent)]/40">
        <img
          id="wikiVisualImg"
          src="${escapeHtml(visual.url)}"
          alt="${escapeHtml(locTitle)}"
          class="${isEmblemOrFlag ? "max-h-32 w-auto rounded shadow-sm" : "max-h-44 w-full rounded-lg"} object-contain transition duration-200 group-hover:scale-[1.02]"
        />
      </div>
      <div class="px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs text-[var(--muted-foreground)] border-t border-[var(--border)] bg-[var(--card)]">
        <span class="font-medium truncate">${escapeHtml(badgeLabel)}</span>
        <span class="font-mono text-[var(--primary)] shrink-0">W ↗</span>
      </div>
    </a>`;

  const img = containerEl.querySelector("#wikiVisualImg");
  if (img) {
    let triedLive = !visual.fromEmbedded;
    img.addEventListener("error", () => {
      if (visual.fallbackUrl && img.src !== visual.fallbackUrl) {
        img.src = visual.fallbackUrl;
      } else if (!triedLive && ev.wiki) {
        triedLive = true;
        fetchWikiVisual(ev, true).then(liveVis => {
          if (state.selectedEventId !== ev.id) return;
          if (liveVis && liveVis.url && liveVis.url !== img.src) {
            renderWikiVisualInto(containerEl, ev, liveVis);
          } else {
            containerEl.classList.add("hidden");
          }
        });
      } else {
        containerEl.classList.add("hidden");
      }
    });
  }
}

function renderDetailView() {
  const el = document.getElementById("drawerDetailView");
  const ev = findEventById(state.selectedEventId);
  if (!ev) {
    el.innerHTML = `<div class="text-center py-12 text-xs text-[var(--muted-foreground)]">${escapeHtml(t("selectPrompt"))}</div>`;
    return;
  }
  const isWar = isWarRecord(ev);
  const isWork = isWorkRecord(ev);
  const isUp = isUprisingRecord(ev);
  const isRel = isReligionRecord(ev);
  const isPre = isPrehistoryRecord(ev);
  const isMs = isMilestoneRecord(ev);
  const isFig = isFigureRecord(ev);
  const isCiv = isCivilizationRecord(ev);
  const canEnterCivTimeline = (isCiv && ev.id && ev.id.startsWith("civ-")) || isFig;
  const hasBelief = isCiv && window.CIVILIZATION_BELIEFS && Boolean(window.CIVILIZATION_BELIEFS[ev.id]);
  const wg = isWork ? getWorkGroupInfo(ev) : null;
  const fg = isFig ? getFigureGroupInfo(ev) : null;
  const relSym = isRel ? getReligionSymbolChar(ev) : "";
  const preSym = isPre ? getPrehistorySymbolChar(ev) : "";
  const locGenreDet = getLocalizedGenre(ev);
  const cat = isWar
    ? { label: isSingleBattle(ev) ? t("singleBattle") : t("ongoingWar") }
    : (isWork ? { label: locGenreDet || getWorkGroupLabel(wg) } : (isUp ? { label: locGenreDet || t("uprisingsShort") } : (isRel ? { label: locGenreDet || t("religionsShort") } : (isPre ? { label: locGenreDet || t("prehistoryShort") } : (isMs ? { label: locGenreDet || t("eventShort") } : (isFig ? { label: getFigureGroupLabel(fg) } : { label: getCatLabel(CATEGORY_MAP[ev.category] || CATEGORIES[0]) }))))));
  const col = isWar ? getWarColorInfo(ev).main : (isWork ? wg.bright : (isUp ? UPRISING_COLOR.main : (isRel ? getReligionColor(ev) : (isPre ? getPrehistoryColor(ev) : (isMs ? MILESTONE_COLOR.bright : (isFig ? fg.color : (theme.catColors[ev.category] || theme.primary)))))));
  const ug = isUp ? UPRISING_GROUP_MAP[getUprisingGroupId(ev)] : null;
  const badge = isWar
    ? (isSingleBattle(ev) ? { symbol: "⚔", text: t("battleShort") } : { symbol: "⚔━━", text: t("warPeriodShort") })
    : (isWork ? { symbol: wg.icon, text: getWorkGroupLabel(wg) } : (isUp ? { symbol: ug ? ug.icon : "✊", text: ug ? getUprisingGroupLabel(ug) : t("uprisingsShort") } : (isRel ? { symbol: relSym, text: t("religionsShort") } : (isPre ? { symbol: preSym, text: t("prehistoryShort") } : (isMs ? { symbol: "⭐", text: t("eventShort") } : (isFig ? { symbol: fg.icon, text: t("figureSingular") } : statusBadgeInfo(ev.status)))))));
  const decStart = dateToDecimalYear(ev.year, ev.month, ev.day);
  const cmStart = yearToArcCm(decStart);
  const hasEnd = ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== "";
  const decEnd = hasEnd ? dateToDecimalYear(ev.endYear, ev.endMonth, ev.endDay) : null;
  const spanYears = hasEnd ? Math.abs(decEnd - decStart) : null;
  const spanCm = hasEnd ? spanYears * state.config.cmPerYear : null;
  const hasTerritory = (isCiv && window.CIVILIZATION_TERRITORIES && Boolean(window.CIVILIZATION_TERRITORIES[ev.id])) || (isPre && window.EVENT_COORDS && Boolean(window.EVENT_COORDS[ev.id]));
  const hasFigureRoute = (isFig && Array.isArray(ev.milestones) && ev.milestones.length > 0) || Boolean(ev.isFigureMilestone && ev.parentFigureId);
  const isIsolated = !state.civFocusId && state.isolatedEventId === ev.id;
  const isEditable = state.events.some(x => x.id === ev.id);

  const sorted = [...getActiveEvents()].sort((a, b) => dateToDecimalYear(a.year, a.month, a.day) - dateToDecimalYear(b.year, b.month, b.day));
  const pos = sorted.findIndex(e => e.id === ev.id);
  const prevEv = pos > 0 ? sorted[pos - 1] : null;
  const nextEv = pos < sorted.length - 1 ? sorted[pos + 1] : null;

  const hasVisual = Boolean(ev.image || ev.wiki);
  const locTitle = getLocalizedTitle(ev);
  const wUrl = getWikiUrl(ev);

  let civTimelineMetaText = "";
  if (canEnterCivTimeline) {
    if (isFig) {
      civTimelineMetaText = ` (${(ev.milestones || []).length} ${t("eventsShort").toLowerCase()})`;
    } else {
      const tlSpec = window.CIVILIZATION_TIMELINES && window.CIVILIZATION_TIMELINES[ev.id];
      if (tlSpec) {
        civTimelineMetaText = ` (${(tlSpec.periods || []).length} ${t("periodsCountUnit")})`;
      }
    }
  }

  let figureMilestonesHtml = "";
  if (isFig && Array.isArray(ev.milestones) && ev.milestones.length > 0) {
    const lang = getLang();
    const kindIconMap = { birth: "🎂", work: "✍", action: "✊", exile: "⛓", death: "🕊" };
    figureMilestonesHtml = `
      <div class="p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-2 text-xs">
        <div class="flex items-center justify-between gap-2 pb-1.5 border-b border-[var(--border)]">
          <span class="font-bold text-[var(--foreground)] flex items-center gap-1.5"><span>📍</span><span>${escapeHtml(t("lifeMilestonesTitle"))}</span></span>
          <span class="font-mono text-[10.5px] text-[var(--muted-foreground)]">${ev.milestones.length}</span>
        </div>
        <div class="space-y-1.5 max-h-72 overflow-y-auto thin-scroll pr-0.5">
          ${ev.milestones.map((ms, idx) => {
            const ic = kindIconMap[ms.kind] || "•";
            const kLbl = getMilestoneKindLabel(ms.kind);
            const mTitle = (ms.title && typeof ms.title === "object") ? (ms.title[lang] || ms.title.tr || ms.title.en || "") : String(ms.title || "");
            const mNote = (ms.note && typeof ms.note === "object") ? (ms.note[lang] || ms.note.tr || ms.note.en || "") : String(ms.note || "");
            const mPlace = (ms.place && typeof ms.place === "object") ? (ms.place[lang] || ms.place.tr || ms.place.en || "") : String(ms.place || "");
            const dateStr = formatEventDate({ year: ms.year, month: ms.month, day: ms.day });
            return `
              <div class="p-2 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)]/60 transition">
                <div class="flex items-center justify-between gap-1.5 mb-0.5">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <span class="text-xs shrink-0">${ic}</span>
                    <span class="font-mono text-[10.5px] font-semibold text-[var(--primary)] shrink-0">${escapeHtml(dateStr)}</span>
                    <span class="px-1.5 py-0.2 rounded text-[9.5px] font-medium bg-[var(--accent)] text-[var(--muted-foreground)] shrink-0">${escapeHtml(kLbl)}</span>
                  </div>
                  <div class="flex items-center gap-1 shrink-0">
                    <button type="button" data-ms-map-idx="${idx}" class="px-1.5 py-0.5 rounded text-[10px] bg-rose-600/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-600 hover:text-white transition cursor-pointer" title="${escapeHtml(t("viewLifeRouteMap"))}">🧭</button>
                    <button type="button" data-ms-fly-year="${dateToDecimalYear(ms.year, ms.month, ms.day)}" class="px-1.5 py-0.5 rounded text-[10px] bg-[var(--accent)] text-[var(--foreground)] border border-[var(--border)] hover:bg-[var(--primary)] hover:text-white transition cursor-pointer" title="${escapeHtml(t("goStart"))}">↗</button>
                  </div>
                </div>
                <div class="font-semibold text-[11.5px] text-[var(--foreground)] leading-snug">${escapeHtml(mTitle)}</div>
                ${mPlace ? `<div class="text-[10.5px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">📍 ${escapeHtml(mPlace)}</div>` : ""}
                ${mNote ? `<p class="text-[11px] text-[var(--muted-foreground)] mt-0.5 leading-relaxed">${escapeHtml(mNote)}</p>` : ""}
              </div>`;
          }).join("")}
        </div>
      </div>`;
  }

  let evidenceCardHtml = "";
  const evMeta = window.EVIDENCE_META && window.EVIDENCE_META[ev.id];
  if (evMeta) {
    const lang = getLang();
    const stCfg = evMeta.status === "debated"
      ? { icon: "🟡", label: t("evidenceDebated"), cls: "bg-amber-500/10 border-amber-500/35 text-amber-700 dark:text-amber-300" }
      : (evMeta.status === "revised"
          ? { icon: "🔵", label: t("evidenceRevised"), cls: "bg-sky-500/10 border-sky-500/35 text-sky-700 dark:text-sky-300" }
          : { icon: "🟢", label: t("evidenceDirect"), cls: "bg-emerald-500/10 border-emerald-500/35 text-emerald-700 dark:text-emerald-300" });
    const metaNote = (evMeta.note && (evMeta.note[lang] || evMeta.note.tr)) || "";
    const refsHtml = (evMeta.refs || []).map(r =>
      `<a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--card)] border border-[var(--border)] text-[10.5px] font-medium text-[var(--primary)] hover:underline">${escapeHtml(r.label)} ↗</a>`
    ).join("");
    evidenceCardHtml = `
      <div class="p-3 rounded-xl border ${stCfg.cls} text-xs space-y-1.5">
        <div class="font-semibold flex items-center gap-1.5"><span>${stCfg.icon}</span><span>${escapeHtml(stCfg.label)}</span></div>
        ${metaNote ? `<p class="text-[11px] leading-relaxed text-[var(--foreground)]/90">${escapeHtml(metaNote)}</p>` : ""}
        ${refsHtml ? `<div class="pt-1 flex flex-wrap items-center gap-1"><span class="text-[10px] font-semibold uppercase tracking-wide opacity-75 mr-1">${escapeHtml(t("evidenceSourcesLabel"))}:</span>${refsHtml}</div>` : ""}
      </div>`;
  }

  const readableEntry = (window.READABLE_TEXTS && window.READABLE_TEXTS[ev.id]) || null;
  let readablePreviewHtml = "";
  if (readableEntry) {
    const lang = getLang();
    const locTxt = readableEntry[lang] || readableEntry.tr;
    const firstSec = (locTxt.sections && locTxt.sections[0]) || null;
    readablePreviewHtml = `
      <div class="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--accent)]/55 space-y-2 text-xs">
        <div class="flex items-center justify-between gap-2">
          <span class="font-bold text-[var(--foreground)] flex items-center gap-1.5"><span>📜</span><span>${escapeHtml(locTxt.title)}</span></span>
          <span class="px-1.5 py-0.5 rounded bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)] font-mono text-[10px]">${escapeHtml(readableEntry.sourceCode || "ETCSL")}</span>
        </div>
        ${firstSec ? `
          <div class="p-2.5 rounded-lg bg-[var(--card)] border border-[var(--border)] italic leading-relaxed text-[11.5px] text-[var(--foreground)] space-y-0.5">
            <div class="not-italic font-semibold text-[10.5px] text-[var(--primary)] mb-1">${escapeHtml(firstSec.heading)}</div>
            ${firstSec.lines.slice(0, 4).map(ln => `<div>${escapeHtml(ln)}</div>`).join("")}
            <div class="not-italic text-[10px] text-[var(--muted-foreground)] pt-0.5">…</div>
          </div>` : ""}
        <button id="btnOpenTextReaderInline" type="button" class="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold hover:opacity-90 transition cursor-pointer shadow-xs">
          <span>📖</span>
          <span>${escapeHtml(t("openFullReaderBtn"))} (${getLang().toUpperCase()})</span>
        </button>
      </div>`;
  }

  el.innerHTML = `
    <div class="space-y-3.5">
      <div>
        <div class="flex flex-wrap items-center gap-1.5 mb-2">
          <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs bg-[var(--background)] border border-[var(--border)]">
            <span class="w-2 h-2 rounded-full" style="background:${col}"></span>${escapeHtml(cat.label)}
          </span>
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs bg-[var(--accent)] text-[var(--foreground)]">${badge.symbol} ${escapeHtml(badge.text)}</span>
        </div>
        <h3 class="text-base font-semibold leading-snug">${isWar ? "⚔ " : (isWork ? wg.icon + " " : (isUp ? "✊ " : (isRel ? relSym + " " : (isPre ? preSym + " " : (isMs ? "⭐ " : (isFig ? fg.icon + " " : ""))))))}${escapeHtml(locTitle)}</h3>
        <p class="text-xs font-mono text-[var(--muted-foreground)] mt-1">${escapeHtml(formatEventDate(ev))}${hasEnd ? " – " + escapeHtml(formatEventDate(ev, true)) : ""}</p>
        ${hasVisual ? `<div id="wikiVisualContainer" class="mt-2.5"><div class="h-28 rounded-xl border border-[var(--border)] bg-[var(--accent)]/60 animate-pulse flex items-center justify-center text-xs text-[var(--muted-foreground)]">...</div></div>` : ""}
        <div class="mt-2.5 flex flex-wrap items-center gap-1.5">
          ${canEnterCivTimeline ? `<button id="btnEnterCivTimeline" type="button" class="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition cursor-pointer shadow-sm">
            <span>🔭</span>
            <span>${state.civFocusId === ev.id ? `← ${t("backToWorld")}` : `${isFig ? t("enterFigureTimeline") : t("enterCivTimeline")}${civTimelineMetaText}`}</span>
          </button>` : ""}
          ${hasFigureRoute ? `<button id="btnViewFigureRouteMap" type="button" class="${isFig ? "w-full justify-center py-2 rounded-xl" : "px-2.5 py-1.5 rounded-lg"} inline-flex items-center gap-1.5 px-3 bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition cursor-pointer shadow-sm">
            <span>🧭</span>
            <span>${escapeHtml(t("viewLifeRouteMap"))}</span>
          </button>` : ""}
          ${readableEntry ? `<button id="btnOpenTextReaderTop" type="button" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 transition cursor-pointer shadow-xs">
            <span>${escapeHtml(t("readTextBtn"))}</span>
          </button>` : ""}
          ${hasBelief ? `<button id="btnOpenBeliefModal" type="button" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-medium hover:bg-violet-700 transition cursor-pointer">
            <span>⚡</span>
            <span>${escapeHtml(t("beliefSchemaBtn"))}</span>
          </button>` : ""}
          ${hasTerritory ? `<button id="btnViewOnMap" type="button" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 transition cursor-pointer">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>
            <span>${escapeHtml(t("viewOnMap"))}</span>
          </button>` : ""}
          ${!state.civFocusId && isFig ? `<button id="btnToggleFigureLine" type="button" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
            (state.showFigures && isFigureVisible(ev))
              ? "bg-rose-600/15 text-rose-600 dark:text-rose-400 border-rose-500/40 hover:bg-rose-600/25"
              : "bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
          }">${(state.showFigures && isFigureVisible(ev)) ? `👁 ${escapeHtml(t("onLabel"))}` : `👁 ${escapeHtml(t("offLabel"))}`}</button>` : ""}
          ${!state.civFocusId ? `<button id="btnIsolateSelected" type="button" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
            isIsolated ? "bg-emerald-600 text-white border-transparent hover:bg-emerald-700"
                       : "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)] hover:bg-[var(--accent)]"
          }">${isIsolated ? `🎯 ${escapeHtml(t("isolatedOn"))} ✕` : `🎯 ${escapeHtml(t("isolateOnly"))}`}</button>` : ""}
          ${wUrl ? `<a href="${escapeHtml(wUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-medium hover:opacity-90 transition">${escapeHtml(t("wikiLinkLabel"))} ↗</a>` : ""}
        </div>
      </div>
      ${readablePreviewHtml}
      ${(() => { const lt = getLocalizedTransition(ev); return lt ? `<div class="p-3 rounded-xl bg-[var(--accent)] border border-[var(--border)] text-xs leading-relaxed"><div class="text-xs font-semibold text-[var(--primary)] mb-0.5">${escapeHtml(t("transitionTitle"))}</div><div>${escapeHtml(lt)}</div></div>` : ""; })()}
      <div class="grid grid-cols-2 gap-2 text-xs">
        <div class="p-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)]"><div class="text-[var(--muted-foreground)]">${(isWork || isUp || isRel || isPre || isMs || isFig) ? escapeHtml(t("datePosLabel")) : escapeHtml(t("foundingPosLabel"))}</div><div class="font-mono font-semibold mt-0.5">${formatCmLength(cmStart)}</div></div>
        <div class="p-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)]"><div class="text-[var(--muted-foreground)]">${hasEnd ? escapeHtml(t("spanLenLabel")) : escapeHtml(t("fromStartLabel"))}</div><div class="font-mono font-semibold mt-0.5">${hasEnd ? `${formatCmLength(spanCm)}<div class="text-[var(--muted-foreground)] font-normal">${formatDurationYears(spanYears)}</div>` : formatDurationYears(decStart - state.config.startYear)}</div></div>
      </div>
      <div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs leading-relaxed whitespace-pre-wrap min-h-20">${(() => { const g = window.EVENT_COORDS && window.EVENT_COORDS[ev.id]; const msPlace = ev.placeI18n ? (ev.placeI18n[getLang()] || ev.placeI18n.tr || "") : ""; const placeTxt = msPlace || (g && g.place ? getLocalizedPlace(g.place) : ""); const n = getLocalizedNote(ev); return (placeTxt ? `<div class="mb-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 font-medium text-[11px]">📍 ${escapeHtml(placeTxt)}</div><br/>` : "") + (n ? escapeHtml(n) : `<span class="text-[var(--muted-foreground)] italic">${escapeHtml(t("noNote"))}</span>`); })()}</div>
      ${figureMilestonesHtml}
      ${evidenceCardHtml}
      <div class="flex flex-wrap items-center gap-1.5">
        <button id="btnFocusStart" type="button" class="flex-1 px-2.5 py-2 rounded-lg border border-[var(--border)] text-xs font-medium hover:bg-[var(--accent)] cursor-pointer">${escapeHtml(t("goStart"))}</button>
        ${hasEnd ? `<button id="btnFocusEnd" type="button" class="flex-1 px-2.5 py-2 rounded-lg border border-[var(--border)] text-xs font-medium hover:bg-[var(--accent)] cursor-pointer">${escapeHtml(t("goEnd"))}</button>` : ""}
        <button id="btnFocusDaySelected" type="button" class="px-2.5 py-2 rounded-lg border border-[var(--border)] text-xs font-medium hover:bg-[var(--accent)] cursor-pointer">${escapeHtml(t("dayBtn"))}</button>
        ${isEditable ? `<button id="btnEditSelected" type="button" class="px-3 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-medium hover:opacity-90 cursor-pointer">${escapeHtml(t("editBtn"))}</button>` : ""}
      </div>
      <div class="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2 text-xs">
        <button id="btnPrevEv" type="button" ${!prevEv ? "disabled" : ""} class="px-2.5 py-1.5 rounded-lg border border-[var(--border)] disabled:opacity-40 hover:bg-[var(--accent)] cursor-pointer truncate max-w-[48%]">← ${prevEv ? escapeHtml(getLocalizedTitle(prevEv)) : escapeHtml(t("prevBtn"))}</button>
        <button id="btnNextEv" type="button" ${!nextEv ? "disabled" : ""} class="px-2.5 py-1.5 rounded-lg border border-[var(--border)] disabled:opacity-40 hover:bg-[var(--accent)] cursor-pointer truncate max-w-[48%]">${nextEv ? escapeHtml(getLocalizedTitle(nextEv)) : escapeHtml(t("nextBtn"))} →</button>
      </div>
    </div>`;

  if (hasVisual) {
    const visualBox = el.querySelector("#wikiVisualContainer");
    if (ev.image) {
      renderWikiVisualInto(visualBox, ev, {
        url: normalizeWikimediaUrl(ev.image),
        fallbackUrl: null,
        kind: ev.imageKind || "image",
        caption: "",
        fromEmbedded: true
      });
    } else {
      const requestedId = ev.id;
      fetchWikiVisual(ev).then(visual => {
        if (state.selectedEventId !== requestedId) return;
        renderWikiVisualInto(visualBox, ev, visual);
      });
    }
  }

  const enterCivBtn = document.getElementById("btnEnterCivTimeline");
  if (enterCivBtn) {
    enterCivBtn.addEventListener("click", () => {
      if (state.civFocusId === ev.id) exitCivilizationTimeline();
      else enterCivilizationTimeline(ev.id);
    });
  }

  const figRouteBtn = document.getElementById("btnViewFigureRouteMap");
  if (figRouteBtn) {
    figRouteBtn.addEventListener("click", () => {
      if (isFig) openFigureJourneyMap(ev.id);
      else if (ev.parentFigureId) openFigureJourneyMap(ev.parentFigureId, ev.year);
    });
  }

  if (isFig && Array.isArray(ev.milestones)) {
    el.querySelectorAll("button[data-ms-map-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        const ms = ev.milestones[Number(btn.dataset.msMapIdx)];
        openFigureJourneyMap(ev.id, ms ? ms.year : null);
      });
    });
    el.querySelectorAll("button[data-ms-fly-year]").forEach(btn => {
      btn.addEventListener("click", () => {
        const y = Number(btn.dataset.msFlyYear);
        if (Number.isFinite(y)) flyToYear(y, Math.max(state.cam.zoom, 0.45));
      });
    });
  }

  const openReaderTop = document.getElementById("btnOpenTextReaderTop");
  if (openReaderTop) openReaderTop.addEventListener("click", () => openTextReaderModal(ev.id));
  const openReaderInline = document.getElementById("btnOpenTextReaderInline");
  if (openReaderInline) openReaderInline.addEventListener("click", () => openTextReaderModal(ev.id));

  const beliefBtn = document.getElementById("btnOpenBeliefModal");
  if (beliefBtn) beliefBtn.addEventListener("click", () => openBeliefModal(ev.id));

  const mapBtn = document.getElementById("btnViewOnMap");
  if (mapBtn) mapBtn.addEventListener("click", () => openHistoryMap(ev.id));

  const toggleFigLineBtn = document.getElementById("btnToggleFigureLine");
  if (toggleFigLineBtn && isFig) {
    toggleFigLineBtn.addEventListener("click", () => toggleIndividualFigure(ev.id));
  }

  const isoBtn = document.getElementById("btnIsolateSelected");
  if (isoBtn) {
    isoBtn.addEventListener("click", () => {
      state.isolatedEventId = (state.isolatedEventId === ev.id) ? null : ev.id;
      updateCivToggleButtons(); renderCivsDropdownMenu();
      updateFigureToggleButtons(); renderFiguresDropdownMenu();
      renderRegionBar(); renderCategoryFilters(); renderDetailView(); requestRender();
    });
  }

  document.getElementById("btnFocusStart").addEventListener("click", () => flyToYear(decStart, Math.max(state.cam.zoom, 0.2)));
  if (hasEnd) document.getElementById("btnFocusEnd").addEventListener("click", () => flyToYear(decEnd, Math.max(state.cam.zoom, 0.2)));
  document.getElementById("btnFocusDaySelected").addEventListener("click", () => flyToYear(decStart, getDayViewZoom()));
  const editBtn = document.getElementById("btnEditSelected");
  if (editBtn) editBtn.addEventListener("click", () => openEventModal(ev.id));
  if (prevEv) document.getElementById("btnPrevEv").addEventListener("click", () => { selectEvent(prevEv.id, true); flyToYear(dateToDecimalYear(prevEv.year, prevEv.month, prevEv.day), Math.max(state.cam.zoom, 0.16)); });
  if (nextEv) document.getElementById("btnNextEv").addEventListener("click", () => { selectEvent(nextEv.id, true); flyToYear(dateToDecimalYear(nextEv.year, nextEv.month, nextEv.day), Math.max(state.cam.zoom, 0.16)); });
}

// =========================================================================
// 10e. ANTİK YAZILI ESER OKUYUCU MODALI (TR / EN / RU)
// =========================================================================
const textReaderState = {
  open: false,
  workId: null,
  overrideLang: null,
  searchQuery: ""
};

function highlightReaderMatch(text, query) {
  const safe = escapeHtml(text);
  if (!query) return safe;
  const escapedQ = escapeHtml(query).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (!escapedQ) return safe;
  try {
    return safe.replace(new RegExp(`(${escapedQ})`, "gi"), `<mark class="px-0.5 rounded bg-amber-300/70 dark:bg-amber-500/40 text-inherit">$1</mark>`);
  } catch {
    return safe;
  }
}

function buildTextReaderSectionsHtml(sections, query) {
  const q = (query || "").trim().toLowerCase();
  const rendered = [];
  (sections || []).forEach((sec, idx) => {
    const headingMatch = !q || (sec.heading || "").toLowerCase().includes(q);
    const lines = sec.lines || [];
    const matchedLines = !q || headingMatch
      ? lines
      : lines.filter(ln => (ln || "").toLowerCase().includes(q));
    if (q && !headingMatch && matchedLines.length === 0) return;
    rendered.push(`
      <section id="textReaderSec-${idx}" class="scroll-mt-3 p-4 sm:p-5 rounded-xl border border-[var(--border)] bg-[var(--background)] space-y-2.5">
        <h3 class="text-xs font-bold uppercase tracking-wide text-[var(--foreground)] border-b border-[var(--border)] pb-2 flex items-center gap-2"><span class="w-1.5 h-4 rounded-full bg-[var(--primary)] shrink-0"></span><span>${highlightReaderMatch(sec.heading || "", q)}</span></h3>
        <div class="space-y-1.5 text-[14px] leading-relaxed font-serif text-[var(--foreground)]">
          ${matchedLines.map(ln => {
            if (ln.startsWith("—")) {
              return `<blockquote class="mt-2.5 pl-3.5 py-2 pr-3 rounded-r-lg border-l-[3px] border-[var(--primary)] bg-[var(--accent)]/75 text-[13.5px] font-medium not-italic text-[var(--foreground)] leading-relaxed">${highlightReaderMatch(ln.replace(/^—\s*/, ""), q)}</blockquote>`;
            }
            if (ln.startsWith("(")) {
              return `<p class="pt-1.5 text-xs font-sans text-[var(--muted-foreground)]">${highlightReaderMatch(ln, q)}</p>`;
            }
            return `<p>${highlightReaderMatch(ln, q)}</p>`;
          }).join("")}
        </div>
      </section>
    `);
  });
  if (q && rendered.length === 0) {
    return {
      count: 0,
      html: `<div class="p-6 rounded-xl border border-[var(--border)] bg-[var(--background)] text-center text-xs text-[var(--muted-foreground)]">${escapeHtml(t("textReaderNoMatch"))}</div>`
    };
  }
  return { count: rendered.length, html: rendered.join("") };
}

function renderTextReaderModal() {
  const modal = document.getElementById("textReaderModal");
  const body = document.getElementById("textReaderBody");
  const entry = textReaderState.workId && window.READABLE_TEXTS && window.READABLE_TEXTS[textReaderState.workId];
  if (!modal || !body || !entry) return;

  const activeLang = textReaderState.overrideLang || getLang();
  const loc = entry[activeLang] || entry.tr;
  const sections = loc.sections || [];
  const q = textReaderState.searchQuery || "";

  const titleEl = document.getElementById("textReaderTitle");
  if (titleEl) titleEl.textContent = loc.title;
  const subEl = document.getElementById("textReaderSubtitle");
  if (subEl) subEl.textContent = loc.subtitle || "";
  const badgeEl = document.getElementById("textReaderBadge");
  if (badgeEl) badgeEl.textContent = `📜 ${entry.sourceCode || "TEXT"}`;

  document.querySelectorAll("#textReaderLangBar button[data-reader-lang]").forEach(btn => {
    const isAct = btn.dataset.readerLang === activeLang;
    btn.className = `px-2 py-0.5 rounded font-semibold cursor-pointer transition ${
      isAct ? "bg-amber-600 text-white" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
    }`;
  });

  const others = Object.entries(window.READABLE_TEXTS)
    .filter(([id]) => id !== textReaderState.workId);
  const built = buildTextReaderSectionsHtml(sections, q);
  const showNav = sections.length > 4;
  const srcBtnLabel = entry.sourceLinkLabel || entry.sourceCode || "Source";

  body.innerHTML = `
    <div class="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--accent)]/65 text-xs leading-relaxed text-[var(--foreground)]">
      ${escapeHtml(loc.intro || "")}
    </div>
    ${showNav ? `
      <div class="p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-2.5 text-xs">
        <div class="flex flex-wrap items-center gap-2">
          <div class="relative flex-1 min-w-[200px]">
            <input id="textReaderSearchInput" type="text" value="${escapeHtml(q)}" placeholder="${escapeHtml(t("textReaderSearchPh"))}" class="w-full pl-3 pr-16 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40" />
            <button id="textReaderClearBtn" type="button" class="${q ? "" : "hidden "}absolute right-1.5 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded bg-[var(--accent)] text-[11px] text-[var(--foreground)] hover:opacity-80 cursor-pointer">${escapeHtml(t("textReaderClearSearch"))}</button>
          </div>
          <span id="textReaderMatchBadge" class="${q ? "" : "hidden "}px-2 py-1 rounded-md bg-[var(--accent)] text-[11px] font-mono text-[var(--foreground)] whitespace-nowrap">${built.count} / ${sections.length} ${escapeHtml(t("textReaderMatchCount"))}</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5 max-h-28 overflow-y-auto thin-scroll pt-0.5">
          <span class="text-[11px] font-semibold text-[var(--muted-foreground)] mr-1">${escapeHtml(t("textReaderTocLabel"))} (${sections.length}):</span>
          ${sections.map((sec, idx) => {
            const shortH = (sec.heading || "").length > 44 ? `${(sec.heading || "").slice(0, 42)}…` : (sec.heading || "");
            return `<button type="button" data-jump-sec="${idx}" title="${escapeHtml(sec.heading || "")}" class="px-2 py-0.5 rounded-md border border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)] hover:text-[var(--primary)] text-[11px] font-medium cursor-pointer transition text-left">${escapeHtml(shortH)}</button>`;
          }).join("")}
        </div>
      </div>` : ""}
    <div id="textReaderSectionsContainer" class="space-y-4">
      ${built.html}
    </div>
    <div class="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs">
      <span class="text-[var(--muted-foreground)]">${escapeHtml(loc.sourceLabel || "")}</span>
      ${entry.sourceUrl ? `<a href="${escapeHtml(entry.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] font-medium hover:opacity-90 transition">${escapeHtml(srcBtnLabel)} ↗</a>` : ""}
    </div>
    ${others.length ? `
      <div class="pt-2 border-t border-[var(--border)] flex flex-wrap items-center gap-1.5 text-xs">
        <span class="text-[var(--muted-foreground)] font-medium mr-1">${escapeHtml(t("otherPrimaryTexts"))}:</span>
        ${others.map(([id, ent]) => {
          const oLoc = ent[activeLang] || ent.tr;
          return `<button type="button" data-switch-text="${id}" class="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)] hover:text-[var(--primary)] font-medium cursor-pointer transition">📖 ${escapeHtml(oLoc.shortTitle || oLoc.title)}</button>`;
        }).join("")}
      </div>` : ""}
  `;

  const searchInput = body.querySelector("#textReaderSearchInput");
  const clearBtn = body.querySelector("#textReaderClearBtn");
  const matchBadge = body.querySelector("#textReaderMatchBadge");
  const secContainer = body.querySelector("#textReaderSectionsContainer");
  const applySearch = (val) => {
    textReaderState.searchQuery = val;
    const res = buildTextReaderSectionsHtml(sections, val);
    if (secContainer) secContainer.innerHTML = res.html;
    if (clearBtn) clearBtn.classList.toggle("hidden", !val);
    if (matchBadge) {
      matchBadge.classList.toggle("hidden", !val);
      matchBadge.textContent = `${res.count} / ${sections.length} ${t("textReaderMatchCount")}`;
    }
  };
  if (searchInput) {
    searchInput.addEventListener("input", () => applySearch(searchInput.value));
  }
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (searchInput) searchInput.value = "";
      applySearch("");
      if (searchInput) searchInput.focus();
    });
  }

  body.querySelectorAll("button[data-jump-sec]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (textReaderState.searchQuery) {
        if (searchInput) searchInput.value = "";
        applySearch("");
      }
      const target = body.querySelector(`#textReaderSec-${btn.dataset.jumpSec}`);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  body.querySelectorAll("button[data-switch-text]").forEach(btn => {
    btn.addEventListener("click", () => {
      textReaderState.workId = btn.dataset.switchText;
      textReaderState.searchQuery = "";
      renderTextReaderModal();
      body.scrollTop = 0;
    });
  });
}

function openTextReaderModal(workId) {
  if (!window.READABLE_TEXTS || !window.READABLE_TEXTS[workId]) return;
  const modal = document.getElementById("textReaderModal");
  if (!modal) return;
  textReaderState.open = true;
  textReaderState.workId = workId;
  textReaderState.overrideLang = null;
  textReaderState.searchQuery = "";
  renderTextReaderModal();
  modal.classList.remove("hidden");
  const body = document.getElementById("textReaderBody");
  if (body) body.scrollTop = 0;
}

function closeTextReaderModal() {
  textReaderState.open = false;
  const modal = document.getElementById("textReaderModal");
  if (modal) modal.classList.add("hidden");
}

const btnCloseTextReader = document.getElementById("btnCloseTextReader");
if (btnCloseTextReader) btnCloseTextReader.addEventListener("click", closeTextReaderModal);
const textReaderModalEl = document.getElementById("textReaderModal");
if (textReaderModalEl) {
  textReaderModalEl.addEventListener("click", (e) => {
    if (e.target.id === "textReaderModal") closeTextReaderModal();
  });
}
document.querySelectorAll("#textReaderLangBar button[data-reader-lang]").forEach(btn => {
  btn.addEventListener("click", () => {
    textReaderState.overrideLang = btn.dataset.readerLang;
    renderTextReaderModal();
  });
});

function getDayViewZoom() { return (28 * 365.25) / (Math.max(0.05, state.config.cmPerYear) * PX_PER_CM); }
function escapeHtml(str) { return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

// =========================================================================
// 11. MODALLAR & DIŞA AKTARIM
// =========================================================================
document.getElementById("evCategory").innerHTML = CATEGORIES.map(c => `<option value="${c.id}">${escapeHtml(getCatLabel(c))}</option>`).join("");

function openEventModal(editId = null, prefillDate = null) {
  const modal = document.getElementById("eventModal");
  const titleEl = document.getElementById("eventModalTitle");
  const delBtn = document.getElementById("btnDeleteEventModal");
  const isSpanCb = document.getElementById("evIsSpan");
  const endFields = document.getElementById("evEndDateFields");

  if (editId) {
    const ev = state.events.find(e => e.id === editId);
    if (!ev) return;
    titleEl.textContent = t("modalEditTitle");
    document.getElementById("evId").value = ev.id;
    document.getElementById("evTitle").value = ev.title;
    document.getElementById("evYear").value = ev.year;
    document.getElementById("evMonth").value = ev.month || "";
    document.getElementById("evDay").value = ev.day || "";
    document.getElementById("evCategory").value = (isWarRecord(ev) || isWorkRecord(ev) || isUprisingRecord(ev) || isReligionRecord(ev) || isPrehistoryRecord(ev) || isFigureRecord(ev)) ? "mezopotamya" : (ev.category || "mezopotamya");
    document.getElementById("evRecordType").value = ev.recordType || "civilization";
    document.getElementById("evWiki").value = ev.wiki || "";
    document.getElementById("evStatus").value = ev.status || "transformed";
    document.getElementById("evTransition").value = ev.transition || "";
    document.getElementById("evNote").value = ev.note || "";
    const hasEnd = ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== "";
    isSpanCb.checked = hasEnd;
    endFields.classList.toggle("hidden", !hasEnd);
    document.getElementById("evEndYear").value = hasEnd ? ev.endYear : "";
    document.getElementById("evEndMonth").value = ev.endMonth || "";
    document.getElementById("evEndDay").value = ev.endDay || "";
    delBtn.classList.remove("hidden");
  } else {
    titleEl.textContent = t("modalAddTitle");
    document.getElementById("evId").value = "";
    document.getElementById("evTitle").value = "";
    document.getElementById("evYear").value = prefillDate ? prefillDate.year : 0;
    document.getElementById("evMonth").value = prefillDate ? prefillDate.month : "";
    document.getElementById("evDay").value = prefillDate ? prefillDate.day : "";
    document.getElementById("evCategory").value = isRegionFilterActive() ? state.filterCategory : "mezopotamya";
    document.getElementById("evRecordType").value = state.filterCategory === "savas" ? "battle" : (state.filterCategory === "eser" ? "work" : (state.filterCategory === "isyan" ? "uprising" : (state.filterCategory === "din" ? "religion" : (state.filterCategory === "tarih_oncesi" ? "prehistory" : (state.filterCategory === "figur" ? "figure" : "civilization")))));
    document.getElementById("evWiki").value = "";
    document.getElementById("evStatus").value = "transformed";
    document.getElementById("evTransition").value = "";
    document.getElementById("evNote").value = "";
    isSpanCb.checked = false;
    endFields.classList.add("hidden");
    document.getElementById("evEndYear").value = "";
    document.getElementById("evEndMonth").value = "";
    document.getElementById("evEndDay").value = "";
    delBtn.classList.add("hidden");
  }
  modal.classList.remove("hidden");
  setTimeout(() => document.getElementById("evTitle").focus(), 30);
}

function closeEventModal() { document.getElementById("eventModal").classList.add("hidden"); }
document.getElementById("evIsSpan").addEventListener("change", (e) => {
  document.getElementById("evEndDateFields").classList.toggle("hidden", !e.target.checked);
});

document.getElementById("eventForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("evId").value || `ev-${Date.now()}`;
  const existingEv = state.events.find(x => x.id === id);
  const year = Number(document.getElementById("evYear").value);
  const month = document.getElementById("evMonth").value ? Number(document.getElementById("evMonth").value) : null;
  const day = document.getElementById("evDay").value ? Number(document.getElementById("evDay").value) : null;
  const isSpan = document.getElementById("evIsSpan").checked;
  const endYearVal = document.getElementById("evEndYear").value;

  const recType = document.getElementById("evRecordType").value || "civilization";
  const evObj = {
    id, title: document.getElementById("evTitle").value.trim(),
    year, month, day,
    recordType: recType,
    category: (recType === "war" || recType === "battle") ? "savas" : (recType === "work" ? "eser" : (recType === "uprising" ? "isyan" : (recType === "religion" ? "din" : (recType === "prehistory" ? "tarih_oncesi" : (recType === "figure" ? "figur" : document.getElementById("evCategory").value))))),
    wiki: document.getElementById("evWiki").value.trim() || undefined,
    status: document.getElementById("evStatus").value,
    transition: document.getElementById("evTransition").value.trim(),
    note: document.getElementById("evNote").value.trim(),
    priority: (existingEv && existingEv.priority) || 9,
    isUserCustom: true
  };
  if (existingEv && existingEv.image && existingEv.wiki === evObj.wiki) {
    evObj.image = existingEv.image;
    evObj.imageKind = existingEv.imageKind;
  }
  if (existingEv && existingEv.genre) evObj.genre = existingEv.genre;
  if (existingEv && existingEv.workGroup) evObj.workGroup = existingEv.workGroup;
  if (existingEv && existingEv.religionSymbol) evObj.religionSymbol = existingEv.religionSymbol;
  if (existingEv && existingEv.religionColor) evObj.religionColor = existingEv.religionColor;
  if (existingEv && existingEv.prehistoryType) evObj.prehistoryType = existingEv.prehistoryType;
  if (existingEv && existingEv.prehistoryColor) evObj.prehistoryColor = existingEv.prehistoryColor;
  if (recType === "figure") {
    evObj.figureGroup = (existingEv && existingEv.figureGroup) || "devrimci_teorisyen";
    if (existingEv && existingEv.milestones) evObj.milestones = existingEv.milestones;
    if (existingEv && existingEv.periods) evObj.periods = existingEv.periods;
    if (existingEv && existingEv.ruWiki) evObj.ruWiki = existingEv.ruWiki;
    state.showFigures = true;
  }
  if (isSpan && endYearVal !== "") {
    evObj.endYear = Number(endYearVal);
    evObj.endMonth = document.getElementById("evEndMonth").value ? Number(document.getElementById("evEndMonth").value) : null;
    evObj.endDay = document.getElementById("evEndDay").value ? Number(document.getElementById("evEndDay").value) : null;
  }

  const idx = state.events.findIndex(x => x.id === id);
  if (idx >= 0) state.events[idx] = evObj; else state.events.push(evObj);

  let expanded = false;
  const minNeeded = Math.min(year, evObj.endYear ?? year);
  const maxNeeded = Math.max(year, evObj.endYear ?? year);
  if (minNeeded < state.config.startYear) { state.config.startYear = Math.floor(minNeeded / 100) * 100; expanded = true; }
  if (maxNeeded > state.config.endYear) { state.config.endYear = Math.ceil((maxNeeded + 1) / 10) * 10; expanded = true; }
  if (expanded) rebuildGeometry(); else computeSubLanes();

  saveState(); updateHeaderInfo(); renderRegionBar(); closeEventModal();
  selectEvent(id, state.drawerOpen);
  flyToYear(dateToDecimalYear(evObj.year, evObj.month, evObj.day), evObj.day ? getDayViewZoom() : Math.max(state.cam.zoom, 0.2));
});

document.getElementById("btnDeleteEventModal").addEventListener("click", () => {
  const id = document.getElementById("evId").value;
  state.events = state.events.filter(e => e.id !== id);
  if (state.selectedEventId === id) state.selectedEventId = null;
  computeSubLanes(); saveState(); updateHeaderInfo(); renderRegionBar(); closeEventModal();
  if (state.drawerOpen) { renderEventList(); renderDetailView(); }
  requestRender();
});

function openSettingsModal() {
  const c = state.config;
  document.getElementById("cfgStartYear").value = c.startYear;
  document.getElementById("cfgEndYear").value = c.endYear;
  document.getElementById("cfgCmPerYear").value = c.cmPerYear;
  document.getElementById("cfgRowLengthCm").value = c.rowLengthCm;
  document.getElementById("cfgBendRadiusCm").value = c.bendRadiusCm;
  document.getElementById("cfgCustomBends").value = (c.customBendYears || []).join(", ");
  updateCustomNotesCountBadge();
  document.getElementById("settingsModal").classList.remove("hidden");
}

function closeSettingsModal() { document.getElementById("settingsModal").classList.add("hidden"); }

document.getElementById("settingsForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const sY = Number(document.getElementById("cfgStartYear").value);
  const eY = Number(document.getElementById("cfgEndYear").value);
  if (eY <= sY) { alert(t("alertEndAfterStart")); return; }
  const bendsRaw = document.getElementById("cfgCustomBends").value.trim();
  const customBendYears = bendsRaw ? bendsRaw.split(",").map(x => Number(x.trim())).filter(Number.isFinite) : [];
  state.config = {
    startYear: sY, endYear: eY,
    cmPerYear: Math.max(0.05, Number(document.getElementById("cfgCmPerYear").value) || 1.0),
    rowLengthCm: Math.max(10, Number(document.getElementById("cfgRowLengthCm").value) || 24000),
    bendRadiusCm: Math.max(4, Number(document.getElementById("cfgBendRadiusCm").value) || 1800),
    customBendYears
  };
  rebuildGeometry(); saveState(); closeSettingsModal(); fitAll(true);
  if (state.drawerOpen) renderEventList();
});

async function exportOrCopyFile(content, filename, mimeType, labelTxt) {
  const fb = document.getElementById("exportFeedback");
  let copied = false;
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1500);
  } catch (_) {}

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(content);
      copied = true;
    }
  } catch (_) {}

  if (!copied) {
    try {
      const ta = document.createElement("textarea");
      ta.value = content;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      copied = document.execCommand("copy");
      ta.remove();
    } catch (_) {}
  }

  if (fb) {
    fb.classList.remove("hidden");
    fb.textContent = copied
      ? `${labelTxt} — ${t("fbDownloadCopied")} ("${filename}").`
      : `${labelTxt} — ${t("fbDownloadTriggered")} ("${filename}").`;
  }
}

// =========================================================================
// 11b. KİŞİSEL NOTLARIN TAŞINABİLİR SENKRONİZASYONU (URL HASH + JSON + YEREL DOSYA)
// =========================================================================
function getCustomNotesDelta() {
  const canonIds = new Set((CANONICAL_EVENTS || []).map(e => e.id));
  return state.events.filter(ev => ev.isUserCustom || !canonIds.has(ev.id));
}

function updateCustomNotesCountBadge() {
  const el = document.getElementById("customNotesCountBadge");
  if (el) el.textContent = String(getCustomNotesDelta().length);
}

function encodeNotesBase64(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeNotesBase64(b64) {
  const norm = String(b64).replace(/-/g, "+").replace(/_/g, "/");
  const pad = norm.length % 4 ? "=".repeat(4 - (norm.length % 4)) : "";
  const bin = atob(norm + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return JSON.parse(new TextDecoder().decode(bytes));
}

function mergeCustomNotes(notesArr) {
  if (!Array.isArray(notesArr) || !notesArr.length) return 0;
  let count = 0;
  for (const item of notesArr) {
    if (!item || !item.id || !item.title || !Number.isFinite(Number(item.year))) continue;
    const clean = { ...item, isUserCustom: true };
    const idx = state.events.findIndex(e => e.id === clean.id);
    if (idx >= 0) state.events[idx] = clean;
    else state.events.push(clean);
    count++;
  }
  if (count > 0) {
    computeSubLanes();
    saveState();
    updateHeaderInfo();
    renderRegionBar();
    updateCustomNotesCountBadge();
    if (state.drawerOpen) { renderEventList(); renderDetailView(); }
    requestRender();
  }
  return count;
}

function applyNotesFromUrlHash() {
  try {
    const hash = (window.location && window.location.hash) || "";
    const m = hash.match(/notes=([A-Za-z0-9_-]+)/);
    if (!m) return 0;
    const decoded = decodeNotesBase64(m[1]);
    return mergeCustomNotes(Array.isArray(decoded) ? decoded : (decoded && decoded.notes));
  } catch (_) {
    return 0;
  }
}

async function copyShareNotesLink() {
  const fb = document.getElementById("exportFeedback");
  const custom = getCustomNotesDelta();
  if (!custom.length) {
    if (fb) { fb.classList.remove("hidden"); fb.textContent = t("noCustomNotesYet"); }
    return;
  }
  const encoded = encodeNotesBase64({ v: 1, notes: custom });
  const base = (window.location && window.location.origin && window.location.pathname)
    ? `${window.location.origin}${window.location.pathname}`
    : "https://notthat1.github.io/tarih-dogrusu/";
  const shareUrl = `${base}#notes=${encoded}`;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(shareUrl);
    }
  } catch (_) {}
  if (fb) {
    fb.classList.remove("hidden");
    fb.textContent = `${t("shareLinkCopied")} (${custom.length} ${t("fbRecordsCount")})`;
  }
}

async function syncNotesWithLocalFile() {
  const fb = document.getElementById("exportFeedback");
  const payload = JSON.stringify({ type: "tarih-dogrusu-notes", exportedAt: new Date().toISOString(), notes: getCustomNotesDelta() }, null, 2);
  if (window.showSaveFilePicker) {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: "tarih-dogrusu-notlarim.json",
        types: [{ description: "JSON", accept: { "application/json": [".json"] } }]
      });
      const writable = await handle.createWritable();
      await writable.write(payload);
      await writable.close();
      if (fb) { fb.classList.remove("hidden"); fb.textContent = `${t("fbSavedLocal")} (${getCustomNotesDelta().length} ${t("fbRecordsCount")}).`; }
      return;
    } catch (_) {}
  }
  exportOrCopyFile(payload, "tarih-dogrusu-notlarim.json", "application/json", t("lblMyNotesJson"));
}

// =========================================================================
// 11c. ETKİLEŞİMLİ ÇAĞ ÇUBUĞU & CANLI KONUM MİNİMAPİ (1 CM = 1 YIL KORUNUR!)
// =========================================================================
const ERA_PRESETS = [
  { id: "hominins",  key: "eraHominins",    icon: "👣", start: -7000000, end: -315000, focusY: -2200000, zoom: 0.00012, color: "#9a3412" },
  { id: "paleo",     key: "eraPaleolithic", icon: "🦴", start: -315000,  end: -10000,  focusY: -70000,   zoom: 0.0022,  color: "#c2410c" },
  { id: "neo",       key: "eraNeolithic",   icon: "🌾", start: -10000,   end: -4500,   focusY: -7500,    zoom: 0.0085,  color: "#15803d" },
  { id: "bronze",    key: "eraBronze",      icon: "🏺", start: -4500,    end: -1200,   focusY: -2600,    zoom: 0.015,   color: "#d97706" },
  { id: "classical", key: "eraClassical",   icon: "🏛", start: -1200,    end: 500,     focusY: -300,     zoom: 0.022,   color: "#2563eb" },
  { id: "medieval",  key: "eraMedieval",    icon: "⚔",  start: 500,      end: 1500,    focusY: 1100,     zoom: 0.028,   color: "#7c3aed" },
  { id: "earlymod",  key: "eraEarlyMod",    icon: "🧭", start: 1500,     end: 1800,    focusY: 1680,     zoom: 0.055,   color: "#0891b2" },
  { id: "modern",    key: "eraModern",      icon: "🚀", start: 1800,     end: 2030,    focusY: 1945,     zoom: 0.075,   color: "#dc2626" }
];

function renderEraMinimapBar() {
  const bar = document.getElementById("eraMinimapBar");
  if (!bar) return;
  if (state.civFocusId) {
    bar.classList.add("hidden");
    return;
  }
  bar.classList.remove("hidden");
  bar.innerHTML = `
    <div class="flex items-center gap-1 overflow-x-auto thin-scroll">
      ${ERA_PRESETS.map(er => `
        <button type="button" data-era-id="${er.id}" class="era-chip inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--accent)] whitespace-nowrap cursor-pointer transition" title="${escapeHtml(formatYearLabel(er.start))} – ${escapeHtml(formatYearLabel(er.end))}">
          <span>${er.icon}</span>
          <span>${escapeHtml(t(er.key))}</span>
        </button>
      `).join("")}
    </div>
    <div class="relative h-1.5 w-full rounded-full bg-[var(--accent)] overflow-hidden mt-1" title="${escapeHtml(t("eraMinimapTooltip"))}">
      <div class="absolute inset-0 flex">
        ${ERA_PRESETS.map(er => `<span class="flex-1 h-full opacity-30" style="background:${er.color}"></span>`).join("")}
      </div>
      <div id="eraMinimapThumb" class="absolute top-0 bottom-0 w-3 rounded-full bg-[var(--primary)] shadow-xs transition-all duration-100" style="left:90%"></div>
    </div>
  `;
  bar.querySelectorAll("button[data-era-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const era = ERA_PRESETS.find(x => x.id === btn.dataset.eraId);
      if (!era) return;
      if (state.civFocusId) exitCivilizationTimeline(false);
      flyToYear(era.focusY, era.zoom / Math.max(0.25, state.config.cmPerYear));
    });
  });
  updateEraMinimap();
}

function updateEraMinimap() {
  const bar = document.getElementById("eraMinimapBar");
  if (!bar || state.civFocusId || !state.geom) return;
  const centerWorld = screenToWorld(canvasW / 2, canvasH / 2);
  const closest = closestPointOnCurve(state.geom, centerWorld.x, centerWorld.y);
  const curY = arcCmToYear(closest.s);

  let activeIdx = ERA_PRESETS.length - 1;
  for (let i = 0; i < ERA_PRESETS.length; i++) {
    if (curY >= ERA_PRESETS[i].start && curY <= ERA_PRESETS[i].end) { activeIdx = i; break; }
  }
  const activeEra = ERA_PRESETS[activeIdx];
  const fracInEra = Math.max(0, Math.min(1, (curY - activeEra.start) / Math.max(1, activeEra.end - activeEra.start)));
  const pct = Math.max(0, Math.min(97, ((activeIdx + fracInEra) / ERA_PRESETS.length) * 100));

  const thumb = document.getElementById("eraMinimapThumb");
  if (thumb) {
    thumb.style.left = `${pct.toFixed(1)}%`;
    thumb.style.background = activeEra.color;
  }
  bar.querySelectorAll("button[data-era-id]").forEach((btn, idx) => {
    const isAct = idx === activeIdx;
    btn.style.background = isAct ? `${ERA_PRESETS[idx].color}22` : "";
    btn.style.borderColor = isAct ? `${ERA_PRESETS[idx].color}77` : "transparent";
    btn.style.color = isAct ? "var(--foreground)" : "";
    btn.style.fontWeight = isAct ? "700" : "";
  });
}

document.getElementById("btnExportJson").addEventListener("click", () => {
  const jsonStr = JSON.stringify({ config: state.config, events: state.events }, null, 2);
  exportOrCopyFile(jsonStr, "tarih-dogrusu-medeniyetler.json", "application/json", t("lblJsonData"));
});

const btnShareNotes = document.getElementById("btnShareNotesLink");
if (btnShareNotes) btnShareNotes.addEventListener("click", copyShareNotesLink);

const btnExportMyNotes = document.getElementById("btnExportMyNotes");
if (btnExportMyNotes) {
  btnExportMyNotes.addEventListener("click", () => {
    const custom = getCustomNotesDelta();
    if (!custom.length) {
      const fb = document.getElementById("exportFeedback");
      if (fb) { fb.classList.remove("hidden"); fb.textContent = t("noCustomNotesYet"); }
      return;
    }
    const jsonStr = JSON.stringify({ type: "tarih-dogrusu-notes", notes: custom }, null, 2);
    exportOrCopyFile(jsonStr, "tarih-dogrusu-notlarim.json", "application/json", t("lblMyNotesJson"));
  });
}

const inputImportMyNotes = document.getElementById("inputImportMyNotes");
if (inputImportMyNotes) {
  inputImportMyNotes.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const arr = Array.isArray(parsed) ? parsed : (parsed.notes || parsed.events || []);
        const added = mergeCustomNotes(arr);
        const fb = document.getElementById("exportFeedback");
        if (fb) { fb.classList.remove("hidden"); fb.textContent = `✔ ${added} ${t("fbImportedNotes")}`; }
      } catch (_) { alert(t("alertInvalidNoteJson")); }
    };
    reader.readAsText(file);
    e.target.value = "";
  });
}

const btnSyncLocalFile = document.getElementById("btnSyncLocalFile");
if (btnSyncLocalFile) btnSyncLocalFile.addEventListener("click", syncNotesWithLocalFile);

document.getElementById("inputImportJson").addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (parsed.config) state.config = { ...state.config, ...parsed.config };
      if (Array.isArray(parsed.events)) state.events = parsed.events;
      rebuildGeometry(); saveState(); renderRegionBar(); closeSettingsModal(); fitAll(true);
      if (state.drawerOpen) renderEventList();
    } catch (_) { alert(t("alertInvalidJson")); }
  };
  reader.readAsText(file);
  e.target.value = "";
});

const btnDownloadHtmlEl = document.getElementById("btnDownloadHtml");
if (btnDownloadHtmlEl) {
  btnDownloadHtmlEl.addEventListener("click", () => {
    const htmlStr = "<!DOCTYPE html>\n" + document.documentElement.outerHTML;
    exportOrCopyFile(htmlStr, "tarih_dogrusu.html", "text/html;charset=utf-8", t("lblHtmlFile"));
  });
}


