// =========================================================================
// 10d. ETKİLEŞİMLİ SVG İLİŞKİSEL İNANÇ SİSTEMİ / PANTEON / İDEOLOJİ GRAFİĞİ
// =========================================================================
const beliefViewState = {
  civId: null,
  mode: "graph", // "graph" | "cards"
  selectedNodeKey: null
};

function buildBeliefGraphLayout(belief, col) {
  const layers = Array.isArray(belief.layers) ? belief.layers : [];
  const edges = Array.isArray(belief.edges) ? belief.edges : [];
  const svgW = 880;
  const padX = 28;
  const topPad = 24;
  const tierGap = 132;
  const nodeH = 66;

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

  layoutTiers.forEach((tier, ti) => {
    const count = Math.max(1, tier.items.length);
    const usableW = svgW - padX * 2;
    const gap = Math.min(18, Math.max(10, 28 - count * 2));
    const maxNodeW = count === 1 ? 300 : (count === 2 ? 270 : 210);
    const nodeW = Math.min(maxNodeW, Math.max(106, (usableW - gap * (count - 1)) / count));
    const rowTotalW = count * nodeW + (count - 1) * gap;
    const startX = (svgW - rowTotalW) / 2;
    const cy = topPad + ti * tierGap + 48;

    tierBoxes.push({
      y: cy - nodeH / 2 - 26,
      h: nodeH + 38,
      label: tier.label,
      tierNum: ti + 1
    });

    tier.items.forEach((it, idx) => {
      const x = startX + idx * (nodeW + gap);
      const y = cy - nodeH / 2;
      nodeMap.set(it.key, {
        ...it,
        x, y, w: nodeW, h: nodeH,
        cx: x + nodeW / 2,
        cy
      });
    });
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

  const svgH = Math.max(210, topPad + layoutTiers.length * tierGap + 18);
  return { svgW, svgH, col, tierBoxes, nodes: [...nodeMap.values()], nodeMap, edges: resolvedEdges };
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

  const tierSvg = layout.tierBoxes.map(tb => `
    <g>
      <rect x="12" y="${tb.y}" width="${layout.svgW - 24}" height="${tb.h}" rx="12" fill="var(--background)" fill-opacity="0.72" stroke="var(--border)" stroke-width="1" />
      ${tb.label ? `<text x="24" y="${tb.y + 16}" font-size="10.5" font-weight="700" fill="${col}" letter-spacing="0.4">${escapeHtml(tb.label.toUpperCase())}</text>` : ""}
    </g>
  `).join("");

  const edgesSvg = layout.edges.map((e, idx) => {
    const isSameRow = Math.abs(e.a.cy - e.b.cy) < 10;
    let d, mx, my;
    if (isSameRow) {
      const x1 = e.a.cx < e.b.cx ? e.a.x + e.a.w : e.a.x;
      const x2 = e.a.cx < e.b.cx ? e.b.x : e.b.x + e.b.w;
      const y1 = e.a.cy;
      const y2 = e.b.cy;
      const lift = -22;
      d = `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${y1 + lift} ${x2} ${y2}`;
      mx = (x1 + x2) / 2;
      my = y1 + lift * 0.65;
    } else {
      const down = e.b.cy > e.a.cy;
      const x1 = e.a.cx;
      const y1 = down ? e.a.y + e.a.h : e.a.y;
      const x2 = e.b.cx;
      const y2 = down ? e.b.y - 3 : e.b.y + e.b.h + 3;
      const midY = (y1 + y2) / 2;
      d = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
      mx = (x1 + x2) / 2;
      my = midY;
    }
    const isHi = !selKey || e.fromKey === selKey || e.toKey === selKey;
    const opacity = isHi ? 0.92 : 0.18;
    const strokeW = selKey && isHi ? 2.4 : 1.7;
    const lblW = e.label ? Math.min(118, e.label.length * 6.2 + 12) : 0;
    return `
      <g class="belief-edge" data-edge-idx="${idx}" opacity="${opacity}">
        <path d="${d}" fill="none" stroke="${col}" stroke-width="${strokeW}" marker-end="url(#beliefArrow)" />
        ${e.label ? `
          <rect x="${mx - lblW / 2}" y="${my - 9}" width="${lblW}" height="18" rx="9" fill="var(--card)" stroke="${col}" stroke-opacity="0.65" stroke-width="1" />
          <text x="${mx}" y="${my + 3.5}" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--foreground)">${escapeHtml(e.label)}</text>
        ` : ""}
      </g>`;
  }).join("");

  const nodesSvg = layout.nodes.map(nd => {
    const isSel = selKey === nd.key;
    const isConn = !selKey || connectedNodes.has(nd.key);
    const opacity = isConn ? 1 : 0.34;
    const maxNameChars = Math.max(12, Math.floor((nd.w - 34) / 6.7));
    const maxRoleChars = Math.max(14, Math.floor((nd.w - 18) / 5.7));
    const nameTxt = nd.node.name.length > maxNameChars ? nd.node.name.slice(0, maxNameChars - 1) + "…" : nd.node.name;
    const roleRaw = nd.node.role || "";
    const roleTxt = roleRaw.length > maxRoleChars ? roleRaw.slice(0, maxRoleChars - 1) + "…" : roleRaw;
    return `
      <g class="belief-node" data-node-key="${nd.key}" opacity="${opacity}" style="cursor:pointer;">
        <rect x="${nd.x}" y="${nd.y}" width="${nd.w}" height="${nd.h}" rx="11"
          fill="var(--card)" stroke="${isSel ? col : "var(--border)"}"
          stroke-width="${isSel ? 2.6 : 1.3}" />
        <rect x="${nd.x}" y="${nd.y}" width="4.5" height="${nd.h}" rx="2" fill="${col}" />
        <text x="${nd.x + 14}" y="${nd.y + 24}" font-size="15">${escapeHtml(nd.node.icon || "✦")}</text>
        <text x="${nd.x + 34}" y="${nd.y + 24}" font-size="11.5" font-weight="700" fill="var(--foreground)">${escapeHtml(nameTxt)}</text>
        <text x="${nd.x + 14}" y="${nd.y + 45}" font-size="10" fill="var(--muted-foreground)">${escapeHtml(roleTxt)}</text>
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
        const other = out ? e.b.node.name : e.a.node.name;
        const arrow = out ? "→" : "←";
        return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--card)] border border-[var(--border)] text-[10.5px]"><span>${arrow}</span><strong>${escapeHtml(other)}</strong>${e.label ? `<span class="opacity-75">(${escapeHtml(e.label)})</span>` : ""}</span>`;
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
    <div class="rounded-xl border border-[var(--border)] bg-[var(--background)]/45 p-2 overflow-x-auto thin-scroll">
      <svg viewBox="0 0 ${layout.svgW} ${layout.svgH}" class="w-full min-w-[620px] h-auto block select-none" role="img" aria-label="${escapeHtml(belief.title)}">
        <defs>
          <marker id="beliefArrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="${col}" />
          </marker>
        </defs>
        ${tierSvg}
        ${edgesSvg}
        ${nodesSvg}
      </svg>
    </div>
    ${inspectorHtml}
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
            ${(layer.nodes || []).map(nd => `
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
