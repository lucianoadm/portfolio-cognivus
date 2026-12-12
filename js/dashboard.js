/* ==========================================================================
   PROJETO:      Portfólio Pessoal & Mapa Vivo de Capacidades — COGNIVUS
   ARQUIVO:      js/dashboard.js
   VERSÃO:       12.2.0 (CSP Estrita · CSSOM Zero-Inline + Cockpit 3D/Lista)
   DATA:         2026-12-11
   AUTOR:        Luciano P. de Moura (COGNIVUS)
   LINGUAGEM:    JavaScript (ES6+, zero dependências externas)
   DESCRIÇÃO:    Motor 3D esférico de 7 painéis + modo lista linear com
                 abertura automática em telas compactas (<= 900px), filtros
                 unificados e inspetor deslizante com links oficiais.
   ========================================================================== */
(() => {
  "use strict";

  const eixos = window.FORMACAO_EIXOS || [];

  const STATUS = {
    concluido: { label: "Concluído", short: "CONCL", color: "#5CD8B2" },
    andamento: { label: "Em andamento", short: "CURSO", color: "#EA9072" },
    pratico:   { label: "Prática / Atuação", short: "PRÁT", color: "#F5D27E" }
  };

  const AXIS_COLORS = {
    1: "#F5D27E",
    2: "#5CD8B2",
    3: "#E07A5F",
    4: "#D99B52",
    5: "#D495A6",
    6: "#E5A97C"
  };

  const SYNERGIES = [
    { a: 2, b: 5, label: "Jurimetria Aplicada", weight: 0.96 },
    { a: 3, b: 4, label: "Multi-Agentes & Sistemas", weight: 0.94 },
    { a: 1, b: 2, label: "Decisão Baseada em Dados", weight: 0.89 },
    { a: 1, b: 5, label: "Governança, LGPD & Compliance", weight: 0.92 },
    { a: 3, b: 5, label: "Legal AI & IA Explicável (XAI)", weight: 0.95 },
    { a: 2, b: 6, label: "Storytelling com Dados", weight: 0.86 }
  ];

  const CONFIG = {
    radarIntervalMs: 3600,
    maxLogRows: 42,
    mobileBreakpointPx: 900
  };

  const nf = new Intl.NumberFormat("pt-BR");
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cut = (s, n) => (String(s || "").length > n ? String(s).slice(0, n - 1) + "…" : String(s || ""));
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

  function safeHref(url) {
    const u = String(url || "").trim();
    if (!u) return "#";
    if (/^(https?:\/\/|\/|\.\/|[a-z0-9_.-]+\.html(#.*)?$)/i.test(u)) return u;
    return "#";
  }

  function fmtHours(h) {
    if (h == null) return "";
    const whole = Math.floor(h + 1e-9);
    const min = Math.round((h - whole) * 60);
    if (h < 10 && min > 0) return `${whole}h${min}m`;
    return `${nf.format(Math.round(h))}h`;
  }

  const canvas = el("universe-canvas");
  const ctx = canvas.getContext("2d");

  const state = {
    width: 900,
    height: 460,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    nodes: [],
    edges: [],
    stars: [],
    pulses: [],
    packets: [],
    activeFilter: "todos",
    activeAxis: 0,
    searchQuery: "",
    selectedId: null,
    hoveredId: null,
    radarNodeId: null,
    radarCursor: 0,
    radarLive: !reduceMotion,
    autoOrbit: !reduceMotion,
    showSynergies: true,
    logPaused: false,
    viewMode: "cockpit",
    activeRadStep: 0,
    rotX: 0.24,
    rotY: 0.48,
    velX: 0,
    velY: 0,
    targetRotX: null,
    targetRotY: null,
    zoom: 1.0,
    targetZoom: 1.0,
    dragging: false,
    dragMoved: false,
    lastPointerX: 0,
    lastPointerY: 0,
    lastRadarTime: Date.now(),
    projected: []
  };

  const hashMatch = window.location.hash.match(/^#eixo-(\d+)$/);
  if (hashMatch) {
    const hid = Number(hashMatch[1]);
    if (eixos.some(e => e.id === hid)) state.activeAxis = hid;
  }

  function initStarfield() {
    state.stars = Array.from({ length: 115 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.45 + Math.random() * 1.15,
      alpha: 0.10 + Math.random() * 0.28,
      warm: i % 3 !== 0,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function buildConstellation() {
    const nodes = [];
    const edges = [];
    const pillarNodes = new Map();
    const golden = Math.PI * (3 - Math.sqrt(5));

    eixos.forEach((eixo, idx) => {
      const phi = Math.acos(1 - (2 * (idx + 0.5)) / Math.max(1, eixos.length));
      const theta = golden * idx * 2.4 + 0.6;
      const rPillar = 0.58;
      const px = Math.sin(phi) * Math.cos(theta) * rPillar;
      const py = Math.cos(phi) * rPillar * 0.85;
      const pz = Math.sin(phi) * Math.sin(theta) * rPillar;

      const pNode = {
        id: `axis-${eixo.id}`,
        kind: "pillar",
        axisId: eixo.id,
        eixo,
        title: `${eixo.codigo} · ${eixo.curto}`,
        fullTitle: eixo.titulo,
        inst: `${eixo.itens.length} evidências auditáveis`,
        summary: eixo.resumo,
        status: "pratico",
        hours: eixo.itens.filter(i => i.h != null && i.status !== "andamento").reduce((a, b) => a + b.h, 0),
        local: `${eixo.itens.length} registros`,
        url: eixo.links && eixo.links[0] ? eixo.links[0].url : null,
        urlLabel: eixo.links && eixo.links[0] ? eixo.links[0].label : "Fonte oficial",
        color: AXIS_COLORS[eixo.id] || "#E8B95B",
        x: px, y: py, z: pz,
        degree: 0,
        pulsePhase: idx * 0.9
      };
      nodes.push(pNode);
      pillarNodes.set(eixo.id, pNode);

      const nItems = eixo.itens.length;
      eixo.itens.forEach((item, j) => {
        const ang1 = (j / Math.max(1, nItems)) * Math.PI * 2 + idx * 0.7;
        const spread = 0.42 + (j % 3) * 0.08;
        let vx = px * 1.55 + Math.cos(ang1) * spread;
        let vy = py * 1.55 + Math.sin(ang1) * spread * 0.85;
        let vz = pz * 1.55 + Math.sin(ang1 * 1.7 + j) * spread;
        const len = Math.hypot(vx, vy, vz) || 1;
        const shellR = 0.88 + (j % 4) * 0.045;
        vx = (vx / len) * shellR;
        vy = (vy / len) * shellR;
        vz = (vz / len) * shellR;

        const st = STATUS[item.status] || STATUS.concluido;
        const evNode = {
          id: `ev-${eixo.id}-${j}`,
          kind: "evidence",
          axisId: eixo.id,
          eixo,
          item,
          title: item.nome,
          fullTitle: item.nome,
          inst: item.inst,
          summary: item.desc,
          status: item.status,
          hours: item.h,
          nota: item.nota || "",
          local: item.local || "",
          url: item.url || null,
          urlLabel: item.urlLabel || "Abrir referência",
          color: st.color,
          x: vx, y: vy, z: vz,
          degree: 1,
          pulsePhase: (idx * 1.3 + j * 0.55) % (Math.PI * 2)
        };
        nodes.push(evNode);
        pNode.degree++;
        edges.push({
          source: pNode.id,
          target: evNode.id,
          kind: "axis-ev",
          weight: item.h && item.h >= 200 ? 0.92 : 0.72,
          label: eixo.curto
        });
      });
    });

    SYNERGIES.forEach(syn => {
      const a = pillarNodes.get(syn.a);
      const b = pillarNodes.get(syn.b);
      if (!a || !b) return;
      a.degree++;
      b.degree++;
      edges.push({
        source: a.id,
        target: b.id,
        kind: "synergy",
        weight: syn.weight,
        label: syn.label,
        axisA: syn.a,
        axisB: syn.b
      });
    });

    state.nodes = nodes;
    state.edges = edges;
    if (nodes.length) {
      const initial = state.activeAxis
        ? nodes.find(n => n.kind === "pillar" && n.axisId === state.activeAxis)
        : nodes.find(n => n.kind === "evidence");
      state.radarNodeId = (initial || nodes[0]).id;
    }
  }

  function nodeMatches(node) {
    if (state.activeAxis && node.axisId !== state.activeAxis) return false;
    if (node.kind === "evidence" && state.activeFilter !== "todos" && node.status !== state.activeFilter) return false;
    if (node.kind === "pillar" && state.activeFilter !== "todos") {
      if (!node.eixo.itens.some(i => i.status === state.activeFilter)) return false;
    }
    if (state.searchQuery) {
      const q = norm(state.searchQuery);
      return (
        norm(node.title).includes(q) ||
        norm(node.inst).includes(q) ||
        norm(node.summary).includes(q) ||
        norm(node.eixo.curto).includes(q)
      );
    }
    return true;
  }

  function updateKPIs() {
    const allItems = eixos.flatMap(e => e.itens);
    const sumBy = st => allItems.filter(i => i.status === st && i.h != null).reduce((a, b) => a + b.h, 0);
    const totalConcl = allItems.filter(i => i.status === "concluido").length;

    el("kpiTotal").textContent = allItems.length;
    el("kpiFormal").textContent = fmtHours(sumBy("concluido"));
    el("kpiPratico").textContent = fmtHours(sumBy("pratico"));
    el("kpiAndamento").textContent = fmtHours(sumBy("andamento"));
    el("headerSummary").textContent = `${eixos.length} eixos · ${totalConcl} formações concluídas · ${SYNERGIES.length} pontes interdisciplinares · fontes verificáveis`;
  }

  function pushLog(badgeKind, badgeText, msgHtml, nodeId = null) {
    const list = el("logList");
    const viewport = el("logViewport");
    const li = document.createElement("li");
    li.className = "log-row";

    const now = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    li.innerHTML = `
      <span class="log-time">${now}</span>
      <span class="log-badge ${esc(badgeKind)}">${esc(badgeText)}</span>
      <span class="log-msg">${msgHtml}</span>
    `;
    if (nodeId) li.addEventListener("click", () => selectNode(nodeId, true));

    list.prepend(li);
    while (list.children.length > CONFIG.maxLogRows) list.removeChild(list.lastChild);
    if (!state.logPaused) viewport.scrollTo({ top: 0, behavior: "smooth" });
  }

  function tickLogScroll() {
    const vp = el("logViewport");
    if (!state.logPaused && vp.scrollHeight > vp.clientHeight + 4) {
      vp.scrollTop += 0.34;
      if (vp.scrollTop + vp.clientHeight >= vp.scrollHeight - 2) vp.scrollTop = 0;
    }
  }

  function emitAuditLog(node, animate = true) {
    if (!node) return;
    if (animate) {
      state.radarNodeId = node.id;
      state.activeRadStep = 0;
      spawnPulse(node.id);
      spawnPackets(node.id);
    }

    if (node.kind === "pillar") {
      const syn = SYNERGIES.find(s => s.a === node.axisId || s.b === node.axisId);
      const synTxt = syn ? ` · ponte <span class="log-tag-hint">${esc(syn.label)}</span>` : "";
      pushLog("sinergia", "EIXO " + node.eixo.codigo, `Pilar <strong>${esc(node.eixo.curto)}</strong> (${node.eixo.itens.length} evidências)${synTxt}`, node.id);
    } else {
      const st = STATUS[node.status] || STATUS.concluido;
      const hTxt = node.hours != null ? ` · <span class="log-tag-hint">${esc(fmtHours(node.hours))}</span>` : (node.local ? ` · <span class="log-tag-hint">${esc(node.local)}</span>` : "");
      pushLog(node.status, st.short, `<strong>${esc(cut(node.title, 44))}</strong> — ${esc(cut(node.inst, 28))}${hTxt}`, node.id);
    }
  }

  function tickRadar() {
    if (!state.radarLive || state.viewMode !== "cockpit") return;
    const elapsed = Date.now() - state.lastRadarTime;
    el("radarProgress").style.width = `${Math.min(100, (elapsed / CONFIG.radarIntervalMs) * 100)}%`;
    if (elapsed < CONFIG.radarIntervalMs) return;

    state.lastRadarTime = Date.now();
    const pool = state.nodes.filter(n => n.kind === "evidence" && nodeMatches(n));
    if (!pool.length) return;
    state.radarCursor = (state.radarCursor + 1) % pool.length;
    emitAuditLog(pool[state.radarCursor], true);
  }

  function spawnPulse(nodeId) { state.pulses.push({ nodeId, progress: 0 }); }

  function spawnPackets(nodeId) {
    const node = state.nodes.find(n => n.id === nodeId);
    if (!node) return;
    const axisHubId = `axis-${node.axisId}`;
    const targets = state.edges.filter(e => e.source === nodeId || e.target === nodeId || (e.kind === "synergy" && (e.source === axisHubId || e.target === axisHubId)));
    targets.slice(0, 7).forEach(e => {
      state.packets.push({
        from: e.source === nodeId ? e.source : (e.target === nodeId ? e.target : e.source),
        to: e.source === nodeId ? e.target : (e.target === nodeId ? e.source : e.target),
        t: 0,
        speed: 0.015 + Math.random() * 0.009
      });
    });
  }

  function selectNode(nodeId, flyTo = false) {
    const node = state.nodes.find(n => n.id === nodeId);
    if (!node) return;
    state.selectedId = nodeId;
    state.radarNodeId = nodeId;
    state.activeRadStep = 0;
    renderInspector(node);
    spawnPulse(nodeId);
    spawnPackets(nodeId);

    if (flyTo) {
      state.autoOrbit = false;
      el("orbitBtn").classList.remove("active");
      const len = Math.hypot(node.x, node.y, node.z) || 1;
      state.targetRotY = -Math.atan2(node.x / len, node.z / len);
      state.targetRotX = Math.asin(Math.max(-0.88, Math.min(0.88, node.y / len)));
    }
    P.sig.focus = "";
    P.sig.exp = "";
  }

  function toggleAxis(axisId) {
    state.activeAxis = state.activeAxis === axisId ? 0 : axisId;
    renderAxisBar();
    renderStaticPanels();
    P.sig.exp = "";
    P.sig.flow = "";
    P.sig.focus = "";

    if (state.activeAxis) {
      const hub = state.nodes.find(n => n.id === `axis-${state.activeAxis}`);
      if (hub) {
        state.radarNodeId = hub.id;
        spawnPulse(hub.id);
        spawnPackets(hub.id);
        const len = Math.hypot(hub.x, hub.y, hub.z) || 1;
        state.targetRotY = -Math.atan2(hub.x / len, hub.z / len);
        state.targetRotX = Math.asin(Math.max(-0.88, Math.min(0.88, hub.y / len)));
      }
    }
  }

  function setStatusFilter(filterValue) {
    state.activeFilter = filterValue;
    ["statusFilterBar", "listStatusBar"].forEach(barId => {
      const bar = el(barId);
      if (!bar) return;
      bar.querySelectorAll(".status-pill").forEach(b => b.classList.toggle("active", b.dataset.filter === filterValue));
    });
    renderStaticPanels();
    P.sig.exp = "";
    P.sig.focus = "";
  }

  function renderInspector(node) {
    const st = STATUS[node.status] || STATUS.pratico;
    const axisColor = AXIS_COLORS[node.axisId] || "#E8B95B";

    const badgesWrap = el("inspBadges");
    badgesWrap.textContent = "";

    const axisBadge = document.createElement("span");
    axisBadge.className = "badge";
    axisBadge.style.borderColor = axisColor;
    axisBadge.style.color = axisColor;
    axisBadge.textContent = `Eixo ${node.eixo.codigo} · ${node.eixo.curto}`;

    const statusBadge = document.createElement("span");
    statusBadge.className = "badge";
    statusBadge.style.borderColor = st.color;
    statusBadge.style.color = st.color;
    statusBadge.textContent = node.kind === "pillar" ? "Pilar Integrador" : st.label;

    badgesWrap.appendChild(axisBadge);
    badgesWrap.appendChild(statusBadge);

    el("inspTitle").textContent = node.fullTitle;
    el("inspInst").textContent = node.inst;
    el("inspSummary").textContent = node.summary;

    const metaLines = [];
    if (node.hours != null && node.hours > 0) {
      metaLines.push(`Carga horária: ${fmtHours(node.hours)}${node.nota ? " (" + node.nota + ")" : ""}`);
    } else if (node.local) {
      metaLines.push(`Contexto: ${node.local}`);
    }
    if (node.kind === "evidence" && node.status === "andamento") {
      metaLines.push("Nota metodológica: carga em curso exibida à parte do total concluído.");
    }
    metaLines.push(`Eixo: ${node.eixo.titulo}`);
    el("inspMeta").innerHTML = metaLines.map(l => `<span>${esc(l)}</span>`).join("");

    const linkBtn = el("inspLink");
    const primaryUrl = node.url || (node.eixo.links && node.eixo.links[0] ? node.eixo.links[0].url : null);
    const primaryLabel = node.url ? node.urlLabel : (node.eixo.links && node.eixo.links[0] ? node.eixo.links[0].label : null);

    if (primaryUrl) {
      linkBtn.href = safeHref(primaryUrl);
      linkBtn.textContent = `${primaryLabel || "Abrir Fonte Oficial"} ↗`;
      if (/^https?:\/\//i.test(primaryUrl)) {
        linkBtn.target = "_blank";
        linkBtn.rel = "noopener";
      } else {
        linkBtn.removeAttribute("target");
        linkBtn.removeAttribute("rel");
      }
      linkBtn.hidden = false;
    } else {
      linkBtn.hidden = true;
    }

    el("inspAxisLinks").innerHTML = (node.eixo.links || []).map(l => {
      const ext = /^https?:\/\//i.test(l.url) ? ' target="_blank" rel="noopener"' : "";
      return `<a class="tag-link" href="${esc(safeHref(l.url))}"${ext}>${esc(l.label)} ↗</a>`;
    }).join("");

    const relatedSyns = SYNERGIES
      .filter(s => s.a === node.axisId || s.b === node.axisId)
      .map(s => {
        const otherId = s.a === node.axisId ? s.b : s.a;
        const otherAxis = eixos.find(e => e.id === otherId);
        return otherAxis ? {
          id: `axis-${otherAxis.id}`,
          title: `Eixo ${otherAxis.codigo} · ${otherAxis.curto}`,
          badge: `${Math.round(s.weight * 100)}%`,
          reason: `Sinergia: ${s.label}`
        } : null;
      }).filter(Boolean);

    const siblings = state.nodes
      .filter(n => n.kind === "evidence" && n.axisId === node.axisId && n.id !== node.id)
      .slice(0, 5)
      .map(n => ({
        id: n.id,
        title: n.title,
        badge: (STATUS[n.status] || STATUS.concluido).short,
        reason: n.inst
      }));

    el("inspRelated").innerHTML = [...relatedSyns, ...siblings].map(r => `
      <div class="corr-item" data-rel-id="${esc(r.id)}">
        <div class="corr-head">
          <span>${esc(cut(r.title, 34))}</span>
          <span class="corr-score">${esc(r.badge)}</span>
        </div>
        <div class="corr-reason">${esc(cut(r.reason, 46))}</div>
      </div>
    `).join("");

    el("inspector").classList.add("open");
  }

  const P = { sig: {}, last: 0 };
  const diff = (k, v) => (P.sig[k] === v ? false : ((P.sig[k] = v), true));

  function renderAxisBar() {
    const items = [
      { id: 0, label: "Todos", color: "#E8B95B" },
      ...eixos.map(e => ({ id: e.id, label: `${e.codigo} ${e.curto.split(" ")[0]}`, color: AXIS_COLORS[e.id] }))
    ];
    const bar = el("axisBar");
    bar.textContent = "";

    items.forEach(it => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cluster-pill" + (state.activeAxis === it.id ? " active" : "");
      btn.dataset.axis = String(it.id);

      const swatch = document.createElement("span");
      swatch.className = "cluster-swatch";
      swatch.style.backgroundColor = it.color;

      const lbl = document.createElement("span");
      lbl.textContent = it.label;

      btn.appendChild(swatch);
      btn.appendChild(lbl);
      bar.appendChild(btn);
    });
  }

  function renderExplorer() {
    const allEv = state.nodes.filter(n => n.kind === "evidence");
    const list = allEv.filter(nodeMatches).sort((a, b) => (b.hours || 0) - (a.hours || 0));
    el("expCount").textContent = `${list.length}/${allEv.length}`;

    const ul = el("expList");
    ul.textContent = "";

    list.forEach(n => {
      const right = n.hours != null ? fmtHours(n.hours) : (STATUS[n.status] || STATUS.pratico).short;
      const li = document.createElement("li");
      li.dataset.id = n.id;
      if (n.id === state.selectedId) li.className = "on";
      li.title = n.title;

      const dot = document.createElement("i");
      dot.style.backgroundColor = n.color;

      const span = document.createElement("span");
      span.textContent = n.title;

      const b = document.createElement("b");
      b.textContent = right;

      li.appendChild(dot);
      li.appendChild(span);
      li.appendChild(b);
      ul.appendChild(li);
    });
  }

  function renderFlow() {
    const W = 330, H = 152;
    const pos = new Map(eixos.map((e, i) => {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / eixos.length;
      return [e.id, { x: W / 2 + Math.cos(ang) * 112, y: H / 2 + Math.sin(ang) * 52 }];
    }));

    let svg = `<svg viewBox="0 0 ${W} ${H}">`;
    SYNERGIES.forEach(s => {
      const A = pos.get(s.a), B = pos.get(s.b);
      if (!A || !B) return;
      const hi = state.activeAxis === s.a || state.activeAxis === s.b;
      svg += `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="${hi ? "#F5D27E" : "#5E3D2E"}" stroke-width="${hi ? "1.9" : "1.1"}" stroke-opacity="${hi ? "0.95" : "0.62"}"/>`;
    });

    eixos.forEach(e => {
      const p = pos.get(e.id);
      const col = AXIS_COLORS[e.id] || "#E8B95B";
      svg += `
        <g class="fn${state.activeAxis === e.id ? " on" : ""}" data-axis="${e.id}">
          <rect x="${p.x - 45}" y="${p.y - 13}" width="90" height="26" rx="2.5" stroke="${col}"/>
          <text class="fn-t" x="${p.x}" y="${p.y - 1}" text-anchor="middle">${esc(e.codigo)} ${esc(cut(e.curto, 10))}</text>
          <text class="fn-c" x="${p.x}" y="${p.y + 9}" text-anchor="middle">${e.itens.length} evidências</text>
        </g>
      `;
    });
    el("flowBox").innerHTML = svg + "</svg>";
  }

  function renderAxisHoursAndMatrix() {
    const totals = eixos.map(e => {
      const h = e.itens.filter(i => i.h != null && i.status !== "andamento").reduce((a, b) => a + b.h, 0);
      return { eixo: e, h, count: e.itens.length };
    });
    const maxH = Math.max(1, ...totals.map(t => t.h));

    const barsUl = el("axisHoursBars");
    barsUl.textContent = "";

    totals.forEach(t => {
      const li = document.createElement("li");
      li.dataset.axis = String(t.eixo.id);
      if (state.activeAxis === t.eixo.id) li.className = "active-row";
      li.title = t.eixo.titulo;

      const span = document.createElement("span");
      span.textContent = `${t.eixo.codigo} ${t.eixo.curto}`;

      const u = document.createElement("u");
      const s = document.createElement("s");
      s.style.width = `${Math.max(12, Math.round((t.h / maxH) * 100))}%`;
      u.appendChild(s);

      const b = document.createElement("b");
      b.textContent = t.h > 0 ? fmtHours(t.h) : `${t.count} ev`;

      li.appendChild(span);
      li.appendChild(u);
      li.appendChild(b);
      barsUl.appendChild(li);
    });

    const synMap = new Map();
    SYNERGIES.forEach(s => {
      synMap.set(`${s.a}|${s.b}`, s);
      synMap.set(`${s.b}|${s.a}`, s);
    });

    const matrix = el("synergyMatrix");
    matrix.textContent = "";

    eixos.forEach(a => {
      eixos.forEach(b => {
        const cell = document.createElement("i");
        cell.dataset.a = String(a.id);
        cell.dataset.b = String(b.id);

        if (a.id === b.id) {
          cell.style.setProperty("--a", "0.24");
          cell.title = `${a.curto} (${a.itens.length} evidências)`;
        } else {
          const s = synMap.get(`${a.id}|${b.id}`);
          if (s) cell.className = "hot";
          cell.style.setProperty("--a", s ? "0.85" : "0.08");
          cell.title = s
            ? `${a.curto} ↔ ${b.curto}: ${s.label} (${Math.round(s.weight * 100)}%)`
            : `${a.curto} · ${b.curto}`;
        }
        matrix.appendChild(cell);
      });
    });
  }

  function renderSpokeAndHighlights() {
    const allEv = state.nodes.filter(n => n.kind === "evidence");
    const verifiable = allEv.filter(n => n.url || n.status === "concluido").length;
    const pct = Math.round((verifiable / Math.max(1, allEv.length)) * 100);
    const totalSpokes = 48;
    const filled = Math.round((pct / 100) * totalSpokes);
    const cx = 60, cy = 60;

    let lines = `<circle cx="${cx}" cy="${cy}" r="30" fill="#110B09" stroke="#33221A" stroke-width="1"/>`;
    for (let i = 0; i < totalSpokes; i++) {
      const ang = -Math.PI / 2 + (i / totalSpokes) * Math.PI * 2;
      const isOn = i < filled;
      const r1 = 35, r2 = isOn ? (i === filled - 1 ? 52 : 48) : 44;
      const col = !isOn ? "#35231B" : (i > totalSpokes * 0.72 ? "#5CD8B2" : (i > totalSpokes * 0.4 ? "#F5D27E" : "#D97757"));
      lines += `<line x1="${(cx + Math.cos(ang) * r1).toFixed(1)}" y1="${(cy + Math.sin(ang) * r1).toFixed(1)}" x2="${(cx + Math.cos(ang) * r2).toFixed(1)}" y2="${(cy + Math.sin(ang) * r2).toFixed(1)}" stroke="${col}" stroke-width="${isOn ? "2.1" : "1.2"}" stroke-linecap="round"/>`;
    }
    lines += `
      <text x="${cx}" y="${cy + 3}" text-anchor="middle" fill="#F5EDE6" font-family="Cascadia Code, Consolas, monospace" font-size="18" font-weight="800">${pct}%</text>
      <text x="${cx}" y="${cy + 15}" text-anchor="middle" fill="#9C8374" font-family="Cascadia Code, Consolas, monospace" font-size="7" letter-spacing="0.8">AUDITÁVEL</text>
    `;
    el("spokeGauge").innerHTML = lines;
    el("gaugeCap").textContent = `${verifiable}/${allEv.length} registros verificáveis`;

    const withLinks = allEv.filter(n => n.url).slice(0, 12);
    el("highlightsList").innerHTML = withLinks.map(n => `
      <li data-id="${esc(n.id)}" title="${esc(n.title)} — ${esc(n.urlLabel)}">
        <span class="${n.status === "concluido" ? "st-ok" : "st-hot"}">${esc(cut(n.urlLabel || "Fonte", 13))}</span> ${esc(cut(n.title, 26))}
      </li>
    `).join("");
  }

  function renderDensityBars() {
    const mx = Math.max(1, ...eixos.map(e => e.itens.length));
    const clBars = el("clBars");
    clBars.textContent = "";

    eixos.forEach(e => {
      const bar = document.createElement("div");
      bar.className = "cbar" + (state.activeAxis === e.id ? " is-active" : "");
      bar.dataset.axis = String(e.id);
      bar.title = `${e.titulo}: ${e.itens.length} evidências`;
      bar.style.height = `${Math.max(18, Math.round((e.itens.length / mx) * 100))}%`;
      bar.style.background = `linear-gradient(180deg, ${AXIS_COLORS[e.id]}, #6E3422)`;

      const cval = document.createElement("span");
      cval.className = "cval";
      cval.textContent = String(e.itens.length);

      const clbl = document.createElement("span");
      clbl.className = "clbl";
      clbl.textContent = `${e.codigo} ${e.curto.split(" ")[0]}`;

      bar.appendChild(cval);
      bar.appendChild(clbl);
      clBars.appendChild(bar);
    });

    const top = [...eixos].sort((a, b) => b.itens.length - a.itens.length)[0];
    el("p6Note").innerHTML = top
      ? `Maior densidade: <strong>${esc(top.curto)}</strong> (${top.itens.length} evidências)`
      : "6 eixos ativos";
  }

  function renderFocusAndStepper(focusId) {
    const node = state.nodes.find(n => n.id === focusId) || state.nodes[0];
    if (!node) return;

    el("hudTag").textContent = `EIXO ${node.eixo.codigo}`;
    el("hudName").textContent = cut(node.title, 38);

    const st = STATUS[node.status] || STATUS.pratico;
    const hVal = node.hours != null ? fmtHours(node.hours) : (node.local || "Marco institucional");
    const syns = SYNERGIES.filter(s => s.a === node.axisId || s.b === node.axisId);

    el("focusCode").innerHTML = [
      `<b>${esc(cut(node.title, 42))}</b>`,
      `eixo: <b>${esc(node.eixo.codigo)} · ${esc(node.eixo.curto)}</b>`,
      `fonte: ${esc(cut(node.inst, 38))}`,
      `status: <span class="${node.status === "concluido" ? "st-ok" : "st-hot"}">${esc(st.label)}</span> · ${esc(hVal)}`,
      ...syns.slice(0, 3).map(s => `▸ sinergia: <b>${esc(s.label)}</b> (${Math.round(s.weight * 100)}%)`)
    ].map(l => `<li>${l}</li>`).join("");

    const axisEvs = state.nodes.filter(n => n.kind === "evidence" && n.axisId === node.axisId && nodeMatches(n)).slice(0, 8);
    el("radTitle").textContent = `${node.eixo.codigo} · ${cut(node.eixo.curto, 20)}`;
    if (state.activeRadStep >= axisEvs.length) state.activeRadStep = 0;

    el("radTabs").innerHTML = Array.from({ length: 8 }, (_, idx) => {
      const it = axisEvs[idx];
      const on = it && idx === state.activeRadStep;
      return `<button type="button" class="step-btn${on ? " on" : ""}" data-step="${idx}" ${it ? `data-id="${esc(it.id)}" title="${esc(it.title)}"` : "disabled"}>${idx + 1}</button>`;
    }).join("");

    el("radRows").innerHTML = axisEvs.length
      ? axisEvs.map((it, idx) => `
          <li class="rad-row${idx === state.activeRadStep ? " hi" : ""}" data-id="${esc(it.id)}" data-step="${idx}">
            <span class="rad-pill rad-pill--${esc(it.status)}">${esc((STATUS[it.status] || STATUS.pratico).short)}</span>
            <span class="rad-lbl" title="${esc(it.title)}">${esc(cut(it.title, 28))}</span>
          </li>
        `).join("")
      : `<li class="rad-row"><span class="rad-lbl">Nenhuma evidência no filtro atual.</span></li>`;

    const W = 118, H = 114, cx = W / 2, cy = H / 2;
    let svg = `<svg viewBox="0 0 ${W} ${H}"><circle cx="${cx}" cy="${cy}" r="41" fill="none" stroke="#3B271E" stroke-dasharray="2 3"/>`;
    if (axisEvs.length) {
      const pts = axisEvs.map((it, i) => {
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / axisEvs.length;
        return { it, i, x: cx + Math.cos(ang) * 41, y: cy + Math.sin(ang) * 41 };
      });
      pts.forEach(p => {
        const hi = p.i === state.activeRadStep;
        svg += `<line x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}" stroke="${hi ? "#F5D27E" : "#6B4434"}" stroke-width="${hi ? "1.8" : "0.9"}"/>`;
      });
      pts.forEach(p => {
        const hi = p.i === state.activeRadStep;
        svg += `<g data-id="${esc(p.it.id)}" title="${esc(p.it.title)}"><circle cx="${p.x}" cy="${p.y}" r="${hi ? "4.6" : "3.2"}" fill="${hi ? "#F5D27E" : p.it.color}"/></g>`;
      });
    }
    const hubCol = AXIS_COLORS[node.axisId] || "#E8B95B";
    svg += `<circle cx="${cx}" cy="${cy}" r="9" fill="none" stroke="${hubCol}" opacity="0.55"/><circle cx="${cx}" cy="${cy}" r="4.8" fill="${hubCol}"/>`;
    el("radBox").innerHTML = svg + "</svg>";
  }

  function renderChecks() {
    const spent = Date.now() - state.lastRadarTime;
    const items = [
      ["orbitBtn", "Órbita 3D", state.autoOrbit],
      ["radarBtn", "Radar vivo", state.radarLive],
      ["toggleSyn", "Pontes sinergia", state.showSynergies],
      [null, "Auto-scroll log", !state.logPaused]
    ];
    el("chk").innerHTML = items.map(([action, label, on]) =>
      `<li class="${on ? "on " : ""}${action ? "c" : ""}"${action ? ` data-act="${action}"` : ""}><em>${on ? "✓" : ""}</em>${label}</li>`
    ).join("");

    const f = state.radarLive ? Math.min(20, Math.floor((spent / CONFIG.radarIntervalMs) * 20)) : 0;
    el("seg").innerHTML = Array.from({ length: 20 }, (_, i) => `<i${i < f ? ' class="f"' : ""}></i>`).join("");
    el("segCap").textContent = state.radarLive ? "LIVE" : "PAUSA";
  }

  function drawWave(now) {
    const t = now * 0.0022;
    const amp = 11 + Math.min(18, state.packets.length * 2.1 + state.pulses.length * 3);
    let d = "", lastY = 48;
    for (let x = 0; x <= 232; x += 6) {
      const y = 44 + Math.sin(x * 0.045 + t) * amp + Math.cos(x * 0.02 - t * 0.7) * 6;
      d += `${x ? "L" : "M"}${x} ${y.toFixed(1)} `;
      lastY = y;
    }
    el("wave").setAttribute("d", d);
    el("waveDot").setAttribute("cy", lastY.toFixed(1));
  }

  function renderStaticPanels() {
    renderFlow();
    renderAxisHoursAndMatrix();
    renderSpokeAndHighlights();
    renderDensityBars();
    renderListView();
  }

  function renderListView() {
    const filtering = state.activeFilter !== "todos" || state.activeAxis !== 0 || Boolean(state.searchQuery);
    let totalShown = 0;

    el("eixosListContainer").innerHTML = eixos.map(e => {
      if (state.activeAxis && e.id !== state.activeAxis) return "";
      const items = e.itens.filter(it => {
        if (state.activeFilter !== "todos" && it.status !== state.activeFilter) return false;
        if (state.searchQuery) {
          const q = norm(state.searchQuery);
          return norm(it.nome).includes(q) || norm(it.inst).includes(q) || norm(it.desc).includes(q) || norm(e.curto).includes(q);
        }
        return true;
      });
      if (!items.length) return "";
      totalShown += items.length;

      return `
        <details class="eixo-acc"${filtering || e.id === 1 || e.id === state.activeAxis ? " open" : ""}>
          <summary>
            <h3><span class="code">${esc(e.codigo)}</span>${esc(e.titulo)}</h3>
            <span class="count">${items.length} ${items.length === 1 ? "evidência" : "evidências"}</span>
          </summary>
          <div class="eixo-acc-body">
            <div class="evidence-grid">
              ${items.map(it => {
                const st = STATUS[it.status] || STATUS.concluido;
                const meta = it.h != null ? `${fmtHours(it.h)}${it.nota ? " · " + it.nota : ""}` : (it.local || "");
                const ext = it.url && /^https?:\/\//i.test(it.url) ? ' target="_blank" rel="noopener"' : "";
                return `
                  <article class="ev-card">
                    <div>
                      <div class="ev-card-top">
                        <span class="ev-badge ev-badge--${esc(it.status)}">${esc(st.label)}</span>
                        <span class="ev-hours">${esc(meta)}</span>
                      </div>
                      <h4>${esc(it.nome)}</h4>
                      <div class="ev-inst">${esc(it.inst)}</div>
                      <p class="ev-desc">${esc(it.desc)}</p>
                    </div>
                    ${it.url ? `<a class="ev-link" href="${esc(safeHref(it.url))}"${ext}>${esc(it.urlLabel || "Acessar fonte oficial")} ↗</a>` : ""}
                  </article>
                `;
              }).join("")}
            </div>
          </div>
        </details>
      `;
    }).join("");

    el("listSummaryText").textContent = `${totalShown} evidências exibidas. Use a busca ou os filtros abaixo para refinar por status.`;
  }

  function resizeCanvas() {
    if (!canvas.parentElement) return;
    state.width = canvas.parentElement.clientWidth || 800;
    state.height = canvas.parentElement.clientHeight || 420;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  }

  function project3D(x, y, z, radius, cx, cy, cosY, sinY, cosX, sinX) {
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    const fov = 3.25;
    const scale = fov / (fov - z2);
    return { sx: cx + x1 * radius * scale, sy: cy + y2 * radius * scale, z: z2, scale };
  }

  function drawWireframeSphere(radius, cx, cy, cosY, sinY, cosX, sinX) {
    ctx.save();
    ctx.strokeStyle = "rgba(217, 119, 87, 0.09)";
    ctx.lineWidth = 0.7;

    for (let lat = -60; lat <= 60; lat += 30) {
      const phi = (lat * Math.PI) / 180, rLat = Math.cos(phi), y = Math.sin(phi);
      ctx.beginPath();
      for (let lon = 0; lon <= 360; lon += 10) {
        const theta = (lon * Math.PI) / 180;
        const p = project3D(Math.cos(theta) * rLat, y, Math.sin(theta) * rLat, radius, cx, cy, cosY, sinY, cosX, sinX);
        if (lon === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();
    }

    for (let lon = 0; lon < 180; lon += 30) {
      const theta = (lon * Math.PI) / 180;
      ctx.beginPath();
      for (let lat = 0; lat <= 360; lat += 10) {
        const phi = (lat * Math.PI) / 180;
        const p = project3D(Math.cos(phi) * Math.cos(theta), Math.sin(phi), Math.cos(phi) * Math.sin(theta), radius, cx, cy, cosY, sinY, cosX, sinX);
        if (lat === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function tickPanels(now) {
    if (now - P.last < 120) return;
    P.last = now;
    const focus = state.hoveredId || state.selectedId || state.radarNodeId;
    if (diff("focus", `${focus}|${state.activeRadStep}|${state.activeFilter}|${state.activeAxis}|${state.searchQuery}`)) {
      renderFocusAndStepper(focus);
    }
    if (diff("exp", `${state.activeFilter}|${state.activeAxis}|${state.searchQuery}|${state.selectedId}`)) {
      renderExplorer();
    }
    if (diff("chk", `${state.autoOrbit}${state.radarLive}${state.showSynergies}${state.logPaused}${Math.floor(Date.now() / 300)}`)) {
      renderChecks();
    }
    drawWave(now);
  }

  function renderFrame(now) {
    tickRadar();
    tickLogScroll();
    tickPanels(now);

    if (state.viewMode !== "cockpit") {
      requestAnimationFrame(renderFrame);
      return;
    }

    if (state.targetRotY !== null && state.targetRotX !== null) {
      state.rotY += (state.targetRotY - state.rotY) * 0.08;
      state.rotX += (state.targetRotX - state.rotX) * 0.08;
      if (Math.abs(state.targetRotY - state.rotY) < 0.005 && Math.abs(state.targetRotX - state.rotX) < 0.005) {
        state.targetRotY = null;
        state.targetRotX = null;
      }
    } else if (!state.dragging) {
      if (state.autoOrbit) state.rotY += 0.0017;
      state.rotY += state.velY;
      state.rotX += state.velX;
      state.velY *= 0.93;
      state.velX *= 0.93;
    }
    state.rotX = Math.max(-1.35, Math.min(1.35, state.rotX));
    state.zoom += (state.targetZoom - state.zoom) * 0.1;

    ctx.clearRect(0, 0, state.width, state.height);
    const timeSec = now * 0.001;

    state.stars.forEach(s => {
      const tw = 0.65 + 0.35 * Math.sin(timeSec * 1.4 + s.phase);
      ctx.fillStyle = s.warm
        ? `rgba(245, 210, 126, ${s.alpha * tw})`
        : `rgba(92, 216, 178, ${s.alpha * tw * 0.7})`;
      ctx.beginPath();
      ctx.arc(s.x * state.width, s.y * state.height, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    const topSafe = 32, bottomSafe = 46;
    const usableH = Math.max(120, state.height - topSafe - bottomSafe);
    const cx = state.width * 0.5;
    const cy = topSafe + usableH * 0.49;
    const radius = Math.min(state.width * 0.40, usableH * 0.47) * state.zoom;
    const cosY = Math.cos(state.rotY), sinY = Math.sin(state.rotY);
    const cosX = Math.cos(state.rotX), sinX = Math.sin(state.rotX);

    const atm = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius * 1.42);
    atm.addColorStop(0, "rgba(232, 185, 91, 0.14)");
    atm.addColorStop(0.48, "rgba(217, 119, 87, 0.07)");
    atm.addColorStop(1, "rgba(11, 8, 7, 0)");
    ctx.fillStyle = atm;
    ctx.fillRect(0, 0, state.width, state.height);

    drawWireframeSphere(radius, cx, cy, cosY, sinY, cosX, sinX);

    const projMap = new Map();
    const projected = state.nodes.map(n => {
      const p = project3D(n.x, n.y, n.z, radius, cx, cy, cosY, sinY, cosX, sinX);
      const item = { node: n, ...p, matched: nodeMatches(n) };
      projMap.set(n.id, item);
      return item;
    });

    const focusId = state.hoveredId || state.selectedId || state.radarNodeId;
    const focusNode = state.nodes.find(n => n.id === focusId);

    ctx.save();
    state.edges.forEach(e => {
      if (e.kind === "synergy" && !state.showSynergies) return;
      const a = projMap.get(e.source), b = projMap.get(e.target);
      if (!a || !b) return;
      const avgZ = (a.z + b.z) * 0.5;
      const depthAlpha = Math.max(0.08, Math.min(1, (avgZ + 1.2) / 2.2));
      const bothMatched = a.matched && b.matched;
      const isFocus = focusId && (e.source === focusId || e.target === focusId);
      const isFocusAxisSyn = e.kind === "synergy" && focusNode && (e.axisA === focusNode.axisId || e.axisB === focusNode.axisId);

      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.lineTo(b.sx, b.sy);

      if (e.kind === "synergy") {
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = isFocusAxisSyn ? "#F5D27E" : "#D97757";
        ctx.lineWidth = isFocusAxisSyn ? 1.55 : 0.95;
        ctx.globalAlpha = depthAlpha * (isFocusAxisSyn ? 0.82 : 0.36);
      } else {
        ctx.setLineDash([]);
        ctx.strokeStyle = isFocus ? "#F5D27E" : "#8C6350";
        ctx.lineWidth = isFocus ? 1.35 : 0.65;
        ctx.globalAlpha = depthAlpha * (isFocus ? 0.85 : (bothMatched ? 0.22 : 0.05));
      }
      ctx.stroke();
    });
    ctx.restore();

    ctx.save();
    for (let i = state.packets.length - 1; i >= 0; i--) {
      const pk = state.packets[i];
      pk.t += pk.speed;
      if (pk.t >= 1) { state.packets.splice(i, 1); continue; }
      const a = projMap.get(pk.from), b = projMap.get(pk.to);
      if (!a || !b) continue;
      const px = a.sx + (b.sx - a.sx) * pk.t;
      const py = a.sy + (b.sy - a.sy) * pk.t;
      ctx.beginPath();
      ctx.arc(px, py, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = "#FFF2CE";
      ctx.shadowColor = "#F5D27E";
      ctx.shadowBlur = 11;
      ctx.fill();
    }
    ctx.restore();

    projected.sort((a, b) => a.z - b.z);
    state.projected = projected;

    projected.forEach(item => {
      const { node, sx, sy, z, scale, matched } = item;
      const depthFactor = Math.max(0.22, Math.min(1, (z + 1.25) / 2.25));
      const isFocus = focusId === node.id;
      const isPillar = node.kind === "pillar";
      const alpha = depthFactor * (matched ? 0.97 : 0.13);

      const baseR = isPillar ? 6.2 : (node.hours && node.hours >= 400 ? 3.5 : (node.url ? 2.8 : 2.3));
      const r = baseR * scale * (isFocus ? 1.48 : 1);

      if ((isFocus || isPillar) && matched && z > -0.35) {
        const breathe = (Math.sin(timeSec * 2.2 + node.pulsePhase) + 1) * 0.5;
        ctx.beginPath();
        ctx.arc(sx, sy, r + (isPillar ? 4.5 : 3) + breathe * 3.2, 0, Math.PI * 2);
        ctx.strokeStyle = isFocus ? "#F5D27E" : node.color;
        ctx.globalAlpha = (isFocus ? 0.55 : 0.28) * depthFactor;
        ctx.lineWidth = isPillar ? 1.1 : 0.85;
        ctx.stroke();
      }

      const glowR = r * (isFocus || isPillar ? 4.4 : 3.0);
      const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, glowR);
      glow.addColorStop(0, node.color);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = alpha * (isFocus || isPillar ? 0.60 : 0.30);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = alpha;
      ctx.fillStyle = node.color;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = alpha * 0.9;
      ctx.fillStyle = "#FFF8EB";
      ctx.beginPath();
      ctx.arc(sx - r * 0.25, sy - r * 0.25, Math.max(0.6, r * 0.3), 0, Math.PI * 2);
      ctx.fill();

      if (isPillar || isFocus) {
        const label = isPillar ? `${node.eixo.codigo} ${node.eixo.curto}` : cut(node.title, 34);
        ctx.globalAlpha = isFocus ? 0.98 : 0.78 * depthFactor;
        ctx.font = isPillar || isFocus ? "700 10.5px Cascadia Code, Consolas, monospace" : "500 9.5px Cascadia Code, Consolas, monospace";
        ctx.fillStyle = isFocus ? "#F5D27E" : "#F5EDE6";
        ctx.fillText(label, sx + r + 7, sy + 3.5);
      }
    });

    ctx.save();
    for (let i = state.pulses.length - 1; i >= 0; i--) {
      const p = state.pulses[i];
      p.progress += 0.017;
      if (p.progress >= 1) { state.pulses.splice(i, 1); continue; }
      const it = projMap.get(p.nodeId);
      if (!it) continue;
      ctx.beginPath();
      ctx.arc(it.sx, it.sy, 4 + p.progress * 32, 0, Math.PI * 2);
      ctx.strokeStyle = "#F5D27E";
      ctx.globalAlpha = (1 - p.progress) * 0.72;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    requestAnimationFrame(renderFrame);
  }

  function hitTest(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left, y = clientY - rect.top;
    for (let i = state.projected.length - 1; i >= 0; i--) {
      const it = state.projected[i];
      const tol = it.node.kind === "pillar" ? 16 : 12;
      if (it.matched && Math.hypot(x - it.sx, y - it.sy) <= tol) return it;
    }
    return null;
  }

  canvas.addEventListener("pointerdown", e => {
    state.dragging = true;
    state.dragMoved = false;
    state.lastPointerX = e.clientX;
    state.lastPointerY = e.clientY;
    state.targetRotX = null;
    state.targetRotY = null;
  });

  window.addEventListener("pointermove", e => {
    if (state.dragging) {
      const dx = e.clientX - state.lastPointerX, dy = e.clientY - state.lastPointerY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) state.dragMoved = true;
      state.rotY += dx * 0.0055;
      state.rotX += dy * 0.0055;
      state.velY = dx * 0.0022;
      state.velX = dy * 0.0022;
      state.lastPointerX = e.clientX;
      state.lastPointerY = e.clientY;
      return;
    }

    const tip = el("tooltip");
    if (e.target !== canvas) {
      state.hoveredId = null;
      tip.classList.remove("visible");
      return;
    }

    const hit = hitTest(e.clientX, e.clientY);
    if (hit) {
      state.hoveredId = hit.node.id;
      canvas.style.cursor = "pointer";
      const st = STATUS[hit.node.status] || STATUS.pratico;
      el("tipTitle").textContent = hit.node.title;
      el("tipSub").textContent = hit.node.kind === "pillar"
        ? `${hit.node.eixo.itens.length} evidências · clique para inspecionar`
        : `${st.label} · ${hit.node.hours != null ? fmtHours(hit.node.hours) : (hit.node.local || hit.node.eixo.curto)}`;
      tip.style.left = `${e.clientX}px`;
      tip.style.top = `${e.clientY}px`;
      tip.classList.add("visible");
    } else {
      state.hoveredId = null;
      canvas.style.cursor = "grab";
      tip.classList.remove("visible");
    }
  });

  window.addEventListener("pointerup", e => {
    if (state.dragging && !state.dragMoved && e.target === canvas) {
      const hit = hitTest(e.clientX, e.clientY);
      if (hit) selectNode(hit.node.id, true);
      else { state.selectedId = null; el("inspector").classList.remove("open"); }
    }
    state.dragging = false;
  });

  canvas.addEventListener("dblclick", e => {
    const hit = hitTest(e.clientX, e.clientY);
    if (hit && hit.node.url) {
      const href = safeHref(hit.node.url);
      if (/^https?:\/\//i.test(href)) window.open(href, "_blank", "noopener");
      else window.location.href = href;
    }
  });

  canvas.addEventListener("wheel", e => {
    e.preventDefault();
    state.targetZoom = Math.max(0.58, Math.min(2.15, state.targetZoom - e.deltaY * 0.0008));
  }, { passive: false });

  function setViewMode(mode, autoMobile = false) {
    state.viewMode = mode;
    const isList = mode === "lista";
    el("main").hidden = isList;
    el("listView").hidden = !isList;
    el("modeBadge").textContent = isList ? "MODO LISTA" : "COCKPIT ATIVO";

    el("modeSwitch").querySelectorAll(".mode-btn").forEach(btn => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    const note = el("listMobileNote");
    if (note) note.hidden = !(isList && autoMobile);

    if (!isList) {
      requestAnimationFrame(resizeCanvas);
    } else {
      state.selectedId = null;
      el("inspector").classList.remove("open");
      renderListView();
    }
  }

  el("modeSwitch").addEventListener("click", e => {
    const btn = e.target.closest(".mode-btn");
    if (btn) setViewMode(btn.dataset.mode, false);
  });
  el("backToCockpitBtn").addEventListener("click", () => setViewMode("cockpit", false));

  el("orbitBtn").addEventListener("click", function () {
    state.autoOrbit = !state.autoOrbit;
    this.classList.toggle("active", state.autoOrbit);
  });
  el("radarBtn").addEventListener("click", function () {
    state.radarLive = !state.radarLive;
    this.classList.toggle("active", state.radarLive);
  });
  el("searchInput").addEventListener("input", e => {
    state.searchQuery = e.target.value.trim();
    if (state.viewMode === "lista") renderListView();
  });

  el("hudCallout").addEventListener("click", () => {
    const id = state.selectedId || state.radarNodeId;
    if (id) selectNode(id, true);
  });
  el("closeInspector").addEventListener("click", () => {
    state.selectedId = null;
    el("inspector").classList.remove("open");
  });
  el("inspRelated").addEventListener("click", e => {
    const it = e.target.closest("[data-rel-id]");
    if (it) selectNode(it.dataset.relId, true);
  });

  ["statusFilterBar", "listStatusBar"].forEach(barId => {
    const bar = el(barId);
    if (!bar) return;
    bar.addEventListener("click", e => {
      const btn = e.target.closest("[data-filter]");
      if (btn) setStatusFilter(btn.dataset.filter);
    });
  });

  el("axisBar").addEventListener("click", e => {
    const btn = e.target.closest("[data-axis]");
    if (btn) toggleAxis(Number(btn.dataset.axis));
  });

  ["flowBox", "axisHoursBars", "clBars"].forEach(id => el(id).addEventListener("click", e => {
    const t = e.target.closest("[data-axis]");
    if (t) toggleAxis(Number(t.dataset.axis));
  }));

  el("synergyMatrix").addEventListener("click", e => {
    const cell = e.target.closest("i[data-a]");
    if (!cell) return;
    const a = Number(cell.dataset.a), b = Number(cell.dataset.b);
    toggleAxis(state.activeAxis === a ? b : a);
  });

  ["expList", "highlightsList", "radBox", "radRows"].forEach(id => el(id).addEventListener("click", e => {
    const t = e.target.closest("[data-id]");
    if (t) selectNode(t.dataset.id, true);
  }));

  el("radTabs").addEventListener("mouseover", e => {
    const b = e.target.closest(".step-btn:not(:disabled)");
    if (b) { state.activeRadStep = Number(b.dataset.step); P.sig.focus = ""; }
  });
  el("radTabs").addEventListener("click", e => {
    const b = e.target.closest(".step-btn[data-id]");
    if (b) selectNode(b.dataset.id, true);
  });

  el("chk").addEventListener("click", e => {
    const li = e.target.closest("[data-act]");
    if (!li) return;
    if (li.dataset.act === "toggleSyn") state.showSynergies = !state.showSynergies;
    else el(li.dataset.act).click();
  });

  const logDock = el("logDock");
  logDock.addEventListener("mouseenter", () => { state.logPaused = true; el("scrollStatusLabel").textContent = "PAUSADO P/ LEITURA"; });
  logDock.addEventListener("mouseleave", () => { state.logPaused = false; el("scrollStatusLabel").textContent = "AUTO-SCROLL ATIVO"; });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      state.selectedId = null;
      el("inspector").classList.remove("open");
    }
  });

  new ResizeObserver(resizeCanvas).observe(canvas.parentElement);
  window.addEventListener("resize", resizeCanvas);

  /* Inicialização */
  initStarfield();
  buildConstellation();
  updateKPIs();
  renderAxisBar();
  renderStaticPanels();
  resizeCanvas();

  el("orbitBtn").classList.toggle("active", state.autoOrbit);
  el("radarBtn").classList.toggle("active", state.radarLive);

  pushLog("sinergia", "PORTFÓLIO", `Constelação carregada: <strong>${eixos.length} eixos</strong> · <strong>${state.nodes.filter(n => n.kind === "evidence").length} evidências auditáveis</strong>`);
  state.nodes.filter(n => n.kind === "evidence").slice(0, 5).forEach(n => emitAuditLog(n, false));

  /* Em telas móveis (<= 900px), inicia em Lista Completa para leitura imediata */
  if (window.innerWidth <= CONFIG.mobileBreakpointPx) {
    setViewMode("lista", true);
  } else {
    setViewMode("cockpit", false);
  }

  requestAnimationFrame(renderFrame);
})();