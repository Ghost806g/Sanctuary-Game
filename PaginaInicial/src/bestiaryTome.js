// =========================================================================
//  BESTIÁRIO — MOTOR DO TOMO 3D DARK-FANTASY (GPU 60 FPS, ZERO HTML2CANVAS)
// =========================================================================

const AVAILABLE_BESTIARY_FILES = new Set([
  "abominacao_carne_derretida",
  "amalgama_ossos",
  "aranha_criptas",
  "artorias_o_corrompido",
  "arvore_podre_andante",
  "belial_avatar_mentiroso",
  "besta_sanguinaria",
  "bruxa_menor",
  "cao_infectado",
  "cao_infernal",
  "carrasco_zumbi",
  "cavaleiro_crisol",
  "corvo_da_podridao",
  "cultista_de_chamas",
  "cultista_do_lodo",
  "demonio_capra",
  "demonio_fornalha_menor",
  "diablo_o_absoluto_mal_supremo",
  "diabrete_ferreiro",
  "diabrete_flamejante",
  "dragao_magma_terrestre",
  "dulahn_algoz",
  "elemental_do_fogo",
  "escravo_de_cinzas",
  "esqueleto_carbonizado",
  "esqueleto_guarda",
  "esqueleto_mago",
  "golem_de_magma",
  "hidra_corrompida",
  "ignis_arauto_chamas",
  "lagarto_de_lava",
  "lagarto_escamoso",
  "lich_desperto_do_abismo",
  "lodo_acido",
  "lodo_carnivoro",
  "lorde_necromante_do_abismo",
  "macaco_guardiao",
  "mineiro_enlouquecido",
  "morcego_de_fogo",
  "morcego_vampiro",
  "morte_menor",
  "o_acougueiro_carniceiro_abissal",
  "o_omen_caido",
  "paladino_corrompido",
  "passaro_de_fogo",
  "perseguidor_flutuante",
  "priscilla_a_desperta",
  "rato_mutante",
  "rato_tumular",
  "rei_de_cristal_estilhacado",
  "rei_esqueleto_ancestral_senhor_dos_ossos",
  "roda_esqueletos",
  "salamandra_de_obsidiana",
  "sanguessuga_gigante",
  "sapo_demoniaco",
  "senhor_da_forja",
  "senhor_do_eclipse_eterno",
  "sucubo_torturadora",
  "troll_de_podridao",
  "verme_da_lama",
  "verme_de_magma",
  "verme_de_rocha",
  "vex_a_bruxa",
  "vex_bruxa",
  "zodd_imortal",
  "zumbi_putrefo",
]);

const PORTRAIT_ALIASES = {
  sapo_demoniaco: "sapo_demoniaco",
  cultista_lodo: "cultista_do_lodo",
  golem_magma: "golem_de_magma",
  golem_de_magma_anciao: "golem_de_magma",
  ignis_arauto: "ignis_arauto_chamas",
  lodo_carnivoro: "lodo_carnivoro",
  zumbi_putrido: "zumbi_putrefo",
  roda_de_esqueletos: "roda_esqueletos",
  aranha_das_criptas: "aranha_criptas",
  cavaleiro_do_crisol_decaido: "cavaleiro_crisol",
  amalgama_de_ossos: "amalgama_ossos",
  demonio_de_fornalha_menor: "demonio_fornalha_menor",
  zodd_o_imortal: "zodd_imortal",
  elementar_fogo: "elemental_do_fogo",
  diabrete_flamejante: "diabrete_flamejante",
  lagarto_lava: "lagarto_de_lava",
  salamandra_obsidiana: "salamandra_de_obsidiana",
  dragon_filhote: "dragao_magma_terrestre",
  dragao_filhote: "dragao_magma_terrestre",
  gigante_de_cinzas: "escravo_de_cinzas",
  guarda_fogo_ancestral: "ignis_arauto_chamas",
  cavaleiro_negro_de_fumaca: "cavaleiro_crisol",
  wyvern_vermelho_menor: "dragao_magma_terrestre",
  centopei_de_lava: "verme_de_magma",
  centopeia_de_lava: "verme_de_magma",
  madeira_viva: "arvore_podre_andante",
  ent_corrompido: "arvore_podre_andante",
  esqueleto_magico: "esqueleto_mago",
  cavaleiro_caido: "paladino_corrompido",
  ratos_de_biblioteca: "rato_tumular",
  dragao_de_magma_terrestre: "dragao_magma_terrestre",
  abominacao_de_carne_derretida: "abominacao_carne_derretida",
};

const BIOME_CHAPTERS = [
  { key: "catacumbas", label: "Catacumbas", full: "Catacumbas Sombrias", color: "#d4a373", bg: "assets/images/biomes/bg_catacumbas.webp" },
  { key: "pantano", label: "Pântano", full: "Pântano da Peste", color: "#4ade80", bg: "assets/images/biomes/bg_pantano.webp" },
  { key: "forja", label: "Forja", full: "Forja Profana do Abismo", color: "#fb923c", bg: "assets/images/biomes/bg_forja.webp" },
  { key: "magma", label: "Magma", full: "Cavernas de Magma", color: "#ef4444", bg: "assets/images/biomes/bg_magma.webp" },
  { key: "floresta", label: "Floresta", full: "Floresta das Sombras", color: "#a78bfa", bg: "assets/images/biomes/bg_floresta.webp" },
  { key: "cristal", label: "Cristal", full: "Abismo de Cristal", color: "#38bdf8", bg: "assets/images/biomes/bg_cristal.webp" },
  { key: "eclipse", label: "Eclipse", full: "Corredores do Eclipse", color: "#f43f5e", bg: "assets/images/sanctuary_world_map.jpg" },
];

function normKey(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function resolveBiomeMeta(rawBiome) {
  const n = normKey(rawBiome);
  if (n.includes("catacumba")) return BIOME_CHAPTERS[0];
  if (n.includes("pantano")) return BIOME_CHAPTERS[1];
  if (n.includes("forja")) return BIOME_CHAPTERS[2];
  if (n.includes("magma")) return BIOME_CHAPTERS[3];
  if (n.includes("floresta")) return BIOME_CHAPTERS[4];
  if (n.includes("cristal")) return BIOME_CHAPTERS[5];
  if (n.includes("eclipse")) return BIOME_CHAPTERS[6];
  return BIOME_CHAPTERS[0];
}

function resolvePortraitUrl(mob) {
  const nid = normKey(mob.id);
  const nname = normKey(mob.name);
  if (AVAILABLE_BESTIARY_FILES.has(nid)) return `bestiary/${nid}.webp`;
  if (PORTRAIT_ALIASES[nid]) return `bestiary/${PORTRAIT_ALIASES[nid]}.webp`;
  if (AVAILABLE_BESTIARY_FILES.has(nname)) return `bestiary/${nname}.webp`;
  if (PORTRAIT_ALIASES[nname]) return `bestiary/${PORTRAIT_ALIASES[nname]}.webp`;
  return null;
}

// Estado do Tomo 3D
const tomeState = {
  isOpen: false,
  spreadIndex: 0, // 0 = Índice Geral, 1..N = Monstro (spreadIndex - 1)
  mobs: [],
  savedKills: {},
  indexSearch: "",
  aiCache: {},
  expandedSpreads: new Set(),
  isAnimating: false,
  keyBound: false,
  hooks: {
    getMobs: () => [],
    getKills: () => ({}),
    getKillCount: () => 0,
    playPaper: () => {},
    fetchAiLore: null,
  },
};

function getMobKills(mob) {
  const v = tomeState.hooks.getKillCount(tomeState.savedKills, mob);
  return v !== null && v !== undefined ? Number(v) : Number(mob.abates || 0);
}

function triggerPageFlipAnim(direction) {
  const leaf = document.getElementById("tome-flip-leaf");
  if (!leaf) return;
  leaf.classList.remove("flip-next", "flip-prev");
  void leaf.offsetWidth;
  leaf.classList.add(direction >= 0 ? "flip-next" : "flip-prev");
  tomeState.isAnimating = true;
  setTimeout(() => {
    leaf.classList.remove("flip-next", "flip-prev");
    tomeState.isAnimating = false;
  }, 450);
}

function renderRibbons() {
  const bar = document.getElementById("tome-ribbons-bar");
  if (!bar) return;

  const currentMob = tomeState.spreadIndex > 0 ? tomeState.mobs[tomeState.spreadIndex - 1] : null;
  const currentBiomeKey = currentMob ? resolveBiomeMeta(currentMob.biome).key : "index";

  let html = `<button type="button" class="tome-ribbon-btn${currentBiomeKey === "index" ? " active" : ""}" style="--rib-color:#fbbf24;" onclick="window.tomeGoToSpread(0)">Índice</button>`;

  BIOME_CHAPTERS.forEach((b) => {
    const firstIdx = tomeState.mobs.findIndex((m) => resolveBiomeMeta(m.biome).key === b.key);
    if (firstIdx === -1) return;
    const isActive = currentBiomeKey === b.key;
    html += `<button type="button" class="tome-ribbon-btn${isActive ? " active" : ""}" style="--rib-color:${b.color};" onclick="window.tomeGoToSpread(${firstIdx + 1})">${b.label}</button>`;
  });

  bar.innerHTML = html;
}

function renderIndexSpread(leftEl, rightEl) {
  const mobs = tomeState.mobs;
  const total = mobs.length;
  let cataloged = 0;
  let bossesSlain = 0;
  let totalKills = 0;

  mobs.forEach((m) => {
    const k = getMobKills(m);
    if (k > 0) {
      cataloged++;
      totalKills += k;
      if (m.category === "boss") bossesSlain++;
    }
  });

  leftEl.innerHTML = `
    <div class="tome-page-head">
      <div>
        <h2 class="tome-mob-title">Enciclopédia de Sanctuary</h2>
        <div class="tome-mob-biome">Compêndio Oficial de Feras, Elites &amp; Guardiões</div>
      </div>
      <span class="tome-tier-badge" style="--tier-color:#fbbf24;">Tomo I</span>
    </div>

    <div class="tome-section-block">
      <h3 class="tome-section-title">Prefácio do Erudito</h3>
      <p class="tome-prose">Muitos pereceram tentando documentar os horrores que habitam as profundezas deste Santuário. Cada criatura abatida desvela segredos de sua anatomia e expõe vulnerabilidades fatais para os que ainda marcham nas trevas.</p>
    </div>

    <div class="tome-stats-row">
      <div class="tome-stat-cell" style="--st-color:#fbbf24;">
        <span>Catalogadas</span>
        <strong>${cataloged}/${total}</strong>
      </div>
      <div class="tome-stat-cell" style="--st-color:#f87171;">
        <span>Chefes</span>
        <strong>${bossesSlain}</strong>
      </div>
      <div class="tome-stat-cell" style="--st-color:#34d399;">
        <span>Total Abates</span>
        <strong>${totalKills}</strong>
      </div>
    </div>

    <div class="tome-section-block">
      <h3 class="tome-section-title">Buscar no Índice</h3>
      <input
        id="tome-index-search"
        type="search"
        class="tome-index-search"
        placeholder="Digite o nome de uma criatura ou bioma..."
        value="${tomeState.indexSearch.replace(/"/g, "&quot;")}"
        oninput="window.tomeFilterIndex(event)"
      />
      <div class="tome-mob-biome">Dica: use os marcadores no topo ou as setas ← / → do teclado para folhear.</div>
    </div>

    <div class="tome-page-num">— I —</div>
  `;

  const query = tomeState.indexSearch.trim().toLowerCase();
  let indexHtml = `<div class="tome-page-head"><div><h2 class="tome-mob-title">Índice por Bioma</h2><div class="tome-mob-biome">Clique em qualquer criatura para abrir sua folha</div></div></div><div class="tome-index-list">`;

  let shown = 0;
  BIOME_CHAPTERS.forEach((b) => {
    const group = mobs
      .map((mob, idx) => ({ mob, spread: idx + 1 }))
      .filter(({ mob }) => {
        if (resolveBiomeMeta(mob.biome).key !== b.key) return false;
        if (!query) return true;
        return (
          mob.name.toLowerCase().includes(query) ||
          b.full.toLowerCase().includes(query) ||
          String(mob.category || "").toLowerCase().includes(query)
        );
      });

    if (group.length === 0) return;
    indexHtml += `<div class="tome-index-group-lbl" style="color:${b.color};">${b.full} (${group.length})</div>`;
    group.forEach(({ mob, spread }) => {
      shown++;
      const kills = getMobKills(mob);
      const tierTag = mob.category === "boss" ? "Chefe" : mob.category === "elite" ? "Elite" : "Comum";
      const tierCol = mob.category === "boss" ? "#f87171" : mob.category === "elite" ? "#fbbf24" : "#cbd5e1";
      indexHtml += `
        <div class="tome-index-row" onclick="window.tomeGoToSpread(${spread})">
          <span class="tome-index-row-name" style="color:${tierCol};">${mob.name}</span>
          <span class="tome-index-row-meta">${tierTag}${kills > 0 ? ` · ${kills} abates` : ""} · Pág. ${spread * 2}</span>
        </div>
      `;
    });
  });

  if (shown === 0) {
    indexHtml += `<div class="tome-lock-text" style="padding:14px 0;">Nenhuma criatura encontrada para "${tomeState.indexSearch}".</div>`;
  }
  indexHtml += `</div><div class="tome-page-num">— II —</div>`;
  rightEl.innerHTML = indexHtml;
}

function renderMonsterSpread(mob, spreadNum, leftEl, rightEl) {
  const biomeMeta = resolveBiomeMeta(mob.biome);
  const kills = getMobKills(mob);
  const portraitUrl = resolvePortraitUrl(mob);
  const isBoss = mob.category === "boss";
  const isElite = mob.category === "elite";
  const tierColor = isBoss ? "#f87171" : isElite ? "#fbbf24" : "#cbd5e1";
  const tierLabel = isBoss ? "Chefe Guardião" : isElite ? "Criatura Elite" : "Fera Comum";

  const portraitHtml = portraitUrl
    ? `<img class="tome-portrait-img" src="${portraitUrl}" alt="${mob.name}" loading="eager" />`
    : `
      <div class="tome-portrait-fallback" style="background-image:url('${biomeMeta.bg}');">
        <span class="tome-svg-icon" style="width:54px;height:54px;color:${tierColor};--tome-icon:url('/assets/images/icons/skull.svg');"></span>
        <span style="font-family:'Cinzel',serif;font-size:0.75rem;color:#d6c8b2;letter-spacing:0.08em;text-transform:uppercase;">Registro sem Retrato</span>
      </div>
    `;

  const passivesHtml =
    (mob.passivas || []).length > 0
      ? mob.passivas.map((p) => `<span class="tome-passive-chip">${p}</span>`).join("")
      : `<span class="tome-lock-text">Sem anomalias táticas registradas.</span>`;

  leftEl.innerHTML = `
    <div class="tome-page-head">
      <div>
        <h2 class="tome-mob-title">${mob.name}</h2>
        <div class="tome-mob-biome" style="color:${biomeMeta.color};">${biomeMeta.full}</div>
      </div>
      <span class="tome-tier-badge" style="--tier-color:${tierColor};">${tierLabel}</span>
    </div>

    <div class="tome-portrait-frame">
      ${portraitHtml}
      <span class="tome-kills-ribbon">Abates Confirmados: ${kills}</span>
    </div>

    <div class="tome-stats-row">
      <div class="tome-stat-cell" style="--st-color:#f87171;">
        <span>Vitalidade</span>
        <strong>${mob.status ? mob.status.hp : "—"}</strong>
      </div>
      <div class="tome-stat-cell" style="--st-color:#fbbf24;">
        <span>Ataque</span>
        <strong>${mob.status ? mob.status.atk : "—"}</strong>
      </div>
      <div class="tome-stat-cell" style="--st-color:#60a5fa;">
        <span>Defesa</span>
        <strong>${mob.status ? mob.status.def : "—"}</strong>
      </div>
    </div>

    <div class="tome-section-block">
      <h3 class="tome-section-title">Anomalias &amp; Passivas</h3>
      <div class="tome-passives-list">${passivesHtml}</div>
    </div>

    <div class="tome-page-num">— ${spreadNum * 2 - 1} —</div>
  `;

  const anatReq = (mob.anatomia && mob.anatomia.req) || 10;
  const fraqReq = (mob.fraqueza && mob.fraqueza.req) || 25;
  const hasAnat = kills >= anatReq;
  const hasFraq = kills >= fraqReq;
  const anatPct = Math.min(100, Math.round((kills / anatReq) * 100));
  const fraqPct = Math.min(100, Math.round((kills / fraqReq) * 100));

  const anatHtml = hasAnat
    ? `<p class="tome-prose">${mob.anatomia.texto}</p>`
    : `
      <div class="tome-lock-box">
        <span class="tome-lock-text">Estudo selado — abata ${anatReq} espécimes para revelar a anatomia (${kills}/${anatReq}).</span>
        <div class="tome-prog-track"><div class="tome-prog-fill" style="width:${anatPct}%;"></div></div>
      </div>
    `;

  const fraqHtml = hasFraq
    ? `<p class="tome-prose">${mob.fraqueza.texto}</p>`
    : `
      <div class="tome-lock-box">
        <span class="tome-lock-text">Vulnerabilidade oculta — abata ${fraqReq} espécimes para expor a fraqueza (${kills}/${fraqReq}).</span>
        <div class="tome-prog-track"><div class="tome-prog-fill" style="width:${fraqPct}%;"></div></div>
      </div>
    `;

  const cacheKey = `${mob.id}_${spreadNum}`;
  const extraData = tomeState.aiCache[cacheKey];
  const isExpanded = tomeState.expandedSpreads.has(cacheKey) && Boolean(extraData);

  const formatParagraphs = (text) =>
    String(text || "")
      .split(/\n+/)
      .filter((p) => p.trim())
      .map((p) => `<p style="margin:0 0 6px;">${p.trim()}</p>`)
      .join("");

  const readMoreBlockHtml = isExpanded
    ? `
      <div class="tome-chronicle-expanded">
        ${extraData.lore ? `<div><div class="tome-chronicle-subhead">Lendas &amp; Sussurros</div>${formatParagraphs(extraData.lore)}</div>` : ""}
        ${extraData.origin ? `<div><div class="tome-chronicle-subhead">Origem nas Profundezas</div>${formatParagraphs(extraData.origin)}</div>` : ""}
        ${extraData.ecology ? `<div><div class="tome-chronicle-subhead">Ecologia &amp; Hábitos de Caça</div>${formatParagraphs(extraData.ecology)}</div>` : ""}
        ${extraData.myth ? `<div><div class="tome-chronicle-subhead">Presságios &amp; Mitos</div>${formatParagraphs(extraData.myth)}</div>` : ""}
        ${extraData.survivor ? `<div class="tome-chronicle-quote">${extraData.survivor}</div>` : ""}
        <button type="button" class="tome-readmore-btn" onclick="window.tomeToggleReadMore(${spreadNum})">Ler Menos</button>
      </div>
    `
    : `<button type="button" id="tome-readmore-btn" class="tome-readmore-btn" onclick="window.tomeToggleReadMore(${spreadNum})">Ler Mais</button>`;

  rightEl.innerHTML = `
    <div class="tome-section-block">
      <h3 class="tome-section-title">Crônica &amp; Relato</h3>
      <p class="tome-prose">${mob.lore || "Os escribas ainda reúnem relatos sobre esta abominação."}</p>
      ${readMoreBlockHtml}
    </div>

    <div class="tome-section-block">
      <h3 class="tome-section-title">Estudo Anatômico</h3>
      ${anatHtml}
    </div>

    <div class="tome-section-block">
      <h3 class="tome-section-title">Análise de Fraqueza</h3>
      ${fraqHtml}
    </div>

    <div class="tome-page-num">— ${spreadNum * 2} —</div>
  `;
}

function renderCurrentSpread() {
  const leftEl = document.getElementById("tome-page-left");
  const rightEl = document.getElementById("tome-page-right");
  const counterEl = document.getElementById("tome-nav-counter");
  const prevBtn = document.getElementById("btn-real-prev");
  const nextBtn = document.getElementById("btn-real-next");
  if (!leftEl || !rightEl) return;

  const maxSpread = tomeState.mobs.length;
  tomeState.spreadIndex = Math.max(0, Math.min(maxSpread, tomeState.spreadIndex));

  const wasSearchFocused =
    document.activeElement && document.activeElement.id === "tome-index-search";
  const caret = wasSearchFocused ? document.activeElement.selectionStart : null;

  if (tomeState.spreadIndex === 0) {
    renderIndexSpread(leftEl, rightEl);
  } else {
    const mob = tomeState.mobs[tomeState.spreadIndex - 1];
    renderMonsterSpread(mob, tomeState.spreadIndex, leftEl, rightEl);
  }

  leftEl.scrollTop = 0;
  rightEl.scrollTop = 0;

  if (counterEl) {
    counterEl.textContent =
      tomeState.spreadIndex === 0
        ? `Índice · ${maxSpread} Feras`
        : `${tomeState.spreadIndex} / ${maxSpread}`;
  }
  if (prevBtn) prevBtn.disabled = tomeState.spreadIndex <= 0;
  if (nextBtn) nextBtn.disabled = tomeState.spreadIndex >= maxSpread;

  renderRibbons();

  if (wasSearchFocused) {
    const inp = document.getElementById("tome-index-search");
    if (inp) {
      inp.focus();
      if (caret !== null) inp.setSelectionRange(caret, caret);
    }
  }
}

export function initBestiaryTome(hooks) {
  tomeState.hooks = { ...tomeState.hooks, ...hooks };
  tomeState.mobs = tomeState.hooks.getMobs() || [];
  tomeState.savedKills = tomeState.hooks.getKills() || {};

  const coverCount = document.getElementById("tome-cover-count");
  if (coverCount) {
    const cat = tomeState.mobs.filter((m) => getMobKills(m) > 0).length;
    coverCount.textContent = `${cat} / ${tomeState.mobs.length} Criaturas Catalogadas`;
  }

  if (!tomeState.keyBound) {
    tomeState.keyBound = true;
    window.addEventListener("keydown", (e) => {
      const tab = document.getElementById("bestiario");
      if (!tab || !tab.classList.contains("active") || !tomeState.isOpen) return;
      if (document.activeElement && document.activeElement.tagName === "INPUT") return;
      if (e.key === "ArrowRight") turnTomePage(1);
      else if (e.key === "ArrowLeft") turnTomePage(-1);
      else if (e.key === "Escape") closeTomeBook();
    });
  }

  if (tomeState.isOpen) {
    renderCurrentSpread();
  }
}

export function openTomeBook(targetMobId = null) {
  tomeState.mobs = tomeState.hooks.getMobs() || [];
  tomeState.savedKills = tomeState.hooks.getKills() || {};
  tomeState.isOpen = true;

  const closedWrap = document.getElementById("tome-closed-wrap");
  const openWrap = document.getElementById("tome-open-wrap");
  if (closedWrap) closedWrap.classList.add("hidden");
  if (openWrap) openWrap.classList.remove("hidden");

  if (targetMobId) {
    const idx = tomeState.mobs.findIndex(
      (m) => m.id === targetMobId || normKey(m.id) === normKey(targetMobId),
    );
    tomeState.spreadIndex = idx >= 0 ? idx + 1 : 0;
  }

  if (window.AudioEngine) window.AudioEngine.play("book_open");
  else tomeState.hooks.playPaper();
  renderCurrentSpread();
}

export function closeTomeBook() {
  tomeState.isOpen = false;
  const closedWrap = document.getElementById("tome-closed-wrap");
  const openWrap = document.getElementById("tome-open-wrap");
  if (openWrap) openWrap.classList.add("hidden");
  if (closedWrap) closedWrap.classList.remove("hidden");
  if (window.AudioEngine) window.AudioEngine.play("book_close");
  else tomeState.hooks.playPaper();
}

export function turnTomePage(direction) {
  if (!tomeState.isOpen || tomeState.isAnimating) return;
  const next = tomeState.spreadIndex + (direction >= 0 ? 1 : -1);
  if (next < 0 || next > tomeState.mobs.length) return;

  tomeState.hooks.playPaper();
  triggerPageFlipAnim(direction);
  tomeState.spreadIndex = next;
  setTimeout(() => renderCurrentSpread(), 160);
}

export function goToTomeSpread(spreadIdx) {
  if (!tomeState.isOpen) {
    openTomeBook();
  }
  const target = Math.max(0, Math.min(tomeState.mobs.length, Number(spreadIdx) || 0));
  if (target === tomeState.spreadIndex) return;
  const dir = target > tomeState.spreadIndex ? 1 : -1;
  tomeState.hooks.playPaper();
  triggerPageFlipAnim(dir);
  tomeState.spreadIndex = target;
  setTimeout(() => renderCurrentSpread(), 160);
}

export async function toggleTomeReadMore(spreadNum) {
  const mob = tomeState.mobs[spreadNum - 1];
  if (!mob) return;
  const cacheKey = `${mob.id}_${spreadNum}`;

  if (tomeState.expandedSpreads.has(cacheKey)) {
    tomeState.expandedSpreads.delete(cacheKey);
    renderCurrentSpread();
    return;
  }

  if (tomeState.aiCache[cacheKey]) {
    tomeState.expandedSpreads.add(cacheKey);
    tomeState.hooks.playPaper();
    renderCurrentSpread();
    return;
  }

  if (typeof tomeState.hooks.fetchAiLore !== "function") return;
  const btn = document.getElementById("tome-readmore-btn");
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Abrindo crônicas antigas...";
  }
  try {
    const kills = getMobKills(mob);
    const data = await tomeState.hooks.fetchAiLore(mob, kills);
    tomeState.aiCache[cacheKey] = data || {};
    tomeState.expandedSpreads.add(cacheKey);
    tomeState.hooks.playPaper();
    renderCurrentSpread();
  } catch (e) {
    console.warn("Falha ao abrir crônica completa:", e);
    if (btn) {
      btn.disabled = false;
      btn.textContent = "Ler Mais";
    }
  }
}

export function filterTomeIndex(event) {
  tomeState.indexSearch = event && event.target ? event.target.value : "";
  renderCurrentSpread();
}

// Exposição global limpa
if (typeof window !== "undefined") {
  window.openRealBook = () => openTomeBook();
  window.closeRealBook = () => closeTomeBook();
  window.turnRealPage = (dir) => turnTomePage(dir);
  window.tomeGoToSpread = (idx) => goToTomeSpread(idx);
  window.tomeFilterIndex = (ev) => filterTomeIndex(ev);
  window.tomeToggleReadMore = (num) => toggleTomeReadMore(num);
}
