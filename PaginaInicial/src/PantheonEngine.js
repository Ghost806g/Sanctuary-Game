/* ==========================================================================
   PANTHEON ENGINE — O PANTEÃO DOS ESQUECIDOS (ALTARES, PATRONOS E ASCENSÃO)
   ========================================================================== */

(function () {
  const GOD_META = {
    god_war: {
      epithet: "Senhor da Guerra Ancestral",
      color: "#ef4444",
      glow: "rgba(239, 68, 68, 0.3)",
      icon: "/assets/images/icons/attack.svg",
      patronLabel: "+10% Dano Crítico e +6% Pen. Armadura",
      statUnit: "% Dano Total",
      isPercent: true,
    },
    god_shield: {
      epithet: "Bastião da Era de Ferro",
      color: "#94a3b8",
      glow: "rgba(148, 163, 184, 0.3)",
      icon: "/assets/images/icons/shield.svg",
      patronLabel: "+8% Redução Física e +40 HP Máximo",
      statUnit: "% Defesa Total",
      isPercent: true,
    },
    god_vampire: {
      epithet: "Matriarca do Pacto Carmesim",
      color: "#e11d48",
      glow: "rgba(225, 29, 72, 0.32)",
      icon: "/assets/images/icons/status/lifesteal.svg",
      patronLabel: "+6% Roubo de Vida em Combate",
      statUnit: "% Roubo de Vida",
      isPercent: true,
    },
    god_eye: {
      epithet: "Vigia do Véu Umbral",
      color: "#818cf8",
      glow: "rgba(129, 140, 248, 0.32)",
      icon: "/assets/images/icons/flee.svg",
      patronLabel: "+8% Evasão e +5% Chance Crítica",
      statUnit: "% Chance Crítica",
      isPercent: true,
    },
    god_greed: {
      epithet: "Arconte das Moedas Amaldiçoadas",
      color: "#fbbf24",
      glow: "rgba(251, 191, 36, 0.32)",
      icon: "/assets/images/icons/slots/ring.svg",
      patronLabel: "+25% Ouro em Vitórias de Combate",
      statUnit: "% Ouro em Combate",
      isPercent: true,
    },
    god_arcane: {
      epithet: "Tecelã das Fendas Astrais",
      color: "#c084fc",
      glow: "rgba(192, 132, 252, 0.32)",
      icon: "/assets/images/icons/mana.svg",
      patronLabel: "+12% Resist. Mágica e +15% Cura",
      statUnit: " Mana Máxima",
      isPercent: false,
    },
  };

  const ASCENSION_TIERS = [
    { req: 0, name: "Mortal", mult: 0, bonusText: "Nenhum bônus global de Ascensão" },
    { req: 5, name: "Acólito", mult: 0.05, bonusText: "+5% ATK, DEF e HP Máximo" },
    { req: 15, name: "Arauto", mult: 0.10, bonusText: "+10% ATK, DEF e HP Máximo" },
    { req: 30, name: "Escolhido", mult: 0.15, bonusText: "+15% ATK, DEF e HP Máximo" },
    { req: 45, name: "Semideus", mult: 0.20, bonusText: "+20% ATK, DEF e HP Máximo" },
  ];

  function getHeroSafe() {
    return typeof getActiveHero === "function" ? getActiveHero() : null;
  }

  function getTotalMaxDevotion() {
    if (typeof PANTHEON_GODS === "undefined") return 55;
    return PANTHEON_GODS.reduce((sum, g) => sum + (g.maxLevel || 0), 0);
  }

  function getTotalDevotion(hero) {
    if (!hero || !hero.pantheon) return 0;
    return Object.values(hero.pantheon).reduce((sum, lvl) => sum + (Number(lvl) || 0), 0);
  }

  function getAscensionState(hero) {
    const total = getTotalDevotion(hero);
    const maxTotal = getTotalMaxDevotion();
    let current = ASCENSION_TIERS[0];
    let next = null;
    for (let i = 0; i < ASCENSION_TIERS.length; i++) {
      if (total >= ASCENSION_TIERS[i].req) {
        current = ASCENSION_TIERS[i];
        next = ASCENSION_TIERS[i + 1] || null;
      }
    }
    return { total, maxTotal, current, next };
  }

  function getGodCosts(god, currentLevel) {
    const mult = Math.pow(1.5, currentLevel);
    const costs = {};
    Object.keys(god.costBase).forEach((k) => {
      costs[k] = Math.floor(god.costBase[k] * mult);
    });
    return costs;
  }

  function canAffordCosts(hero, costs) {
    const mats = hero.materials || {};
    return Object.keys(costs).every((k) => {
      if (k === "ouro") return (hero.gold || 0) >= costs[k];
      return (mats[k] || 0) >= costs[k];
    });
  }

  function formatGodBonus(god, meta, level) {
    if (meta && !meta.isPercent) {
      return `+${Math.round(level * god.effectValue)}${meta.statUnit}`;
    }
    const pct = Math.round(level * god.effectValue * 100);
    return `+${pct}${meta ? meta.statUnit : "%"}`;
  }

  function renderCostChips(hero, costs) {
    const mats = hero.materials || {};
    const allMats = typeof ALL_MATERIALS !== "undefined" ? ALL_MATERIALS : [];
    return Object.keys(costs)
      .map((k) => {
        const need = costs[k];
        if (k === "ouro") {
          const have = Math.floor(hero.gold || 0);
          const missing = have < need ? " missing" : "";
          return `<span class="pantheon-mat-chip${missing}" title="Ouro necessário"><strong>${have}/${need}</strong> PO</span>`;
        }
        const mat = allMats.find((m) => m.id === k);
        const have = mats[k] || 0;
        const missing = have < need ? " missing" : "";
        const iconSrc = mat && mat.icon ? mat.icon : "";
        const iconHtml = iconSrc ? `<img src="${iconSrc}" alt="${mat ? mat.name : k}" />` : "";
        const label = mat ? mat.name : k;
        return `<span class="pantheon-mat-chip${missing}" title="${label}">${iconHtml}<span>${label}</span> <strong>${have}/${need}</strong></span>`;
      })
      .join("");
  }

  function renderTopbar(hero, asc) {
    const patronEl = document.getElementById("pantheon-pill-patron");
    const devEl = document.getElementById("pantheon-pill-devotion");
    const goldEl = document.getElementById("pantheon-pill-gold");

    if (patronEl) {
      const pId = hero.pantheonPatron;
      const pGod =
        pId && typeof PANTHEON_GODS !== "undefined"
          ? PANTHEON_GODS.find((g) => g.id === pId)
          : null;
      const pLvl = pId && hero.pantheon ? hero.pantheon[pId] || 0 : 0;
      const meta = pId ? GOD_META[pId] : null;
      if (pGod && pLvl >= 1 && meta) {
        patronEl.style.setProperty("--patron-color", meta.color);
        patronEl.innerHTML = `Patrono: <strong>${pGod.name.split(",")[0]}</strong>`;
      } else {
        patronEl.style.setProperty("--patron-color", "#a855f7");
        patronEl.innerHTML = `Patrono: <strong>Nenhum</strong>`;
      }
    }
    if (devEl) {
      devEl.innerHTML = `Devoção: <strong>${asc.total}/${asc.maxTotal}</strong>`;
    }
    if (goldEl) {
      goldEl.innerHTML = `Tesouro: <strong>${Math.floor(hero.gold || 0).toLocaleString("pt-BR")} PO</strong>`;
    }
  }

  function renderAscensionBar(asc) {
    const bar = document.getElementById("pantheon-ascension-strip");
    if (!bar) return;
    const pct = Math.min(100, Math.round((asc.total / Math.max(1, asc.maxTotal)) * 100));
    const nextHint = asc.next
      ? `Próximo grau: ${asc.next.name} (${asc.next.req} devoção — ${asc.next.bonusText})`
      : "Grau máximo de Ascensão Divina alcançado!";

    const milestonesHtml = ASCENSION_TIERS.slice(1)
      .map((t) => {
        const cls = asc.total >= t.req ? "pantheon-milestone reached" : "pantheon-milestone";
        return `<span class="${cls}">${t.name} (${t.req})</span>`;
      })
      .join("");

    bar.innerHTML = `
      <div class="pantheon-asc-left">
        <div class="pantheon-asc-rank">Grau de Ascensão: ${asc.current.name}</div>
        <div class="pantheon-asc-bonus">${asc.current.bonusText} · ${nextHint}</div>
      </div>
      <div class="pantheon-asc-right">
        <div class="pantheon-asc-track">
          <div class="pantheon-asc-fill" style="width:${pct}%"></div>
        </div>
        <div class="pantheon-milestones">${milestonesHtml}</div>
      </div>
    `;
  }

  function renderAltarCard(hero, god) {
    const meta = GOD_META[god.id] || {
      epithet: "Divindade Antiga",
      color: "#a855f7",
      glow: "rgba(168, 85, 247, 0.3)",
      icon: "/assets/images/icons/slots/amulet.svg",
      patronLabel: "Bênção do Patrono",
      statUnit: "%",
      isPercent: true,
    };

    const currentLevel = (hero.pantheon && hero.pantheon[god.id]) || 0;
    const isMaxed = currentLevel >= god.maxLevel;
    const isPatron = hero.pantheonPatron === god.id && currentLevel >= 1;
    const pct = Math.min(100, Math.round((currentLevel / Math.max(1, god.maxLevel)) * 100));
    const bonusText = formatGodBonus(god, meta, currentLevel);
    const nextText = isMaxed ? "Devoção Máxima" : `Próximo: ${god.effectLabel}`;

    let patronBtnHtml;
    if (isPatron) {
      patronBtnHtml = `<button class="pantheon-patron-btn active" disabled>Patrono Ativo</button>`;
    } else if (currentLevel >= 1) {
      patronBtnHtml = `<button class="pantheon-patron-btn" onclick="window.PantheonEngine.selectPatron('${god.id}')">Jurar Lealdade</button>`;
    } else {
      patronBtnHtml = `<button class="pantheon-patron-btn" disabled title="Alcance Nv. 1 de devoção para jurar lealdade">Requer Nv. 1</button>`;
    }

    let actionBlock;
    if (isMaxed) {
      actionBlock = `<div class="pantheon-max-seal">Divindade Apaziguada</div>`;
    } else {
      const costs = getGodCosts(god, currentLevel);
      const affordable = canAffordCosts(hero, costs);
      const chips = renderCostChips(hero, costs);
      actionBlock = `
        <div class="pantheon-cost-wrap">
          <div class="pantheon-cost-chips">${chips}</div>
          <button class="pantheon-offer-btn" ${affordable ? "" : "disabled"} onclick="window.PantheonEngine.sacrificeToGod('${god.id}')">
            Ofertar Tributo (Nv. ${currentLevel + 1})
          </button>
        </div>
      `;
    }

    return `
      <article class="pantheon-altar-card${isPatron ? " is-patron" : ""}" style="--god-color:${meta.color}; --god-glow:${meta.glow};">
        <div>
          <div class="pantheon-altar-head">
            <div class="pantheon-altar-id">
              <div class="pantheon-god-emblem">
                <span class="pantheon-svg-icon" style="--pan-icon:url('${meta.icon}')"></span>
              </div>
              <div>
                <h3 class="pantheon-god-name">${god.name}</h3>
                <div class="pantheon-god-title">${meta.epithet}</div>
              </div>
            </div>
            <span class="pantheon-lvl-pill">Nv. ${currentLevel}/${god.maxLevel}</span>
          </div>
          <p class="pantheon-god-desc" style="margin-top:10px;">${god.desc}</p>
        </div>

        <div class="pantheon-devotion-box">
          <div class="pantheon-devotion-row">
            <span class="pantheon-devotion-val">${bonusText}</span>
            <span class="pantheon-devotion-next">${nextText}</span>
          </div>
          <div class="pantheon-dev-track">
            <div class="pantheon-dev-fill" style="width:${pct}%"></div>
          </div>
        </div>

        <div class="pantheon-patron-box">
          <div class="pantheon-patron-text">
            <strong>Pacto de Patrono</strong>
            ${meta.patronLabel}
          </div>
          ${patronBtnHtml}
        </div>

        ${actionBlock}
      </article>
    `;
  }

  function refresh() {
    const hero = getHeroSafe();
    const mesh = document.getElementById("pantheon-mesh");
    if (!hero || !mesh || typeof PANTHEON_GODS === "undefined") return;
    if (!hero.pantheon) hero.pantheon = {};

    const asc = getAscensionState(hero);
    renderTopbar(hero, asc);
    renderAscensionBar(asc);
    mesh.innerHTML = PANTHEON_GODS.map((god) => renderAltarCard(hero, god)).join("");
  }

  function sacrificeToGod(godId) {
    const hero = getHeroSafe();
    if (!hero || typeof PANTHEON_GODS === "undefined") return;
    const god = PANTHEON_GODS.find((g) => g.id === godId);
    if (!god) return;

    if (!hero.pantheon) hero.pantheon = {};
    if (!hero.materials) hero.materials = {};

    const currentLevel = hero.pantheon[god.id] || 0;
    if (currentLevel >= god.maxLevel) return;

    const costs = getGodCosts(god, currentLevel);
    if (!canAffordCosts(hero, costs)) {
      if (typeof triggerToast === "function") {
        triggerToast("Os Deuses rejeitam sua oferenda insuficiente. Reúna mais recursos.");
      }
      return;
    }

    const prevAsc = getAscensionState(hero).current.name;

    Object.keys(costs).forEach((k) => {
      if (k === "ouro") {
        hero.gold = Math.max(0, (hero.gold || 0) - costs[k]);
      } else {
        hero.materials[k] = Math.max(0, (hero.materials[k] || 0) - costs[k]);
      }
    });

    hero.pantheon[god.id] = currentLevel + 1;
    if (!hero.pantheonPatron) {
      hero.pantheonPatron = god.id;
    }

    const nextAsc = getAscensionState(hero).current;

    if (typeof triggerScreenShake === "function") triggerScreenShake("medium");
    if (window.AudioEngine) {
      window.AudioEngine.play(nextAsc.name !== prevAsc ? "levelup" : "holy_choir");
    }
    if (window.JuiceEngine) {
      const pt = window.JuiceEngine.getLastPointer();
      window.JuiceEngine.spawnImpactRing(pt.x, pt.y, "#c084fc", 125, 440);
      window.JuiceEngine.spawnSparks(pt.x, pt.y, { count: 14, color: "#d8b4fe", spread: 95, gravity: -20, size: 5 });
    }
    if (typeof commitStorage === "function") commitStorage();
    if (typeof renderAllEngines === "function") renderAllEngines();
    refresh();

    if (typeof triggerToast === "function") {
      if (nextAsc.name !== prevAsc) {
        triggerToast(
          `ASCENSÃO DIVINA! Você alcançou o grau <strong>${nextAsc.name}</strong> (${nextAsc.bonusText})!`,
        );
      } else {
        triggerToast(
          `<strong>${god.name}</strong> absorveu seu tributo! Devoção elevada ao Nv. ${hero.pantheon[god.id]}.`,
        );
      }
    }
  }

  function selectPatron(godId) {
    const hero = getHeroSafe();
    if (!hero || typeof PANTHEON_GODS === "undefined") return;
    const god = PANTHEON_GODS.find((g) => g.id === godId);
    if (!god) return;

    const lvl = (hero.pantheon && hero.pantheon[god.id]) || 0;
    if (lvl < 1) {
      if (typeof triggerToast === "function") {
        triggerToast(`Ofereça ao menos 1 tributo a ${god.name} antes de jurar lealdade.`);
      }
      return;
    }

    hero.pantheonPatron = god.id;
    if (window.AudioEngine) window.AudioEngine.play("bell_low");
    if (typeof window.writeAutoDiary === "function") {
      window.writeAutoDiary({
        eventType: "pantheon_patron",
        patronName: god.name,
        baseText: `Ajoelhei-me diante do altar de ${god.name} no Panteão dos Esquecidos e selei meu Pacto de Patrono. O peso da divindade agora caminha comigo nas profundezas.`,
      });
    }
    if (typeof commitStorage === "function") commitStorage();
    if (typeof renderAllEngines === "function") renderAllEngines();
    refresh();

    const meta = GOD_META[god.id];
    if (typeof triggerToast === "function") {
      triggerToast(
        `Pacto selado com <strong>${god.name}</strong>! Bênção ativa: ${meta ? meta.patronLabel : "Ativa"}.`,
      );
    }
  }

  window.PantheonEngine = {
    GOD_META,
    ASCENSION_TIERS,
    refresh,
    sacrificeToGod,
    selectPatron,
    getTotalDevotion,
    getAscensionState,
  };

  window.renderPantheonTab = refresh;
  window.sacrificeToGod = sacrificeToGod;
})();
