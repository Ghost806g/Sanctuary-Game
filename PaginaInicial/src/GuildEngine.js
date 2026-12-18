/* ==========================================================================
   GUILD ENGINE — A GUILDA DOS RENEGADOS (VANGUARDA, ELENCO, INVOCAÇÃO, SALÃO)
   ========================================================================== */

(function () {
  const MAX_VANGUARD = 2;
  const MAX_BOND_LEVEL = 10;
  const MAX_GEAR_TIER = 5;
  const SUMMON_COST_GOLD = 1200;
  const BOND_GOLD_CURVE = [250, 450, 750, 1200, 1800, 2600, 3600, 5000, 7000];
  const GEAR_TIER_COSTS = [2500, 5000, 9000, 15000, 24000];
  const EXPEDITION_COST_STAMINA = 20;
  const BASE_EXPEDITION_CD_MS = 300000; // 5 min

  function getBondGoldCost(curLvl) {
    const idx = Math.max(0, Math.min(BOND_GOLD_CURVE.length - 1, (Number(curLvl) || 1) - 1));
    return BOND_GOLD_CURVE[idx];
  }

  function getGearTierCost(curTier) {
    const idx = Math.max(0, Math.min(GEAR_TIER_COSTS.length - 1, Number(curTier) || 0));
    return GEAR_TIER_COSTS[idx];
  }

  const RARITY_META = {
    common: { label: "Comum", color: "#94a3b8", glow: "rgba(148, 163, 184, 0.25)" },
    rare: { label: "Raro", color: "#38bdf8", glow: "rgba(56, 189, 248, 0.28)" },
    epic: { label: "Épico", color: "#c084fc", glow: "rgba(192, 132, 252, 0.32)" },
    legendary: { label: "Lendário", color: "#fbbf24", glow: "rgba(251, 191, 36, 0.34)" },
    mythic: { label: "Mítico", color: "#f43f5e", glow: "rgba(244, 63, 94, 0.36)" },
  };

  const GUILD_INSTALLATIONS = [
    {
      id: "g_upg_tenda",
      name: "Tenda Médica da Guilda",
      bonus: "+25 HP Máximo Permanente",
      desc: "Curandeiros renegados mantêm suprimentos prontos para reforçar sua vitalidade.",
      icon: "/assets/images/icons/health.svg",
      costGold: 100,
      costStamina: 50,
    },
    {
      id: "g_upg_forja",
      name: "Fornalha Compartilhada",
      bonus: "+10 Estamina Máxima Permanente",
      desc: "Rações quentes e manutenção de armaduras prolongam o fôlego do bando.",
      icon: "/assets/images/icons/camp.svg",
      costGold: 150,
      costStamina: 60,
    },
    {
      id: "g_upg_mapa",
      name: "Mesa Cartográfica",
      bonus: "+5% Dano Crítico Global",
      desc: "Rotas marcadas com adagas expõem os pontos fracos das criaturas das profundezas.",
      icon: "/assets/images/icons/scroll.svg",
      costGold: 200,
      costStamina: 80,
    },
    {
      id: "g_upg_bando",
      name: "Estandarte de Guerra",
      bonus: "+8% Dano Total e +20% Saque em Expedições",
      desc: "O brasão dos Renegados inflama o moral da Linha de Frente e dobra a disciplina das patrulhas.",
      icon: "/assets/images/icons/attack.svg",
      costGold: 450,
      costStamina: 40,
    },
    {
      id: "g_upg_santuario",
      name: "Círculo de Vínculo",
      bonus: "+15 HP/MP Máximo e -40% Cooldown nas Expedições",
      desc: "Pedras rúnicas alinham o descanso dos aliados, reduzindo a espera das expedições para 3 min.",
      icon: "/assets/images/icons/mana.svg",
      costGold: 600,
      costStamina: 40,
    },
    {
      id: "g_upg_cofre",
      name: "Cofre de Guerra dos Renegados",
      bonus: "+15% Dano de Postura e +20 Estamina Máx. Permanente",
      desc: "Arsenal financiado a peso de ouro com martelos de cerco e rações de elite para toda a expedição.",
      icon: "/assets/images/icons/shield.svg",
      costGold: 8500,
      costStamina: 0,
    },
    {
      id: "g_upg_trono",
      name: "Salão dos Imortais",
      bonus: "+10% HP Máx, +10% ATK e +10% DEF Permanentes",
      desc: "Monumento dourado erigido em honra aos Nephalems lendários — irradia poder absoluto em combate.",
      icon: "/assets/images/icons/slots/amulet.svg",
      costGold: 18000,
      costStamina: 0,
    },
  ];

  let activeStation = "war"; // "war" | "summon" | "hall"
  let lastSummonedId = null;

  function getHeroSafe() {
    return typeof getActiveHero === "function" ? getActiveHero() : null;
  }

  function getPool() {
    return typeof COMPANION_GATCHA_POOL !== "undefined" && Array.isArray(COMPANION_GATCHA_POOL)
      ? COMPANION_GATCHA_POOL
      : [];
  }

  function getPassives() {
    return typeof COMPANION_PASSIVES !== "undefined" && Array.isArray(COMPANION_PASSIVES)
      ? COMPANION_PASSIVES
      : [];
  }

  function getCompanionPoolMeta(comp) {
    const pool = getPool();
    return pool.find((p) => p.id === comp.id) || {};
  }

  function getBondScale(affinity, gearTier = 0) {
    const clamped = Math.min(MAX_BOND_LEVEL, Math.max(1, Number(affinity) || 1));
    const clampedGear = Math.min(MAX_GEAR_TIER, Math.max(0, Number(gearTier) || 0));
    return 1 + (clamped - 1) * 0.05 + clampedGear * 0.15;
  }

  function formatCooldown(ms) {
    const sec = Math.max(1, Math.ceil(ms / 1000));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${String(s).padStart(2, "0")}s` : `${s}s`;
  }

  function normalizeAvatarPath(raw) {
    if (!raw) return "/assets/lyra.webp";
    return raw.startsWith("/") || raw.startsWith("http") ? raw : `/${raw}`;
  }

  function getPassiveDetails(comp) {
    const p = getPassives().find((x) => x.id === comp.passiveId);
    const name = p ? p.name : "Passiva de Combate";
    const desc = p ? p.desc : "Sem bonificadores ativos.";
    const scale = getBondScale(comp.affinity, comp.gearTier || 0);
    const bonusPct = Math.round((scale - 1) * 100);
    return { name, desc, bonusPct };
  }

  function renderTopbar(hero) {
    const comps = hero.companions || [];
    const vanguard = comps.filter((c) => c.equipped);
    const poolTotal = Math.max(1, getPool().length);

    const vgEl = document.getElementById("guild-pill-vanguard");
    const rosterEl = document.getElementById("guild-pill-roster");
    const synEl = document.getElementById("guild-pill-synergy");
    const goldEl = document.getElementById("guild-pill-gold");

    if (vgEl) vgEl.innerHTML = `Vanguarda: <strong>${vanguard.length}/${MAX_VANGUARD}</strong>`;
    if (rosterEl) rosterEl.innerHTML = `Elenco: <strong>${comps.length}/${poolTotal}</strong>`;
    if (synEl) {
      const active = vanguard.length >= 2;
      synEl.classList.toggle("pill-synergy-on", active);
      synEl.innerHTML = active
        ? `Sinergia: <strong>+5% ATK & DEF</strong>`
        : `Sinergia: <strong>Inativa (0/2)</strong>`;
    }
    if (goldEl) {
      goldEl.innerHTML = `Tesouro: <strong>${Math.floor(hero.gold || 0).toLocaleString("pt-BR")} PO</strong>`;
    }
  }

  function renderStationsBar(hero) {
    const bar = document.getElementById("guild-stations-bar");
    if (!bar) return;

    const pool = getPool();
    const comps = hero.companions || [];
    const remaining = pool.filter((p) => !comps.some((c) => c.id === p.id)).length;
    const ownedUpgrades = (hero.guildUpgrades || []).length;

    const tabs = [
      { id: "war", label: "Mesa de Guerra", icon: "/assets/images/icons/attack.svg" },
      { id: "summon", label: `Altar de Convocação (${comps.length}/${pool.length})`, icon: "/assets/images/icons/slots/amulet.svg" },
      { id: "hall", label: `Salão Comunal (${ownedUpgrades}/${GUILD_INSTALLATIONS.length})`, icon: "/assets/images/icons/camp.svg" },
    ];

    const tabsHtml = tabs
      .map((t) => {
        const cls = activeStation === t.id ? "guild-station-btn active" : "guild-station-btn";
        return `
          <button class="${cls}" onclick="window.GuildEngine.setStation('${t.id}')">
            <span class="guild-svg-icon" style="--g-icon:url('${t.icon}')"></span>
            <span>${t.label}</span>
          </button>
        `;
      })
      .join("");

    const canSummon = remaining > 0 && (hero.gold || 0) >= SUMMON_COST_GOLD;
    const quickBtn =
      remaining > 0
        ? `<button class="guild-quick-summon-btn" ${canSummon ? "" : "disabled"} onclick="window.GuildEngine.summonCompanion()">Convocar Aliado (${SUMMON_COST_GOLD} PO)</button>`
        : `<button class="guild-quick-summon-btn" disabled>Todos os Renegados Reunidos</button>`;

    bar.innerHTML = `
      <div class="guild-station-tabs">${tabsHtml}</div>
      ${quickBtn}
    `;
  }

  function renderVanguardSlot(comp, hero) {
    if (!comp) {
      return `
        <div class="guild-empty-slot">
          <div class="guild-empty-emblem">
            <span class="guild-svg-icon" style="--g-icon:url('/assets/images/icons/shield.svg')"></span>
          </div>
          <strong>Vaga de Linha de Frente</strong>
          <span>Selecione qualquer aliado no Elenco abaixo para convocá-lo à vanguarda e ativar sua passiva em combate.</span>
        </div>
      `;
    }

    const meta = getCompanionPoolMeta(comp);
    const rar = RARITY_META[meta.rarity || comp.rarity || "rare"] || RARITY_META.rare;
    const bondLvl = Math.min(MAX_BOND_LEVEL, Math.max(1, Number(comp.affinity) || 1));
    const bondPct = Math.round((bondLvl / MAX_BOND_LEVEL) * 100);
    const gearTier = Math.min(MAX_GEAR_TIER, Math.max(0, Number(comp.gearTier) || 0));
    const bondCost = getBondGoldCost(bondLvl);
    const gearCost = getGearTierCost(gearTier);
    const pass = getPassiveDetails(comp);
    const avatar = normalizeAvatarPath(comp.avatar || meta.avatar);
    const canBond = bondLvl < MAX_BOND_LEVEL && (hero.gold || 0) >= bondCost;
    const canGear = gearTier < MAX_GEAR_TIER && (hero.gold || 0) >= gearCost;

    return `
      <article class="guild-vanguard-card" style="--ally-color:${rar.color}; --ally-glow:${rar.glow};">
        <div class="guild-vg-portrait">
          <img src="${avatar}" alt="${comp.name}" />
          <span class="guild-badge-tl">${rar.label}</span>
        </div>
        <div class="guild-vg-body">
          <div>
            <div class="guild-ally-head">
              <h4 class="guild-ally-name">${comp.name}</h4>
              <span class="guild-ally-arcana">${meta.arcana !== undefined ? `Arcano ${meta.arcana}` : "Vanguarda"}</span>
            </div>
            <p class="guild-ally-desc">${comp.desc || meta.desc || ""}</p>
          </div>

          <div class="guild-passive-box">
            <div class="guild-passive-title">
              <span>${pass.name}</span>
              ${pass.bonusPct > 0 ? `<span class="guild-bond-mult">+${pass.bonusPct}% Vínculo</span>` : ""}
            </div>
            <div class="guild-passive-desc">${pass.desc}</div>
          </div>

          <div>
            <div class="guild-bond-row">
              <span>Vínculo de Guerra</span>
              <span>Nv. ${bondLvl}/${MAX_BOND_LEVEL}</span>
            </div>
            <div class="guild-bond-track">
              <div class="guild-bond-fill" style="width:${bondPct}%"></div>
            </div>
          </div>

          <div class="guild-card-actions">
            <button class="guild-act-btn btn-bond" ${canBond ? "" : "disabled"} onclick="window.GuildEngine.interactCompanion('${comp.id}')">
              ${bondLvl >= MAX_BOND_LEVEL ? "Vínculo Máx." : `Vínculo (${bondCost.toLocaleString("pt-BR")} PO)`}
            </button>
            <button class="guild-act-btn btn-primary" ${canGear ? "" : "disabled"} onclick="window.GuildEngine.upgradeCompanionGear('${comp.id}')">
              ${gearTier >= MAX_GEAR_TIER ? `Arsenal Máx. (G${MAX_GEAR_TIER})` : `Arsenal G${gearTier}→${gearTier + 1} (${gearCost.toLocaleString("pt-BR")} PO)`}
            </button>
            <button class="guild-act-btn btn-danger" style="grid-column:1/-1;" onclick="window.GuildEngine.toggleCompanion('${comp.id}')">
              Retirar da Vanguarda
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderRosterCard(comp, hero, vanguardFull) {
    const meta = getCompanionPoolMeta(comp);
    const rar = RARITY_META[meta.rarity || comp.rarity || "rare"] || RARITY_META.rare;
    const bondLvl = Math.min(MAX_BOND_LEVEL, Math.max(1, Number(comp.affinity) || 1));
    const bondPct = Math.round((bondLvl / MAX_BOND_LEVEL) * 100);
    const gearTier = Math.min(MAX_GEAR_TIER, Math.max(0, Number(comp.gearTier) || 0));
    const bondCost = getBondGoldCost(bondLvl);
    const gearCost = getGearTierCost(gearTier);
    const pass = getPassiveDetails(comp);
    const avatar = normalizeAvatarPath(comp.avatar || meta.avatar);

    const now = Date.now();
    const cdRemaining = comp.cooldown && comp.cooldown > now ? comp.cooldown - now : 0;
    const canExplore = cdRemaining === 0 && (hero.stamina || 0) >= EXPEDITION_COST_STAMINA;
    const canBond = bondLvl < MAX_BOND_LEVEL && (hero.gold || 0) >= bondCost;
    const canGear = gearTier < MAX_GEAR_TIER && (hero.gold || 0) >= gearCost;

    const expLabel =
      cdRemaining > 0
        ? `Retorna em ${formatCooldown(cdRemaining)}`
        : `Expedição (${EXPEDITION_COST_STAMINA} ⚡)`;

    return `
      <article class="guild-ally-card" style="--ally-color:${rar.color}; --ally-glow:${rar.glow};">
        <div class="guild-card-media">
          <img src="${avatar}" alt="${comp.name}" />
          <span class="guild-badge-tl">${rar.label}</span>
          <span class="guild-badge-tr">Vínculo ${bondLvl}/${MAX_BOND_LEVEL}</span>
        </div>
        <div class="guild-card-body">
          <div>
            <div class="guild-ally-head">
              <h4 class="guild-ally-name">${comp.name}</h4>
              <span class="guild-ally-arcana">${meta.arcana !== undefined ? `Arcano ${meta.arcana}` : ""}</span>
            </div>
            <p class="guild-ally-desc">${comp.desc || meta.desc || ""}</p>
          </div>

          <div class="guild-passive-box">
            <div class="guild-passive-title">
              <span>${pass.name}</span>
              ${pass.bonusPct > 0 ? `<span class="guild-bond-mult">+${pass.bonusPct}% Vínculo</span>` : ""}
            </div>
            <div class="guild-passive-desc">${pass.desc}</div>
          </div>

          <div>
            <div class="guild-bond-row">
              <span>Lealdade</span>
              <span>Nv. ${bondLvl}/${MAX_BOND_LEVEL}</span>
            </div>
            <div class="guild-bond-track">
              <div class="guild-bond-fill" style="width:${bondPct}%"></div>
            </div>
          </div>

          <div class="guild-card-actions">
            <button class="guild-act-btn btn-primary" ${vanguardFull ? "disabled" : ""} onclick="window.GuildEngine.toggleCompanion('${comp.id}')">
              ${vanguardFull ? "Vanguarda Cheia (2/2)" : "Convocar para Batalha"}
            </button>
            <button class="guild-act-btn btn-bond" ${canBond ? "" : "disabled"} onclick="window.GuildEngine.interactCompanion('${comp.id}')">
              ${bondLvl >= MAX_BOND_LEVEL ? "Vínculo Máx." : `Vínculo (${bondCost.toLocaleString("pt-BR")} PO)`}
            </button>
            <button class="guild-act-btn btn-bond" ${canGear ? "" : "disabled"} onclick="window.GuildEngine.upgradeCompanionGear('${comp.id}')">
              ${gearTier >= MAX_GEAR_TIER ? `Arsenal G${MAX_GEAR_TIER}` : `Arsenal G${gearTier}→${gearTier + 1} (${gearCost.toLocaleString("pt-BR")} PO)`}
            </button>
            <button class="guild-act-btn btn-expedition" ${canExplore ? "" : "disabled"} onclick="window.GuildEngine.exploreCompanion('${comp.id}')">
              ${expLabel}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderWarStation(hero) {
    const comps = hero.companions || [];
    const vanguard = comps.filter((c) => c.equipped);
    const reserve = comps.filter((c) => !c.equipped);
    const vanguardFull = vanguard.length >= MAX_VANGUARD;

    const vgSlotsHtml = [0, 1].map((i) => renderVanguardSlot(vanguard[i] || null, hero)).join("");

    const reserveHtml =
      reserve.length > 0
        ? reserve.map((c) => renderRosterCard(c, hero, vanguardFull)).join("")
        : comps.length > 0
          ? `<div class="guild-empty-roster">Todos os seus aliados já estão na Linha de Frente. Recrute novos Renegados no Altar de Convocação!</div>`
          : `<div class="guild-empty-roster">Nenhum Renegado na reserva ainda. Visite o Altar de Convocação (1.000 PO) ou resgate almas nas masmorras!</div>`;

    return `
      <section>
        <div class="guild-section-head">
          <h3 class="guild-section-title">Linha de Frente (${vanguard.length}/${MAX_VANGUARD})</h3>
          <span class="guild-section-hint">
            ${vanguard.length >= 2 ? "Sinergia de Bando ativa: +5% ATK e +5% DEF!" : "Equipe 2 aliados na Linha de Frente para ativar a Sinergia de Bando (+5% ATK/DEF)."}
          </span>
        </div>
        <div class="guild-vanguard-slots" style="margin-top:12px;">${vgSlotsHtml}</div>
      </section>

      <section>
        <div class="guild-section-head">
          <h3 class="guild-section-title">Reserva &amp; Expedições (${reserve.length})</h3>
          <span class="guild-section-hint">Envie aliados da reserva em expedições para coletar ouro, minérios e XP.</span>
        </div>
        <div class="guild-roster-grid" style="margin-top:12px;">${reserveHtml}</div>
      </section>
    `;
  }

  function renderSummonStation(hero) {
    const pool = getPool();
    const comps = hero.companions || [];
    const ownedIds = new Set(comps.map((c) => c.id));
    const remaining = pool.filter((p) => !ownedIds.has(p.id)).length;
    const canSummon = remaining > 0 && (hero.gold || 0) >= SUMMON_COST_GOLD;

    const lastComp = lastSummonedId ? comps.find((c) => c.id === lastSummonedId) : null;
    const lastBanner = lastComp
      ? `<div style="margin-top:10px;padding:9px 12px;border-radius:7px;background:rgba(251,191,36,0.12);border:1px solid rgba(251,191,36,0.42);color:#fef3c7;font-size:0.78rem;">Último aliado convocado: <strong>${lastComp.name}</strong> — já disponível na Mesa de Guerra!</div>`
      : "";

    const codexHtml = pool
      .map((p) => {
        const owned = ownedIds.has(p.id);
        const rar = RARITY_META[p.rarity || "rare"] || RARITY_META.rare;
        const avatar = normalizeAvatarPath(p.avatar);
        return `
          <div class="guild-codex-tile ${owned ? "is-owned" : "is-unknown"}" style="--ally-color:${rar.color};">
            <div class="guild-codex-thumb">
              <img src="${avatar}" alt="${owned ? p.name : "Renegado Desconhecido"}" />
            </div>
            <div class="guild-codex-info">
              <div class="guild-codex-name">${owned ? p.name : `Arcano ${p.arcana} · Selado`}</div>
              <div class="guild-codex-sub">${rar.label}${owned ? " · Recrutado" : " · Não descoberto"}</div>
            </div>
          </div>
        `;
      })
      .join("");

    return `
      <section class="guild-summon-hero">
        <div class="guild-summon-copy">
          <h3>Altar de Convocação dos Renegados</h3>
          <p>Ofereça ouro ao selo da Guilda para invocar uma alma renegada inédita (sem duplicatas). Cada Renegado traz um Arcano próprio e passiva que escala até +45% com o Vínculo de Guerra.</p>
          ${lastBanner}
        </div>
        <div class="guild-summon-cta">
          <button class="guild-summon-main-btn" ${canSummon ? "" : "disabled"} onclick="window.GuildEngine.summonCompanion()">
            ${remaining > 0 ? `Invocar Renegado (${SUMMON_COST_GOLD} PO)` : "Todos os 10 Renegados Recrutados"}
          </button>
          <span class="guild-section-hint">Restam ${remaining} de ${pool.length} almas no selo</span>
        </div>
      </section>

      <section>
        <div class="guild-section-head">
          <h3 class="guild-section-title">Grimório dos Renegados (${comps.length}/${pool.length})</h3>
          <span class="guild-section-hint">Sem repetidos — cada convocação garante um aliado ainda não recrutado.</span>
        </div>
        <div class="guild-codex-grid" style="margin-top:12px;">${codexHtml}</div>
      </section>
    `;
  }

  function renderHallStation(hero) {
    const owned = hero.guildUpgrades || [];

    const cardsHtml = GUILD_INSTALLATIONS.map((upg) => {
      const isOwned = owned.includes(upg.id);
      const canBuy =
        !isOwned &&
        (hero.gold || 0) >= upg.costGold &&
        (hero.stamina || 0) >= upg.costStamina;

      return `
        <article class="guild-upg-card${isOwned ? " is-owned" : ""}">
          <div>
            <div class="guild-upg-head">
              <div class="guild-upg-icon">
                <span class="guild-svg-icon" style="--g-icon:url('${upg.icon}')"></span>
              </div>
              <div>
                <h4 class="guild-upg-title">${upg.name}</h4>
                <div class="guild-upg-bonus">${upg.bonus}</div>
              </div>
            </div>
            <p class="guild-upg-desc" style="margin-top:10px;">${upg.desc}</p>
          </div>
          ${
            isOwned
              ? `<div class="guild-upg-owned-seal">Instalação Erguida</div>`
              : `<button class="guild-act-btn btn-primary" ${canBuy ? "" : "disabled"} onclick="window.GuildEngine.buyGuildUpgrade('${upg.id}')">Construir (${upg.costGold} PO · ${upg.costStamina} ⚡)</button>`
          }
        </article>
      `;
    }).join("");

    return `
      <section>
        <div class="guild-section-head">
          <h3 class="guild-section-title">Instalações do Salão Comunal (${owned.length}/${GUILD_INSTALLATIONS.length})</h3>
          <span class="guild-section-hint">Melhorias permanentes que fortalecem o herói, a Vanguarda e as Expedições.</span>
        </div>
        <div class="guild-hall-grid" style="margin-top:12px;">${cardsHtml}</div>
      </section>
    `;
  }

  function refresh() {
    const hero = getHeroSafe();
    const stage = document.getElementById("guild-stage-wrap");
    if (!hero) return;
    if (!Array.isArray(hero.companions)) hero.companions = [];
    if (!Array.isArray(hero.guildUpgrades)) hero.guildUpgrades = [];

    renderTopbar(hero);
    renderStationsBar(hero);
    if (!stage) return;

    if (activeStation === "summon") {
      stage.innerHTML = renderSummonStation(hero);
    } else if (activeStation === "hall") {
      stage.innerHTML = renderHallStation(hero);
    } else {
      stage.innerHTML = renderWarStation(hero);
    }
  }

  function setStation(stationId) {
    activeStation = stationId;
    refresh();
  }

  function toggleCompanion(id) {
    const hero = getHeroSafe();
    if (!hero || !Array.isArray(hero.companions)) return;
    const comp = hero.companions.find((x) => x.id === id);
    if (!comp) return;

    if (comp.equipped) {
      comp.equipped = false;
    } else {
      const equippedCount = hero.companions.filter((x) => x.equipped).length;
      if (equippedCount >= MAX_VANGUARD) {
        if (typeof triggerToast === "function") {
          triggerToast(`Sua Linha de Frente já está completa (${MAX_VANGUARD}/${MAX_VANGUARD})!`);
        }
        return;
      }
      comp.equipped = true;
    }

    if (window.AudioEngine) {
      window.AudioEngine.play(comp.equipped ? "equip_armor" : "unequip");
    }
    if (typeof commitStorage === "function") commitStorage();
    if (typeof renderAllEngines === "function") renderAllEngines();
    refresh();
    if (typeof triggerToast === "function") {
      triggerToast(
        comp.equipped
          ? `<strong>${comp.name}</strong> assumiu posição na Linha de Frente!`
          : `<strong>${comp.name}</strong> retornou à reserva da Guilda.`,
      );
    }
  }

  function interactCompanion(id) {
    const hero = getHeroSafe();
    if (!hero || !Array.isArray(hero.companions)) return;
    const comp = hero.companions.find((x) => x.id === id);
    if (!comp) return;

    const curLvl = Math.max(1, Number(comp.affinity) || 1);
    if (curLvl >= MAX_BOND_LEVEL) {
      if (typeof triggerToast === "function") {
        triggerToast(`${comp.name} já atingiu o Vínculo Máximo (Nv. ${MAX_BOND_LEVEL}).`);
      }
      return;
    }
    const bondCost = getBondGoldCost(curLvl);
    if ((hero.gold || 0) < bondCost) {
      if (typeof triggerToast === "function") {
        triggerToast(`Necessário ${bondCost.toLocaleString("pt-BR")} PO para fortalecer o vínculo.`);
      }
      return;
    }

    hero.gold -= bondCost;
    comp.affinity = curLvl + 1;
    if (window.AudioEngine) window.AudioEngine.play("reward");

    if (typeof commitStorage === "function") commitStorage();
    if (typeof renderAllEngines === "function") renderAllEngines();
    refresh();

    if (typeof triggerToast === "function") {
      const bonusPct = Math.round((getBondScale(comp.affinity, comp.gearTier || 0) - 1) * 100);
      triggerToast(
        `Vínculo com <strong>${comp.name}</strong> elevado ao Nv. ${comp.affinity} (-${bondCost.toLocaleString("pt-BR")} PO)! Passiva amplificada em <strong>+${bonusPct}%</strong>.`,
      );
    }
  }

  function upgradeCompanionGear(id) {
    const hero = getHeroSafe();
    if (!hero || !Array.isArray(hero.companions)) return;
    const comp = hero.companions.find((x) => x.id === id);
    if (!comp) return;

    const curTier = Math.max(0, Number(comp.gearTier) || 0);
    if (curTier >= MAX_GEAR_TIER) {
      if (typeof triggerToast === "function") {
        triggerToast(`O Arsenal de ${comp.name} já está no Grau Máximo (${MAX_GEAR_TIER}/${MAX_GEAR_TIER}).`);
      }
      return;
    }
    const cost = getGearTierCost(curTier);
    if ((hero.gold || 0) < cost) {
      if (typeof triggerToast === "function") {
        triggerToast(`Necessário ${cost.toLocaleString("pt-BR")} PO para equipar o Arsenal Grau ${curTier + 1} de ${comp.name}!`);
      }
      return;
    }

    hero.gold -= cost;
    comp.gearTier = curTier + 1;
    if (window.AudioEngine) window.AudioEngine.play("weapon_upgrade");
    if (typeof triggerScreenShake === "function") triggerScreenShake("light");

    if (typeof commitStorage === "function") commitStorage();
    if (typeof renderAllEngines === "function") renderAllEngines();
    refresh();

    if (typeof triggerToast === "function") {
      triggerToast(
        `⚔️ Arsenal de <strong>${comp.name}</strong> promovido ao Grau ${comp.gearTier}/${MAX_GEAR_TIER} (-${cost.toLocaleString("pt-BR")} PO)! +15% Passiva e +2% ATK/DEF na Vanguarda!`,
      );
    }
  }

  function summonCompanion() {
    const hero = getHeroSafe();
    if (!hero) return;
    if (!Array.isArray(hero.companions)) hero.companions = [];

    if ((hero.gold || 0) < SUMMON_COST_GOLD) {
      if (typeof triggerToast === "function") {
        triggerToast(`Necessário ${SUMMON_COST_GOLD} PO para realizar a invocação!`);
      }
      return;
    }

    const pool = getPool();
    const unowned = pool.filter((p) => !hero.companions.some((c) => c.id === p.id));
    if (unowned.length === 0) {
      if (typeof triggerToast === "function") {
        triggerToast("Todos os Renegados já fazem parte da sua Guilda!");
      }
      return;
    }

    hero.gold -= SUMMON_COST_GOLD;
    const rolled = unowned[Math.floor(Math.random() * unowned.length)];
    const newComp = {
      id: rolled.id,
      name: rolled.name,
      desc: rolled.desc,
      passiveId: rolled.passiveId,
      rarity: rolled.rarity || "rare",
      avatar: rolled.avatar,
      affinity: rolled.baseAffinity || 1,
      equipped: false,
    };

    hero.companions.push(newComp);
    lastSummonedId = newComp.id;
    if (typeof window.writeAutoDiary === "function") {
      window.writeAutoDiary({
        eventType: "ally_recruited",
        allyName: rolled.name,
        baseText: `No Altar da Guilda dos Renegados, ${rolled.name} respondeu ao chamado e uniu sua lâmina à minha causa.`,
      });
    }

    if (typeof triggerScreenShake === "function") triggerScreenShake("medium");
    if (window.AudioEngine) window.AudioEngine.play("fusion_burst");
    if (window.JuiceEngine) {
      const pt = window.JuiceEngine.getLastPointer();
      window.JuiceEngine.spawnImpactRing(pt.x, pt.y, "#fbbf24", 130, 440);
      window.JuiceEngine.spawnSparks(pt.x, pt.y, { count: 14, color: "#fde047", spread: 95, gravity: -15, size: 5 });
    }
    if (typeof commitStorage === "function") commitStorage();
    if (typeof renderAllEngines === "function") renderAllEngines();
    refresh();

    if (typeof triggerToast === "function") {
      triggerToast(`INVOCAÇÃO CONCLUÍDA! <strong>${rolled.name}</strong> jurou lealdade à sua Guilda!`);
    }
  }

  function exploreCompanion(id) {
    const hero = getHeroSafe();
    if (!hero || !Array.isArray(hero.companions)) return;
    const comp = hero.companions.find((x) => x.id === id);
    if (!comp) return;

    const now = Date.now();
    if (comp.cooldown && comp.cooldown > now) {
      if (typeof triggerToast === "function") {
        triggerToast(`${comp.name} ainda está em expedição. Retorna em ${formatCooldown(comp.cooldown - now)}.`);
      }
      return;
    }

    if ((hero.stamina || 0) < EXPEDITION_COST_STAMINA) {
      if (typeof triggerToast === "function") {
        triggerToast(`Estamina insuficiente para coordenar expedição (${EXPEDITION_COST_STAMINA} ⚡ necessários).`);
      }
      return;
    }

    hero.stamina -= EXPEDITION_COST_STAMINA;
    const ownedUpg = hero.guildUpgrades || [];
    const lootMult = ownedUpg.includes("g_upg_bando") ? 1.2 : 1;
    const cdMs = ownedUpg.includes("g_upg_santuario")
      ? Math.floor(BASE_EXPEDITION_CD_MS * 0.6)
      : BASE_EXPEDITION_CD_MS;

    const floor = hero.dungeonLevel || 1;
    const bond = Math.min(MAX_BOND_LEVEL, Math.max(1, Number(comp.affinity) || 1));
    const goldGain = Math.floor((45 + floor * 16 + bond * 12) * lootMult);
    const xpGain = Math.floor((22 + floor * 8 + bond * 6) * lootMult);
    const matPool = ["ferro", "cobre", "couro", "prata", "essencia_menor", "quartzo"];
    const matId = matPool[Math.floor(Math.random() * matPool.length)];
    const matQty = Math.max(2, Math.floor((2 + bond * 0.6) * lootMult));

    hero.gold = (hero.gold || 0) + goldGain;
    hero.xp = (hero.xp || 0) + xpGain;
    hero.materials = hero.materials || {};
    hero.materials[matId] = (hero.materials[matId] || 0) + matQty;
    comp.cooldown = now + cdMs;

    const matDef =
      typeof ALL_MATERIALS !== "undefined" ? ALL_MATERIALS.find((m) => m.id === matId) : null;
    const matName = matDef ? matDef.name : matId;

    if (typeof triggerScreenShake === "function") triggerScreenShake("micro");
    if (window.AudioEngine) {
      window.AudioEngine.play("retreat_run", { volume: 0.72 });
      window.AudioEngine.play("coins", { volume: 0.78 });
    }
    if (typeof commitStorage === "function") commitStorage();
    if (typeof renderAllEngines === "function") renderAllEngines();
    refresh();

    if (typeof triggerToast === "function") {
      triggerToast(
        `Expedição de <strong>${comp.name}</strong>: +${goldGain} PO, +${matQty}x ${matName} e +${xpGain} XP!`,
      );
    }
  }

  function buyGuildUpgrade(id) {
    const hero = getHeroSafe();
    if (!hero) return;
    if (!Array.isArray(hero.guildUpgrades)) hero.guildUpgrades = [];

    const upg = GUILD_INSTALLATIONS.find((u) => u.id === id);
    if (!upg || hero.guildUpgrades.includes(id)) return;

    if ((hero.gold || 0) < upg.costGold || (hero.stamina || 0) < upg.costStamina) {
      if (typeof triggerToast === "function") {
        triggerToast(`Recursos insuficientes (${upg.costGold} PO e ${upg.costStamina} ⚡ necessários).`);
      }
      return;
    }

    hero.gold -= upg.costGold;
    hero.stamina -= upg.costStamina;
    hero.guildUpgrades.push(upg.id);

    if (typeof triggerScreenShake === "function") triggerScreenShake("light");
    if (window.AudioEngine) window.AudioEngine.play("weapon_upgrade");
    if (window.JuiceEngine) {
      const pt = window.JuiceEngine.getLastPointer();
      window.JuiceEngine.spawnSparks(pt.x, pt.y, { count: 10, color: "#fbbf24", spread: 75, gravity: 25, size: 4.5 });
    }
    if (typeof commitStorage === "function") commitStorage();
    if (typeof renderAllEngines === "function") renderAllEngines();
    refresh();

    if (typeof triggerToast === "function") {
      triggerToast(`Instalação erguida: <strong>${upg.name}</strong> (${upg.bonus})!`);
    }
  }

  window.GuildEngine = {
    GUILD_INSTALLATIONS,
    RARITY_META,
    refresh,
    setStation,
    toggleCompanion,
    interactCompanion,
    upgradeCompanionGear,
    summonCompanion,
    exploreCompanion,
    buyGuildUpgrade,
    getBondScale,
  };

  window.renderCompanionsTab = refresh;
  window.toggleCompanion = toggleCompanion;
  window.interactCompanion = interactCompanion;
  window.upgradeCompanionGear = upgradeCompanionGear;
  window.summonCompanion = summonCompanion;
  window.exploreCompanion = exploreCompanion;
  window.buyGuildUpgrade = buyGuildUpgrade;
})();
