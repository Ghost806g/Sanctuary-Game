/* ==========================================================================
   ACHIEVEMENTS ENGINE — SALÃO DAS LENDAS (CONQUISTAS, RENOME E TÍTULOS)
   ========================================================================== */

(function () {
  const TIER_META = {
    bronze: { label: "Bronze", color: "#cd7f32", glow: "rgba(205, 127, 50, 0.3)" },
    silver: { label: "Prata", color: "#cbd5e1", glow: "rgba(203, 213, 225, 0.3)" },
    gold: { label: "Ouro", color: "#fbbf24", glow: "rgba(251, 191, 36, 0.34)" },
    mythic: { label: "Mítico", color: "#c084fc", glow: "rgba(192, 132, 252, 0.38)" },
  };

  const CATEGORIES = [
    { id: "all", label: "Todas" },
    { id: "combat", label: "Combate" },
    { id: "explore", label: "Exploração" },
    { id: "craft", label: "Ofício & Refúgio" },
    { id: "devotion", label: "Devoção & Lore" },
    { id: "secret", label: "Secretas" },
  ];

  const RENOWN_TIERS = [
    { req: 0, name: "Andarilho", shortBonus: "Início da lenda" },
    { req: 60, name: "Veterano de Sanctuary", shortBonus: "+5% XP e Ouro" },
    { req: 150, name: "Campeão das Cinzas", shortBonus: "+6% HP e MP Máx." },
    { req: 280, name: "Lenda Viva", shortBonus: "+6% ATK e DEF" },
    { req: 440, name: "Nephalem Imortal", shortBonus: "+4% Crít. e +12% Dano Crít." },
  ];

  function countEquippedSlots(hero) {
    const eq = (hero && hero.equipment) || {};
    return Math.min(8, Object.values(eq).filter((item) => item !== null && item !== undefined).length);
  }

  function hasAnyLegendary(hero) {
    const bag = (hero && hero.inventory) || [];
    const eq = Object.values((hero && hero.equipment) || {}).filter(Boolean);
    return [...bag, ...eq].some(
      (i) => i && (i.rarity === "Lendario" || i.rarity === "Lendário"),
    );
  }

  function getTotalDevotion(hero) {
    if (!hero || !hero.pantheon) return 0;
    return Object.values(hero.pantheon).reduce((sum, lvl) => sum + (Number(lvl) || 0), 0);
  }

  function getCampStructureTotal(hero) {
    if (!hero || !hero.campStructures) return 0;
    return Object.values(hero.campStructures).reduce((sum, lvl) => sum + (Number(lvl) || 0), 0);
  }

  function getCompletedLoreChapters(hero) {
    const chs = Object.values((hero && hero.loreChapters) || {});
    return chs.filter((ch) => ch && (ch.completed || (ch.fragments && ch.fragments.length >= 3))).length;
  }

  function getAlchemyProgress(hero) {
    const brews = (hero && hero.stats && hero.stats.alchemies) || 0;
    const recipes = (hero && hero.discoveredRecipes && hero.discoveredRecipes.length) || 0;
    return Math.max(brews, recipes);
  }

  function getBossUniqueCount(hero) {
    const arr = (hero && hero.stats && hero.stats.uniqueBosses) || [];
    return Math.max(arr.length, (hero && hero.stats && hero.stats.bossKills) || 0);
  }

  const CATALOG = [
    // --- COMBATE ---
    {
      id: "first_blood",
      category: "combat",
      tier: "bronze",
      points: 10,
      icon: "/assets/images/icons/attack.svg",
      name: "Primeiro Sangue",
      desc: "Derrote seu primeiro monstro nas profundezas.",
      max: 1,
      progress: (h) => Math.min(1, h.stats?.kills || 0),
      reward: { gold: 120 },
    },
    {
      id: "slayer_50",
      category: "combat",
      tier: "silver",
      points: 20,
      icon: "/assets/images/icons/skull.svg",
      name: "Exterminador",
      desc: "Abata 50 monstros no total em sua jornada.",
      max: 50,
      progress: (h) => h.stats?.kills || 0,
      reward: { gold: 450, mat: { id: "essencia_menor", qty: 3 } },
    },
    {
      id: "slayer_200",
      category: "combat",
      tier: "gold",
      points: 35,
      icon: "/assets/images/icons/status/bleed.svg",
      name: "Ceifador",
      desc: "Abata 200 monstros no total.",
      max: 200,
      progress: (h) => h.stats?.kills || 0,
      reward: { gold: 1200, mat: { id: "essencia_maior", qty: 3 } },
      title: "O Ceifador",
    },
    {
      id: "boss_first",
      category: "combat",
      tier: "silver",
      points: 25,
      icon: "/assets/images/icons/status/burn.svg",
      name: "Caçador de Chefes",
      desc: "Derrote seu primeiro Chefe Guardião.",
      max: 1,
      progress: (h) => Math.min(1, getBossUniqueCount(h)),
      reward: { gold: 600, mat: { id: "rubi", qty: 2 } },
    },
    {
      id: "boss_all",
      category: "combat",
      tier: "mythic",
      points: 50,
      icon: "/assets/images/icons/status/curse.svg",
      name: "Dominador",
      desc: "Derrote 7 Chefes Guardiões diferentes.",
      max: 7,
      progress: (h) => (h.stats?.uniqueBosses || []).length,
      reward: { gold: 3000, mat: { id: "lagrima_divina", qty: 2 } },
      title: "Algoz de Chefes",
    },
    {
      id: "level_10",
      category: "combat",
      tier: "bronze",
      points: 15,
      icon: "/assets/images/icons/stance_vanguard.svg",
      name: "Veterano",
      desc: "Alcance o Nível 10 com o seu Nephalem.",
      max: 10,
      progress: (h) => h.level || 1,
      reward: { gold: 300 },
    },
    {
      id: "level_25",
      category: "combat",
      tier: "gold",
      points: 35,
      icon: "/assets/images/icons/status/buff_atk.svg",
      name: "Lenda",
      desc: "Alcance o Nível 25.",
      max: 25,
      progress: (h) => h.level || 1,
      reward: { gold: 1500, mat: { id: "essencia_epica", qty: 2 } },
      title: "A Lenda",
    },
    {
      id: "level_50",
      category: "combat",
      tier: "mythic",
      points: 60,
      icon: "/assets/images/icons/slots/helm.svg",
      name: "Semideus",
      desc: "Alcance o Nível 50.",
      max: 50,
      progress: (h) => h.level || 1,
      reward: { gold: 5000, mat: { id: "lagrima_divina", qty: 3 } },
      title: "O Semideus",
    },

    // --- EXPLORAÇÃO & RIQUEZA ---
    {
      id: "floor_10",
      category: "explore",
      tier: "silver",
      points: 20,
      icon: "/assets/images/icons/slots/boots.svg",
      name: "Explorador",
      desc: "Alcance o andar 10 da masmorra.",
      max: 10,
      progress: (h) => h.dungeonLevel || 1,
      reward: { gold: 500 },
    },
    {
      id: "floor_25",
      category: "explore",
      tier: "gold",
      points: 40,
      icon: "/assets/images/icons/status/necrosis.svg",
      name: "Viajante do Abismo",
      desc: "Alcance o andar 25 das profundezas.",
      max: 25,
      progress: (h) => h.dungeonLevel || 1,
      reward: { gold: 1800, mat: { id: "diamante", qty: 2 } },
      title: "Viajante do Abismo",
    },
    {
      id: "gold_1000",
      category: "explore",
      tier: "bronze",
      points: 15,
      icon: "/assets/images/icons/slots/ring.svg",
      name: "Avarento",
      desc: "Acumule 1.000 PO de uma vez.",
      max: 1000,
      progress: (h) => Math.floor(h.gold || 0),
      reward: { gold: 250, mat: { id: "ouro_bruto", qty: 2 } },
    },
    {
      id: "gold_10000",
      category: "explore",
      tier: "gold",
      points: 35,
      icon: "/assets/images/icons/slots/ring.svg",
      name: "Rei das Moedas",
      desc: "Acumule 10.000 PO de uma vez.",
      max: 10000,
      progress: (h) => Math.floor(h.gold || 0),
      reward: { gold: 1500, mat: { id: "diamante", qty: 2 } },
      title: "Rei das Moedas",
    },
    {
      id: "legendary",
      category: "explore",
      tier: "gold",
      points: 30,
      icon: "/assets/images/icons/attack.svg",
      name: "Lâmina Dourada",
      desc: "Obtenha ou equipe um equipamento Lendário.",
      max: 1,
      progress: (h) => (hasAnyLegendary(h) ? 1 : 0),
      reward: { gold: 900, mat: { id: "essencia_maior", qty: 2 } },
    },
    {
      id: "full_equip",
      category: "explore",
      tier: "silver",
      points: 20,
      icon: "/assets/images/icons/slots/armor.svg",
      name: "Totalmente Equipado",
      desc: "Equipe itens nos 8 slots principais do Nephalem.",
      max: 8,
      progress: (h) => countEquippedSlots(h),
      reward: { gold: 500, mat: { id: "prata", qty: 4 } },
    },

    // --- OFÍCIO & REFÚGIO ---
    {
      id: "miner_25",
      category: "craft",
      tier: "silver",
      points: 20,
      icon: "/assets/images/icons/status/armor_break.svg",
      name: "Minerador Obsessivo",
      desc: "Escave 25 vezes na Mina Abissal.",
      max: 25,
      progress: (h) => h.stats?.mines || 0,
      reward: { gold: 450, mat: { id: "ferro", qty: 8 } },
    },
    {
      id: "forge_5",
      category: "craft",
      tier: "silver",
      points: 25,
      icon: "/assets/images/icons/status/buff_def.svg",
      name: "Mestre da Forja",
      desc: "Forje, tempere ou encante 5 equipamentos na Forja.",
      max: 5,
      progress: (h) => h.stats?.forges || 0,
      reward: { gold: 650, mat: { id: "mithril", qty: 4 } },
      title: "Mestre Ferreiro",
    },
    {
      id: "alchemy_5",
      category: "craft",
      tier: "silver",
      points: 20,
      icon: "/assets/images/icons/status/poison.svg",
      name: "Alquimista das Sombras",
      desc: "Destile 5 poções ou descubra fórmulas na Bancada Alquímica.",
      max: 5,
      progress: (h) => getAlchemyProgress(h),
      reward: { gold: 500, mat: { id: "essencia_menor", qty: 3 } },
      title: "Alquimista",
    },
    {
      id: "camp_fortress",
      category: "craft",
      tier: "gold",
      points: 30,
      icon: "/assets/images/icons/camp.svg",
      name: "Senhor do Bastião",
      desc: "Evolua 5 níveis totais de estruturas no Acampamento.",
      max: 5,
      progress: (h) => getCampStructureTotal(h),
      reward: { gold: 1000, mat: { id: "adamantium", qty: 4 } },
      title: "Senhor do Bastião",
    },
    {
      id: "tavern_gambler",
      category: "craft",
      tier: "silver",
      points: 20,
      icon: "/assets/images/icons/slots/gloves.svg",
      name: "Sorte nos Ossos",
      desc: "Vença 3 partidas de Dados de Osso na Taverna.",
      max: 3,
      progress: (h) => h.tavernDiceStats?.wins || 0,
      reward: { gold: 600, mat: { id: "ouro_bruto", qty: 3 } },
    },
    {
      id: "companion",
      category: "craft",
      tier: "bronze",
      points: 15,
      icon: "/assets/images/icons/shield.svg",
      name: "Amizade Improvável",
      desc: "Recrute seu primeiro companheiro de jornada.",
      max: 1,
      progress: (h) => Math.min(1, h.companions?.length || 0),
      reward: { gold: 200 },
    },
    {
      id: "bounty_hunter",
      category: "craft",
      tier: "silver",
      points: 20,
      icon: "/assets/images/icons/scroll.svg",
      name: "Caçador de Contratos",
      desc: "Conclua 3 Contratos Reais no Mural.",
      max: 3,
      progress: (h) => Math.max(h.stats?.bountiesCompleted || 0, h.hunterOrder?.completed || 0),
      reward: { gold: 550, mat: { id: "couro", qty: 5 } },
    },

    // --- DEVOÇÃO & LORE ---
    {
      id: "pantheon_patron",
      category: "devotion",
      tier: "bronze",
      points: 15,
      icon: "/assets/images/icons/slots/amulet.svg",
      name: "Pacto Selado",
      desc: "Jure lealdade a uma Divindade Patrona no Panteão.",
      max: 1,
      progress: (h) => (h.pantheonPatron ? 1 : 0),
      reward: { gold: 300, mat: { id: "quartzo", qty: 3 } },
    },
    {
      id: "pantheon_acolyte",
      category: "devotion",
      tier: "silver",
      points: 25,
      icon: "/assets/images/icons/mana.svg",
      name: "Acólito dos Esquecidos",
      desc: "Alcance 5 níveis totais de devoção no Panteão.",
      max: 5,
      progress: (h) => getTotalDevotion(h),
      reward: { gold: 650, mat: { id: "essencia_maior", qty: 2 } },
    },
    {
      id: "pantheon_herald",
      category: "devotion",
      tier: "mythic",
      points: 45,
      icon: "/assets/images/icons/slots/amulet.svg",
      name: "Escolhido dos Deuses",
      desc: "Alcance 15 níveis totais de devoção no Panteão.",
      max: 15,
      progress: (h) => getTotalDevotion(h),
      reward: { gold: 2200, mat: { id: "lagrima_divina", qty: 2 } },
      title: "Escolhido dos Deuses",
    },
    {
      id: "lore_chapter",
      category: "devotion",
      tier: "gold",
      points: 30,
      icon: "/assets/images/icons/scroll.svg",
      name: "Historiador",
      desc: "Complete um capítulo inteiro no Santuário das Memórias.",
      max: 1,
      progress: (h) => getCompletedLoreChapters(h),
      reward: { gold: 900, mat: { id: "pano_espectral", qty: 4 } },
      title: "O Erudito",
    },

    // --- FEITOS SECRETOS ---
    {
      id: "coward",
      category: "secret",
      secret: true,
      tier: "bronze",
      points: 15,
      icon: "/assets/images/icons/flee.svg",
      name: "Covarde Sábio",
      desc: "Recue estrategicamente de 10 combates para viver outro dia.",
      max: 10,
      progress: (h) => h.stats?.retreats || 0,
      reward: { gold: 300 },
      title: "O Fugitivo",
    },
    {
      id: "death_5",
      category: "secret",
      secret: true,
      tier: "silver",
      points: 20,
      icon: "/assets/images/icons/skull.svg",
      name: "Imortal Teimoso",
      desc: "Caia em batalha 5 vezes e recuse-se a desistir.",
      max: 5,
      progress: (h) => h.stats?.deaths || 0,
      reward: { gold: 500, mat: { id: "essencia_menor", qty: 2 } },
      title: "Imortal Teimoso",
    },
    {
      id: "dice_king",
      category: "secret",
      secret: true,
      tier: "gold",
      points: 35,
      icon: "/assets/images/icons/slots/ring.svg",
      name: "Rei da Taverna",
      desc: "Conquiste o Troféu dos Dados de Osso (3 vitórias seguidas).",
      max: 1,
      progress: (h) => (h.tavernDiceStats?.trophyWon ? 1 : 0),
      reward: { gold: 1500, mat: { id: "diamante", qty: 1 } },
      title: "Mão de Ouro",
    },
  ];

  let activeCategory = "all";
  let activeStatus = "all";

  function getHeroSafe() {
    return typeof getActiveHero === "function" ? getActiveHero() : null;
  }

  function ensureHeroAchievementFields(hero) {
    if (!hero) return;
    if (!hero.stats) hero.stats = {};
    const zeroFields = ["kills", "bossKills", "deaths", "retreats", "mines", "forges", "alchemies", "bountiesCompleted"];
    zeroFields.forEach((f) => {
      if (!hero.stats[f]) hero.stats[f] = 0;
    });
    if (!Array.isArray(hero.stats.uniqueBosses)) hero.stats.uniqueBosses = [];
    if (!Array.isArray(hero.achievements)) hero.achievements = [];
    if (!Array.isArray(hero.claimedAchievements)) hero.claimedAchievements = [];
    if (!hero.necromancyBook) hero.necromancyBook = { guerreiro: 0, mago: 0, guardiao: 0 };
  }

  // Sincronização retroativa com Bestiário, Equipamentos e Bancadas para nenhum progresso ficar em 0!
  function syncRetroactiveStats(hero) {
    ensureHeroAchievementFields(hero);
    if (hero.bestiary && typeof hero.bestiary === "object") {
      const totalBestiaryKills = Object.values(hero.bestiary).reduce(
        (sum, n) => sum + (Number(n) || 0),
        0,
      );
      if (totalBestiaryKills > hero.stats.kills) {
        hero.stats.kills = totalBestiaryKills;
      }

      if (typeof BIOMES !== "undefined" && Array.isArray(BIOMES)) {
        BIOMES.forEach((b) => {
          if (b && b.boss && b.boss.name) {
            const bName = b.boss.name;
            const clean = bName.replace(/^☠️\s*/, "");
            const kills =
              hero.bestiary[bName] || hero.bestiary[clean] || hero.bestiary[`☠️ ${clean}`] || 0;
            if (kills > 0 && !hero.stats.uniqueBosses.includes(clean)) {
              hero.stats.uniqueBosses.push(clean);
            }
          }
        });
        if (hero.stats.uniqueBosses.length > hero.stats.bossKills) {
          hero.stats.bossKills = hero.stats.uniqueBosses.length;
        }
      }
    }

    if (hero.stats.forges === 0) {
      const allGear = [
        ...((hero.inventory || []).filter(Boolean)),
        ...Object.values(hero.equipment || {}).filter(Boolean),
      ];
      const temperedSum = allGear.reduce((s, it) => s + (it.temperLevel || 0), 0);
      if (temperedSum > 0) hero.stats.forges = temperedSum;
    }
  }

  function recordStat(field, amount = 1, extraBossName = null) {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureHeroAchievementFields(hero);
    hero.stats[field] = (hero.stats[field] || 0) + amount;
    if (extraBossName) {
      const clean = String(extraBossName).replace(/^☠️\s*/, "");
      if (clean && !hero.stats.uniqueBosses.includes(clean)) {
        hero.stats.uniqueBosses.push(clean);
      }
    }
  }

  function getRenownPoints(hero) {
    if (!hero || !Array.isArray(hero.claimedAchievements)) return 0;
    return hero.claimedAchievements.reduce((sum, id) => {
      const ach = CATALOG.find((a) => a.id === id);
      return sum + (ach ? ach.points : 0);
    }, 0);
  }

  function getRenownBonuses(hero) {
    const pts = getRenownPoints(hero);
    let tierIndex = 0;
    for (let i = 0; i < RENOWN_TIERS.length; i++) {
      if (pts >= RENOWN_TIERS[i].req) tierIndex = i;
    }
    return {
      points: pts,
      tierIndex,
      rank: RENOWN_TIERS[tierIndex],
      next: RENOWN_TIERS[tierIndex + 1] || null,
      xpGoldMult: pts >= 60 ? 0.05 : 0,
      hpMpMult: pts >= 150 ? 0.06 : 0,
      atkDefMult: pts >= 280 ? 0.06 : 0,
      critChance: pts >= 440 ? 0.04 : 0,
      critDamage: pts >= 440 ? 0.12 : 0,
    };
  }

  function getUnlockedTitles(hero) {
    if (!hero || !Array.isArray(hero.achievements)) return [];
    return CATALOG.filter((a) => a.title && hero.achievements.includes(a.id)).map((a) => a.title);
  }

  function showUnlockPopup(ach) {
    const tier = TIER_META[ach.tier] || TIER_META.bronze;
    const popup = document.createElement("div");
    popup.className = "achievement-popup";
    popup.style.borderColor = tier.color;
    popup.innerHTML = `
      <div class="ap-icon" style="color:${tier.color};display:flex;align-items:center;justify-content:center;">
        <span class="ach-svg-icon" style="--ach-icon:url('${ach.icon}');width:28px;height:28px;"></span>
      </div>
      <div>
        <div class="ap-text" style="color:${tier.color};">${ach.name} (+${ach.points}★)</div>
        <div class="ap-sub">${ach.desc} · Abra Conquistas para resgatar!</div>
      </div>
    `;
    document.body.appendChild(popup);
    setTimeout(() => popup.remove(), 4800);
  }

  function checkAll() {
    const hero = getHeroSafe();
    if (!hero) return false;
    syncRetroactiveStats(hero);

    let unlockedAny = false;
    CATALOG.forEach((ach) => {
      if (hero.achievements.includes(ach.id)) return;
      if (ach.progress(hero) >= ach.max) {
        hero.achievements.push(ach.id);
        unlockedAny = true;
        showUnlockPopup(ach);
        if (typeof GameAudio !== "undefined" && GameAudio.play) {
          GameAudio.play("achieve");
        }
      }
    });

    if (unlockedAny && typeof commitStorage === "function") {
      commitStorage();
    }
    return unlockedAny;
  }

  function grantReward(hero, ach) {
    const parts = [];
    if (ach.reward && ach.reward.gold) {
      hero.gold = (hero.gold || 0) + ach.reward.gold;
      parts.push(`+${ach.reward.gold} PO`);
    }
    if (ach.reward && ach.reward.mat) {
      hero.materials = hero.materials || {};
      const mId = ach.reward.mat.id;
      const qty = ach.reward.mat.qty;
      hero.materials[mId] = (hero.materials[mId] || 0) + qty;
      const matDef =
        typeof ALL_MATERIALS !== "undefined" ? ALL_MATERIALS.find((m) => m.id === mId) : null;
      parts.push(`+${qty}x ${matDef ? matDef.name : mId}`);
    }
    parts.push(`+${ach.points}★ Renome`);
    if (ach.title) {
      parts.push(`Título "${ach.title}"`);
    }
    return parts.join(" · ");
  }

  function claimAchievement(achId) {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureHeroAchievementFields(hero);
    const ach = CATALOG.find((a) => a.id === achId);
    if (!ach) return;
    if (!hero.achievements.includes(achId) || hero.claimedAchievements.includes(achId)) return;

    const prevTier = getRenownBonuses(hero).rank.name;
    hero.claimedAchievements.push(achId);
    const summary = grantReward(hero, ach);
    const nextRenown = getRenownBonuses(hero);
    if (window.AudioEngine) {
      window.AudioEngine.play(nextRenown.rank.name !== prevTier ? "levelup" : "reward");
      window.AudioEngine.play("coins", { volume: 0.72 });
    }

    if (typeof commitStorage === "function") commitStorage();
    if (typeof renderAllEngines === "function") renderAllEngines();
    refresh();

    if (typeof triggerToast === "function") {
      if (nextRenown.rank.name !== prevTier) {
        triggerToast(
          `NOVO GRAU DE RENOME: <strong>${nextRenown.rank.name}</strong> (${nextRenown.rank.shortBonus})!`,
        );
      } else {
        triggerToast(`<strong>${ach.name}</strong> resgatada: ${summary}`);
      }
    }
  }

  function claimAll() {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureHeroAchievementFields(hero);
    const pending = CATALOG.filter(
      (a) => hero.achievements.includes(a.id) && !hero.claimedAchievements.includes(a.id),
    );
    if (pending.length === 0) return;

    let totalGold = 0;
    let totalPts = 0;
    pending.forEach((ach) => {
      hero.claimedAchievements.push(ach.id);
      grantReward(hero, ach);
      totalGold += (ach.reward && ach.reward.gold) || 0;
      totalPts += ach.points || 0;
    });

    if (window.AudioEngine) {
      window.AudioEngine.play("reward");
      window.AudioEngine.play("coins", { volume: 0.8 });
    }
    if (typeof commitStorage === "function") commitStorage();
    if (typeof renderAllEngines === "function") renderAllEngines();
    refresh();

    if (typeof triggerToast === "function") {
      triggerToast(
        `${pending.length} conquistas resgatadas! <strong>+${totalGold} PO</strong> e <strong>+${totalPts}★ Renome</strong>.`,
      );
    }
  }

  function toggleTitle(titleStr) {
    const hero = getHeroSafe();
    if (!hero) return;
    if (hero.activeTitle === titleStr) {
      hero.activeTitle = "";
    } else {
      hero.activeTitle = titleStr;
    }
    syncHudTitle(hero);
    if (window.AudioEngine) {
      window.AudioEngine.play(hero.activeTitle ? "reward" : "unequip");
    }
    if (typeof commitStorage === "function") commitStorage();
    refresh();
    if (typeof triggerToast === "function") {
      triggerToast(
        hero.activeTitle
          ? `Título equipado: <strong>${hero.activeTitle}</strong>`
          : "Título removido do cabeçalho.",
      );
    }
  }

  function syncHudTitle(hero) {
    const el = document.getElementById("hud-char-title");
    if (!el) return;
    if (hero && hero.activeTitle) {
      el.textContent = hero.activeTitle;
      el.style.display = "inline-flex";
    } else {
      el.textContent = "";
      el.style.display = "none";
    }
  }

  function setCategory(catId) {
    activeCategory = catId;
    refresh();
  }

  function setStatusFilter(statusId) {
    activeStatus = statusId;
    refresh();
  }

  function formatRewardChips(ach) {
    const chips = [];
    if (ach.reward && ach.reward.gold) {
      chips.push(`<span class="ach-reward-chip"><strong>+${ach.reward.gold}</strong> PO</span>`);
    }
    if (ach.reward && ach.reward.mat) {
      const mId = ach.reward.mat.id;
      const mat =
        typeof ALL_MATERIALS !== "undefined" ? ALL_MATERIALS.find((m) => m.id === mId) : null;
      const iconHtml = mat && mat.icon ? `<img src="${mat.icon}" alt="${mat.name}" />` : "";
      chips.push(
        `<span class="ach-reward-chip">${iconHtml}<strong>+${ach.reward.mat.qty}</strong> ${mat ? mat.name : mId}</span>`,
      );
    }
    if (ach.title) {
      chips.push(`<span class="ach-reward-chip chip-title">Título: ${ach.title}</span>`);
    }
    return chips.join("");
  }

  function renderTopbar(hero, renown, claimableCount) {
    const countEl = document.getElementById("ach-pill-count");
    const renownEl = document.getElementById("ach-pill-renown");
    const claimEl = document.getElementById("ach-pill-claimable");
    const titleEl = document.getElementById("ach-pill-title");

    if (countEl) {
      countEl.innerHTML = `Conquistas: <strong>${hero.achievements.length}/${CATALOG.length}</strong>`;
    }
    if (renownEl) {
      renownEl.innerHTML = `Renome: <strong>${renown.points}★</strong>`;
    }
    if (claimEl) {
      claimEl.style.display = claimableCount > 0 ? "inline-flex" : "none";
      claimEl.innerHTML = `Resgatar: <strong>${claimableCount}</strong>`;
    }
    if (titleEl) {
      titleEl.innerHTML = `Título: <strong>${hero.activeTitle || "Nenhum"}</strong>`;
    }
  }

  function renderRenownStrip(renown) {
    const strip = document.getElementById("ach-renown-strip");
    if (!strip) return;
    const maxReq = RENOWN_TIERS[RENOWN_TIERS.length - 1].req;
    const pct = Math.min(100, Math.round((renown.points / maxReq) * 100));

    const activeBonuses = RENOWN_TIERS.slice(1)
      .filter((t) => renown.points >= t.req)
      .map((t) => t.shortBonus);

    const bonusLine =
      activeBonuses.length > 0
        ? `Ativos: ${activeBonuses.join(" · ")}`
        : "Resgate conquistas para ativar bônus permanentes de Legado.";
    const nextLine = renown.next
      ? `Próximo marco: ${renown.next.name} (${renown.next.req}★ — ${renown.next.shortBonus})`
      : "Todos os marcos de Renome do Nephalem foram despertados!";

    const msHtml = RENOWN_TIERS.slice(1)
      .map((t) => {
        const cls = renown.points >= t.req ? "ach-renown-ms reached" : "ach-renown-ms";
        return `<span class="${cls}">${t.name} (${t.req}★)</span>`;
      })
      .join("");

    strip.innerHTML = `
      <div class="ach-renown-left">
        <div class="ach-renown-rank">Renome do Nephalem: ${renown.rank.name} (${renown.points}★)</div>
        <div class="ach-renown-active-bonuses">${bonusLine} · ${nextLine}</div>
      </div>
      <div class="ach-renown-right">
        <div class="ach-renown-track">
          <div class="ach-renown-fill" style="width:${pct}%"></div>
        </div>
        <div class="ach-renown-milestones">${msHtml}</div>
      </div>
    `;
  }

  function renderControls(claimableCount) {
    const bar = document.getElementById("ach-controls-bar");
    if (!bar) return;

    const catsHtml = CATEGORIES.map((c) => {
      const cls = activeCategory === c.id ? "ach-cat-btn active" : "ach-cat-btn";
      return `<button class="${cls}" onclick="window.AchievementsEngine.setCategory('${c.id}')">${c.label}</button>`;
    }).join("");

    const statuses = [
      { id: "all", label: "Todas" },
      { id: "claimable", label: claimableCount > 0 ? `Resgatar (${claimableCount})` : "Resgatar" },
      { id: "claimed", label: "Concluídas" },
      { id: "locked", label: "Pendentes" },
    ];
    const statusHtml = statuses
      .map((s) => {
        const cls = activeStatus === s.id ? "ach-filter-btn active" : "ach-filter-btn";
        return `<button class="${cls}" onclick="window.AchievementsEngine.setStatusFilter('${s.id}')">${s.label}</button>`;
      })
      .join("");

    const claimAllBtn =
      claimableCount > 0
        ? `<button class="ach-claim-all-btn" onclick="window.AchievementsEngine.claimAll()">Resgatar Todas (${claimableCount})</button>`
        : "";

    bar.innerHTML = `
      <div class="ach-cat-tabs">${catsHtml}</div>
      <div class="ach-status-filters">${statusHtml}${claimAllBtn}</div>
    `;
  }

  function renderCard(hero, ach) {
    const tier = TIER_META[ach.tier] || TIER_META.bronze;
    const isUnlocked = hero.achievements.includes(ach.id);
    const isClaimed = hero.claimedAchievements.includes(ach.id);
    const isClaimable = isUnlocked && !isClaimed;

    const rawProg = ach.progress(hero);
    const prog = isUnlocked ? ach.max : Math.min(ach.max, rawProg);
    const pct = Math.min(100, Math.round((prog / Math.max(1, ach.max)) * 100));

    const hideSecret = ach.secret && !isUnlocked;
    const displayName = hideSecret ? "Feito Secreto" : ach.name;
    const displayDesc = hideSecret
      ? "Um feito oculto nas sombras de Sanctuary. Descubra-o durante sua jornada."
      : ach.desc;

    let stateCls = "is-locked";
    if (isClaimable) stateCls = "is-claimable";
    else if (isClaimed) stateCls = "is-claimed";

    let actionHtml = "";
    if (isClaimable) {
      actionHtml = `<button class="ach-claim-btn" onclick="window.AchievementsEngine.claimAchievement('${ach.id}')">Resgatar</button>`;
    } else if (isClaimed && ach.title) {
      const activeT = hero.activeTitle === ach.title;
      actionHtml = `<button class="ach-title-btn${activeT ? " is-active" : ""}" onclick="window.AchievementsEngine.toggleTitle('${ach.title.replace(/'/g, "\\'")}')">${activeT ? "Título Ativo" : "Equipar Título"}</button>`;
    } else if (isClaimed) {
      actionHtml = `<span class="ach-sealed-tag">Eternizada</span>`;
    }

    const catLabel = (CATEGORIES.find((c) => c.id === ach.category) || {}).label || "";

    return `
      <article class="ach-relic-card ${stateCls}" style="--tier-color:${tier.color}; --tier-glow:${tier.glow};">
        <div>
          <div class="ach-card-head">
            <div class="ach-card-id">
              <div class="ach-emblem">
                <span class="ach-svg-icon" style="--ach-icon:url('${ach.icon}')"></span>
              </div>
              <div style="min-width:0;">
                <h3 class="ach-card-name">${displayName}</h3>
                <div class="ach-card-meta">${tier.label} · ${catLabel}</div>
              </div>
            </div>
            <span class="ach-pts-badge">+${ach.points}★</span>
          </div>
          <p class="ach-card-desc" style="margin-top:9px;">${displayDesc}</p>
        </div>

        <div class="ach-prog-wrap">
          <div class="ach-prog-row">
            <span>${isUnlocked ? "Concluída" : "Progresso"}</span>
            <span>${hideSecret ? "???" : `${prog}/${ach.max}`}</span>
          </div>
          <div class="ach-prog-track">
            <div class="ach-prog-fill" style="width:${hideSecret ? 0 : pct}%"></div>
          </div>
        </div>

        <div class="ach-reward-row">
          <div class="ach-reward-chips">${hideSecret ? '<span class="ach-reward-chip">Recompensa Oculta</span>' : formatRewardChips(ach)}</div>
          ${actionHtml}
        </div>
      </article>
    `;
  }

  function refresh() {
    const hero = getHeroSafe();
    const mesh = document.getElementById("achievements-mesh");
    if (!hero) return;
    syncRetroactiveStats(hero);
    syncHudTitle(hero);
    if (!mesh) return;

    const renown = getRenownBonuses(hero);
    const claimableList = CATALOG.filter(
      (a) => hero.achievements.includes(a.id) && !hero.claimedAchievements.includes(a.id),
    );

    renderTopbar(hero, renown, claimableList.length);
    renderRenownStrip(renown);
    renderControls(claimableList.length);

    const filtered = CATALOG.filter((ach) => {
      if (activeCategory !== "all" && ach.category !== activeCategory) return false;
      const unlocked = hero.achievements.includes(ach.id);
      const claimed = hero.claimedAchievements.includes(ach.id);
      if (activeStatus === "claimable") return unlocked && !claimed;
      if (activeStatus === "claimed") return claimed;
      if (activeStatus === "locked") return !unlocked;
      return true;
    });

    // Ordena: Para Resgatar primeiro, depois Concluídas, depois maior progresso %
    filtered.sort((a, b) => {
      const aUnl = hero.achievements.includes(a.id);
      const bUnl = hero.achievements.includes(b.id);
      const aClm = hero.claimedAchievements.includes(a.id);
      const bClm = hero.claimedAchievements.includes(b.id);
      const aRank = aUnl && !aClm ? 0 : aClm ? 1 : 2;
      const bRank = bUnl && !bClm ? 0 : bClm ? 1 : 2;
      if (aRank !== bRank) return aRank - bRank;
      return b.progress(hero) / b.max - a.progress(hero) / a.max;
    });

    mesh.innerHTML =
      filtered.length > 0
        ? filtered.map((ach) => renderCard(hero, ach)).join("")
        : `<div class="ach-empty-state">Nenhuma conquista corresponde a este filtro no momento.</div>`;
  }

  window.AchievementsEngine = {
    CATALOG,
    RENOWN_TIERS,
    TIER_META,
    refresh,
    checkAll,
    claimAchievement,
    claimAll,
    toggleTitle,
    setCategory,
    setStatusFilter,
    recordStat,
    syncRetroactiveStats,
    syncHudTitle,
    getRenownPoints,
    getRenownBonuses,
    getUnlockedTitles,
    showUnlockPopup,
  };

  window.checkAchievements = checkAll;
  window.renderAchievementsTab = refresh;
})();
