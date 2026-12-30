// =========================================================================
// 7. ÇİZİM MOTORU
// =========================================================================
function drawRibbonSubpath(sStart, sEnd, offsetPx = 0, stepPx = 10) {
  const a = Math.max(0, Math.min(state.geom.totalCm, Math.min(sStart, sEnd)));
  const b = Math.max(0, Math.min(state.geom.totalCm, Math.max(sStart, sEnd)));
  if (b - a < 1e-8) return;

  const k = PX_PER_CM * state.cam.zoom;
  const offsetCm = offsetPx / k;
  const stepCm = Math.max(0.0005, Math.min(2.0, stepPx / Math.max(1, k)));

  let started = false;
  for (const seg of state.geom.segments) {
    if (seg.s1 <= a || seg.s0 >= b) continue;
    const u0 = Math.max(0, a - seg.s0);
    const u1 = Math.min(seg.length, b - seg.s0);
    if (seg.kind === "straight") {
      const yOff = -seg.dir * offsetCm;
      const p0 = worldToScreen(seg.x1 + seg.dir * u0, seg.y1 + yOff);
      const p1 = worldToScreen(seg.x1 + seg.dir * u1, seg.y1 + yOff);
      if (!started) { ctx.moveTo(p0.x, p0.y); started = true; }
      else ctx.lineTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
    } else {
      const effR = Math.max(seg.R * 0.12, seg.R + seg.sweepDir * offsetCm);
      const steps = Math.max(8, Math.min(180, Math.ceil((u1 - u0) / stepCm)));
      for (let i = 0; i <= steps; i++) {
        const u = u0 + ((u1 - u0) * i) / steps;
        const ang = seg.startAngle + seg.sweepDir * (u / seg.R);
        const p = worldToScreen(seg.cx + effR * Math.cos(ang), seg.cy + effR * Math.sin(ang));
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      }
    }
  }
}

function drawFullTrack(visibleIntervals) {
  const k = PX_PER_CM * state.cam.zoom;

  ctx.save();
  ctx.beginPath();
  for (const iv of visibleIntervals) {
    const seg = iv.seg;
    if (seg.kind === "straight") {
      const p0 = worldToScreen(seg.x1 + seg.dir * iv.u0, seg.y1);
      const p1 = worldToScreen(seg.x1 + seg.dir * iv.u1, seg.y1);
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
    } else if (seg.R * k <= 2500) {
      const c = worldToScreen(seg.cx, seg.cy);
      const a0 = seg.startAngle + seg.sweepDir * (iv.u0 / seg.R);
      const a1 = seg.startAngle + seg.sweepDir * (iv.u1 / seg.R);
      ctx.moveTo(c.x + seg.R * k * Math.cos(a0), c.y + seg.R * k * Math.sin(a0));
      ctx.arc(c.x, c.y, seg.R * k, a0, a1, seg.sweepDir < 0);
    } else {
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const u = iv.u0 + ((iv.u1 - iv.u0) * i) / steps;
        const ang = seg.startAngle + seg.sweepDir * (u / seg.R);
        const p = worldToScreen(seg.cx + seg.R * Math.cos(ang), seg.cy + seg.R * Math.sin(ang));
        if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
    }
  }
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(3.5, Math.min(9, 4.5 + Math.log10(Math.max(0.01, state.cam.zoom) * 100) * 1.0));
  ctx.strokeStyle = theme.border;
  ctx.globalAlpha = 0.35;
  ctx.stroke();

  ctx.lineWidth = Math.max(1.6, Math.min(3.2, 1.8 + Math.log10(Math.max(0.01, state.cam.zoom) * 100) * 0.32));
  ctx.strokeStyle = theme.fg;
  ctx.globalAlpha = 0.72;
  ctx.stroke();
  ctx.restore();

  drawEndpointCap(evalCurveAtCm(state.geom, 0), formatYearLabel(state.config.startYear));
  drawEndpointCap(evalCurveAtCm(state.geom, state.geom.totalCm), formatYearLabel(state.config.endYear));

  // Yön okları
  const arrowStepCm = Math.max(0.02, 300 / k);
  ctx.save();
  ctx.fillStyle = theme.muted;
  ctx.globalAlpha = 0.38;
  for (const iv of visibleIntervals) {
    const firstArrow = Math.ceil(iv.s0 / arrowStepCm) * arrowStepCm;
    for (let s = firstArrow; s <= iv.s1; s += arrowStepCm) {
      if (s <= 0.1 || s >= state.geom.totalCm - 0.1) continue;
      const pt = evalCurveAtCm(state.geom, s);
      const sp = worldToScreen(pt.x, pt.y);
      if (sp.x < -20 || sp.x > canvasW + 20 || sp.y < -20 || sp.y > canvasH + 20) continue;
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(Math.atan2(pt.ty, pt.tx));
      ctx.beginPath();
      ctx.moveTo(5, 0); ctx.lineTo(-4, -3.2); ctx.lineTo(-2, 0); ctx.lineTo(-4, 3.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawEndpointCap(pt, label) {
  const sp = worldToScreen(pt.x, pt.y);
  if (sp.x < -100 || sp.x > canvasW + 100 || sp.y < -100 || sp.y > canvasH + 100) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(sp.x, sp.y, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = theme.primary;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = theme.card;
  ctx.stroke();

  ctx.font = "600 12px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillStyle = theme.fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  ctx.fillText(label, sp.x, sp.y - 10);
  ctx.restore();
}

function getLodInfo() {
  const pxPerYear = state.config.cmPerYear * PX_PER_CM * state.cam.zoom;
  const pxPerMonth = pxPerYear / 12;
  const pxPerDay = pxPerYear / 365.25;
  if (pxPerDay >= 22)      return { label: t("lodDayAll"), pxPerYear, pxPerMonth, pxPerDay };
  if (pxPerDay >= 11)      return { label: t("lodDay2"), pxPerYear, pxPerMonth, pxPerDay };
  if (pxPerDay >= 5)       return { label: t("lodDay5"), pxPerYear, pxPerMonth, pxPerDay };
  if (pxPerDay >= 2.2)     return { label: t("lodMonthDay"), pxPerYear, pxPerMonth, pxPerDay };
  if (pxPerMonth >= 26)    return { label: t("lodMonth"), pxPerYear, pxPerMonth, pxPerDay };
  if (pxPerYear >= 20)     return { label: t("lodYear"), pxPerYear, pxPerMonth, pxPerDay };
  if (pxPerYear >= 2.5)    return { label: t("lodDecade"), pxPerYear, pxPerMonth, pxPerDay };
  if (pxPerYear >= 0.35)   return { label: t("lodCentury"), pxPerYear, pxPerMonth, pxPerDay };
  if (pxPerYear >= 0.04)   return { label: t("lodMillennium"), pxPerYear, pxPerMonth, pxPerDay };
  if (pxPerYear >= 0.008)  return { label: t("lod10k"), pxPerYear, pxPerMonth, pxPerDay };
  if (pxPerYear >= 0.0012) return { label: t("lod100k"), pxPerYear, pxPerMonth, pxPerDay };
  return                          { label: t("lodMillion"), pxPerYear, pxPerMonth, pxPerDay };
}

function drawTicks(visibleIntervals) {
  const { pxPerYear, pxPerMonth, pxPerDay } = getLodInfo();
  const startY = state.config.startYear;
  const endY = state.config.endYear;

  const yearWindows = visibleIntervals.map(iv => ({
    y0: Math.max(startY, arcCmToYear(iv.s0)),
    y1: Math.min(endY, arcCmToYear(iv.s1))
  })).filter(w => w.y1 > w.y0);

  let majorStep = 1000, minorStep = 200;
  if (pxPerYear < 0.00022) { majorStep = 500000; minorStep = 100000; }
  else if (pxPerYear < 0.00055) { majorStep = 250000; minorStep = 50000; }
  else if (pxPerYear < 0.0014) { majorStep = 100000; minorStep = 20000; }
  else if (pxPerYear < 0.003) { majorStep = 50000; minorStep = 10000; }
  else if (pxPerYear < 0.006) { majorStep = 25000; minorStep = 5000; }
  else if (pxPerYear < 0.018) { majorStep = 10000; minorStep = 2000; }
  else if (pxPerYear < 0.045) { majorStep = 5000; minorStep = 1000; }
  else if (pxPerYear < 0.10) { majorStep = 2000; minorStep = 500; }
  else if (pxPerYear < 0.17) { majorStep = 1000; minorStep = 200; }
  else if (pxPerYear < 0.42) { majorStep = 500; minorStep = 100; }
  else if (pxPerYear < 0.85) { majorStep = 200; minorStep = 50; }
  else if (pxPerYear < 1.7) { majorStep = 100; minorStep = 20; }
  else if (pxPerYear < 4.2) { majorStep = 50; minorStep = 10; }
  else if (pxPerYear < 8.5) { majorStep = 20; minorStep = 5; }
  else if (pxPerYear < 17) { majorStep = 10; minorStep = 2; }
  else if (pxPerYear < 42) { majorStep = 5; minorStep = 1; }
  else if (pxPerYear < 80) { majorStep = 2; minorStep = 1; }
  else { majorStep = 1; minorStep = 0; }

  const showMonths = pxPerMonth >= 5.5;
  const showMonthLabels = pxPerMonth >= 26;
  const showDayTicks = pxPerDay >= 2.2;
  let dayLabelMode = 0;
  if (pxPerDay >= 22) dayLabelMode = 1;
  else if (pxPerDay >= 11) dayLabelMode = 2;
  else if (pxPerDay >= 5) dayLabelMode = 5;

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const step = minorStep > 0 ? minorStep : 1;
  for (const win of yearWindows) {
    const yStart = Math.ceil(win.y0 / step) * step;
    for (let y = yStart; y <= win.y1 + 1e-6; y += step) {
      const pt = evalCurveAtCm(state.geom, yearToArcCm(y));
      const sp = worldToScreen(pt.x, pt.y);
      if (sp.x < -80 || sp.x > canvasW + 80 || sp.y < -80 || sp.y > canvasH + 80) continue;

      const isMajor = Math.abs(y / majorStep - Math.round(y / majorStep)) < 1e-4;
      const len = isMajor ? (dayLabelMode > 0 ? 15 : 8.5) : 4;

      ctx.beginPath();
      ctx.moveTo(sp.x - pt.nx * len, sp.y - pt.ny * len);
      ctx.lineTo(sp.x + pt.nx * len, sp.y + pt.ny * len);
      ctx.strokeStyle = isMajor ? theme.fg : theme.muted;
      ctx.globalAlpha = isMajor ? 0.72 : 0.34;
      ctx.lineWidth = isMajor ? 1.5 : 0.9;
      ctx.stroke();

      if (isMajor && Math.abs(y - startY) > 0.001 && Math.abs(y - endY) > 0.001) {
        const labelOffset = dayLabelMode > 0 ? 48 : 22;
        ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.fillStyle = dayLabelMode > 0 ? theme.primary : theme.muted;
        ctx.globalAlpha = 0.92;
        ctx.fillText(formatYearLabel(y), sp.x - pt.nx * labelOffset, sp.y - pt.ny * labelOffset);
      }
    }
  }

  if (showMonths) {
    const drawnMonths = new Set();
    for (const win of yearWindows) {
      for (let y = Math.floor(win.y0); y <= Math.floor(win.y1); y++) {
        const ml = monthLengths(y);
        for (let m = 1; m <= 12; m++) {
          const mStart = dateToDecimalYear(y, m, 1);
          const mEnd = m < 12 ? dateToDecimalYear(y, m + 1, 1) : (y + 1);
          if (mEnd < win.y0 || mStart > win.y1) continue;
          const key = `${y}-${m}`;
          if (drawnMonths.has(key)) continue;
          drawnMonths.add(key);

          if (mStart >= startY && mStart <= endY) {
            const ptM = evalCurveAtCm(state.geom, yearToArcCm(mStart));
            const spM = worldToScreen(ptM.x, ptM.y);
            if (spM.x >= -100 && spM.x <= canvasW + 100 && spM.y >= -100 && spM.y <= canvasH + 100) {
              if (m > 1) {
                const mLen = dayLabelMode > 0 ? 12 : 6;
                ctx.beginPath();
                ctx.moveTo(spM.x - ptM.nx * mLen, spM.y - ptM.ny * mLen);
                ctx.lineTo(spM.x + ptM.nx * mLen, spM.y + ptM.ny * mLen);
                ctx.strokeStyle = dayLabelMode > 0 ? theme.fg : theme.muted;
                ctx.globalAlpha = dayLabelMode > 0 ? 0.72 : 0.5;
                ctx.lineWidth = dayLabelMode > 0 ? 1.5 : 1.1;
                ctx.stroke();
              }
              if (showMonthLabels) {
                const mOffset = dayLabelMode > 0 ? 34 : 20;
                const monthText = dayLabelMode > 0 ? `${MONTHS_TR[m - 1]} ${formatYearLabel(y)}` : (m === 1 ? "" : MONTHS_SHORT_TR[m - 1]);
                if (monthText) {
                  ctx.font = dayLabelMode > 0 ? "600 12px system-ui, -apple-system, sans-serif" : "500 12px system-ui, -apple-system, sans-serif";
                  ctx.fillStyle = dayLabelMode > 0 ? theme.fg : theme.muted;
                  ctx.globalAlpha = dayLabelMode > 0 ? 0.92 : 0.82;
                  ctx.fillText(monthText, spM.x - ptM.nx * mOffset, spM.y - ptM.ny * mOffset);
                }
              }
            }
          }

          if (showDayTicks) {
            const daysInM = ml[m - 1];
            for (let d = 1; d <= daysInM; d++) {
              const decD = dateToDecimalYear(y, m, d);
              if (decD < Math.max(startY, win.y0 - 0.01) || decD > Math.min(endY, win.y1 + 0.01)) continue;
              const ptD = evalCurveAtCm(state.geom, yearToArcCm(decD));
              const spD = worldToScreen(ptD.x, ptD.y);
              if (spD.x < -30 || spD.x > canvasW + 30 || spD.y < -30 || spD.y > canvasH + 30) continue;

              const isFifth = d === 1 || d % 5 === 0;
              if (d > 1) {
                const tLen = isFifth ? 7 : 4;
                ctx.beginPath();
                ctx.moveTo(spD.x - ptD.nx * tLen, spD.y - ptD.ny * tLen);
                ctx.lineTo(spD.x + ptD.nx * tLen, spD.y + ptD.ny * tLen);
                ctx.strokeStyle = isFifth ? theme.fg : theme.muted;
                ctx.globalAlpha = isFifth ? 0.62 : 0.36;
                ctx.lineWidth = isFifth ? 1.2 : 0.9;
                ctx.stroke();
              }

              const showNum =
                dayLabelMode === 1 ||
                (dayLabelMode === 2 && (d === 1 || (d % 2 === 1 && d !== 31) || d === daysInM)) ||
                (dayLabelMode === 5 && (d === 1 || d === 5 || d === 10 || d === 15 || d === 20 || d === 25));

              if (showNum) {
                ctx.font = d === 1 ? "700 12px ui-monospace, SFMono-Regular, Menlo, monospace" : "500 12px ui-monospace, SFMono-Regular, Menlo, monospace";
                ctx.fillStyle = d === 1 ? theme.primary : theme.fg;
                ctx.globalAlpha = d === 1 ? 1 : 0.85;
                ctx.fillText(String(d), spD.x - ptD.nx * 18, spD.y - ptD.ny * 18);
              }
            }
          }
        }
      }
    }
  }
  ctx.restore();
}

function getActiveEvents() {
  if (state.civFocusId && state.civFocusData) {
    return state.civFocusData.events.filter(ev => {
      if (isMilestoneRecord(ev)) return state.civFocusLayers.milestones;
      if (isWarRecord(ev)) return state.civFocusLayers.wars;
      if (isWorkRecord(ev)) return state.civFocusLayers.works && isWorkGroupEnabled(ev);
      if (isUprisingRecord(ev)) return state.civFocusLayers.uprisings;
      if (isReligionRecord(ev)) return state.civFocusLayers.religions;
      return true;
    });
  }
  if (state.isolatedEventId) {
    return state.events.filter(ev => ev.id === state.isolatedEventId);
  }
  if (state.filterCategory === "medeniyetler") {
    return state.events.filter(ev => isCivilizationRecord(ev) && isCivCategoryEnabled(ev));
  }
  if (state.filterCategory === "savas") {
    return state.events.filter(ev => isWarRecord(ev));
  }
  if (state.filterCategory === "eser") {
    return state.events.filter(ev => isWorkRecord(ev) && isWorkGroupEnabled(ev));
  }
  if (state.filterCategory === "isyan") {
    return state.events.filter(ev => isUprisingRecord(ev) && isUprisingGroupEnabled(ev));
  }
  if (state.filterCategory === "din") {
    return state.events.filter(ev => isReligionRecord(ev));
  }
  if (state.filterCategory === "tarih_oncesi") {
    return state.events.filter(ev => isPrehistoryRecord(ev));
  }
  if (state.filterCategory === "figur") {
    return state.events.filter(ev => isFigureRecord(ev) && isFigureVisible(ev));
  }
  if (isRegionFilterActive()) {
    // Yukarıdan bir medeniyet bölgesi seçildiğinde SADECE o bölge görünsün
    return state.events.filter(ev => isCivilizationRecord(ev) && ev.category === state.filterCategory);
  }
  return state.events.filter(ev => {
    if (isWarRecord(ev)) return state.showWars;
    if (isWorkRecord(ev)) return state.showWorks && isWorkGroupEnabled(ev);
    if (isUprisingRecord(ev)) return state.showUprisings && isUprisingGroupEnabled(ev);
    if (isReligionRecord(ev)) return state.showReligions;
    if (isPrehistoryRecord(ev)) return state.showPrehistory;
    if (isFigureRecord(ev)) return state.showFigures && isFigureVisible(ev);
    return state.showCivs && isCivCategoryEnabled(ev);
  });
}

// Medeniyet iç doğrusunda gelişim dönemlerini renkli şeritler ve etiketlerle çizer
function drawCivFocusPeriods(visibleIntervals) {
  if (!state.civFocusId || !state.civFocusData || !state.civFocusLayers.periods) return;
  const periods = state.civFocusData.periods || [];
  if (!periods.length) return;
  const k = PX_PER_CM * state.cam.zoom;
  const visMinS = visibleIntervals.length ? Math.min(...visibleIntervals.map(v => v.s0)) : 0;
  const visMaxS = visibleIntervals.length ? Math.max(...visibleIntervals.map(v => v.s1)) : state.geom.totalCm;

  for (const p of periods) {
    const s0 = Math.max(0, yearToArcCm(p.startYear));
    const s1 = Math.min(state.geom.totalCm, yearToArcCm(p.endYear));
    if (s1 <= s0 || s1 < visMinS - 10 || s0 > visMaxS + 10) continue;
    const col = p.color || theme.primary;
    const cs0 = Math.max(s0, visMinS - 20);
    const cs1 = Math.min(s1, visMaxS + 20);

    ctx.save();
    // Geniş saydam dönem bandı
    ctx.beginPath();
    drawRibbonSubpath(cs0, cs1, 0, 8);
    ctx.lineCap = "butt";
    ctx.lineJoin = "round";
    ctx.lineWidth = 34;
    ctx.strokeStyle = col;
    ctx.globalAlpha = theme.isLight ? 0.14 : 0.20;
    ctx.stroke();

    // Üst renkli kılavuz çizgisi
    ctx.beginPath();
    drawRibbonSubpath(cs0, cs1, -17, 8);
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.85;
    ctx.stroke();

    // Dönem başlangıç/bitiş sınır çizgisi
    for (const sEdge of [s0, s1]) {
      if (sEdge < visMinS - 5 || sEdge > visMaxS + 5) continue;
      const pe = evalCurveAtCm(state.geom, sEdge);
      const spA = worldToScreen(pe.x + pe.ty * (-22 / k), pe.y - pe.tx * (-22 / k));
      const spB = worldToScreen(pe.x + pe.ty * (22 / k), pe.y - pe.tx * (22 / k));
      ctx.beginPath();
      ctx.moveTo(spA.x, spA.y);
      ctx.lineTo(spB.x, spB.y);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.65;
      ctx.stroke();
    }

    // Dönem başlığı etiketi: orta nokta kıvrıma denk gelse bile düz alt-parça arayarak HER dönemin adını göster!
    const visS0 = Math.max(s0, visMinS);
    const visS1 = Math.min(s1, visMaxS);
    const visLenPx = (visS1 - visS0) * k;
    if (visLenPx >= 36) {
      const prefS = getSpanCenterArc(s0, s1, visMinS, visMaxS);
      let bestPt = evalCurveAtCm(state.geom, prefS);
      if (bestPt.kind !== "straight") {
        let bestDist = Infinity;
        for (const frac of [0.5, 0.38, 0.62, 0.25, 0.75, 0.14, 0.86, 0.06, 0.94]) {
          const candS = visS0 + (visS1 - visS0) * frac;
          const candPt = evalCurveAtCm(state.geom, candS);
          if (candPt.kind === "straight") {
            const d = Math.abs(candS - prefS);
            if (d < bestDist) { bestDist = d; bestPt = candPt; }
          }
        }
      }
      const lblOff = bestPt.kind === "straight" ? -30 : -26;
      const spLbl = worldToScreen(bestPt.x + bestPt.ty * (lblOff / k), bestPt.y - bestPt.tx * (lblOff / k));
      if (spLbl.x >= 24 && spLbl.x <= canvasW - 24 && spLbl.y >= 16 && spLbl.y <= canvasH - 16) {
        const fullLbl = `${getLocalizedPeriodTitle(p)} (${formatYearLabel(p.startYear)}–${formatYearLabel(p.endYear)})`;
        ctx.font = "700 11.5px system-ui, -apple-system, sans-serif";
        const maxChars = Math.max(12, Math.floor((Math.max(visLenPx, 110) - 10) / 6.6));
        const shortLbl = fullLbl.length > maxChars ? fullLbl.slice(0, maxChars - 1) + "…" : fullLbl;
        const tw = ctx.measureText(shortLbl).width;
        const bw = tw + 16, bh = 20;
        const bx = Math.max(8, Math.min(canvasW - bw - 8, spLbl.x - bw / 2));
        const by = Math.max(8, Math.min(canvasH - bh - 8, spLbl.y - bh / 2));
        roundRect(ctx, bx, by, bw, bh, 6);
        ctx.fillStyle = theme.card;
        ctx.globalAlpha = 0.94;
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.9;
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.globalAlpha = 1;
        ctx.fillText(shortLbl, bx + bw / 2, by + bh / 2 + 0.5);
      }
    }
    ctx.restore();
  }
}

// Tarih öncesi (ve Holosen alt çağları) için ICS 2024 Jeolojik Dönem renkli arka plan fon bantlarını çizer
function getGeologicalPeriodAtYear(year) {
  const list = window.GEOLOGICAL_PERIODS;
  if (!Array.isArray(list)) return null;
  for (const gp of list) {
    if (year >= gp.startYear && year <= gp.endYear) {
      if (Array.isArray(gp.subAges)) {
        for (const sub of gp.subAges) {
          if (year >= sub.startYear && year <= sub.endYear) return { epoch: gp, sub };
        }
      }
      return { epoch: gp, sub: null };
    }
  }
  return null;
}

function formatCompactGeoYear(y) {
  const lang = getLang();
  const abs = Math.abs(Math.round(y));
  const loc = getLocaleCode();
  if (y >= 2026) return t("present");
  if (y < 0) {
    if (abs >= 1000000) {
      const m = (abs / 1000000).toLocaleString(loc, { maximumFractionDigits: 2 });
      return lang === "ru" ? `${m} млн до н.э.` : (lang === "en" ? `${m} Ma BC` : `MÖ ${m}M`);
    }
    if (abs >= 10000) {
      const k = (abs / 1000).toLocaleString(loc, { maximumFractionDigits: 1 });
      return lang === "ru" ? `${k} тыс. до н.э.` : (lang === "en" ? `${k}k BC` : `MÖ ${k}B`);
    }
  }
  return formatYearLabel(y);
}

function drawGeologicalPeriods(visibleIntervals) {
  if (state.civFocusId || state.isolatedEventId) return;
  if (!state.showPrehistory && state.filterCategory !== "tarih_oncesi") return;
  const periods = window.GEOLOGICAL_PERIODS;
  if (!Array.isArray(periods) || !periods.length) return;
  if (!visibleIntervals.length) return;

  const k = PX_PER_CM * state.cam.zoom;
  const rowSpacingPx = state.geom.R * 2 * k;
  const bandW = Math.max(16, Math.min(54, rowSpacingPx * 0.54));
  const halfBand = bandW / 2;
  const lang = getLang();
  const visMinS = Math.min(...visibleIntervals.map(v => v.s0));
  const visMaxS = Math.max(...visibleIntervals.map(v => v.s1));
  const isHistoricDeepZoom = (k > 0.35) && state.showCivs && state.filterCategory !== "tarih_oncesi";

  // Holosen'de yakın zoomdayken ICS alt çağlarını (Grönlandiyen, Kuzeygrippiyen, Megalayen) çiz
  const drawList = [];
  for (const gp of periods) {
    if (gp.id === "geo-holocene" && Array.isArray(gp.subAges) && (yearToArcCm(gp.endYear) - yearToArcCm(gp.startYear)) * k >= 320) {
      for (const sub of gp.subAges) {
        drawList.push({
          id: sub.id,
          startYear: sub.startYear,
          endYear: sub.endYear,
          color: sub.color || gp.color,
          icon: gp.icon || "🌿",
          title: sub.title,
          isHolocene: true
        });
      }
    } else {
      drawList.push({
        id: gp.id,
        startYear: gp.startYear,
        endYear: gp.endYear,
        color: gp.color,
        icon: gp.icon || "",
        title: gp.title,
        isHolocene: gp.id === "geo-holocene"
      });
    }
  }

  for (const p of drawList) {
    const s0 = Math.max(0, yearToArcCm(p.startYear));
    const s1 = Math.min(state.geom.totalCm, yearToArcCm(p.endYear));
    if (s1 <= s0 || s1 < visMinS - 20 || s0 > visMaxS + 20) continue;
    const col = p.color || "#64748b";
    const fillAlpha = (p.isHolocene && isHistoricDeepZoom)
      ? (theme.isLight ? 0.055 : 0.085)
      : (theme.isLight ? 0.14 : 0.21);
    const edgeAlpha = (p.isHolocene && isHistoricDeepZoom) ? 0.45 : 0.80;

    ctx.save();
    for (const iv of visibleIntervals) {
      const a = Math.max(s0, iv.s0 - 8);
      const b = Math.min(s1, iv.s1 + 8);
      if (b <= a) continue;

      // 1) Geniş saydam jeolojik dönem fon bandı
      ctx.beginPath();
      drawRibbonSubpath(a, b, 0, 10);
      ctx.lineCap = "butt";
      ctx.lineJoin = "round";
      ctx.lineWidth = bandW;
      ctx.strokeStyle = col;
      ctx.globalAlpha = fillAlpha;
      ctx.stroke();

      // 2) Üst ince jeolojik sınır kılavuz çizgisi
      ctx.beginPath();
      drawRibbonSubpath(a, b, -halfBand, 10);
      ctx.lineWidth = Math.max(1.8, Math.min(3.2, bandW * 0.07));
      ctx.strokeStyle = col;
      ctx.globalAlpha = edgeAlpha;
      ctx.stroke();
    }

    // 3) Dönem başlangıç sınır çizgisi (ICS geçiş çizgisi)
    if (s0 > 1 && s0 >= visMinS - 5 && s0 <= visMaxS + 5) {
      const pe = evalCurveAtCm(state.geom, s0);
      const tickHalf = halfBand + 4;
      const spA = worldToScreen(pe.x + pe.ty * (-tickHalf / k), pe.y - pe.tx * (-tickHalf / k));
      const spB = worldToScreen(pe.x + pe.ty * (tickHalf / k), pe.y - pe.tx * (tickHalf / k));
      ctx.beginPath();
      ctx.setLineDash([4, 3]);
      ctx.moveTo(spA.x, spA.y);
      ctx.lineTo(spB.x, spB.y);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.78;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 4) Görünür düz satırlarda jeolojik dönem etiket rozeti
    const titleStr = (p.title && typeof p.title === "object") ? (p.title[lang] || p.title.tr || "") : String(p.title || "");
    const fullLbl = `${p.icon ? p.icon + " " : ""}${titleStr} (${formatCompactGeoYear(p.startYear)}–${formatCompactGeoYear(p.endYear)})`;
    const shortName = `${p.icon ? p.icon + " " : ""}${titleStr}`;

    for (const iv of visibleIntervals) {
      if (iv.seg.kind !== "straight") continue;
      const a = Math.max(s0, iv.s0);
      const b = Math.min(s1, iv.s1);
      const segPx = (b - a) * k;
      if (segPx < 54) continue;
      const midS = (a + b) / 2;
      const pt = evalCurveAtCm(state.geom, midS);
      const lblOff = -(halfBand + 11);
      const sp = worldToScreen(pt.x + pt.ty * (lblOff / k), pt.y - pt.tx * (lblOff / k));
      if (sp.x < 20 || sp.x > canvasW - 20 || sp.y < 14 || sp.y > canvasH - 14) continue;

      ctx.font = "700 10.5px system-ui, -apple-system, sans-serif";
      const pickLbl = segPx >= 190 ? fullLbl : shortName;
      const maxChars = Math.max(10, Math.floor((segPx - 14) / 6.2));
      const drawnLbl = pickLbl.length > maxChars ? pickLbl.slice(0, maxChars - 1) + "…" : pickLbl;
      const tw = ctx.measureText(drawnLbl).width;
      const bw = tw + 12, bh = 17;
      const bx = Math.max(6, Math.min(canvasW - bw - 6, sp.x - bw / 2));
      const by = Math.max(6, Math.min(canvasH - bh - 6, sp.y - bh / 2));

      roundRect(ctx, bx, by, bw, bh, 5);
      ctx.fillStyle = theme.card;
      ctx.globalAlpha = (p.isHolocene && isHistoricDeepZoom) ? 0.72 : 0.90;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = col;
      ctx.globalAlpha = (p.isHolocene && isHistoricDeepZoom) ? 0.60 : 0.88;
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.globalAlpha = (p.isHolocene && isHistoricDeepZoom) ? 0.82 : 1;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(drawnLbl, bx + bw / 2, by + bh / 2 + 0.5);
    }
    ctx.restore();
  }
}

// Vektörel altın yıldız önemli olay sembolü (⭐)
function drawMilestoneEmblem(x, y, r, isFocus) {
  ctx.save();
  ctx.translate(x, y);
  if (isFocus) {
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
    ctx.fillStyle = MILESTONE_COLOR.bright;
    ctx.globalAlpha = 0.25;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = MILESTONE_COLOR.bright;
    ctx.globalAlpha = 0.7;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = isFocus ? MILESTONE_COLOR.bright : MILESTONE_COLOR.main;
  ctx.fill();
  ctx.lineWidth = isFocus ? 2.1 : 1.5;
  ctx.strokeStyle = theme.card;
  ctx.stroke();

  // 5 köşeli yıldız
  const outerR = r * 0.62, innerR = r * 0.28;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? outerR : innerR;
    const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = "#fffbeb";
  ctx.fill();
  ctx.restore();
}

// Medeniyet iç doğrusundaki önemli olayları (⭐) çizer
function drawMilestones(visibleIntervals) {
  if (!state.civFocusId || !state.civFocusData || !state.civFocusLayers.milestones) return;
  const k = PX_PER_CM * state.cam.zoom;
  const visMinS = visibleIntervals.length ? Math.min(...visibleIntervals.map(v => v.s0)) : 0;
  const visMaxS = visibleIntervals.length ? Math.max(...visibleIntervals.map(v => v.s1)) : state.geom.totalCm;
  const items = state.civFocusData.events.filter(ev => isMilestoneRecord(ev));
  const ordered = [...items].sort((a, b) => {
    const aHi = (a.id === state.selectedEventId || a.id === state.hoveredEventId) ? 1 : 0;
    const bHi = (b.id === state.selectedEventId || b.id === state.hoveredEventId) ? 1 : 0;
    return aHi - bHi;
  });
  for (const ev of ordered) {
    const s0 = yearToArcCm(dateToDecimalYear(ev.year, ev.month, ev.day));
    if (s0 < visMinS - 8 || s0 > visMaxS + 8) continue;
    const pt = evalCurveAtCm(state.geom, s0);
    const offsetPx = getMilestoneLaneOffsetPx(ev);
    const spSpine = worldToScreen(pt.x, pt.y);
    const sp = worldToScreen(pt.x + pt.ty * (offsetPx / k), pt.y - pt.tx * (offsetPx / k));
    if (sp.x < -28 || sp.x > canvasW + 28 || sp.y < -28 || sp.y > canvasH + 28) continue;
    const isFocus = ev.id === state.selectedEventId || ev.id === state.hoveredEventId;
    if (Math.abs(offsetPx) > 1.5) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(spSpine.x, spSpine.y);
      ctx.lineTo(sp.x, sp.y);
      ctx.strokeStyle = MILESTONE_COLOR.bright;
      ctx.lineWidth = isFocus ? 1.8 : 1.1;
      ctx.globalAlpha = isFocus ? 0.9 : 0.5;
      ctx.stroke();
      ctx.restore();
    }
    const rad = isFocus ? 11.5 : 8.8;
    drawMilestoneEmblem(sp.x, sp.y, rad, isFocus);
    state.hitTargets.push({ id: ev.id, box: null, dotX: sp.x, dotY: sp.y, dotR: rad + 5 });
  }
}

// Vektörel devrim / halk mücadelesi meşale-yıldız sembolü (✊)
function drawUprisingEmblem(x, y, r, isFocus) {
  ctx.save();
  ctx.translate(x, y);
  if (isFocus) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
    ctx.fillStyle = UPRISING_COLOR.bright;
    ctx.globalAlpha = 0.25;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = UPRISING_COLOR.bright;
    ctx.globalAlpha = 0.65;
    ctx.stroke();
    ctx.restore();
  }
  // Kontrastlı altıgen/elmas devrim rozeti
  const rad = r * 1.05;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = isFocus ? UPRISING_COLOR.bright : UPRISING_COLOR.main;
  ctx.fill();
  ctx.lineWidth = isFocus ? 2.2 : 1.6;
  ctx.strokeStyle = theme.card;
  ctx.stroke();

  // İçinde parlak 5 köşeli özgürlük yıldızı
  const outerR = r * 0.56, innerR = r * 0.24;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? outerR : innerR;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.restore();
}

// Sürece yayılan savaş ve isyanlarda şeridin tam merkezindeki tek sembol noktasını belirler
function getSpanCenterArc(s0, s1, visMinS, visMaxS) {
  const trueMid = (s0 + s1) / 2;
  if (trueMid >= visMinS && trueMid <= visMaxS) return trueMid;
  return Math.max(s0, Math.min(s1, (Math.max(s0, visMinS) + Math.min(s1, visMaxS)) / 2));
}

// İsyan, devrim ve halk mücadelelerini tarih doğrusu üzerinde çizer
function drawUprisings(visibleIntervals) {
  let ups;
  if (state.civFocusId) {
    if (!state.civFocusData || !state.civFocusLayers.uprisings) return;
    ups = state.civFocusData.events.filter(ev => isUprisingRecord(ev) && isUprisingGroupEnabled(ev));
  } else if (state.isolatedEventId) {
    const iso = state.events.find(e => e.id === state.isolatedEventId);
    if (!iso || !isUprisingRecord(iso)) return;
    ups = [iso];
  } else {
    if (isRegionFilterActive() || state.filterCategory === "medeniyetler") return;
    if (state.filterCategory === "savas" || state.filterCategory === "eser" || state.filterCategory === "din" || state.filterCategory === "tarih_oncesi") return;
    if (!state.showUprisings && state.filterCategory !== "isyan") return;
    ups = state.events.filter(ev => isUprisingRecord(ev) && isUprisingGroupEnabled(ev));
  }

  const k = PX_PER_CM * state.cam.zoom;
  const visMinS = visibleIntervals.length ? Math.min(...visibleIntervals.map(v => v.s0)) : 0;
  const visMaxS = visibleIntervals.length ? Math.max(...visibleIntervals.map(v => v.s1)) : state.geom.totalCm;

  const ordered = [...ups].sort((a, b) => {
    const aHi = (a.id === state.selectedEventId || a.id === state.hoveredEventId) ? 1 : 0;
    const bHi = (b.id === state.selectedEventId || b.id === state.hoveredEventId) ? 1 : 0;
    if (aHi !== bHi) return aHi - bHi;
    return (isOngoingUprising(a) ? 0 : 1) - (isOngoingUprising(b) ? 0 : 1);
  });

  for (const ev of ordered) {
    const isFocus = ev.id === state.selectedEventId || ev.id === state.hoveredEventId;
    const s0 = yearToArcCm(dateToDecimalYear(ev.year, ev.month, ev.day));
    const offsetPx = getUprisingLaneOffsetPx(ev);

    if (isOngoingUprising(ev)) {
      const s1 = yearToArcCm(dateToDecimalYear(ev.endYear, ev.endMonth, ev.endDay));
      if (s1 < visMinS - 10 || s0 > visMaxS + 10) continue;

      ctx.save();
      ctx.beginPath();
      drawRibbonSubpath(Math.max(s0, visMinS - 30), Math.min(s1, visMaxS + 30), offsetPx, 8);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.lineWidth = isFocus ? 10 : 6.5;
      ctx.strokeStyle = UPRISING_COLOR.bright;
      ctx.globalAlpha = isFocus ? 0.34 : 0.20;
      ctx.stroke();

      ctx.setLineDash([7, 4]);
      ctx.lineWidth = isFocus ? 3.8 : 2.6;
      ctx.strokeStyle = isFocus ? UPRISING_COLOR.bright : UPRISING_COLOR.main;
      ctx.globalAlpha = isFocus ? 1 : 0.92;
      ctx.stroke();
      ctx.setLineDash([]);

      // Başlangıç ve bitiş uçlarında küçük zarif sınır noktaları
      for (const sCap of [s0, s1]) {
        const ptCap = evalCurveAtCm(state.geom, sCap);
        const spCap = worldToScreen(ptCap.x + ptCap.ty * (offsetPx / k), ptCap.y - ptCap.tx * (offsetPx / k));
        if (spCap.x >= -20 && spCap.x <= canvasW + 20 && spCap.y >= -20 && spCap.y <= canvasH + 20) {
          ctx.beginPath();
          ctx.arc(spCap.x, spCap.y, isFocus ? 4.2 : 3.0, 0, Math.PI * 2);
          ctx.fillStyle = theme.card;
          ctx.globalAlpha = 1;
          ctx.fill();
          ctx.lineWidth = 1.8;
          ctx.strokeStyle = UPRISING_COLOR.bright;
          ctx.stroke();
        }
      }

      // Sürece yayılan isyanın merkezinde TEK bir yıldız sembolü
      const sMid = getSpanCenterArc(s0, s1, visMinS, visMaxS);
      const midPt = evalCurveAtCm(state.geom, sMid);
      const spMid = worldToScreen(midPt.x + midPt.ty * (offsetPx / k), midPt.y - midPt.tx * (offsetPx / k));
      if (spMid.x >= -28 && spMid.x <= canvasW + 28 && spMid.y >= -28 && spMid.y <= canvasH + 28) {
        const rad = isFocus ? 11.5 : (state.cam.zoom < 0.01 ? 6.5 : 8.6);
        ctx.globalAlpha = 1;
        drawUprisingEmblem(spMid.x, spMid.y, rad, isFocus);
        state.hitTargets.push({ id: ev.id, box: null, dotX: spMid.x, dotY: spMid.y, dotR: rad + 5 });
      }

      const visS0 = Math.max(s0, visMinS), visS1 = Math.min(s1, visMaxS);
      const visLenPx = (visS1 - visS0) * k;
      if (visLenPx >= 115 && midPt.kind === "straight") {
        if (spMid.x >= 50 && spMid.x <= canvasW - 50 && spMid.y >= 36 && spMid.y <= canvasH - 24) {
          const label = `✊ ${ev.title} (${formatYearLabel(ev.year)}–${formatYearLabel(ev.endYear)})`;
          ctx.font = isFocus ? "700 12px system-ui, -apple-system, sans-serif" : "600 12px system-ui, -apple-system, sans-serif";
          const maxChars = Math.max(10, Math.floor((visLenPx - 54) / 7));
          const shortLbl = label.length > maxChars ? label.slice(0, maxChars - 1) + "…" : label;
          const tw = ctx.measureText(shortLbl).width;
          const totalW = tw + (ev.wiki ? 38 : 0);
          const leftX = spMid.x - totalW / 2;
          ctx.fillStyle = theme.card;
          ctx.globalAlpha = 0.90;
          ctx.fillRect(leftX - 5, spMid.y - 31.5, totalW + 10, 17);
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillStyle = isFocus ? UPRISING_COLOR.main : theme.fg;
          ctx.globalAlpha = 1;
          ctx.fillText(shortLbl, leftX, spMid.y - 23);
          if (ev.wiki) drawWikiPill(leftX + tw + 5, spMid.y - 31, ev);
        }
      }
      ctx.restore();
    } else {
      if (s0 < visMinS - 8 || s0 > visMaxS + 8) continue;
      const pt = evalCurveAtCm(state.geom, s0);
      const spSpine = worldToScreen(pt.x, pt.y);
      const sp = worldToScreen(pt.x + pt.ty * (offsetPx / k), pt.y - pt.tx * (offsetPx / k));
      if (sp.x < -28 || sp.x > canvasW + 28 || sp.y < -28 || sp.y > canvasH + 28) continue;

      if (Math.abs(offsetPx) > 1.5) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(spSpine.x, spSpine.y);
        ctx.lineTo(sp.x, sp.y);
        ctx.strokeStyle = UPRISING_COLOR.bright;
        ctx.lineWidth = isFocus ? 1.8 : 1.0;
        ctx.globalAlpha = isFocus ? 0.9 : 0.45;
        ctx.stroke();
        ctx.restore();
      }
      const rad = isFocus ? 11.5 : (state.cam.zoom < 0.01 ? 6.5 : 8.6);
      drawUprisingEmblem(sp.x, sp.y, rad, isFocus);
      state.hitTargets.push({ id: ev.id, box: null, dotX: sp.x, dotY: sp.y, dotR: rad + 5 });
    }
  }
}

// Her din / inanç geleneğinin kendi geleneksel vektörel sembolünü çizer (☪ ✝ ✡ ☸ ॐ ☯ ☬ ⛩ ☥ ✴ ☀)
function drawReligionEmblem(x, y, r, symType, colHex, isFocus) {
  const col = colHex || RELIGION_DEFAULT_COLOR;
  ctx.save();
  ctx.translate(x, y);

  if (isFocus) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.56, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.24;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.70;
    ctx.stroke();
    ctx.restore();
  }

  // Temiz kontrastlı dairesel madalyon zemini
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.08, 0, Math.PI * 2);
  ctx.fillStyle = theme.card;
  ctx.fill();
  ctx.lineWidth = isFocus ? 2.3 : 1.7;
  ctx.strokeStyle = col;
  ctx.stroke();

  ctx.fillStyle = col;
  ctx.strokeStyle = col;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const s = r * 0.72;
  if (symType === "crescent") {
    // Hilal ve 5 köşeli yıldız (☪)
    ctx.beginPath();
    ctx.arc(-s * 0.14, 0, s * 0.74, 0.35 * Math.PI, 1.65 * Math.PI, false);
    ctx.arc(s * 0.14, 0, s * 0.56, 1.55 * Math.PI, 0.45 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
    // Küçük 5 köşeli yıldız
    const sx = s * 0.42, sy = 0, srOut = s * 0.30, srIn = s * 0.12;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? srOut : srIn;
      const px = sx + Math.cos(ang) * rr, py = sy + Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (symType === "cross") {
    // Latin Haçı (✝)
    ctx.lineWidth = Math.max(1.8, r * 0.22);
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.84);
    ctx.lineTo(0, s * 0.86);
    ctx.moveTo(-s * 0.56, -s * 0.24);
    ctx.lineTo(s * 0.56, -s * 0.24);
    ctx.stroke();
  } else if (symType === "star_david") {
    // Davut Yıldızı (✡) — iç içe iki eşkenar üçgen
    ctx.lineWidth = Math.max(1.3, r * 0.14);
    for (const rot of [-Math.PI / 2, Math.PI / 2]) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = rot + (i * 2 * Math.PI) / 3;
        const px = Math.cos(a) * s * 0.86, py = Math.sin(a) * s * 0.86;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
  } else if (symType === "dharmachakra") {
    // 8 Kollu Dharma Çarkı (☸)
    ctx.lineWidth = Math.max(1.2, r * 0.14);
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.66, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.20, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.20, Math.sin(a) * s * 0.20);
      ctx.lineTo(Math.cos(a) * s * 0.90, Math.sin(a) * s * 0.90);
      ctx.stroke();
    }
  } else if (symType === "om") {
    // Kutsal 8 Yapraklı Hindu Lotus & Bindi Çarkı (ॐ)
    ctx.lineWidth = Math.max(1.1, r * 0.12);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.22);
      ctx.quadraticCurveTo(s * 0.28, -s * 0.56, 0, -s * 0.90);
      ctx.quadraticCurveTo(-s * 0.28, -s * 0.56, 0, -s * 0.22);
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = theme.card;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.12, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  } else if (symType === "yinyang") {
    // Yin-Yang (☯)
    const yr = s * 0.86;
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, yr, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, yr, -Math.PI / 2, Math.PI / 2, false);
    ctx.arc(0, yr / 2, yr / 2, Math.PI / 2, -Math.PI / 2, false);
    ctx.arc(0, -yr / 2, yr / 2, Math.PI / 2, -Math.PI / 2, true);
    ctx.closePath();
    ctx.fill();
    // Karşıt noktalar
    ctx.fillStyle = theme.card;
    ctx.beginPath(); ctx.arc(0, -yr / 2, yr * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(0, yr / 2, yr * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.lineWidth = Math.max(1.0, r * 0.11);
    ctx.beginPath(); ctx.arc(0, 0, yr, 0, Math.PI * 2); ctx.stroke();
  } else if (symType === "faravahar") {
    // Zerdüştlük / Maniheizm: Işık & Kutsal Güneş-Ateş Kursu
    ctx.lineWidth = Math.max(1.2, r * 0.13);
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.34, 0, Math.PI * 2);
    ctx.fill();
    // Kanatlar ve ışık ışınları
    ctx.beginPath();
    ctx.moveTo(-s * 0.92, -s * 0.14); ctx.lineTo(-s * 0.36, 0); ctx.lineTo(-s * 0.84, s * 0.22);
    ctx.moveTo(s * 0.92, -s * 0.14); ctx.lineTo(s * 0.36, 0); ctx.lineTo(s * 0.84, s * 0.22);
    ctx.moveTo(0, -s * 0.92); ctx.lineTo(0, -s * 0.44);
    ctx.moveTo(-s * 0.36, -s * 0.76); ctx.lineTo(-s * 0.20, -s * 0.42);
    ctx.moveTo(s * 0.36, -s * 0.76); ctx.lineTo(s * 0.20, -s * 0.42);
    ctx.moveTo(0, s * 0.44); ctx.lineTo(0, s * 0.84);
    ctx.stroke();
  } else if (symType === "khanda") {
    // Sihizm Khanda (☬)
    ctx.lineWidth = Math.max(1.3, r * 0.14);
    ctx.beginPath(); ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.90); ctx.lineTo(0, s * 0.88); ctx.stroke();
    ctx.beginPath(); ctx.arc(-s * 0.12, 0, s * 0.72, 0.68 * Math.PI, 1.32 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.12, 0, s * 0.72, -0.32 * Math.PI, 0.32 * Math.PI); ctx.stroke();
  } else if (symType === "torii") {
    // Şinto Torii Kapısı (⛩)
    ctx.lineWidth = Math.max(1.5, r * 0.17);
    ctx.beginPath();
    ctx.moveTo(-s * 0.88, -s * 0.56);
    ctx.quadraticCurveTo(0, -s * 0.34, s * 0.88, -s * 0.56);
    ctx.moveTo(-s * 0.68, -s * 0.18); ctx.lineTo(s * 0.68, -s * 0.18);
    ctx.moveTo(-s * 0.46, -s * 0.44); ctx.lineTo(-s * 0.52, s * 0.78);
    ctx.moveTo(s * 0.46, -s * 0.44); ctx.lineTo(s * 0.52, s * 0.78);
    ctx.stroke();
  } else if (symType === "ankh") {
    // Antik Mısır / Kadim İnançlar: Ankh (☥)
    ctx.lineWidth = Math.max(1.5, r * 0.17);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.44, s * 0.30, s * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.06); ctx.lineTo(0, s * 0.84);
    ctx.moveTo(-s * 0.50, s * 0.14); ctx.lineTo(s * 0.50, s * 0.14);
    ctx.stroke();
  } else if (symType === "jain") {
    // Cayinizm Ahimsa Çarkı & Sembolü
    ctx.lineWidth = Math.max(1.3, r * 0.14);
    ctx.beginPath(); ctx.arc(0, s * 0.14, s * 0.46, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, s * 0.14, s * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -s * 0.58, s * 0.36, 0.15 * Math.PI, 0.85 * Math.PI, false);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -s * 0.66, s * 0.13, 0, Math.PI * 2); ctx.fill();
  } else if (symType === "bahai") {
    // Bahâîlik 9 Köşeli Yıldız (✴)
    ctx.beginPath();
    for (let i = 0; i < 18; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 9;
      const rr = i % 2 === 0 ? s * 0.90 : s * 0.38;
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else {
    // Varsayılan 8 köşeli yıldız
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 8;
      const rr = i % 2 === 0 ? s * 0.86 : s * 0.36;
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Dinler, peygamberler ve dinsel hareketleri kendi geleneksel sembolleriyle tarih doğrusu üzerinde çizer
function drawReligions(visibleIntervals) {
  let rels;
  if (state.civFocusId) {
    if (!state.civFocusData || !state.civFocusLayers.religions) return;
    rels = state.civFocusData.events.filter(ev => isReligionRecord(ev));
  } else if (state.isolatedEventId) {
    const iso = state.events.find(e => e.id === state.isolatedEventId);
    if (!iso || !isReligionRecord(iso)) return;
    rels = [iso];
  } else {
    if (isRegionFilterActive() || state.filterCategory === "medeniyetler") return;
    if (state.filterCategory === "savas" || state.filterCategory === "eser" || state.filterCategory === "isyan" || state.filterCategory === "tarih_oncesi") return;
    if (!state.showReligions && state.filterCategory !== "din") return;
    rels = state.events.filter(ev => isReligionRecord(ev));
  }

  const k = PX_PER_CM * state.cam.zoom;
  const visMinS = visibleIntervals.length ? Math.min(...visibleIntervals.map(v => v.s0)) : 0;
  const visMaxS = visibleIntervals.length ? Math.max(...visibleIntervals.map(v => v.s1)) : state.geom.totalCm;

  const ordered = [...rels].sort((a, b) => {
    const aHi = (a.id === state.selectedEventId || a.id === state.hoveredEventId) ? 1 : 0;
    const bHi = (b.id === state.selectedEventId || b.id === state.hoveredEventId) ? 1 : 0;
    if (aHi !== bHi) return aHi - bHi;
    return (isOngoingReligion(a) ? 0 : 1) - (isOngoingReligion(b) ? 0 : 1);
  });

  for (const ev of ordered) {
    const isFocus = ev.id === state.selectedEventId || ev.id === state.hoveredEventId;
    const col = getReligionColor(ev);
    const symChar = getReligionSymbolChar(ev);
    const s0 = yearToArcCm(dateToDecimalYear(ev.year, ev.month, ev.day));
    const offsetPx = getReligionLaneOffsetPx(ev);

    if (isOngoingReligion(ev)) {
      const s1 = yearToArcCm(dateToDecimalYear(ev.endYear, ev.endMonth, ev.endDay));
      if (s1 < visMinS - 10 || s0 > visMaxS + 10) continue;

      ctx.save();
      ctx.beginPath();
      drawRibbonSubpath(Math.max(s0, visMinS - 30), Math.min(s1, visMaxS + 30), offsetPx, 8);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.lineWidth = isFocus ? 10 : 6.5;
      ctx.strokeStyle = col;
      ctx.globalAlpha = isFocus ? 0.30 : 0.18;
      ctx.stroke();

      ctx.setLineDash([4, 4]);
      ctx.lineWidth = isFocus ? 3.8 : 2.6;
      ctx.strokeStyle = col;
      ctx.globalAlpha = isFocus ? 1 : 0.90;
      ctx.stroke();
      ctx.setLineDash([]);

      for (const sCap of [s0, s1]) {
        const ptCap = evalCurveAtCm(state.geom, sCap);
        const spCap = worldToScreen(ptCap.x + ptCap.ty * (offsetPx / k), ptCap.y - ptCap.tx * (offsetPx / k));
        if (spCap.x >= -20 && spCap.x <= canvasW + 20 && spCap.y >= -20 && spCap.y <= canvasH + 20) {
          ctx.beginPath();
          ctx.arc(spCap.x, spCap.y, isFocus ? 4.2 : 3.0, 0, Math.PI * 2);
          ctx.fillStyle = theme.card;
          ctx.globalAlpha = 1;
          ctx.fill();
          ctx.lineWidth = 1.8;
          ctx.strokeStyle = col;
          ctx.stroke();
        }
      }

      // Sürece yayılan dinsel hareketin merkezinde TEK bir din sembolü
      const sMid = getSpanCenterArc(s0, s1, visMinS, visMaxS);
      const midPt = evalCurveAtCm(state.geom, sMid);
      const spMid = worldToScreen(midPt.x + midPt.ty * (offsetPx / k), midPt.y - midPt.tx * (offsetPx / k));
      if (spMid.x >= -28 && spMid.x <= canvasW + 28 && spMid.y >= -28 && spMid.y <= canvasH + 28) {
        const rad = isFocus ? 13 : (state.cam.zoom < 0.01 ? 8 : 10.5);
        ctx.globalAlpha = 1;
        drawReligionEmblem(spMid.x, spMid.y, rad, ev.religionSymbol, col, isFocus);
        state.hitTargets.push({ id: ev.id, box: null, dotX: spMid.x, dotY: spMid.y, dotR: rad + 5 });
      }

      const visS0 = Math.max(s0, visMinS), visS1 = Math.min(s1, visMaxS);
      const visLenPx = (visS1 - visS0) * k;
      if (visLenPx >= 115 && midPt.kind === "straight") {
        if (spMid.x >= 50 && spMid.x <= canvasW - 50 && spMid.y >= 38 && spMid.y <= canvasH - 24) {
          const label = `${symChar} ${getLocalizedTitle(ev)} (${formatYearLabel(ev.year)}–${ev.status === "ongoing" ? t("present") : formatYearLabel(ev.endYear)})`;
          ctx.font = isFocus ? "700 12px system-ui, -apple-system, sans-serif" : "600 12px system-ui, -apple-system, sans-serif";
          const maxChars = Math.max(10, Math.floor((visLenPx - 54) / 7));
          const shortLbl = label.length > maxChars ? label.slice(0, maxChars - 1) + "…" : label;
          const tw = ctx.measureText(shortLbl).width;
          const totalW = tw + (ev.wiki ? 38 : 0);
          const leftX = spMid.x - totalW / 2;
          ctx.fillStyle = theme.card;
          ctx.globalAlpha = 0.90;
          ctx.fillRect(leftX - 5, spMid.y - 32.5, totalW + 10, 17);
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillStyle = isFocus ? col : theme.fg;
          ctx.globalAlpha = 1;
          ctx.fillText(shortLbl, leftX, spMid.y - 24);
          if (ev.wiki) drawWikiPill(leftX + tw + 5, spMid.y - 32, ev);
        }
      }
      ctx.restore();
    } else {
      if (s0 < visMinS - 8 || s0 > visMaxS + 8) continue;
      const pt = evalCurveAtCm(state.geom, s0);
      const spSpine = worldToScreen(pt.x, pt.y);
      const sp = worldToScreen(pt.x + pt.ty * (offsetPx / k), pt.y - pt.tx * (offsetPx / k));
      if (sp.x < -28 || sp.x > canvasW + 28 || sp.y < -28 || sp.y > canvasH + 28) continue;

      if (Math.abs(offsetPx) > 1.5) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(spSpine.x, spSpine.y);
        ctx.lineTo(sp.x, sp.y);
        ctx.strokeStyle = col;
        ctx.lineWidth = isFocus ? 1.8 : 1.0;
        ctx.globalAlpha = isFocus ? 0.9 : 0.45;
        ctx.stroke();
        ctx.restore();
      }
      const rad = isFocus ? 13 : (state.cam.zoom < 0.01 ? 8 : 10.5);
      drawReligionEmblem(sp.x, sp.y, rad, ev.religionSymbol, col, isFocus);
      state.hitTargets.push({ id: ev.id, box: null, dotX: sp.x, dotY: sp.y, dotR: rad + 5 });
    }
  }
}

// Tarih öncesi (Fosil, Mağara Sanatı, Büyük Göç, Neandertal/Denisova Karşılaşması) vektörel sembolleri
function drawPrehistoryEmblem(x, y, r, pType, colHex, isFocus) {
  const col = colHex || PREHISTORY_DEFAULT_COLOR;
  ctx.save();
  ctx.translate(x, y);

  if (isFocus) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.56, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.24;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.70;
    ctx.stroke();
    ctx.restore();
  }

  // Yuvarlatılmış kaya/madalyon zemini
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.08, 0, Math.PI * 2);
  ctx.fillStyle = theme.card;
  ctx.fill();
  ctx.lineWidth = isFocus ? 2.3 : 1.7;
  ctx.strokeStyle = col;
  ctx.stroke();

  ctx.fillStyle = col;
  ctx.strokeStyle = col;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const s = r * 0.72;

  if (pType === "fossil") {
    // Kafatası / fosil silüeti
    ctx.beginPath();
    ctx.arc(0, -s * 0.14, s * 0.62, Math.PI * 0.85, Math.PI * 2.15, false);
    ctx.lineTo(s * 0.34, s * 0.66);
    ctx.lineTo(-s * 0.34, s * 0.66);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = theme.card;
    ctx.beginPath(); ctx.arc(-s * 0.24, -s * 0.06, s * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.24, -s * 0.06, s * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, s * 0.24, s * 0.09, 0, Math.PI * 2); ctx.fill();
  } else if (pType === "art") {
    // Aşı boyalı mağara el izi / kaya sanatı motifi
    ctx.lineWidth = Math.max(1.3, r * 0.16);
    ctx.beginPath();
    ctx.arc(0, s * 0.26, s * 0.38, 0, Math.PI * 2);
    ctx.fill();
    // 5 parmak ışını
    const fingers = [
      [-0.62, -0.02, -0.32, 0.20],
      [-0.44, -0.68, -0.22, 0.04],
      [-0.10, -0.86, -0.05, -0.04],
      [0.26, -0.78, 0.14, -0.02],
      [0.56, -0.46, 0.30, 0.12]
    ];
    for (const [x1, y1, x2, y2] of fingers) {
      ctx.beginPath();
      ctx.moveTo(x1 * s, y1 * s);
      ctx.lineTo(x2 * s, y2 * s);
      ctx.stroke();
    }
  } else if (pType === "migration") {
    // Büyük göç dalga-ok pusula motifi
    ctx.lineWidth = Math.max(1.5, r * 0.18);
    ctx.beginPath();
    ctx.moveTo(-s * 0.72, s * 0.36);
    ctx.quadraticCurveTo(-s * 0.10, -s * 0.20, s * 0.68, -s * 0.36);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.22, -s * 0.60);
    ctx.lineTo(s * 0.74, -s * 0.38);
    ctx.lineTo(s * 0.38, s * 0.06);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-s * 0.54, s * 0.36, s * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // encounter: İki insan türünün (Neandertal / Denisova / Sapiens) kesişen DNA halkaları
    ctx.lineWidth = Math.max(1.5, r * 0.17);
    ctx.beginPath(); ctx.arc(-s * 0.30, 0, s * 0.48, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.30, 0, s * 0.48, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.16, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Tarih öncesi (ilk Homo sapiens fosilleri, mağara sanatı, Neandertal/Denisova karşılaşmaları, büyük göçler)
function drawPrehistory(visibleIntervals) {
  if (state.civFocusId) return;
  if (state.isolatedEventId) {
    const iso = state.events.find(e => e.id === state.isolatedEventId);
    if (!iso || !isPrehistoryRecord(iso)) return;
  } else {
    if (isRegionFilterActive() || state.filterCategory === "medeniyetler") return;
    if (state.filterCategory === "savas" || state.filterCategory === "eser" || state.filterCategory === "isyan" || state.filterCategory === "din") return;
    if (!state.showPrehistory && state.filterCategory !== "tarih_oncesi") return;
  }

  const k = PX_PER_CM * state.cam.zoom;
  const visMinS = visibleIntervals.length ? Math.min(...visibleIntervals.map(v => v.s0)) : 0;
  const visMaxS = visibleIntervals.length ? Math.max(...visibleIntervals.map(v => v.s1)) : state.geom.totalCm;

  const pres = state.isolatedEventId
    ? state.events.filter(ev => ev.id === state.isolatedEventId)
    : state.events.filter(ev => isPrehistoryRecord(ev));

  const ordered = [...pres].sort((a, b) => {
    const aHi = (a.id === state.selectedEventId || a.id === state.hoveredEventId) ? 1 : 0;
    const bHi = (b.id === state.selectedEventId || b.id === state.hoveredEventId) ? 1 : 0;
    if (aHi !== bHi) return aHi - bHi;
    return (isOngoingPrehistory(a) ? 0 : 1) - (isOngoingPrehistory(b) ? 0 : 1);
  });

  for (const ev of ordered) {
    const isFocus = ev.id === state.selectedEventId || ev.id === state.hoveredEventId;
    const col = getPrehistoryColor(ev);
    const symChar = getPrehistorySymbolChar(ev);
    const s0 = yearToArcCm(dateToDecimalYear(ev.year, ev.month, ev.day));
    const offsetPx = getPrehistoryLaneOffsetPx(ev);

    if (isOngoingPrehistory(ev)) {
      const s1 = yearToArcCm(dateToDecimalYear(ev.endYear, ev.endMonth, ev.endDay));
      if (s1 < visMinS - 10 || s0 > visMaxS + 10) continue;

      ctx.save();
      ctx.beginPath();
      drawRibbonSubpath(Math.max(s0, visMinS - 30), Math.min(s1, visMaxS + 30), offsetPx, 8);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.lineWidth = isFocus ? 10 : 6.5;
      ctx.strokeStyle = col;
      ctx.globalAlpha = isFocus ? 0.30 : 0.18;
      ctx.stroke();

      ctx.setLineDash([8, 4]);
      ctx.lineWidth = isFocus ? 3.8 : 2.6;
      ctx.strokeStyle = col;
      ctx.globalAlpha = isFocus ? 1 : 0.90;
      ctx.stroke();
      ctx.setLineDash([]);

      for (const sCap of [s0, s1]) {
        const ptCap = evalCurveAtCm(state.geom, sCap);
        const spCap = worldToScreen(ptCap.x + ptCap.ty * (offsetPx / k), ptCap.y - ptCap.tx * (offsetPx / k));
        if (spCap.x >= -20 && spCap.x <= canvasW + 20 && spCap.y >= -20 && spCap.y <= canvasH + 20) {
          ctx.beginPath();
          ctx.arc(spCap.x, spCap.y, isFocus ? 4.2 : 3.0, 0, Math.PI * 2);
          ctx.fillStyle = theme.card;
          ctx.globalAlpha = 1;
          ctx.fill();
          ctx.lineWidth = 1.8;
          ctx.strokeStyle = col;
          ctx.stroke();
        }
      }

      const sMid = getSpanCenterArc(s0, s1, visMinS, visMaxS);
      const midPt = evalCurveAtCm(state.geom, sMid);
      const spMid = worldToScreen(midPt.x + midPt.ty * (offsetPx / k), midPt.y - midPt.tx * (offsetPx / k));
      if (spMid.x >= -28 && spMid.x <= canvasW + 28 && spMid.y >= -28 && spMid.y <= canvasH + 28) {
        const rad = isFocus ? 13 : (state.cam.zoom < 0.002 ? 7.5 : 10.2);
        ctx.globalAlpha = 1;
        drawPrehistoryEmblem(spMid.x, spMid.y, rad, ev.prehistoryType, col, isFocus);
        state.hitTargets.push({ id: ev.id, box: null, dotX: spMid.x, dotY: spMid.y, dotR: rad + 5 });
      }

      const visS0 = Math.max(s0, visMinS), visS1 = Math.min(s1, visMaxS);
      const visLenPx = (visS1 - visS0) * k;
      if (visLenPx >= 115 && midPt.kind === "straight") {
        if (spMid.x >= 50 && spMid.x <= canvasW - 50 && spMid.y >= 38 && spMid.y <= canvasH - 24) {
          const label = `${symChar} ${ev.title} (${formatYearLabel(ev.year)}–${formatYearLabel(ev.endYear)})`;
          ctx.font = isFocus ? "700 12px system-ui, -apple-system, sans-serif" : "600 12px system-ui, -apple-system, sans-serif";
          const maxChars = Math.max(10, Math.floor((visLenPx - 54) / 7));
          const shortLbl = label.length > maxChars ? label.slice(0, maxChars - 1) + "…" : label;
          const tw = ctx.measureText(shortLbl).width;
          const totalW = tw + (ev.wiki ? 38 : 0);
          const leftX = spMid.x - totalW / 2;
          ctx.fillStyle = theme.card;
          ctx.globalAlpha = 0.90;
          ctx.fillRect(leftX - 5, spMid.y - 32.5, totalW + 10, 17);
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillStyle = isFocus ? col : theme.fg;
          ctx.globalAlpha = 1;
          ctx.fillText(shortLbl, leftX, spMid.y - 24);
          if (ev.wiki) drawWikiPill(leftX + tw + 5, spMid.y - 32, ev);
        }
      }
      ctx.restore();
    } else {
      if (s0 < visMinS - 8 || s0 > visMaxS + 8) continue;
      const pt = evalCurveAtCm(state.geom, s0);
      const spSpine = worldToScreen(pt.x, pt.y);
      const sp = worldToScreen(pt.x + pt.ty * (offsetPx / k), pt.y - pt.tx * (offsetPx / k));
      if (sp.x < -28 || sp.x > canvasW + 28 || sp.y < -28 || sp.y > canvasH + 28) continue;

      if (Math.abs(offsetPx) > 1.5) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(spSpine.x, spSpine.y);
        ctx.lineTo(sp.x, sp.y);
        ctx.strokeStyle = col;
        ctx.lineWidth = isFocus ? 1.8 : 1.0;
        ctx.globalAlpha = isFocus ? 0.9 : 0.45;
        ctx.stroke();
        ctx.restore();
      }
      const rad = isFocus ? 13 : (state.cam.zoom < 0.002 ? 7.5 : 10.2);
      drawPrehistoryEmblem(sp.x, sp.y, rad, ev.prehistoryType, col, isFocus);
      state.hitTargets.push({ id: ev.id, box: null, dotX: sp.x, dotY: sp.y, dotR: rad + 5 });
    }
  }
}

// Vektörel kil tablet / parşömen rulosu yazılı eser sembolü (gruba göre renkli)
function drawWorkEmblem(x, y, r, isFocus, ev = null) {
  const wg = ev ? getWorkGroupInfo(ev) : WORK_COLOR;
  const w = r * 1.48;
  const h = r * 1.72;
  ctx.save();
  ctx.translate(x, y);

  if (isFocus) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.52, 0, Math.PI * 2);
    ctx.fillStyle = wg.bright;
    ctx.globalAlpha = 0.24;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = wg.bright;
    ctx.globalAlpha = 0.65;
    ctx.stroke();
    ctx.restore();
  }

  // Kontrast dış çerçeveli parşömen/kil tablet gövdesi
  roundRect(ctx, -w / 2, -h / 2, w, h, Math.max(2.2, r * 0.28));
  ctx.fillStyle = isFocus ? wg.bright : wg.main;
  ctx.fill();
  ctx.lineWidth = isFocus ? 2.2 : 1.6;
  ctx.strokeStyle = theme.card;
  ctx.stroke();

  // Üst kıvrım (parşömen başlığı / tablet üst şeridi)
  ctx.fillStyle = wg.light || WORK_COLOR.light;
  ctx.globalAlpha = 0.30;
  roundRect(ctx, -w / 2 + 1.5, -h / 2 + 1.5, w - 3, h * 0.26, 1.5);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Çivi yazısı / metin satırları
  ctx.strokeStyle = "#fffbeb";
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(1.1, r * 0.14);
  const lx0 = -w * 0.28, lx1 = w * 0.28;
  for (const fy of [-0.14, 0.10, 0.32]) {
    ctx.beginPath();
    ctx.moveTo(lx0, h * fy);
    ctx.lineTo(fy > 0.25 ? lx1 * 0.55 : lx1, h * fy);
    ctx.stroke();
  }
  ctx.restore();
}

// Tarih doğrusu üzerinde yazılı eserleri (kil tabletler, papirüsler, klasikler) çizer
function drawWrittenWorks(visibleIntervals) {
  let works;
  if (state.civFocusId) {
    if (!state.civFocusData || !state.civFocusLayers.works) return;
    works = state.civFocusData.events.filter(ev => isWorkRecord(ev) && isWorkGroupEnabled(ev));
  } else if (state.isolatedEventId) {
    const iso = state.events.find(e => e.id === state.isolatedEventId);
    if (!iso || !isWorkRecord(iso)) return;
    works = [iso];
  } else {
    if (isRegionFilterActive() || state.filterCategory === "medeniyetler") return;
    if (state.filterCategory === "savas" || state.filterCategory === "isyan" || state.filterCategory === "din" || state.filterCategory === "tarih_oncesi") return;
    if (!state.showWorks && state.filterCategory !== "eser") return;
    works = state.events.filter(ev => isWorkRecord(ev) && isWorkGroupEnabled(ev));
  }
  const k = PX_PER_CM * state.cam.zoom;
  const visMinS = visibleIntervals.length ? Math.min(...visibleIntervals.map(v => v.s0)) : 0;
  const visMaxS = visibleIntervals.length ? Math.max(...visibleIntervals.map(v => v.s1)) : state.geom.totalCm;
  const ordered = [...works].sort((a, b) => {
    const aHi = (a.id === state.selectedEventId || a.id === state.hoveredEventId) ? 1 : 0;
    const bHi = (b.id === state.selectedEventId || b.id === state.hoveredEventId) ? 1 : 0;
    return aHi - bHi;
  });

  for (const ev of ordered) {
    const s0 = yearToArcCm(dateToDecimalYear(ev.year, ev.month, ev.day));
    if (s0 < visMinS - 8 || s0 > visMaxS + 8) continue;
    const pt = evalCurveAtCm(state.geom, s0);
    const offsetPx = getWorkLaneOffsetPx(ev);
    const spSpine = worldToScreen(pt.x, pt.y);
    const sp = worldToScreen(pt.x + pt.ty * (offsetPx / k), pt.y - pt.tx * (offsetPx / k));
    if (sp.x < -28 || sp.x > canvasW + 28 || sp.y < -28 || sp.y > canvasH + 28) continue;

    const isFocus = ev.id === state.selectedEventId || ev.id === state.hoveredEventId;
    const wg = getWorkGroupInfo(ev);
    if (Math.abs(offsetPx) > 1.5) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(spSpine.x, spSpine.y);
      ctx.lineTo(sp.x, sp.y);
      ctx.strokeStyle = wg.bright;
      ctx.lineWidth = isFocus ? 1.8 : 1.0;
      ctx.globalAlpha = isFocus ? 0.9 : 0.45;
      ctx.stroke();
      ctx.restore();
    }
    const rad = isFocus ? 11 : (state.cam.zoom < 0.01 ? 6.2 : 8.2);
    drawWorkEmblem(sp.x, sp.y, rad, isFocus, ev);
    state.hitTargets.push({ id: ev.id, box: null, dotX: sp.x, dotY: sp.y, dotR: rad + 5 });
  }
}

// Vektörel X şeklinde iki çapraz kılıç savaş sembolü (⚔)
function drawSwordEmblem(x, y, r, colorInfo, isFocus) {
  const wc = colorInfo || WAR_PALETTE[0];
  const bladeCol = isFocus ? wc.bright : wc.main;
  const hiltCol = wc.dark;
  const L = r * 1.14;
  const bw = Math.max(1.45, L * 0.155);
  const guardY = L * 0.30;
  const gw = Math.max(3.1, L * 0.38);
  const gh = Math.max(1.5, L * 0.14);
  const hiltEnd = L * 0.78;
  const pommelR = Math.max(1.35, L * 0.13);
  const haloW = Math.max(2.6, r * 0.30);

  ctx.save();
  ctx.translate(x, y);

  if (isFocus) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.48, 0, Math.PI * 2);
    ctx.fillStyle = wc.bright;
    ctx.globalAlpha = 0.22;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = wc.bright;
    ctx.globalAlpha = 0.55;
    ctx.stroke();
    ctx.restore();
  }

  function drawSingleSword(angle) {
    ctx.save();
    ctx.rotate(angle);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // 1) Kontrast dış hat (arka plandan ve diğer kılıçtan net ayrım)
    ctx.strokeStyle = theme.card;
    ctx.lineWidth = haloW;
    ctx.beginPath();
    ctx.moveTo(-bw, guardY);
    ctx.lineTo(-bw * 0.85, -L * 0.64);
    ctx.lineTo(0, -L * 1.06);
    ctx.lineTo(bw * 0.85, -L * 0.64);
    ctx.lineTo(bw, guardY);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-gw, guardY);
    ctx.lineTo(gw, guardY);
    ctx.lineWidth = gh + haloW * 0.85;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, guardY);
    ctx.lineTo(0, hiltEnd);
    ctx.lineWidth = Math.max(1.5, L * 0.14) + haloW * 0.85;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, hiltEnd + pommelR * 0.45, pommelR + haloW * 0.38, 0, Math.PI * 2);
    ctx.fillStyle = theme.card;
    ctx.fill();

    // 2) Kılıç namlusu (blade)
    ctx.beginPath();
    ctx.moveTo(-bw, guardY);
    ctx.lineTo(-bw * 0.85, -L * 0.64);
    ctx.lineTo(0, -L * 1.06);
    ctx.lineTo(bw * 0.85, -L * 0.64);
    ctx.lineTo(bw, guardY);
    ctx.closePath();
    ctx.fillStyle = bladeCol;
    ctx.fill();

    // Namlu orta parlama çizgisi (çelik efekti)
    ctx.beginPath();
    ctx.moveTo(0, guardY - 0.6);
    ctx.lineTo(0, -L * 0.82);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.58)";
    ctx.lineWidth = Math.max(0.75, L * 0.06);
    ctx.stroke();

    // 3) Balçak (crossguard)
    ctx.beginPath();
    ctx.moveTo(-gw, guardY);
    ctx.lineTo(gw, guardY);
    ctx.strokeStyle = hiltCol;
    ctx.lineWidth = gh;
    ctx.stroke();

    // 4) Kabza (grip) ve topuz (pommel)
    ctx.beginPath();
    ctx.moveTo(0, guardY);
    ctx.lineTo(0, hiltEnd);
    ctx.strokeStyle = hiltCol;
    ctx.lineWidth = Math.max(1.5, L * 0.14);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, hiltEnd + pommelR * 0.45, pommelR, 0, Math.PI * 2);
    ctx.fillStyle = bladeCol;
    ctx.fill();
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = hiltCol;
    ctx.stroke();

    ctx.restore();
  }

  // X şeklinde kesişen iki kılıç (-45° ve +45°)
  drawSingleSword(-Math.PI / 4);
  drawSingleSword(Math.PI / 4);
  ctx.restore();
}

// Tıklanabilir "W ↗" Wikipedia rozeti çizer ve hit-box kaydeder (RU → ru.wikipedia, TR/EN → en.wikipedia)
function drawWikiPill(x, y, ev) {
  const url = getWikiUrl(ev);
  if (!ev || !url) return 0;
  const w = 32, h = 16;
  const isHover = state.hoveredWikiId === ev.id;
  ctx.save();
  roundRect(ctx, x, y, w, h, 4);
  ctx.fillStyle = isHover ? theme.primary : theme.accent;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = isHover ? theme.primary : theme.border;
  ctx.stroke();
  ctx.font = "700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillStyle = isHover ? theme.primaryFg : theme.primary;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("W ↗", x + w / 2, y + h / 2 + 0.5);
  ctx.restore();
  state.wikiHitTargets.push({ id: ev.id, url, box: { x, y, w, h } });
  return w;
}

// Ana iskelet üzerinde süregelen savaş çizgileri (⚔━━) ve tekil muharebe sembolleri (⚔)
function drawWarsAndBattles(visibleIntervals) {
  let wars;
  if (state.civFocusId) {
    if (!state.civFocusData || !state.civFocusLayers.wars) return;
    wars = state.civFocusData.events.filter(ev => isWarRecord(ev));
  } else if (state.isolatedEventId) {
    const iso = state.events.find(e => e.id === state.isolatedEventId);
    if (!iso || !isWarRecord(iso)) return;
    wars = [iso];
  } else {
    if (isRegionFilterActive() || state.filterCategory === "medeniyetler") return;
    if (state.filterCategory === "eser" || state.filterCategory === "isyan" || state.filterCategory === "din" || state.filterCategory === "tarih_oncesi") return;
    if (!state.showWars && state.filterCategory !== "savas") return;
    wars = state.events.filter(ev => isWarRecord(ev));
  }
  const k = PX_PER_CM * state.cam.zoom;
  const visMinS = visibleIntervals.length ? Math.min(...visibleIntervals.map(v => v.s0)) : 0;
  const visMaxS = visibleIntervals.length ? Math.max(...visibleIntervals.map(v => v.s1)) : state.geom.totalCm;
  const ordered = [...wars].sort((a, b) => {
    const aHi = (a.id === state.selectedEventId || a.id === state.hoveredEventId) ? 1 : 0;
    const bHi = (b.id === state.selectedEventId || b.id === state.hoveredEventId) ? 1 : 0;
    if (aHi !== bHi) return aHi - bHi;
    return (isSingleBattle(a) ? 1 : 0) - (isSingleBattle(b) ? 1 : 0);
  });

  for (const ev of ordered) {
    const isFocus = ev.id === state.selectedEventId || ev.id === state.hoveredEventId;
    const wc = getWarColorInfo(ev);
    const s0 = yearToArcCm(dateToDecimalYear(ev.year, ev.month, ev.day));

    if (isOngoingWar(ev)) {
      const s1 = yearToArcCm(dateToDecimalYear(ev.endYear, ev.endMonth, ev.endDay));
      if (s1 < visMinS - 10 || s0 > visMaxS + 10) continue;

      const offsetPx = getWarLaneOffsetPx(ev);
      ctx.save();
      ctx.beginPath();
      drawRibbonSubpath(Math.max(s0, visMinS - 30), Math.min(s1, visMaxS + 30), offsetPx, 8);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.lineWidth = isFocus ? 11 : 7;
      ctx.strokeStyle = wc.bright;
      ctx.globalAlpha = isFocus ? 0.34 : 0.22;
      ctx.stroke();

      ctx.lineWidth = isFocus ? 4.4 : 3.0;
      ctx.strokeStyle = isFocus ? wc.bright : wc.main;
      ctx.globalAlpha = isFocus ? 1 : 0.94;
      ctx.stroke();

      for (const sCap of [s0, s1]) {
        const ptCap = evalCurveAtCm(state.geom, sCap);
        const spCap = worldToScreen(ptCap.x + ptCap.ty * (offsetPx / k), ptCap.y - ptCap.tx * (offsetPx / k));
        if (spCap.x >= -20 && spCap.x <= canvasW + 20 && spCap.y >= -20 && spCap.y <= canvasH + 20) {
          ctx.beginPath();
          ctx.arc(spCap.x, spCap.y, isFocus ? 4.5 : 3.2, 0, Math.PI * 2);
          ctx.fillStyle = theme.card;
          ctx.globalAlpha = 1;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = wc.bright;
          ctx.stroke();
        }
      }

      const sMid = getSpanCenterArc(s0, s1, visMinS, visMaxS);
      const midPt = evalCurveAtCm(state.geom, sMid);
      const spMid = worldToScreen(midPt.x + midPt.ty * (offsetPx / k), midPt.y - midPt.tx * (offsetPx / k));
      if (spMid.x >= -28 && spMid.x <= canvasW + 28 && spMid.y >= -28 && spMid.y <= canvasH + 28) {
        const rad = isFocus ? 13 : (state.cam.zoom < 0.01 ? 7.8 : 10.2);
        ctx.globalAlpha = 1;
        drawSwordEmblem(spMid.x, spMid.y, rad, wc, isFocus);
        state.hitTargets.push({ id: ev.id, box: null, dotX: spMid.x, dotY: spMid.y, dotR: rad + 4 });
      }

      const visS0 = Math.max(s0, visMinS);
      const visS1 = Math.min(s1, visMaxS);
      const visLenPx = (visS1 - visS0) * k;
      if (visLenPx >= 110 && midPt.kind === "straight") {
        if (spMid.x >= 50 && spMid.x <= canvasW - 50 && spMid.y >= 38 && spMid.y <= canvasH - 24) {
          const label = `⚔ ${getLocalizedTitle(ev)} (${formatYearLabel(ev.year)}–${ev.status === "ongoing" ? t("present") : formatYearLabel(ev.endYear)})`;
          ctx.font = isFocus ? "700 12px system-ui, -apple-system, sans-serif" : "600 12px system-ui, -apple-system, sans-serif";
          const maxChars = Math.max(10, Math.floor((visLenPx - 54) / 7));
          const shortLbl = label.length > maxChars ? label.slice(0, maxChars - 1) + "…" : label;
          const tw = ctx.measureText(shortLbl).width;
          const totalW = tw + (ev.wiki ? 38 : 0);
          const leftX = spMid.x - totalW / 2;
          ctx.fillStyle = theme.card;
          ctx.globalAlpha = 0.90;
          ctx.fillRect(leftX - 5, spMid.y - 32.5, totalW + 10, 17);
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillStyle = isFocus ? wc.main : theme.fg;
          ctx.globalAlpha = 1;
          ctx.fillText(shortLbl, leftX, spMid.y - 24);
          if (ev.wiki) drawWikiPill(leftX + tw + 5, spMid.y - 32, ev);
        }
      }
      ctx.restore();
    } else {
      if (s0 < visMinS - 5 || s0 > visMaxS + 5) continue;
      const pt = evalCurveAtCm(state.geom, s0);
      const sp = worldToScreen(pt.x, pt.y);
      if (sp.x < -28 || sp.x > canvasW + 28 || sp.y < -28 || sp.y > canvasH + 28) continue;
      const rad = isFocus ? 13.5 : (state.cam.zoom < 0.01 ? 8.2 : 10.8);
      drawSwordEmblem(sp.x, sp.y, rad, wc, isFocus);
      state.hitTargets.push({ id: ev.id, box: null, dotX: sp.x, dotY: sp.y, dotR: rad + 5 });
    }
  }
}

function drawSpans(visibleIntervals) {
  if (state.civFocusId) return;
  const k = PX_PER_CM * state.cam.zoom;
  const activeEvents = getActiveEvents();
  const visMinS = visibleIntervals.length ? Math.min(...visibleIntervals.map(v => v.s0)) : 0;
  const visMaxS = visibleIntervals.length ? Math.max(...visibleIntervals.map(v => v.s1)) : state.geom.totalCm;

  const ordered = [...activeEvents].sort((a, b) => {
    const aHi = (a.id === state.selectedEventId || a.id === state.hoveredEventId) ? 1 : 0;
    const bHi = (b.id === state.selectedEventId || b.id === state.hoveredEventId) ? 1 : 0;
    return aHi - bHi;
  });

  for (const ev of ordered) {
    if (!isCivilizationRecord(ev)) continue;
    const hasEnd = ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== "";
    if (!hasEnd) continue;

    const s0 = yearToArcCm(dateToDecimalYear(ev.year, ev.month, ev.day));
    const s1 = yearToArcCm(dateToDecimalYear(ev.endYear, ev.endMonth, ev.endDay));
    if (s1 < visMinS - 10 || s0 > visMaxS + 10) continue;

    const col = theme.catColors[ev.category] || theme.primary;
    const isFocus = ev.id === state.selectedEventId || ev.id === state.hoveredEventId;
    const offsetPx = getEventLaneOffsetPx(ev);

    ctx.save();
    ctx.beginPath();
    drawRibbonSubpath(Math.max(s0, visMinS - 30), Math.min(s1, visMaxS + 30), offsetPx, 10);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (isFocus) {
      ctx.lineWidth = 11;
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.28;
      ctx.stroke();
    }

    ctx.lineWidth = isFocus ? 5 : (state.cam.zoom < 0.03 ? 2.8 : 4.0);
    ctx.strokeStyle = col;
    ctx.globalAlpha = isFocus ? 1 : (state.selectedEventId ? 0.5 : 0.86);
    ctx.stroke();

    const ptStart = evalCurveAtCm(state.geom, s0);
    const spStart = worldToScreen(ptStart.x + ptStart.ty * (offsetPx / k), ptStart.y - ptStart.tx * (offsetPx / k));
    if (spStart.x >= -20 && spStart.x <= canvasW + 20 && spStart.y >= -20 && spStart.y <= canvasH + 20) {
      ctx.beginPath();
      ctx.arc(spStart.x, spStart.y, isFocus ? 5.5 : 3.6, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.globalAlpha = 1;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = theme.card;
      ctx.stroke();
    }

    const ptEnd = evalCurveAtCm(state.geom, s1);
    const spEnd = worldToScreen(ptEnd.x + ptEnd.ty * (offsetPx / k), ptEnd.y - ptEnd.tx * (offsetPx / k));
    if (spEnd.x >= -20 && spEnd.x <= canvasW + 20 && spEnd.y >= -20 && spEnd.y <= canvasH + 20) {
      ctx.globalAlpha = 1;
      if (ev.status === "transformed") {
        const r = isFocus ? 6 : 4.2;
        ctx.beginPath();
        ctx.moveTo(spEnd.x, spEnd.y - r); ctx.lineTo(spEnd.x + r, spEnd.y);
        ctx.lineTo(spEnd.x, spEnd.y + r); ctx.lineTo(spEnd.x - r, spEnd.y);
        ctx.closePath();
        ctx.fillStyle = theme.card;
        ctx.fill();
        ctx.lineWidth = 1.9;
        ctx.strokeStyle = col;
        ctx.stroke();
      } else if (ev.status === "collapsed") {
        ctx.beginPath();
        ctx.arc(spEnd.x, spEnd.y, isFocus ? 5.5 : 3.6, 0, Math.PI * 2);
        ctx.fillStyle = theme.card;
        ctx.fill();
        ctx.lineWidth = 1.9;
        ctx.strokeStyle = col;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(spEnd.x, spEnd.y, isFocus ? 5.5 : 3.8, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
      }
    }

    const laneStep = getLaneStepPx();
    const visS0 = Math.max(s0, visMinS);
    const visS1 = Math.min(s1, visMaxS);
    const visLenPx = (visS1 - visS0) * k;
    if (laneStep >= 10.5 && visLenPx >= 80) {
      const midPt = evalCurveAtCm(state.geom, (visS0 + visS1) / 2);
      if (midPt.kind === "straight") {
        const spMid = worldToScreen(midPt.x + midPt.ty * (offsetPx / k), midPt.y - midPt.tx * (offsetPx / k));
        if (spMid.x >= 40 && spMid.x <= canvasW - 40 && spMid.y >= 16 && spMid.y <= canvasH - 16) {
          const compact = laneStep < 19;
          const fontPx = compact ? 10.5 : 12;
          const pillH = compact ? Math.min(13, Math.max(10.5, laneStep - 1.5)) : 16;
          const pillTop = compact ? spMid.y - pillH / 2 : spMid.y - 18.5;
          const label = `${getLocalizedTitle(ev)} (${formatYearLabel(ev.year)}–${ev.status === "ongoing" ? t("present") : formatYearLabel(ev.endYear)})`;
          ctx.font = `${isFocus ? 700 : 600} ${fontPx}px system-ui, -apple-system, sans-serif`;
          const wikiReserve = ev.wiki ? 38 : 0;
          const charW = compact ? 6.1 : 7;
          const maxChars = Math.max(8, Math.floor((visLenPx - 14 - wikiReserve) / charW));
          const shortLbl = label.length > maxChars ? label.slice(0, maxChars - 1) + "…" : label;
          const tw = ctx.measureText(shortLbl).width;
          const totalW = tw + (ev.wiki ? 36 : 0);
          const leftX = spMid.x - totalW / 2;
          ctx.fillStyle = theme.card;
          ctx.globalAlpha = compact ? 0.94 : 0.88;
          ctx.fillRect(leftX - 4, pillTop, totalW + 8, pillH);
          if (compact) {
            ctx.fillStyle = col;
            ctx.globalAlpha = isFocus ? 1 : 0.85;
            ctx.fillRect(leftX - 4, pillTop, 2.5, pillH);
          }
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillStyle = isFocus ? col : theme.fg;
          ctx.globalAlpha = isFocus ? 1 : 0.94;
          ctx.fillText(shortLbl, leftX + (compact ? 1.5 : 0), pillTop + pillH / 2 + 0.5);
          if (ev.wiki) drawWikiPill(leftX + tw + (compact ? 5.5 : 4), pillTop + (pillH - 16) / 2, ev);
        }
      }
    }
    ctx.restore();
  }
}

// Birbirini takip eden ardışık medeniyetler (ör. Rus Çarlığı → ☭ → SSCB, Osmanlı → ★ → Türkiye) arasına dönüşüm/devrim sembolü çizer
function drawSuccessionConnectors(visibleIntervals) {
  if (state.civFocusId || state.isolatedEventId) return;
  if (!Array.isArray(SUCCESSION_LINKS) || !SUCCESSION_LINKS.length) return;
  const activeSet = new Set(getActiveEvents().filter(isCivilizationRecord).map(e => e.id));
  if (activeSet.size < 2) return;
  const k = PX_PER_CM * state.cam.zoom;
  const visMinS = visibleIntervals.length ? Math.min(...visibleIntervals.map(v => v.s0)) : 0;
  const visMaxS = visibleIntervals.length ? Math.max(...visibleIntervals.map(v => v.s1)) : state.geom.totalCm;
  const evMap = new Map(state.events.map(e => [e.id, e]));

  for (const link of SUCCESSION_LINKS) {
    if (!activeSet.has(link.from) || !activeSet.has(link.to)) continue;
    const fromEv = evMap.get(link.from);
    const toEv = evMap.get(link.to);
    if (!fromEv || !toEv || fromEv.endYear === undefined || fromEv.endYear === null) continue;

    const sA = yearToArcCm(dateToDecimalYear(fromEv.endYear, fromEv.endMonth, fromEv.endDay));
    const sB = yearToArcCm(dateToDecimalYear(toEv.year, toEv.month, toEv.day));
    const sLo = Math.min(sA, sB), sHi = Math.max(sA, sB);
    if (sHi < visMinS - 15 || sLo > visMaxS + 15) continue;

    const offsetPx = getEventLaneOffsetPx(fromEv);
    const isRev = link.kind === "revolution";
    const badgeColor = link.color || (isRev ? "#dc2626" : (theme.catColors[fromEv.category] || theme.primary));
    const sym = link.symbol || (isRev ? "★" : "⇄");

    ctx.save();
    // İki ardışık medeniyet arasında küçük bir boşluk varsa kesikli geçiş köprüsü çiz
    if (sHi - sLo > 0.4) {
      ctx.beginPath();
      drawRibbonSubpath(Math.max(sLo, visMinS - 20), Math.min(sHi, visMaxS + 20), offsetPx, 8);
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 2.0;
      ctx.strokeStyle = badgeColor;
      ctx.globalAlpha = 0.72;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Geçiş/Devrim rozeti tam bağlantı noktasında
    const sMid = (sA + sB) / 2;
    const pt = evalCurveAtCm(state.geom, sMid);
    const sp = worldToScreen(pt.x + pt.ty * (offsetPx / k), pt.y - pt.tx * (offsetPx / k));
    if (sp.x >= -24 && sp.x <= canvasW + 24 && sp.y >= -24 && sp.y <= canvasH + 24) {
      const isFocus = state.selectedEventId === fromEv.id || state.selectedEventId === toEv.id || state.hoveredEventId === fromEv.id || state.hoveredEventId === toEv.id;
      const r = isFocus ? 10.5 : (state.cam.zoom < 0.015 ? 6.5 : 8.5);
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
      ctx.fillStyle = isRev ? badgeColor : theme.card;
      ctx.globalAlpha = 0.96;
      ctx.fill();
      ctx.lineWidth = isFocus ? 2.2 : 1.6;
      ctx.strokeStyle = isRev ? "#ffffff" : badgeColor;
      ctx.stroke();

      ctx.font = `700 ${Math.round(r * 1.15)}px system-ui, -apple-system, sans-serif`;
      ctx.fillStyle = isRev ? "#ffffff" : badgeColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(sym, sp.x, sp.y + 0.5);
    }
    ctx.restore();
  }
}

function drawMeasurement() {
  if (!state.measureA) return;
  const a = state.measureA, b = state.measureB || state.hoverCurve;
  if (b) {
    ctx.save();
    ctx.beginPath();
    drawRibbonSubpath(a.s, b.s, 0, 8);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.lineWidth = 10; ctx.strokeStyle = theme.primary; ctx.globalAlpha = 0.35; ctx.stroke();
    ctx.setLineDash([6, 4]); ctx.lineWidth = 2.5; ctx.globalAlpha = 1; ctx.stroke();
    ctx.restore();
  }
  for (const m of (b ? [a, b] : [a])) {
    const pt = evalCurveAtCm(state.geom, m.s);
    const sp = worldToScreen(pt.x, pt.y);
    ctx.save();
    ctx.beginPath(); ctx.arc(sp.x, sp.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = theme.primary; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = theme.card; ctx.stroke();
    ctx.restore();
  }
}

function stableCardSide(id) {
  let h = 2166136261;
  const s = String(id || "");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h & 1) === 0 ? 1 : -1;
}

// Tarihi figürlerin (👤) yaşam çizgilerini, doğum/ölüm noktalarını ve üzerlerindeki önemli eser/eylem duraklarını çizer
function drawFigures(visibleIntervals) {
  let figs = [];
  if (state.civFocusId && state.civFocusData) {
    return;
  } else if (state.isolatedEventId) {
    const iso = state.events.find(e => e.id === state.isolatedEventId);
    if (!iso || !isFigureRecord(iso)) return;
    figs = [iso];
  } else {
    if (!state.showFigures && state.filterCategory !== "figur") return;
    figs = state.events.filter(ev => isFigureRecord(ev) && isFigureVisible(ev));
  }
  if (!figs.length) return;

  // Seçili veya üzerine gelinen figür en üstte çizilsin
  figs.sort((a, b) => {
    const aHi = (a.id === state.selectedEventId || a.id === state.hoveredEventId) ? 1 : 0;
    const bHi = (b.id === state.selectedEventId || b.id === state.hoveredEventId) ? 1 : 0;
    return aHi - bHi;
  });

  const k = PX_PER_CM * state.cam.zoom;
  const visMinS = visibleIntervals.length ? Math.min(...visibleIntervals.map(v => v.s0)) : 0;
  const visMaxS = visibleIntervals.length ? Math.max(...visibleIntervals.map(v => v.s1)) : state.geom.totalCm;
  const lang = getLang();

  for (const ev of figs) {
    const decStart = dateToDecimalYear(ev.year, ev.month, ev.day);
    const hasEnd = ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== "";
    const decEnd = hasEnd ? dateToDecimalYear(ev.endYear, ev.endMonth, ev.endDay) : decStart + 60;
    const s0 = yearToArcCm(decStart);
    const s1 = yearToArcCm(decEnd);
    if (s1 < visMinS - 30 || s0 > visMaxS + 30) continue;

    const fg = getFigureGroupInfo(ev);
    const col = fg.color || "#dc2626";
    const offsetPx = getFigureLaneOffsetPx(ev);
    const isFocus = state.selectedEventId === ev.id || state.hoveredEventId === ev.id;

    ctx.save();
    ctx.beginPath();
    drawRibbonSubpath(Math.max(s0, visMinS - 20), Math.min(s1, visMaxS + 20), offsetPx, 8);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (isFocus) {
      ctx.lineWidth = 11;
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.24;
      ctx.stroke();
    }
    ctx.lineWidth = isFocus ? 4.8 : 3.4;
    ctx.strokeStyle = col;
    ctx.globalAlpha = isFocus ? 1 : 0.92;
    ctx.stroke();

    const ptStart = evalCurveAtCm(state.geom, s0);
    const spStart = worldToScreen(ptStart.x + ptStart.ty * (offsetPx / k), ptStart.y - ptStart.tx * (offsetPx / k));
    if (spStart.x >= -24 && spStart.x <= canvasW + 24 && spStart.y >= -24 && spStart.y <= canvasH + 24) {
      ctx.beginPath();
      ctx.arc(spStart.x, spStart.y, isFocus ? 5.2 : 3.8, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.globalAlpha = 1;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
    }

    const ptEnd = evalCurveAtCm(state.geom, s1);
    const spEnd = worldToScreen(ptEnd.x + ptEnd.ty * (offsetPx / k), ptEnd.y - ptEnd.tx * (offsetPx / k));
    if (spEnd.x >= -24 && spEnd.x <= canvasW + 24 && spEnd.y >= -24 && spEnd.y <= canvasH + 24) {
      ctx.beginPath();
      ctx.arc(spEnd.x, spEnd.y, isFocus ? 5.2 : 3.8, 0, Math.PI * 2);
      ctx.fillStyle = theme.card;
      ctx.globalAlpha = 1;
      ctx.fill();
      ctx.lineWidth = 1.9;
      ctx.strokeStyle = col;
      ctx.stroke();
    }

    const visS0 = Math.max(s0, visMinS);
    const visS1 = Math.min(s1, visMaxS);
    const visLenPx = Math.max(0, (visS1 - visS0) * k);

    const sMid = visLenPx > 8 ? (visS0 + visS1) / 2 : (s0 + s1) / 2;
    const midPt = evalCurveAtCm(state.geom, sMid);
    const spMid = worldToScreen(midPt.x + midPt.ty * (offsetPx / k), midPt.y - midPt.tx * (offsetPx / k));

    // Durak elmasları (ve yeterince yakınlaştırıldığında / seçiliyse doğrudan şerit üzerinde mini durak etiketleri)
    if (Array.isArray(ev.milestones) && (visLenPx >= 36 || isFocus)) {
      let lastLblRight = -1e9;
      const showInlineMsLabels = (visLenPx >= 260) || (isFocus && visLenPx >= 140);
      for (const ms of ev.milestones) {
        if (ms.kind === "birth" || ms.kind === "death") continue;
        const msS = yearToArcCm(dateToDecimalYear(ms.year, ms.month, ms.day));
        if (msS < visMinS - 10 || msS > visMaxS + 10) continue;
        const ptM = evalCurveAtCm(state.geom, msS);
        const spM = worldToScreen(ptM.x + ptM.ty * (offsetPx / k), ptM.y - ptM.tx * (offsetPx / k));
        if (spM.x < -12 || spM.x > canvasW + 12 || spM.y < -12 || spM.y > canvasH + 12) continue;
        const r = isFocus ? 4.4 : 3.2;
        ctx.beginPath();
        ctx.moveTo(spM.x, spM.y - r); ctx.lineTo(spM.x + r, spM.y);
        ctx.lineTo(spM.x, spM.y + r); ctx.lineTo(spM.x - r, spM.y);
        ctx.closePath();
        ctx.fillStyle = ms.kind === "work" ? "#f59e0b" : (ms.kind === "exile" ? "#6366f1" : "#ffffff");
        ctx.globalAlpha = 1;
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = col;
        ctx.stroke();

        if (showInlineMsLabels && Math.abs(spM.x - spMid.x) > 78 && spM.x - 42 > lastLblRight) {
          const mTitle = (ms.title && typeof ms.title === "object") ? (ms.title[lang] || ms.title.tr || "") : String(ms.title || "");
          const shortMt = mTitle.length > 18 ? mTitle.slice(0, 17) + "…" : mTitle;
          const tag = `${ms.year} ${shortMt}`;
          ctx.font = "600 9.5px system-ui, -apple-system, sans-serif";
          const twM = ctx.measureText(tag).width;
          const bw = twM + 8;
          const bx = spM.x - bw / 2;
          const by = spM.y - 17;
          ctx.fillStyle = theme.card;
          ctx.globalAlpha = 0.92;
          roundRect(ctx, bx, by, bw, 13, 4);
          ctx.fill();
          ctx.lineWidth = 0.9;
          ctx.strokeStyle = col;
          ctx.stroke();
          ctx.fillStyle = theme.fg;
          ctx.globalAlpha = 1;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(tag, spM.x, by + 6.8);
          lastLblRight = bx + bw + 6;
        }
      }
    }

    if (spMid.x >= -140 && spMid.x <= canvasW + 140 && spMid.y >= -30 && spMid.y <= canvasH + 30) {
      const locName = getLocalizedTitle(ev);
      const yrs = `(${formatYearLabel(ev.year)}–${formatYearLabel(ev.endYear)})`;
      const fullLbl = visLenPx >= 110 || isFocus ? `${fg.icon} ${locName} ${yrs}` : `${fg.icon} ${locName}`;
      ctx.font = `${isFocus ? 700 : 600} 10.5px system-ui, -apple-system, sans-serif`;
      const tw = ctx.measureText(fullLbl).width;
      const wikiW = ev.wiki ? 34 : 0;
      const pillW = tw + wikiW + 12;
      const pillH = 17;
      const px = spMid.x - pillW / 2;
      const py = spMid.y - pillH / 2;

      ctx.fillStyle = theme.card;
      ctx.globalAlpha = 0.96;
      roundRect(ctx, px, py, pillW, pillH, 8.5);
      ctx.fill();
      ctx.lineWidth = isFocus ? 2.0 : 1.25;
      ctx.strokeStyle = col;
      ctx.stroke();

      ctx.fillStyle = isFocus ? col : theme.fg;
      ctx.globalAlpha = 1;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(fullLbl, px + 6, py + pillH / 2 + 0.5);
      if (ev.wiki) drawWikiPill(px + tw + 9, py + 0.5, ev);

      state.hitTargets.push({ id: ev.id, box: { x: px, y: py, w: pillW, h: pillH }, dotX: spMid.x, dotY: spMid.y, dotR: 14 });
    }
    ctx.restore();
  }
}

function drawEvents(visibleIntervals) {
  const k = PX_PER_CM * state.cam.zoom;
  const activeEvents = getActiveEvents();
  const visMinS = visibleIntervals.length ? Math.min(...visibleIntervals.map(v => v.s0)) : 0;
  const visMaxS = visibleIntervals.length ? Math.max(...visibleIntervals.map(v => v.s1)) : state.geom.totalCm;

  const ordered = [...activeEvents].sort((a, b) => {
    const pDiff = (b.priority || 5) - (a.priority || 5);
    if (pDiff !== 0) return pDiff;
    if (a.year !== b.year) return a.year - b.year;
    return String(a.id).localeCompare(String(b.id));
  });

  const placedBoxes = [];
  const staticCards = [];
  const staticCardMap = new Map();
  const focusCandidates = new Map();
  const rowSpacingPx = state.geom.R * 2 * k;
  const maxStemPx = Math.max(24, Math.min(76, rowSpacingPx * 0.28));
  const maxStaticCards = state.isolatedEventId ? 1 : (state.civFocusId ? 24 : (k > 2.2 ? 16 : 11));

  function buildCardVisualData(ev) {
    const decStart = dateToDecimalYear(ev.year, ev.month, ev.day);
    const hasEnd = ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== "";
    const decEnd = hasEnd ? dateToDecimalYear(ev.endYear, ev.endMonth, ev.endDay) : decStart;
    const sStart = yearToArcCm(decStart), sEnd = yearToArcCm(decEnd);
    const isWar = isWarRecord(ev);
    const isWork = isWorkRecord(ev);
    const isUp = isUprisingRecord(ev);
    const isRel = isReligionRecord(ev);
    const isPre = isPrehistoryRecord(ev);
    const isFig = isFigureRecord(ev);
    const isMs = isMilestoneRecord(ev);
    const wg = isWork ? getWorkGroupInfo(ev) : null;
    const fg = isFig ? getFigureGroupInfo(ev) : null;
    const relSym = isRel ? getReligionSymbolChar(ev) : "";
    const preSym = isPre ? getPrehistorySymbolChar(ev) : "";
    const sAnchor = hasEnd
      ? ((isWar || isUp || isRel || isPre || isFig || isMs) ? getSpanCenterArc(sStart, sEnd, visMinS, visMaxS) : (sStart + sEnd) / 2)
      : sStart;
    const pt = evalCurveAtCm(state.geom, sAnchor);
    const offsetPx = isWar ? getWarLaneOffsetPx(ev) : (isWork ? getWorkLaneOffsetPx(ev) : (isUp ? getUprisingLaneOffsetPx(ev) : (isRel ? getReligionLaneOffsetPx(ev) : (isPre ? getPrehistoryLaneOffsetPx(ev) : (isFig ? getFigureLaneOffsetPx(ev) : (isMs ? getMilestoneLaneOffsetPx(ev) : (hasEnd ? getEventLaneOffsetPx(ev) : 0)))))));
    const sp = worldToScreen(pt.x + pt.ty * (offsetPx / k), pt.y - pt.tx * (offsetPx / k));
    const wc = isWar ? getWarColorInfo(ev) : null;
    const col = isWar ? wc.main : (isWork ? wg.bright : (isUp ? UPRISING_COLOR.main : (isRel ? getReligionColor(ev) : (isPre ? getPrehistoryColor(ev) : (isFig ? fg.color : (isMs ? MILESTONE_COLOR.bright : (theme.catColors[ev.category] || theme.primary)))))));
    const badge = isWar ? { symbol: "⚔" } : (isWork ? { symbol: wg.icon } : (isUp ? { symbol: "✊" } : (isRel ? { symbol: relSym } : (isPre ? { symbol: preSym } : (isFig ? { symbol: fg.icon } : (isMs ? { symbol: "⭐" } : statusBadgeInfo(ev.status)))))));
    const prefix = isWar ? "⚔ " : (isWork ? wg.icon + " " : (isUp ? "✊ " : (isRel ? relSym + " " : (isPre ? preSym + " " : (isFig ? fg.icon + " " : (isMs ? "⭐ " : ""))))));
    const dateStr = hasEnd
      ? `${prefix}${formatYearLabel(ev.year)}–${ev.status === "ongoing" ? t("present") : formatYearLabel(ev.endYear)} ${isWar || isWork || isUp || isRel || isPre || isFig || isMs ? "" : badge.symbol}`.trim()
      : `${prefix}${formatEventDate(ev)}`;
    const fullLocTitle = getLocalizedTitle(ev);
    const titleStr = fullLocTitle.length > 24 ? fullLocTitle.slice(0, 23) + "…" : fullLocTitle;

    ctx.font = "600 11.5px system-ui, -apple-system, sans-serif";
    const titleW = ctx.measureText(titleStr).width;
    ctx.font = "600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
    const dateW = ctx.measureText(dateStr).width + (ev.wiki ? 36 : 0);

    const cardW = Math.max(114, Math.min(218, Math.max(titleW + 20, dateW + 24)));
    const cardH = 34;
    return { ev, hasEnd, sStart, sEnd, sAnchor, pt, sp, wc, col, isWar, isWork, isUp, isRel, isPre, isFig, isMs, dateStr, titleStr, cardW, cardH };
  }

  function paintCardItem(item, box, isSelected, isHovered) {
    const { ev, sp, col, wc, isWar, isWork, isUp, isRel, isPre, isMs, dateStr, titleStr } = item;
    const isFocus = isSelected || isHovered;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(sp.x, sp.y);
    ctx.lineTo(box.x + box.w / 2, box.y + box.h / 2);
    ctx.strokeStyle = col;
    ctx.lineWidth = isFocus ? 2.0 : 1.1;
    ctx.globalAlpha = isFocus ? 0.95 : 0.45;
    ctx.stroke();

    if (isWar) {
      ctx.globalAlpha = 1;
      drawSwordEmblem(sp.x, sp.y, isFocus ? 13 : (state.cam.zoom < 0.01 ? 8 : 10.2), wc, isFocus);
    } else if (isWork) {
      ctx.globalAlpha = 1;
      drawWorkEmblem(sp.x, sp.y, isFocus ? 11 : 8.5, isFocus, ev);
    } else if (isUp) {
      ctx.globalAlpha = 1;
      drawUprisingEmblem(sp.x, sp.y, isFocus ? 11.5 : (state.cam.zoom < 0.01 ? 6.5 : 8.6), isFocus);
    } else if (isRel) {
      ctx.globalAlpha = 1;
      drawReligionEmblem(sp.x, sp.y, isFocus ? 13 : (state.cam.zoom < 0.01 ? 8 : 10.5), ev.religionSymbol, col, isFocus);
    } else if (isPre) {
      ctx.globalAlpha = 1;
      drawPrehistoryEmblem(sp.x, sp.y, isFocus ? 13 : (state.cam.zoom < 0.002 ? 7.5 : 10.2), ev.prehistoryType, col, isFocus);
    } else if (isMs) {
      ctx.globalAlpha = 1;
      drawMilestoneEmblem(sp.x, sp.y, isFocus ? 11.5 : 8.8, isFocus);
    } else {
      ctx.beginPath(); ctx.arc(sp.x, sp.y, isFocus ? 5.5 : 4, 0, Math.PI * 2);
      ctx.fillStyle = col; ctx.globalAlpha = 1; ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = theme.card; ctx.stroke();
    }

    roundRect(ctx, box.x, box.y, box.w, box.h, 7);
    ctx.fillStyle = theme.card;
    ctx.globalAlpha = isFocus ? 0.99 : 0.92;
    ctx.shadowColor = theme.isLight ? "rgba(15,23,42,0.10)" : "rgba(0,0,0,0.34)";
    ctx.shadowBlur = isFocus ? 14 : 4;
    ctx.shadowOffsetY = isFocus ? 3 : 1.5;
    ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.globalAlpha = 1;
    ctx.lineWidth = isSelected ? 2 : (isHovered ? 1.6 : 1);
    ctx.strokeStyle = isFocus ? col : theme.border;
    ctx.stroke();

    ctx.beginPath(); ctx.arc(box.x + 9, box.y + 10.5, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();

    ctx.font = "600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = theme.muted; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText(dateStr, box.x + 16, box.y + 10.5);

    ctx.font = "600 11.5px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = theme.fg;
    ctx.fillText(titleStr, box.x + 9, box.y + 24.5);
    ctx.restore();

    if (ev.wiki) drawWikiPill(box.x + box.w - 36, box.y + 3, ev);
    state.hitTargets.push({ id: ev.id, box, dotX: sp.x, dotY: sp.y, dotR: 13 });
  }

  for (const ev of ordered) {
    if (isFigureRecord(ev)) continue;
    const decStart = dateToDecimalYear(ev.year, ev.month, ev.day);
    const hasEnd = ev.endYear !== undefined && ev.endYear !== null && ev.endYear !== "";
    const decEnd = hasEnd ? dateToDecimalYear(ev.endYear, ev.endMonth, ev.endDay) : decStart;
    const sStart = yearToArcCm(decStart), sEnd = yearToArcCm(decEnd);
    if (sEnd < visMinS - 10 || sStart > visMaxS + 10) continue;

    const item = buildCardVisualData(ev);
    const { sp, pt, col, isWar, isWork, isUp, isRel, isPre, isFig, cardW, cardH } = item;
    if (sp.x < -240 || sp.x > canvasW + 240 || sp.y < -180 || sp.y > canvasH + 180) continue;

    if (ev.id === state.selectedEventId || ev.id === state.hoveredEventId) {
      focusCandidates.set(ev.id, item);
    }

    const visSpanPx = (Math.min(sEnd, visMaxS) - Math.max(sStart, visMinS)) * k;
    const hasInlineRibbonLabel = isFig || (hasEnd && (
      ((isWar || isUp || isRel || isPre) && visSpanPx >= 110) ||
      (!isWar && !isUp && !isRel && !isPre && getLaneStepPx() >= 10.5 && visSpanPx >= 80)
    ));

    let chosenBox = null;
    if (!hasInlineRibbonLabel && staticCards.length < maxStaticCards) {
      if (sp.x >= -20 && sp.x <= canvasW + 20 && sp.y >= -20 && sp.y <= canvasH + 20) {
        const prefSign = pt.kind === "arc" ? 1 : stableCardSide(ev.id);
        const distA = Math.max(22, Math.min(40, maxStemPx * 0.56));
        const distB = Math.max(46, Math.min(72, maxStemPx));
        const candidates = pt.kind === "arc"
          ? [{ sign: 1, dist: distA }, { sign: 1, dist: distB }]
          : [
              { sign: prefSign, dist: distA },
              { sign: -prefSign, dist: distA },
              { sign: prefSign, dist: distB }
            ];

        for (const cand of candidates) {
          const cx = sp.x + pt.nx * cand.sign * (cand.dist + cardH / 2);
          const cy = sp.y + pt.ny * cand.sign * (cand.dist + cardH / 2);
          const box = { x: cx - cardW / 2, y: cy - cardH / 2, w: cardW, h: cardH };
          const overlaps = placedBoxes.some(b =>
            box.x < b.x + b.w + 16 && box.x + box.w + 16 > b.x &&
            box.y < b.y + b.h + 12 && box.y + box.h + 12 > b.y
          );
          if (!overlaps) { chosenBox = box; break; }
        }
      }
    }

    if (chosenBox) {
      placedBoxes.push(chosenBox);
      const entry = { item, box: chosenBox };
      staticCards.push(entry);
      staticCardMap.set(ev.id, entry);
    } else {
      if (!hasEnd && !isWar && !isWork && !isUp && !isRel && !isPre && !isFig) {
        ctx.save();
        ctx.beginPath(); ctx.arc(sp.x, sp.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = theme.card; ctx.stroke();
        ctx.restore();
      }
      if (!isWar && !isWork && !isUp && !isRel && !isPre && !isFig) {
        state.hitTargets.push({ id: ev.id, box: null, dotX: sp.x, dotY: sp.y, dotR: 13 });
      }
    }
  }

  for (const entry of staticCards) {
    const id = entry.item.ev.id;
    if (id === state.selectedEventId || id === state.hoveredEventId) continue;
    paintCardItem(entry.item, entry.box, false, false);
  }

  const focusOrder = [];
  if (state.selectedEventId) focusOrder.push(state.selectedEventId);
  if (state.hoveredEventId && state.hoveredEventId !== state.selectedEventId) focusOrder.push(state.hoveredEventId);

  for (const fid of focusOrder) {
    const isSelected = fid === state.selectedEventId;
    const isHovered = fid === state.hoveredEventId;
    const existing = staticCardMap.get(fid);
    if (existing) {
      paintCardItem(existing.item, existing.box, isSelected, isHovered);
      continue;
    }
    const item = focusCandidates.get(fid);
    if (!item) continue;
    if (!isSelected && item.hasEnd) continue;

    const { sp, pt, cardW, cardH } = item;
    const prefSign = pt.kind === "arc" ? 1 : stableCardSide(fid);
    const dist = Math.max(24, Math.min(42, maxStemPx * 0.6));
    const rawX = sp.x + pt.nx * prefSign * (dist + cardH / 2) - cardW / 2;
    const rawY = sp.y + pt.ny * prefSign * (dist + cardH / 2) - cardH / 2;
    const focusBox = {
      x: Math.max(8, Math.min(canvasW - cardW - 8, rawX)),
      y: Math.max(8, Math.min(canvasH - cardH - 8, rawY)),
      w: cardW,
      h: cardH
    };
    paintCardItem(item, focusBox, isSelected, isHovered);
  }
}

function drawHoverIndicator() {
  if (!state.hoverCurve) return;
  const pt = evalCurveAtCm(state.geom, state.hoverCurve.s);
  const sp = worldToScreen(pt.x, pt.y);
  ctx.save();
  ctx.beginPath(); ctx.arc(sp.x, sp.y, 7.5, 0, Math.PI * 2);
  ctx.strokeStyle = theme.primary; ctx.lineWidth = 2; ctx.globalAlpha = 0.85; ctx.stroke();
  ctx.beginPath(); ctx.arc(sp.x, sp.y, 2.8, 0, Math.PI * 2);
  ctx.fillStyle = theme.primary; ctx.fill();
  ctx.restore();
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}

const zoomSlider = document.getElementById("zoomSlider");
let sliderDragging = false;

function syncZoomSlider() {
  if (sliderDragging) return;
  const { minZoom, maxZoom } = getZoomBounds();
  const t = (Math.log(state.cam.zoom) - Math.log(minZoom)) / (Math.log(maxZoom) - Math.log(minZoom));
  zoomSlider.value = String(Math.round(Math.max(0, Math.min(1, t)) * 1000));
}

function updateRulerHUD() {
  const pxPerCm = PX_PER_CM * state.cam.zoom;
  const niceCms = [0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000, 2000000, 5000000];
  let chosenCm = 1;
  for (const cm of niceCms) {
    const w = cm * pxPerCm;
    if (w >= 55 && w <= 155) { chosenCm = cm; break; }
    if (w < 55) chosenCm = cm;
  }
  const barPx = Math.max(36, Math.min(180, chosenCm * pxPerCm));
  const yearsEq = chosenCm / state.config.cmPerYear;

  let physLabel;
  if (chosenCm >= 100000) physLabel = `${+(chosenCm / 100000).toFixed(2)} km`;
  else if (chosenCm >= 100) physLabel = `${+(chosenCm / 100).toFixed(2)} m`;
  else if (chosenCm >= 1) physLabel = `${chosenCm} cm`;
  else physLabel = `${+(chosenCm * 10).toFixed(2)} mm`;

  let timeLabel;
  if (yearsEq >= 1) timeLabel = `= ${yearsEq.toLocaleString(getLocaleCode(), { maximumFractionDigits: 2 })} ${t("yearUnitShort")}`;
  else if (yearsEq * 12 >= 1) timeLabel = `≈ ${+(yearsEq * 12).toFixed(1)} ${t("monthUnitShort")}`;
  else {
    const dVal = yearsEq * 365.25;
    timeLabel = dVal >= 1 ? `≈ ${+dVal.toFixed(1)} ${t("dayUnitShort")}` : `≈ ${Math.round(dVal * 24)} h`;
  }

  document.getElementById("rulerBar").style.width = `${barPx.toFixed(1)}px`;
  document.getElementById("rulerPhysicalLabel").textContent = physLabel;
  document.getElementById("rulerTimeLabel").textContent = timeLabel;

  const pct = state.cam.zoom * 100;
  document.getElementById("zoomPercentLabel").textContent = pct >= 10
    ? `${Math.round(pct).toLocaleString(getLocaleCode())}%`
    : `${pct.toFixed(2)}%`;
  document.getElementById("lodLevelLabel").textContent = getLodInfo().label;
  syncZoomSlider();
}

let rafId = null;
function requestRender() {
  if (rafId !== null) return;
  rafId = requestAnimationFrame(renderFrame);
}

function renderFrame() {
  rafId = null;

  if (state.targetCam) {
    const t = state.targetCamSpeed || 0.25;
    const logZ = Math.log(state.cam.zoom);
    const logTarget = Math.log(state.targetCam.zoom);
    const nextZoom = Math.exp(logZ + (logTarget - logZ) * t);

    const curCenter = screenToWorld(canvasW / 2, canvasH / 2);
    const targetCenterX = (canvasW / 2 - state.targetCam.panX) / (PX_PER_CM * state.targetCam.zoom);
    const targetCenterY = (canvasH / 2 - state.targetCam.panY) / (PX_PER_CM * state.targetCam.zoom);
    const nextCx = curCenter.x + (targetCenterX - curCenter.x) * t;
    const nextCy = curCenter.y + (targetCenterY - curCenter.y) * t;

    state.cam.zoom = nextZoom;
    state.cam.panX = canvasW / 2 - nextCx * PX_PER_CM * nextZoom;
    state.cam.panY = canvasH / 2 - nextCy * PX_PER_CM * nextZoom;

    if (
      Math.abs(logTarget - logZ) < 0.003 &&
      Math.abs(state.targetCam.panX - state.cam.panX) < 0.8 &&
      Math.abs(state.targetCam.panY - state.cam.panY) < 0.8
    ) {
      state.cam = { ...state.targetCam };
      state.targetCam = null;
    } else {
      requestRender();
    }
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, canvasW, canvasH);

  const vb = getViewportWorldBounds(220);
  const visibleIntervals = getVisibleArcIntervals(state.geom, vb.minX, vb.maxX, vb.minY, vb.maxY);

  state.hitTargets = [];
  state.wikiHitTargets = [];
  drawFullTrack(visibleIntervals);
  drawGeologicalPeriods(visibleIntervals);
  drawCivFocusPeriods(visibleIntervals);
  drawSpans(visibleIntervals);
  drawSuccessionConnectors(visibleIntervals);
  drawTicks(visibleIntervals);
  drawWarsAndBattles(visibleIntervals);
  drawWrittenWorks(visibleIntervals);
  drawUprisings(visibleIntervals);
  drawReligions(visibleIntervals);
  drawPrehistory(visibleIntervals);
  drawFigures(visibleIntervals);
  drawMilestones(visibleIntervals);
  drawMeasurement();
  drawEvents(visibleIntervals);
  drawHoverIndicator();
  updateRulerHUD();
  if (typeof updateEraMinimap === "function") updateEraMinimap();
}

function resizeCanvas() {
  const rect = container.getBoundingClientRect();
  canvasW = Math.max(100, rect.width);
  canvasH = Math.max(100, rect.height);
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(canvasW * dpr);
  canvas.height = Math.round(canvasH * dpr);
  requestRender();
}

