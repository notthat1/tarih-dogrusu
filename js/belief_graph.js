// =========================================================================
// 10d. ETKİLEŞİMLİ SVG İLİŞKİSEL İNANÇ SİSTEMİ / PANTEON / İDEOLOJİ GRAFİĞİ
// =========================================================================
const beliefViewState = {
  civId: null,
  mode: "graph", // "graph" | "cards"
  selectedNodeKey: null
};

function wrapBeliefSvgText(text, maxChars, maxLines) {
  const clean = String(text || "").trim();
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    const cand = cur ? `${cur} ${w}` : w;
    if (cand.length <= maxChars) {
      cur = cand;
    } else {
      if (cur) lines.push(cur);
      cur = w.length > maxChars ? w.slice(0, maxChars - 1) + "…" : w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  // Eğer hâlâ kalan kelime varsa son satıra "…" ekle
  const joinedLen = lines.join(" ").length;
  if (joinedLen < clean.length - 2 && lines.length > 0) {
    const last = lines[lines.length - 1];
    if (!last.endsWith("…")) {
      lines[lines.length - 1] = last.length >= maxChars ? last.slice(0, maxChars - 1) + "…" : last + "…";
    }
  }
  return lines.slice(0, maxLines);
}

function buildBeliefGraphLayout(belief, col) {
  const layers = Array.isArray(belief.layers) ? belief.layers : [];
  const edges = Array.isArray(belief.edges) ? belief.edges : [];
  const svgW = 940;
  const outerPadX = 16;
  const tierPadX = 18;
  const topPad = 18;
  const headerH = 30;
  const bodyPadTop = 12;
  const bodyPadBottom = 16;
  const nodeH = 74;
  const rowGapY = 16;
  const interTierGap = 52;
  const maxPerRow = 4;

  // Tek katmanlı şemalarda görsel hiyerarşi için düğüm 0'ı üst çekirdek, kalanları alt katman yap
  let layoutTiers = [];
  if (layers.length === 1 && (layers[0].nodes || []).length >= 3) {
    const allNodes = layers[0].nodes;
    layoutTiers = [
      { label: layers[0].label, items: [{ key: "0-0", li: 0, ni: 0, node: allNodes[0] }] },
      { label: "", items: allNodes.slice(1).map((nd, idx) => ({ key: `0-${idx + 1}`, li: 0, ni: idx + 1, node: nd })) }
    ];
  } else {
    layoutTiers = layers.map((layer, li) => ({
      label: layer.label || "",
      items: (layer.nodes || []).map((nd, ni) => ({ key: `${li}-${ni}`, li, ni, node: nd }))
    }));
  }

  const nodeMap = new Map();
  const tierBoxes = [];
  let cursorY = topPad;

  layoutTiers.forEach((tier, ti) => {
    const items = tier.items;
    const count = Math.max(1, items.length);
    const numRows = Math.ceil(count / maxPerRow);
    const perRow = Math.ceil(count / numRows);
    const usableW = svgW - (outerPadX + tierPadX) * 2;
    const gapX = perRow >= 4 ? 14 : 18;
    const maxNodeW = perRow === 1 ? 330 : (perRow === 2 ? 290 : (perRow === 3 ? 255 : 210));
    const nodeW = Math.min(maxNodeW, Math.max(150, (usableW - gapX * (perRow - 1)) / perRow));

    const hasHeader = Boolean(tier.label);
    const hdrOffset = hasHeader ? headerH : 0;
    const contentH = numRows * nodeH + (numRows - 1) * rowGapY;
    const tierH = hdrOffset + bodyPadTop + contentH + bodyPadBottom;
    const tierTop = cursorY;

    tierBoxes.push({
      ti,
      x: outerPadX,
      y: tierTop,
      w: svgW - outerPadX * 2,
      h: tierH,
      headerH: hdrOffset,
      label: tier.label,
      tierNum: ti + 1
    });

    for (let r = 0; r < numRows; r++) {
      const rowItems = items.slice(r * perRow, (r + 1) * perRow);
      const rc = rowItems.length;
      const rowTotalW = rc * nodeW + (rc - 1) * gapX;
      const startX = (svgW - rowTotalW) / 2;
      const y = tierTop + hdrOffset + bodyPadTop + r * (nodeH + rowGapY);
      const cy = y + nodeH / 2;

      rowItems.forEach((it, colIdx) => {
        const x = startX + colIdx * (nodeW + gapX);
        nodeMap.set(it.key, {
          ...it,
          ti,
          rowInTier: r,
          colInRow: colIdx,
          x, y, w: nodeW, h: nodeH,
          cx: x + nodeW / 2,
          cy
        });
      });
    }

    cursorY = tierTop + tierH + interTierGap;
  });

  const resolvedEdges = [];
  for (const e of edges) {
    if (!e || !Array.isArray(e.from) || !Array.isArray(e.to)) continue;
    const fk = `${e.from[0]}-${e.from[1]}`;
    const tk = `${e.to[0]}-${e.to[1]}`;
    const a = nodeMap.get(fk);
    const b = nodeMap.get(tk);
    if (!a || !b || fk === tk) continue;
    resolvedEdges.push({ fromKey: fk, toKey: tk, a, b, label: e.label || "" });
  }

  const svgH = Math.max(220, cursorY - interTierGap + 22);
  return { svgW, svgH, col, tierBoxes, interTierGap, nodes: [...nodeMap.values()], nodeMap, edges: resolvedEdges };
}

function rectsOverlap(r1, r2, pad = 2) {
  return !(r1.x + r1.w + pad <= r2.x || r2.x + r2.w + pad <= r1.x || r1.y + r1.h + pad <= r2.y || r2.y + r2.h + pad <= r1.y);
}

function renderBeliefSvgGraph(belief, col) {
  const layout = buildBeliefGraphLayout(belief, col);
  const selKey = beliefViewState.selectedNodeKey;
  const connectedNodes = new Set();
  if (selKey) {
    connectedNodes.add(selKey);
    for (const e of layout.edges) {
      if (e.fromKey === selKey) connectedNodes.add(e.toKey);
      if (e.toKey === selKey) connectedNodes.add(e.fromKey);
    }
  }

  // Engel kutuları: tüm düğüm kartları + tüm katman başlık şeritleri (kenar etiketleri bunların üstüne ASLA binmez!)
  const obstacleRects = [
    ...layout.nodes.map(nd => ({ x: nd.x, y: nd.y, w: nd.w, h: nd.h })),
    ...layout.tierBoxes.filter(tb => tb.headerH > 0).map(tb => ({ x: tb.x, y: tb.y, w: tb.w, h: tb.headerH }))
  ];
  const placedPillRects = [];

  const tierSvg = layout.tierBoxes.map(tb => `
    <g>
      <rect x="${tb.x}" y="${tb.y}" width="${tb.w}" height="${tb.h}" rx="12" fill="var(--background)" fill-opacity="0.72" stroke="var(--border)" stroke-width="1" />
      ${tb.label ? `
        <path d="M ${tb.x + 12} ${tb.y} H ${tb.x + tb.w - 12} Q ${tb.x + tb.w} ${tb.y} ${tb.x + tb.w} ${tb.y + 12} V ${tb.y + tb.headerH} H ${tb.x} V ${tb.y + 12} Q ${tb.x} ${tb.y} ${tb.x + 12} ${tb.y} Z" fill="${col}" fill-opacity="0.09" />
        <line x1="${tb.x}" y1="${tb.y + tb.headerH}" x2="${tb.x + tb.w}" y2="${tb.y + tb.headerH}" stroke="var(--border)" stroke-width="0.9" />
        <text x="${tb.x + 14}" y="${tb.y + 19.5}" font-size="10.5" font-weight="700" fill="${col}" letter-spacing="0.45">${escapeHtml(tb.label.toUpperCase())}</text>
      ` : ""}
    </g>
  `).join("");

  const edgePathsSvg = [];
  const edgePillsSvg = [];

  layout.edges.forEach((e, idx) => {
    const isSameRow = Math.abs(e.a.cy - e.b.cy) < 10;
    let d, anchorX, anchorY;

    if (isSameRow) {
      const leftToRight = e.a.cx < e.b.cx;
      const colDiff = Math.abs(e.a.colInRow - e.b.colInRow);
      if (colDiff <= 1) {
        const x1 = leftToRight ? e.a.x + e.a.w : e.a.x;
        const x2 = leftToRight ? e.b.x - 3 : e.b.x + e.b.w + 3;
        const y1 = e.a.cy;
        d = `M ${x1} ${y1} L ${x2} ${y1}`;
        anchorX = (x1 + x2) / 2;
        anchorY = e.a.y + e.a.h + 9;
      } else {
        // Arada başka kart varsa kart sırasının altından temiz yay çiz
        const x1 = e.a.cx;
        const x2 = e.b.cx;
        const y1 = e.a.y + e.a.h;
        const y2 = e.b.y + e.b.h + 2;
        const dipY = Math.max(y1, y2) + 14;
        d = `M ${x1} ${y1} C ${x1} ${dipY}, ${x2} ${dipY}, ${x2} ${y2}`;
        anchorX = (x1 + x2) / 2;
        anchorY = dipY;
      }
    } else {
      const down = e.b.cy > e.a.cy;
      const x1 = e.a.cx;
      const y1 = down ? e.a.y + e.a.h : e.a.y;
      const x2 = e.b.cx;
      const y2 = down ? e.b.y - 3 : e.b.y + e.b.h + 3;

      // Bitişik katmanlar arası kenarları doğrudan iki katman arasındaki açık kanala yerleştir
      const tbA = layout.tierBoxes[e.a.ti];
      const tbB = layout.tierBoxes[e.b.ti];
      let channelY = (y1 + y2) / 2;
      if (down && tbA && tbB && e.b.ti === e.a.ti + 1) {
        channelY = tbA.y + tbA.h + layout.interTierGap / 2;
      } else if (!down && tbA && tbB && e.a.ti === e.b.ti + 1) {
        channelY = tbB.y + tbB.h + layout.interTierGap / 2;
      }
      d = `M ${x1} ${y1} C ${x1} ${channelY}, ${x2} ${channelY}, ${x2} ${y2}`;
      anchorX = (x1 + x2) / 2;
      anchorY = channelY;
    }

    const isHi = !selKey || e.fromKey === selKey || e.toKey === selKey;
    const pathOpacity = isHi ? (selKey ? 0.92 : 0.62) : 0.12;
    const strokeW = selKey && isHi ? 2.3 : 1.5;

    edgePathsSvg.push(`
      <g class="belief-edge" data-edge-idx="${idx}" opacity="${pathOpacity}">
        <path d="${d}" fill="none" stroke="${col}" stroke-width="${strokeW}" marker-end="url(#beliefArrow)" />
      </g>
    `);

    // Kenar etiketi yalnızca odaklanılan kenarlarda (veya seçim yokken çakışmayan açık kanallarda) en üst katmana çizilir
    if (e.label && isHi) {
      const lblTxt = e.label.length > 20 ? e.label.slice(0, 19) + "…" : e.label;
      const lblW = Math.min(132, Math.max(46, lblTxt.length * 6.0 + 16));
      const lblH = 17;

      // Çakışmasız pozisyon ara: merkez, yatay/dikey nazik kaymalar
      const candidates = [
        [0, 0], [0, -14], [0, 14], [-55, 0], [55, 0],
        [-55, -14], [55, -14], [-55, 14], [55, 14],
        [-110, 0], [110, 0], [0, -26], [0, 26]
      ];
      let bestRect = null;
      for (const [dx, dy] of candidates) {
        const cx = Math.max(24 + lblW / 2, Math.min(layout.svgW - 24 - lblW / 2, anchorX + dx));
        const cy = Math.max(12 + lblH / 2, Math.min(layout.svgH - 12 - lblH / 2, anchorY + dy));
        const rect = { x: cx - lblW / 2, y: cy - lblH / 2, w: lblW, h: lblH };
        const hitsObs = obstacleRects.some(o => rectsOverlap(rect, o, 2));
        const hitsPill = placedPillRects.some(p => rectsOverlap(rect, p, 3));
        if (!hitsObs && !hitsPill) {
          bestRect = rect;
          break;
        }
      }
      // Seçili düğümün kenarı için hiçbir tam boşluk bulunamazsa en azından diğer pillerle çakışmayanı yerleştir
      if (!bestRect && selKey) {
        for (const [dx, dy] of candidates) {
          const cx = Math.max(24 + lblW / 2, Math.min(layout.svgW - 24 - lblW / 2, anchorX + dx));
          const cy = Math.max(12 + lblH / 2, Math.min(layout.svgH - 12 - lblH / 2, anchorY + dy));
          const rect = { x: cx - lblW / 2, y: cy - lblH / 2, w: lblW, h: lblH };
          const hitsPill = placedPillRects.some(p => rectsOverlap(rect, p, 3));
          if (!hitsPill) { bestRect = rect; break; }
        }
      }
      if (bestRect) {
        placedPillRects.push(bestRect);
        const mx = bestRect.x + bestRect.w / 2;
        const my = bestRect.y + bestRect.h / 2;
        edgePillsSvg.push(`
          <g class="belief-edge-pill" pointer-events="none">
            <rect x="${bestRect.x}" y="${bestRect.y}" width="${bestRect.w}" height="${bestRect.h}" rx="8.5" fill="var(--card)" stroke="${col}" stroke-opacity="0.8" stroke-width="1.1" />
            <text x="${mx}" y="${my + 3.2}" text-anchor="middle" font-size="9.3" font-weight="600" fill="var(--foreground)">${escapeHtml(lblTxt)}</text>
          </g>
        `);
      }
    }
  });

  const clipDefs = layout.nodes.map((nd, i) => `
    <clipPath id="beliefClip_${i}">
      <rect x="${nd.x + 8}" y="${nd.y + 4}" width="${Math.max(20, nd.w - 14)}" height="${nd.h - 8}" rx="4" />
    </clipPath>
  `).join("");

  const nodesSvg = layout.nodes.map((nd, i) => {
    const isSel = selKey === nd.key;
    const isConn = !selKey || connectedNodes.has(nd.key);
    const opacity = isConn ? 1 : 0.34;
    const maxNameChars = Math.max(12, Math.floor((nd.w - 42) / 7.2));
    const maxRoleChars = Math.max(16, Math.floor((nd.w - 22) / 5.9));
    const nameTxt = nd.node.name.length > maxNameChars ? nd.node.name.slice(0, maxNameChars - 1) + "…" : nd.node.name;
    const roleLines = wrapBeliefSvgText(nd.node.role || "", maxRoleChars, 2);
    return `
      <g class="belief-node" data-node-key="${nd.key}" opacity="${opacity}" style="cursor:pointer;">
        <title>${escapeHtml(nd.node.name)}${nd.node.role ? " — " + escapeHtml(nd.node.role) : ""}</title>
        <rect x="${nd.x}" y="${nd.y}" width="${nd.w}" height="${nd.h}" rx="11"
          fill="var(--card)" stroke="${isSel ? col : "var(--border)"}"
          stroke-width="${isSel ? 2.5 : 1.25}" />
        <rect x="${nd.x}" y="${nd.y}" width="4.5" height="${nd.h}" rx="2" fill="${col}" />
        <g clip-path="url(#beliefClip_${i})">
          <text x="${nd.x + 12}" y="${nd.y + 23}" font-size="14.5">${escapeHtml(nd.node.icon || "✦")}</text>
          <text x="${nd.x + 33}" y="${nd.y + 22.5}" font-size="11.5" font-weight="700" fill="var(--foreground)">${escapeHtml(nameTxt)}</text>
          ${roleLines.map((ln, li) => `<text x="${nd.x + 12}" y="${nd.y + 42 + li * 13.5}" font-size="9.8" fill="var(--muted-foreground)">${escapeHtml(ln)}</text>`).join("")}
        </g>
      </g>`;
  }).join("");

  // Seçili düğüm bilgi şeridi
  let inspectorHtml = `<div class="p-2.5 rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)]/70 text-[11px] text-[var(--muted-foreground)] text-center">${escapeHtml(t("beliefSelectNodeHint"))}</div>`;
  if (selKey && layout.nodeMap.has(selKey)) {
    const sel = layout.nodeMap.get(selKey);
    const rels = layout.edges
      .filter(e => e.fromKey === selKey || e.toKey === selKey)
      .map(e => {
        const out = e.fromKey === selKey;
        const other = out ? e.b : e.a;
        const arrow = out ? "→" : "←";
        return `<button type="button" data-focus-node="${other.key}" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] text-[10.5px] cursor-pointer transition"><span>${arrow}</span><strong>${escapeHtml(other.node.name)}</strong>${e.label ? `<span class="opacity-75">(${escapeHtml(e.label)})</span>` : ""}</button>`;
      }).join("");
    inspectorHtml = `
      <div class="p-3 rounded-xl border bg-[var(--background)] shadow-xs" style="border-color:${col}">
        <div class="flex items-start gap-2.5">
          <span class="text-xl leading-none mt-0.5">${escapeHtml(sel.node.icon || "✦")}</span>
          <div class="min-w-0 flex-1">
            <div class="text-xs font-bold text-[var(--foreground)]">${escapeHtml(sel.node.name)}</div>
            <div class="text-xs text-[var(--muted-foreground)] mt-0.5 leading-relaxed">${escapeHtml(sel.node.role || "")}</div>
            ${rels ? `<div class="flex flex-wrap gap-1.5 mt-2">${rels}</div>` : ""}
          </div>
        </div>
      </div>`;
  }

  return `
    ${inspectorHtml}
    <div class="rounded-xl border border-[var(--border)] bg-[var(--background)]/45 p-2 overflow-x-auto thin-scroll">
      <svg viewBox="0 0 ${layout.svgW} ${layout.svgH}" class="w-full min-w-[680px] h-auto block select-none" role="img" aria-label="${escapeHtml(belief.title)}">
        <defs>
          <marker id="beliefArrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="${col}" />
          </marker>
          ${clipDefs}
        </defs>
        ${tierSvg}
        ${edgePathsSvg.join("")}
        ${nodesSvg}
        ${edgePillsSvg.join("")}
      </svg>
    </div>
  `;
}

function renderBeliefCardsView(belief, col) {
  const layers = Array.isArray(belief.layers) ? belief.layers : [];
  return `
    <div class="space-y-2.5">
      ${layers.map((layer, lIdx) => `
        <div class="rounded-xl border border-[var(--border)] bg-[var(--background)]/75 p-3">
          <div class="flex items-center gap-2 mb-2">
            <span class="w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center text-white shrink-0" style="background:${col}">${lIdx + 1}</span>
            <span class="text-xs font-bold text-[var(--foreground)] uppercase tracking-wide">${escapeHtml(layer.label)}</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            ${(layer.nodes || []).map((nd, nIdx) => `
              <div class="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] flex items-start gap-2 shadow-xs">
                <span class="text-base leading-none shrink-0 mt-0.5">${escapeHtml(nd.icon || "✦")}</span>
                <div class="min-w-0">
                  <div class="text-xs font-bold text-[var(--foreground)] leading-snug">${escapeHtml(nd.name)}</div>
                  <div class="text-[11px] text-[var(--muted-foreground)] leading-snug mt-0.5">${escapeHtml(nd.role || "")}</div>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
        ${lIdx < layers.length - 1 ? `<div class="flex justify-center text-[var(--muted-foreground)] text-sm font-bold leading-none select-none">↓</div>` : ""}
      `).join("")}
    </div>`;
}

function renderBeliefModalContent() {
  const civId = beliefViewState.civId;
  const belief = (typeof getLocalizedBelief === "function")
    ? getLocalizedBelief(civId)
    : (window.CIVILIZATION_BELIEFS && window.CIVILIZATION_BELIEFS[civId]);
  const civ = state.events.find(e => e.id === civId);
  const body = document.getElementById("beliefModalBody");
  if (!belief || !body) return;

  const col = belief.color || (civ ? (theme.catColors[civ.category] || theme.primary) : theme.primary);
  const typeLabels = {
    pantheon: t("beliefTypePantheon"),
    religion: t("beliefTypeReligion"),
    philosophy: t("beliefTypePhilosophy"),
    ideology: t("beliefTypeIdeology")
  };
  const titleEl = document.getElementById("beliefModalTitle");
  if (titleEl) titleEl.textContent = belief.title;
  const civNameEl = document.getElementById("beliefModalCivName");
  if (civNameEl) civNameEl.textContent = civ ? getLocalizedTitle(civ) : "";
  const badgeEl = document.getElementById("beliefModalTypeBadge");
  if (badgeEl) {
    badgeEl.textContent = typeLabels[belief.type] || belief.type;
    badgeEl.style.background = col;
  }

  const wikiUrl = getWikiUrl({ id: civId, wiki: belief.wiki || (civ && civ.wiki), title: civ ? civ.title : belief.title });
  const isGraph = beliefViewState.mode === "graph";

  // İlgili okunabilir kutsal/edebi metinler varsa şema içinde hızlı okuma bağlantısı göster (ör. Sümer ilahileri)
  let linkedTextsHtml = "";
  if (window.READABLE_TEXTS) {
    const linked = Object.entries(window.READABLE_TEXTS).filter(([, txt]) => txt.civId === civId);
    if (linked.length) {
      const lang = getLang();
      linkedTextsHtml = `
        <div class="p-2.5 rounded-xl border border-amber-500/30 bg-amber-500/8 flex flex-wrap items-center gap-1.5 text-xs">
          <span class="font-semibold text-amber-700 dark:text-amber-300 mr-1">📜 ${escapeHtml(t("primaryTextsTitle"))}:</span>
          ${linked.map(([workId, txt]) => {
            const loc = txt[lang] || txt.tr;
            return `<button type="button" data-open-text="${workId}" class="px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-300 font-medium text-[11px] cursor-pointer transition">📖 ${escapeHtml(loc.shortTitle || loc.title)}</button>`;
          }).join("")}
        </div>`;
    }
  }

  body.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="inline-flex rounded-lg border border-[var(--border)] bg-[var(--background)] p-0.5 text-xs">
        <button type="button" data-belief-mode="graph" class="px-2.5 py-1 rounded-md font-medium cursor-pointer transition ${isGraph ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"}">${escapeHtml(t("beliefViewGraph"))}</button>
        <button type="button" data-belief-mode="cards" class="px-2.5 py-1 rounded-md font-medium cursor-pointer transition ${!isGraph ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"}">${escapeHtml(t("beliefViewCards"))}</button>
      </div>
      ${wikiUrl ? `
        <a href="${escapeHtml(wikiUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-medium hover:opacity-90 transition">
          ${escapeHtml(t("wikiLinkLabel"))} ↗
        </a>` : ""}
    </div>
    <div class="p-3 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs leading-relaxed text-[var(--foreground)]">
      ${escapeHtml(belief.summary || "")}
    </div>
    ${linkedTextsHtml}
    ${isGraph ? renderBeliefSvgGraph(belief, col) : renderBeliefCardsView(belief, col)}
  `;

  body.querySelectorAll("button[data-belief-mode]").forEach(btn => {
    btn.addEventListener("click", () => {
      beliefViewState.mode = btn.dataset.beliefMode;
      renderBeliefModalContent();
    });
  });

  body.querySelectorAll("g.belief-node").forEach(g => {
    g.addEventListener("click", () => {
      const k = g.getAttribute("data-node-key");
      beliefViewState.selectedNodeKey = (beliefViewState.selectedNodeKey === k) ? null : k;
      renderBeliefModalContent();
    });
  });

  body.querySelectorAll("button[data-focus-node]").forEach(btn => {
    btn.addEventListener("click", () => {
      beliefViewState.selectedNodeKey = btn.dataset.focusNode;
      renderBeliefModalContent();
    });
  });

  body.querySelectorAll("button[data-open-text]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (typeof openTextReaderModal === "function") {
        openTextReaderModal(btn.dataset.openText);
      }
    });
  });
}

function openBeliefModal(civId) {
  const belief = (typeof getLocalizedBelief === "function")
    ? getLocalizedBelief(civId)
    : (window.CIVILIZATION_BELIEFS && window.CIVILIZATION_BELIEFS[civId]);
  const modal = document.getElementById("beliefModal");
  if (!belief || !modal) return;

  state.beliefModalOpen = true;
  beliefViewState.civId = civId;
  beliefViewState.selectedNodeKey = "0-0";

  renderBeliefModalContent();
  modal.classList.remove("hidden");
  const lang = getLang();
  if (lang !== "tr" && typeof ensureLocaleLoaded === "function" && (!localeBundles || !localeBundles[lang])) {
    ensureLocaleLoaded(lang).then(() => {
      if (state.beliefModalOpen && beliefViewState.civId === civId && getLang() === lang) {
        renderBeliefModalContent();
      }
    });
  }
}

function closeBeliefModal() {
  state.beliefModalOpen = false;
  const modal = document.getElementById("beliefModal");
  if (modal) modal.classList.add("hidden");
}

const btnCloseBelief = document.getElementById("btnCloseBeliefModal");
if (btnCloseBelief) btnCloseBelief.addEventListener("click", closeBeliefModal);
const beliefModalEl = document.getElementById("beliefModal");
if (beliefModalEl) {
  beliefModalEl.addEventListener("click", (e) => {
    if (e.target.id === "beliefModal") closeBeliefModal();
  });
}
