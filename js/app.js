// =========================================================================
// 12. BUTONLAR & KLAVYE KISAYOLLARI
// =========================================================================
document.getElementById("btnAddEvent").addEventListener("click", () => openEventModal());
document.getElementById("btnCloseEventModal").addEventListener("click", closeEventModal);
document.getElementById("btnCancelEventModal").addEventListener("click", closeEventModal);
document.getElementById("btnSettings").addEventListener("click", openSettingsModal);
document.getElementById("btnCloseSettings").addEventListener("click", closeSettingsModal);
document.getElementById("btnCancelSettings").addEventListener("click", closeSettingsModal);

document.getElementById("btnToggleList").addEventListener("click", () => setDrawer(!state.drawerOpen, "list"));
document.getElementById("btnCloseDrawer").addEventListener("click", () => setDrawer(false));
document.getElementById("tabList").addEventListener("click", () => setDrawer(true, "list"));
document.getElementById("tabDetail").addEventListener("click", () => setDrawer(true, "detail"));
document.getElementById("listSearchInput").addEventListener("input", (e) => { state.listSearch = e.target.value; renderEventList(); });

function parseDateQuery(raw) {
  if (!raw) return null;
  const dmy = raw.match(/^(\d{1,2})[./-](\d{1,2})[./-](-?\d{1,6})$/);
  if (dmy) return { yearDec: dateToDecimalYear(Number(dmy[3]), Number(dmy[2]), Number(dmy[1])), isDay: true, label: raw };
  const bcPrefix = raw.match(/^(?:mö|m\.ö\.?|bc|bce|до\s*н\.?\s*э\.?)\s*([\d.\s]+)$/i);
  if (bcPrefix) {
    const y = -Number(bcPrefix[1].replace(/[.\s]/g, ""));
    if (Number.isFinite(y)) return { yearDec: y, isDay: false, label: formatYearLabel(y) };
  }
  const bcSuffix = raw.match(/^([\d.\s]+)\s*(?:mö|m\.ö\.?|bc|bce|до\s*н\.?\s*э\.?)$/i);
  if (bcSuffix) {
    const y = -Number(bcSuffix[1].replace(/[.\s]/g, ""));
    if (Number.isFinite(y)) return { yearDec: y, isDay: false, label: formatYearLabel(y) };
  }
  if (/^-?[\d.]+$/.test(raw)) {
    const y = Number(raw.replace(/\./g, ""));
    if (Number.isFinite(y)) return { yearDec: y, isDay: false, label: formatYearLabel(y) };
  }
  return null;
}

function navigateToEvent(match) {
  if (!match) return;
  closeSearchDropdown();
  const inFocus = state.civFocusId && state.civFocusData && state.civFocusData.events.some(e => e.id === match.id);
  if (state.civFocusId && !inFocus) {
    exitCivilizationTimeline(false);
  }
  if (!state.civFocusId) {
    if (isCivilizationRecord(match)) {
      if (!state.showCivs || !state.civCategoryFilters[match.category]) {
        state.showCivs = true;
        if (state.civCategoryFilters[match.category] !== undefined) state.civCategoryFilters[match.category] = true;
        updateCivToggleButtons();
        renderCivsDropdownMenu();
      }
    }
    if (isWarRecord(match) && !state.showWars) { state.showWars = true; updateWarToggleButtons(); }
    if (isWorkRecord(match)) {
      const wgId = getWorkGroupId(match);
      if (!state.showWorks || !state.workGroupFilters[wgId]) {
        state.showWorks = true;
        state.workGroupFilters[wgId] = true;
        updateWorkToggleButtons();
        renderWorksDropdownMenu();
      }
    }
    if (isUprisingRecord(match) && !state.showUprisings) { state.showUprisings = true; updateUprisingToggleButtons(); }
    if (isReligionRecord(match) && !state.showReligions) { state.showReligions = true; updateReligionToggleButtons(); }
    if (isPrehistoryRecord(match) && !state.showPrehistory) { state.showPrehistory = true; updatePrehistoryToggleButtons(); }
    if (isFigureRecord(match)) {
      const fgId = match.figureGroup || "devrimci_teorisyen";
      const wasHidden = state.figureHiddenIds && state.figureHiddenIds[match.id];
      if (!state.showFigures || !state.figureGroupFilters[fgId] || wasHidden) {
        state.showFigures = true;
        state.figureGroupFilters[fgId] = true;
        if (state.figureHiddenIds) delete state.figureHiddenIds[match.id];
        if (typeof recomputeFigureLanes === "function") recomputeFigureLanes();
        if (typeof updateFigureToggleButtons === "function") updateFigureToggleButtons();
        if (typeof renderFiguresDropdownMenu === "function") renderFiguresDropdownMenu();
      }
    }
    state.isolatedEventId = null;
    if (state.filterCategory !== "all" && state.filterCategory !== match.category) {
      state.filterCategory = "all"; renderRegionBar(); renderCategoryFilters();
    }
  }
  selectEvent(match.id, true);
  const targetZoom = state.civFocusId
    ? Math.max(state.cam.zoom, 0.16 / Math.max(0.25, state.config.cmPerYear))
    : (isPrehistoryRecord(match)
      ? Math.max(state.cam.zoom, 0.004 / Math.max(0.25, state.config.cmPerYear))
      : (isFigureRecord(match)
        ? Math.max(state.cam.zoom, 0.25 / Math.max(0.25, state.config.cmPerYear))
        : Math.max(state.cam.zoom, 0.06 / Math.max(0.25, state.config.cmPerYear))));
  flyToYear(dateToDecimalYear(match.year, match.month, match.day), targetZoom);
}

function matchesSearchQuery(ev, q) {
  const i18n = (window.I18N_TITLES && window.I18N_TITLES[ev.id]) || null;
  if ((ev.title || "").toLowerCase().includes(q)) return true;
  if (ev.titleI18n && ((ev.titleI18n.en || "").toLowerCase().includes(q) || (ev.titleI18n.ru || "").toLowerCase().includes(q) || (ev.titleI18n.tr || "").toLowerCase().includes(q))) return true;
  if (i18n && ((i18n.en || "").toLowerCase().includes(q) || (i18n.ru || "").toLowerCase().includes(q))) return true;
  if (getLocalizedTitle(ev).toLowerCase().includes(q)) return true;
  if ((ev.genre || "").toLowerCase().includes(q) || getLocalizedGenre(ev).toLowerCase().includes(q)) return true;
  if ((ev.transition || "").toLowerCase().includes(q) || getLocalizedTransition(ev).toLowerCase().includes(q)) return true;
  if ((ev.note || "").toLowerCase().includes(q) || getLocalizedNote(ev).toLowerCase().includes(q)) return true;
  if (String(ev.year).includes(q)) return true;
  return false;
}

function closeSearchDropdown() {
  const dd = document.getElementById("searchResultsDropdown");
  if (dd) dd.classList.add("hidden");
}

function positionSearchDropdown() {
  const dd = document.getElementById("searchResultsDropdown");
  const inp = document.getElementById("jumpInput");
  if (!dd || !inp || !inp.getBoundingClientRect) return;
  const r = inp.getBoundingClientRect();
  const w = Math.min(420, Math.max(r.width, Math.min(340, window.innerWidth - 16)));
  dd.style.width = `${Math.round(w)}px`;
  let left = r.left;
  if (left + w > window.innerWidth - 8) left = window.innerWidth - w - 8;
  if (left < 8) left = 8;
  dd.style.left = `${Math.round(left)}px`;
  dd.style.top = `${Math.round(r.bottom + 5)}px`;
}

function renderSearchDropdown() {
  const dd = document.getElementById("searchResultsDropdown");
  const inp = document.getElementById("jumpInput");
  if (!dd || !inp) return;
  const raw = inp.value.trim();
  if (!raw) { closeSearchDropdown(); return; }

  const dateHit = parseDateQuery(raw);
  const q = raw.toLowerCase();
  const pool = state.civFocusId && state.civFocusData
    ? [...state.civFocusData.events, ...state.events.filter(e => !state.civFocusData.events.some(x => x.id === e.id))]
    : state.events;

  // Başlık eşleşmelerini en üste koy
  const scored = [];
  for (const ev of pool) {
    if (!matchesSearchQuery(ev, q)) continue;
    const locTitle = getLocalizedTitle(ev).toLowerCase();
    const score = locTitle.startsWith(q) ? 3 : (locTitle.includes(q) || (ev.title || "").toLowerCase().includes(q) ? 2 : 1);
    scored.push({ ev, score });
  }
  scored.sort((a, b) => (b.score - a.score) || ((b.ev.priority || 5) - (a.ev.priority || 5)));
  const top = scored.slice(0, 10).map(x => x.ev);

  if (!dateHit && top.length === 0) {
    dd.innerHTML = `<div class="px-3 py-2.5 text-xs text-[var(--muted-foreground)] text-center">${escapeHtml(t("noMatch"))}</div>`;
    dd.classList.remove("hidden");
    positionSearchDropdown();
    return;
  }

  let html = "";
  if (dateHit) {
    html += `<button type="button" data-search-date="${dateHit.yearDec}" data-search-day="${dateHit.isDay ? "1" : "0"}" class="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs bg-[var(--primary)]/10 hover:bg-[var(--primary)]/20 text-[var(--foreground)] cursor-pointer mb-1">
      <span class="font-semibold">📅 ${escapeHtml(t("jumpToDate"))}: <span class="font-mono text-[var(--primary)]">${escapeHtml(dateHit.label)}</span></span>
      <span class="text-[10px] text-[var(--muted-foreground)]">Enter ↵</span>
    </button>`;
  }

  html += top.map(ev => {
    const isWar = isWarRecord(ev), isWork = isWorkRecord(ev), isUp = isUprisingRecord(ev), isRel = isReligionRecord(ev), isPre = isPrehistoryRecord(ev), isFig = isFigureRecord(ev), isMs = isMilestoneRecord(ev);
    const icon = isWar ? "⚔" : (isWork ? getWorkGroupInfo(ev).icon : (isUp ? "✊" : (isRel ? getReligionSymbolChar(ev) : (isPre ? getPrehistorySymbolChar(ev) : (isFig ? getFigureGroupInfo(ev).icon : (isMs ? "⭐" : "🏛"))))));
    const col = isWar ? getWarColorInfo(ev).main : (isWork ? getWorkGroupInfo(ev).bright : (isUp ? UPRISING_COLOR.main : (isRel ? getReligionColor(ev) : (isPre ? getPrehistoryColor(ev) : (isFig ? getFigureGroupInfo(ev).color : (isMs ? MILESTONE_COLOR.bright : (theme.catColors[ev.category] || theme.primary)))))));
    const canEnter = (isCivilizationRecord(ev) && ev.id.startsWith("civ-")) || isFig;
    return `<div class="flex items-center gap-1 rounded-lg hover:bg-[var(--accent)] px-1.5 py-1 transition">
      <button type="button" data-search-id="${ev.id}" class="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer">
        <span class="w-2 h-2 rounded-full shrink-0" style="background:${col}"></span>
        <span class="shrink-0 text-xs">${icon}</span>
        <span class="min-w-0 flex-1">
          <span class="block text-xs font-semibold text-[var(--foreground)] truncate">${escapeHtml(getLocalizedTitle(ev))}</span>
          <span class="block text-[10px] font-mono text-[var(--muted-foreground)]">${escapeHtml(formatEventDate(ev))}${ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== "" ? " – " + escapeHtml(formatEventDate(ev, true)) : ""}</span>
        </span>
      </button>
      ${isFig ? `<button type="button" data-search-route="${ev.id}" class="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-600/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600 hover:text-white cursor-pointer" title="${escapeHtml(t("viewLifeRouteMap"))}">🧭</button>` : ""}
      ${canEnter ? `<button type="button" data-search-enter="${ev.id}" class="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white cursor-pointer" title="${escapeHtml(isFig ? t("enterFigureTimeline") : t("enterCivTimeline"))}">🔭</button>` : ""}
    </div>`;
  }).join("");

  dd.innerHTML = html;
  dd.classList.remove("hidden");
  positionSearchDropdown();

  const dateBtn = dd.querySelector("button[data-search-date]");
  if (dateBtn) {
    dateBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeSearchDropdown();
      const yDec = Number(dateBtn.dataset.searchDate);
      const isDay = dateBtn.dataset.searchDay === "1";
      if (state.civFocusId && (yDec < state.config.startYear || yDec > state.config.endYear)) exitCivilizationTimeline(false);
      flyToYear(yDec, isDay ? getDayViewZoom() : Math.max(state.cam.zoom, 0.05 / Math.max(0.25, state.config.cmPerYear)));
    });
  }
  dd.querySelectorAll("button[data-search-id]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const ev = findEventById(btn.dataset.searchId) || state.events.find(x => x.id === btn.dataset.searchId);
      if (ev) navigateToEvent(ev);
    });
  });
  dd.querySelectorAll("button[data-search-enter]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeSearchDropdown();
      enterCivilizationTimeline(btn.dataset.searchEnter);
    });
  });
  dd.querySelectorAll("button[data-search-route]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeSearchDropdown();
      if (typeof openFigureJourneyMap === "function") openFigureJourneyMap(btn.dataset.searchRoute);
    });
  });
}

document.getElementById("jumpInput").addEventListener("input", () => renderSearchDropdown());
document.getElementById("jumpInput").addEventListener("focus", () => {
  if (document.getElementById("jumpInput").value.trim()) renderSearchDropdown();
});
document.addEventListener("click", (e) => {
  const dd = document.getElementById("searchResultsDropdown");
  const form = document.getElementById("jumpForm");
  if (dd && dd.contains(e.target)) return;
  if (form && form.contains(e.target)) return;
  closeSearchDropdown();
});

document.getElementById("jumpForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const raw = document.getElementById("jumpInput").value.trim();
  if (!raw) return;
  closeSearchDropdown();
  const dateHit = parseDateQuery(raw);
  if (dateHit) {
    if (state.civFocusId && (dateHit.yearDec < state.config.startYear || dateHit.yearDec > state.config.endYear)) exitCivilizationTimeline(false);
    flyToYear(dateHit.yearDec, dateHit.isDay ? getDayViewZoom() : Math.max(state.cam.zoom, 0.05 / Math.max(0.25, state.config.cmPerYear)));
    return;
  }
  const q = raw.toLowerCase();
  const searchPool = state.civFocusId && state.civFocusData ? state.civFocusData.events : state.events;
  let match = searchPool.find(ev => matchesSearchQuery(ev, q));
  if (!match && state.civFocusId) {
    match = state.events.find(ev => matchesSearchQuery(ev, q));
  }
  if (match) {
    navigateToEvent(match);
  } else {
    state.listSearch = raw; document.getElementById("listSearchInput").value = raw; setDrawer(true, "list");
  }
});

function toggleMeasureMode(force = null) {
  state.measureMode = force !== null ? force : !state.measureMode;
  if (!state.measureMode) { state.measureA = null; state.measureB = null; }
  const btn = document.getElementById("btnMeasure");
  btn.classList.toggle("bg-[var(--primary)]", state.measureMode);
  btn.classList.toggle("text-[var(--primary-foreground)]", state.measureMode);
  btn.classList.toggle("bg-[var(--background)]", !state.measureMode);
  canvas.classList.toggle("measure-mode", state.measureMode);
  updateMeasureBanner();
  requestRender();
}

document.getElementById("btnMeasure").addEventListener("click", () => toggleMeasureMode());
document.getElementById("btnClearMeasure").addEventListener("click", () => toggleMeasureMode(false));

document.getElementById("btnZoomIn").addEventListener("click", () => zoomAround(canvasW / 2, canvasH / 2, 2.2, true, true));
document.getElementById("btnZoomOut").addEventListener("click", () => zoomAround(canvasW / 2, canvasH / 2, 1 / 2.2, true, false));
document.getElementById("btnFocusPrehistory").addEventListener("click", () => {
  if (state.civFocusId) exitCivilizationTimeline(false);
  flyToYear(-2400000, 0.00012 / Math.max(0.25, state.config.cmPerYear));
});
document.getElementById("btnFocusSumer").addEventListener("click", () => {
  if (state.civFocusId) exitCivilizationTimeline(false);
  fitCivilizationsEra(true);
});
document.getElementById("btnZoomDay").addEventListener("click", () => {
  const selEv = findEventById(state.selectedEventId);
  if (selEv) flyToYear(dateToDecimalYear(selEv.year, selEv.month, selEv.day), getDayViewZoom());
  else {
    const w = screenToWorld(canvasW / 2, canvasH / 2);
    const closest = closestPointOnCurve(state.geom, w.x, w.y);
    flyToYear(arcCmToYear(closest.s), getDayViewZoom());
  }
});
document.getElementById("btnZoomReal").addEventListener("click", () => {
  const w = screenToWorld(canvasW / 2, canvasH / 2);
  const closest = closestPointOnCurve(state.geom, w.x, w.y);
  flyToYear(arcCmToYear(closest.s), 1.0);
});
document.getElementById("btnFitAll").addEventListener("click", () => fitAll(true));

window.addEventListener("keydown", (e) => {
  if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) {
    if (e.key === "Escape") { closeSearchDropdown(); closeBeliefModal(); closeCivsDropdown(); closeWorksDropdown(); closeEventModal(); closeSettingsModal(); closeHistoryMap(); }
    return;
  }
  if (e.key === "+" || e.key === "=") zoomAround(canvasW / 2, canvasH / 2, 2.0, true, true);
  else if (e.key === "-") zoomAround(canvasW / 2, canvasH / 2, 1 / 2.0, true, false);
  else if (e.key === "0") fitAll(true);
  else if (e.key === "1") document.getElementById("btnZoomReal").click();
  else if (e.key === "g" || e.key === "G") document.getElementById("btnZoomDay").click();
  else if (e.key === "f" || e.key === "F") toggleFullscreen();
  else if (e.key === "m" || e.key === "M") toggleMeasureMode();
  else if (e.key === "n" || e.key === "N") openEventModal();
  else if (e.key === "c" || e.key === "C") toggleCivsVisibility();
  else if (e.key === "s" || e.key === "S") toggleWarsVisibility();
  else if (e.key === "y" || e.key === "Y") toggleWorksVisibility();
  else if (e.key === "d" || e.key === "D") toggleUprisingsVisibility();
  else if (e.key === "r" || e.key === "R") toggleReligionsVisibility();
  else if (e.key === "p" || e.key === "P") togglePrehistoryVisibility();
  else if (e.key === "k" || e.key === "K") { if (typeof toggleFiguresVisibility === "function") toggleFiguresVisibility(); }
  else if (e.key === "/") { e.preventDefault(); const inp = document.getElementById("jumpInput"); if (inp) inp.focus(); }
  else if (e.key === "h" || e.key === "H") {
    if (mapState.open) closeHistoryMap();
    else {
      const targetId = state.civFocusId || (state.events.find(ev => ev.id === state.selectedEventId && (isCivilizationRecord(ev) || isFigureRecord(ev)))?.id || null);
      openHistoryMap(targetId);
    }
  }
  else if (e.key === "Escape") {
    if (typeof textReaderState !== "undefined" && textReaderState.open) { closeTextReaderModal(); return; }
    if (state.beliefModalOpen) { closeBeliefModal(); return; }
    if (state.civsMenuOpen) { closeCivsDropdown(); return; }
    if (state.worksMenuOpen) { closeWorksDropdown(); return; }
    if (state.figuresMenuOpen && typeof closeFiguresDropdown === "function") { closeFiguresDropdown(); return; }
    closeSearchDropdown(); closeEventModal(); closeSettingsModal();
    if (mapState.open) closeHistoryMap();
    else if (state.measureMode) toggleMeasureMode(false);
    else if (state.zenMode) toggleFullscreen(false);
    else if (state.civFocusId) exitCivilizationTimeline();
  }
});

window.addEventListener("themechange", () => {
  theme = readThemeColors();
  updateMapBasemapTheme();
  if (mapState.open) renderMapAtYear();
  renderRegionBar();
  if (state.civFocusId) renderCivFocusBanner();
  if (state.drawerOpen) { renderEventList(); renderDetailView(); }
  requestRender();
});
window.addEventListener("resize", () => {
  resizeCanvas();
  if (state.civsMenuOpen) positionCivsDropdown();
  if (state.worksMenuOpen) positionWorksDropdown();
  if (state.figuresMenuOpen && typeof positionFiguresDropdown === "function") positionFiguresDropdown();
  positionSearchDropdown();
});
new ResizeObserver(resizeCanvas).observe(container);

// Tema başlatma (sistem teması veya kayıtlı tercih)
function applyThemeMode(mode) {
  const isDark = mode === "dark";
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.classList.toggle("light", !isDark);
  try { localStorage.setItem("tarih_dogrusu_theme", mode); } catch (_) {}
  theme = readThemeColors();
  updateMapBasemapTheme();
  if (mapState.open) renderMapAtYear();
  renderRegionBar();
  if (state.civFocusId) renderCivFocusBanner();
  if (state.drawerOpen) { renderEventList(); renderDetailView(); }
  requestRender();
}
(function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem("tarih_dogrusu_theme"); } catch (_) {}
  if (!saved) {
    saved = (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
  }
  applyThemeMode(saved);
})();
document.getElementById("btnThemeToggle").addEventListener("click", () => {
  const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
  applyThemeMode(next);
});

document.querySelectorAll("#langSwitcher button[data-lang]").forEach(btn => {
  btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
});

async function bootTimelineApp() {
  rebuildGeometry();
  applyLanguageToUI();
  resizeCanvas();
  fitAll(false);

  try {
    const res = await fetch("./data/medeniyetler.json?v=27", { cache: "no-cache" });
    if (res && res.ok) {
      const remote = await res.json();
      if (remote && Array.isArray(remote.events)) {
        const figEvents = buildHistoricalFigureEvents();
        CANONICAL_EVENTS = [...remote.events, ...figEvents];
        if (remote.config && (!state.events || state.events.length === 0)) {
          state.config = { ...state.config, ...remote.config };
        }
        // Yerel kayıtlı özel notları/düzenlemeleri koruyarak kanonik veriyle birleştir
        const mergedMap = new Map(CANONICAL_EVENTS.map(e => [e.id, { ...e }]));
        try {
          const rawSaved = localStorage.getItem(STORAGE_KEY);
          if (rawSaved) {
            const parsed = JSON.parse(rawSaved);
            if (parsed && Array.isArray(parsed.events)) {
              for (const se of parsed.events) {
                if (se && (se.isUserCustom || !mergedMap.has(se.id))) {
                  mergedMap.set(se.id, { ...se, isUserCustom: true });
                }
              }
            }
          }
        } catch (_) {}
        state.events = [...mergedMap.values()];
      }
    }
  } catch (_) {}

  applyNotesFromUrlHash();
  if (state.lang && state.lang !== "tr") {
    await ensureLocaleLoaded(state.lang);
  }
  rebuildGeometry();
  applyLanguageToUI();
  resizeCanvas();
  fitCivilizationsEra(false);
}

bootTimelineApp();

