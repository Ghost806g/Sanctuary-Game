window.CampEngine = (function () {
  // ---------------------------------------------------------
  // EASTER EGG: DEUS CRIADOR DO MUNDO (NEFHING)
  // ---------------------------------------------------------
  const CREATOR_DEITY_NAME = "Nefhing";
  const CREATOR_DEITY_TITLE = "O Primeiro e Último Nephalem · Criador de Sanctuary";
  const CREATOR_RELIC_ICON =
    "/assets/images/items/weapons/swords/weaponIcons32x32_png_Transparent/icon_sword_long4.webp";
  const CREATOR_ALREADY_CLAIMED_QUIPS = [
    `[${CREATOR_DEITY_NAME}]: "Ei, você já levou minha espada! Agora para de cutucar a pedra que o escudo tá colado no fundo!"`,
    `[${CREATOR_DEITY_NAME}]: "A machadinha ali é só decoração mesmo... juro que dessa vez não esqueci nada no cenário."`,
    `[${CREATOR_DEITY_NAME}]: "Você realmente sai clicando em tudo no cenário, né? Curiosidade de Nephalem é um perigo."`,
  ];

  let secretSwordClicks = 0;
  let secretSwordResetTimer = null;
  let secretSwordQuipIndex = 0;

  // ---------------------------------------------------------
  // 5 ESTRUTURAS PERMANENTES DA BASE (NV. 0 -> NV. 5 OBRA-PRIMA)
  // ---------------------------------------------------------
  const STRUCTURES = [
    {
      id: "fogueira",
      name: "Fogueira Rúnica",
      maxLevel: 5,
      color: "#f97316",
      svg: "/assets/images/icons/camp.svg",
      bonusPerLevel: "+12 Estamina Máx · +15 Estamina e +5 Sanidade ao Aquecer nas Brasas",
      costs: [
        { gold: 350, mats: { carvao: 3, ferro: 3 } },
        { gold: 850, mats: { carvao: 6, ferro: 6 } },
        { gold: 1850, mats: { carvao: 10, prata: 4 } },
        { gold: 7500, mats: { carvao: 14, mithril: 6 } },
        { gold: 18000, mats: { adamantium: 6, essencia_epica: 3 } },
      ],
    },
    {
      id: "tenda_medica",
      name: "Tenda de Curandeiros",
      maxLevel: 5,
      color: "#ef4444",
      svg: "/assets/images/icons/health.svg",
      bonusPerLevel: "+35 Vida Máxima Permanente",
      costs: [
        { gold: 400, mats: { couro: 4, erva_sangue: 2 } },
        { gold: 950, mats: { couro: 7, erva_sangue: 4 } },
        { gold: 2050, mats: { escamas: 4, erva_sangue: 6 } },
        { gold: 8000, mats: { escamas: 8, essencia_maior: 4 } },
        { gold: 19500, mats: { diamante: 3, lagrima_divina: 2 } },
      ],
    },
    {
      id: "palicada",
      name: "Paliçada de Ferro Negro",
      maxLevel: 5,
      color: "#94a3b8",
      svg: "/assets/images/icons/shield.svg",
      bonusPerLevel: "+6 Defesa Base · +3% Redução de Dano Físico",
      costs: [
        { gold: 420, mats: { ferro: 5, cobre: 3 } },
        { gold: 1000, mats: { ferro: 9, prata: 3 } },
        { gold: 2200, mats: { mithril: 3, ferro: 12 } },
        { gold: 8500, mats: { mithril: 8, ouro_bruto: 5 } },
        { gold: 21000, mats: { adamantium: 8, diamante: 3 } },
      ],
    },
    {
      id: "altar_meditacao",
      name: "Altar de Meditação",
      maxLevel: 5,
      color: "#60a5fa",
      svg: "/assets/images/icons/mana.svg",
      bonusPerLevel: "+25 Mana Máxima · +4% Penetração de Armadura",
      costs: [
        { gold: 420, mats: { flor_lotus: 2, essencia_menor: 2 } },
        { gold: 1050, mats: { flor_lotus: 4, essencia_menor: 4 } },
        { gold: 2250, mats: { flor_lotus: 6, essencia_maior: 2 } },
        { gold: 8500, mats: { quartzo: 10, essencia_maior: 5 } },
        { gold: 21000, mats: { essencia_epica: 4, lagrima_divina: 2 } },
      ],
    },
    {
      id: "arena_treino",
      name: "Arena de Combate",
      maxLevel: 5,
      color: "#fbbf24",
      svg: "/assets/images/icons/attack.svg",
      bonusPerLevel: "+5 Ataque Base · -12% Custo de Ouro no Campo de Treino",
      costs: [
        { gold: 450, mats: { osso: 4, ferro: 4 } },
        { gold: 1100, mats: { osso: 8, cobre: 6 } },
        { gold: 2400, mats: { osso: 12, prata: 4 } },
        { gold: 9000, mats: { mithril: 6, ouro_bruto: 6 } },
        { gold: 22000, mats: { adamantium: 8, essencia_epica: 4 } },
      ],
    },
  ];

  // ---------------------------------------------------------
  // CAMPO DE TREINO (TODOS OS 5 ATRIBUTOS)
  // ---------------------------------------------------------
  const TRAINING_DRILLS = [
    {
      attr: "forca",
      abbr: "FOR",
      title: "Forja Corporal",
      color: "#ef4444",
      svg: "/assets/images/icons/attack.svg",
      desc: "Levantamento de blocos de ferro negro e golpes pesados no boneco de aço.",
    },
    {
      attr: "constituicao",
      abbr: "CON",
      title: "Resistência de Ferro",
      color: "#f97316",
      svg: "/assets/images/icons/shield.svg",
      desc: "Marcha blindada sob cinzas ardentes para ampliar sua vitalidade e fôlego.",
    },
    {
      attr: "agilidade",
      abbr: "AGI",
      title: "Circuito das Sombras",
      color: "#22c55e",
      svg: "/assets/images/icons/flee.svg",
      desc: "Esquiva entre estacas e lâminas pendulares para afiar reflexos letais.",
    },
    {
      attr: "inteligencia",
      abbr: "INT",
      title: "Foco do Grimório",
      color: "#38bdf8",
      svg: "/assets/images/icons/mana.svg",
      desc: "Canalização de runas sob a luz do braseiro para expandir o poder arcano.",
    },
    {
      attr: "sabedoria",
      abbr: "SAB",
      title: "Vigília Espiritual",
      color: "#c084fc",
      svg: "/assets/images/icons/scroll.svg",
      desc: "Meditação diante das chamas para fortalecer sua fé, curas e lucidez.",
    },
  ];

  // ---------------------------------------------------------
  // 4 NPCS RESIDENTES DO ACAMPAMENTO
  // ---------------------------------------------------------
  const CAMP_NPCS = [
    {
      id: "varek",
      name: "Comandante Varek",
      role: "Mestre de Armas da Base",
      portrait: "./assets/tarot/tarot_class_warrior.webp",
      color: "#f97316",
      shortDesc: "Conduz sessões de sparring avançado e concede bênçãos táticas de combate.",
      dialogue:
        "A lâmina cega mata primeiro o próprio dono. Se quer descer vivo aos próximos andares, pare de tremer e venha treinar de verdade comigo.",
      actions: [
        {
          id: "sparring",
          title: "Sessão de Sparring Intenso",
          desc: "Duelo supervisionado (1× a cada 3 ciclos Dia/Noite): +1 Ponto de Atributo Livre e +60 XP.",
          getState: (h) => {
            const q = getVarekSparringQuota(h);
            return q.locked
              ? { disabled: true, label: `Recarga (${q.cyclesRemaining}c Dia/Noite)` }
              : { disabled: false, label: `${q.price} PO · 45 ⚡` };
          },
          btnClass: "",
          run: () => doVarekSparring(),
        },
        {
          id: "war_blessing",
          title: "Foco Tático de Guerra",
          desc: "Concede +15% Ataque e +8% Chance de Crítico pelos próximos 3 combates.",
          getState: (h) => ({ disabled: false, label: `${getCampScaledPrice(h, 240, 25)} PO` }),
          btnClass: "btn-violet",
          run: () => applyVarekTactics(),
        },
      ],
    },
    {
      id: "isolde",
      name: "Irmã Isolde",
      role: "Curandeira de Campanha",
      portrait: "./assets/tarot/tarot_class_paladin.webp",
      color: "#fbbf24",
      shortDesc: "Trata ferimentos graves e restaura a lucidez sem exigir retirada da masmorra.",
      dialogue:
        "Sente-se junto às brasas, Nephalem. Enquanto houver luz nesta tenda, suas feridas não o impedirão de manter a posição na masmorra.",
      actions: [
        {
          id: "field_heal",
          title: "Curativo & Bênção Rápida",
          desc: "Restaura 100% da Vida e +35 Sanidade sem perder seu progresso do andar.",
          getState: (h) => ({ disabled: false, label: `${getCampScaledPrice(h, 120, 18)} PO` }),
          btnClass: "btn-emerald",
          run: () => doIsoldeHeal(),
        },
        {
          id: "soul_purify",
          title: "Purificação Completa de Alma",
          desc: "Restaura 100% de Vida, 100% de Mana e 100% de Sanidade mantendo o andar atual.",
          getState: (h) => ({ disabled: false, label: `${getCampScaledPrice(h, 260, 28)} PO` }),
          btnClass: "btn-violet",
          run: () => doIsoldePurify(),
        },
      ],
    },
    {
      id: "korvus",
      name: "Batedor Korvus",
      role: "Intendente de Suprimentos",
      portrait: "./assets/tarot/tarot_race_dwarf.webp",
      color: "#34d399",
      shortDesc: "Despacha batedores atrás de minérios raros e prepara kits de rações (cota a cada 3 ciclos Dia/Noite).",
      dialogue:
        "Meus rapazes conhecem cada veia de ferro e cada túnel desabado. Só podemos sair em grupos limitados — quanto mais você exige na mesma semana, mais caro fica o risco.",
      actions: [
        {
          id: "scout_ores",
          title: "Despachar Batedores de Minérios",
          desc: "Traz 3 a 5 materiais escalados ao andar. Até 3× por janela (+65% preço por compra · recarga de 3 ciclos Dia/Noite).",
          getState: (h) => {
            const q = getKorvusScoutsQuota(h);
            return q.locked
              ? { disabled: true, label: `Recarga (${q.cyclesRemaining}c Dia/Noite)` }
              : { disabled: false, label: `${q.price} PO (${q.remaining}/${q.maxPurchases})` };
          },
          btnClass: "btn-emerald",
          run: () => doKorvusScouts(),
        },
        {
          id: "supply_kit",
          title: "Kit de Rações de Masmorra",
          desc: "Entrega 2× Elixir de Vida e 1× Elixir de Mana. Até 3× por janela (+60% preço por compra · recarga de 3 ciclos Dia/Noite).",
          getState: (h) => {
            const q = getKorvusKitQuota(h);
            return q.locked
              ? { disabled: true, label: `Recarga (${q.cyclesRemaining}c Dia/Noite)` }
              : { disabled: false, label: `${q.price} PO (${q.remaining}/${q.maxPurchases})` };
          },
          btnClass: "",
          run: () => doKorvusKit(),
        },
      ],
    },
    {
      id: "kaelen",
      name: "Kaelen, o Veterano Ferido",
      role: "Sobrevivente das Profundezas",
      portrait: "./assets/tarot/tarot_class_barbarian.webp",
      color: "#f87171",
      shortDesc: "Partilha atalhos do bioma atual e reforça a durabilidade do seu equipamento.",
      dialogue:
        "Perdi esta perna no Abismo, mas trouxe na cabeça cada passagem secreta e cada armadilha. Escute um velho cão de guerra antes de descer.",
      actions: [
        {
          id: "field_intel",
          title: "Ouvir Relatos de Sobrevivência",
          desc: "Grátis (1× por andar): revela +15% de Exploração no andar atual ou concede +80 XP se já limpo.",
          costLabel: "Grátis",
          btnClass: "btn-emerald",
          isDone: (h) => Boolean(h && h.campIntelFloor === (h.dungeonLevel || 1)),
          doneLabel: "Relato Ouvido",
          run: () => doKaelenIntel(),
        },
        {
          id: "armor_oil",
          title: "Afiar & Blindar Equipamentos",
          desc: "Restaura 100% de Durabilidade dos itens equipados + concede +15% Defesa por 3 combates.",
          getState: (h) => ({ disabled: false, label: `${getCampScaledPrice(h, 220, 22)} PO` }),
          btnClass: "",
          run: () => doKaelenMaintenance(),
        },
      ],
    },
  ];

  // Estado local da UI
  let activeSubTab = "bonfire"; // "bonfire" | "structures" | "training" | "npcs"
  let selectedNpcId = "varek";
  let lastNpcFeedback = "";

  // ---------------------------------------------------------
  // HELPERS
  // ---------------------------------------------------------
  function getHeroSafe() {
    if (typeof getActiveHero === "function") return getActiveHero();
    if (window.hero) return window.hero;
    return null;
  }

  function getStatsSafe() {
    if (typeof computeLiveStats === "function") return computeLiveStats();
    return { maxHp: 150, maxMp: 100, maxStamina: 100 };
  }

  function ensureCampState(hero) {
    if (!hero) return;
    if (!hero.campStructures || typeof hero.campStructures !== "object") {
      hero.campStructures = {
        fogueira: 0,
        tenda_medica: 0,
        palicada: 0,
        altar_meditacao: 0,
        arena_treino: 0,
      };
    }
    if (!hero.materials || typeof hero.materials !== "object") {
      hero.materials = {};
    }
    if (hero.maxSanity === undefined) hero.maxSanity = 100;
    if (hero.sanity === undefined) hero.sanity = hero.maxSanity;
    if (hero.campTrainCount === undefined) hero.campTrainCount = 0;
  }

  function getMaterialMeta(matId) {
    if (typeof ALL_MATERIALS !== "undefined") {
      const found = ALL_MATERIALS.find((m) => m.id === matId);
      if (found) return found;
    }
    return { id: matId, name: matId, icon: "" };
  }

  function getCampScaledPrice(hero, base, perFloor) {
    const floor = Math.max(1, Number(hero && hero.dungeonLevel) || 1);
    return Math.round((base + floor * perFloor) / 5) * 5;
  }

  function getQuotaSafe(hero, key, cfg) {
    if (typeof window.getCycleQuotaState === "function") {
      return window.getCycleQuotaState(hero, key, cfg);
    }
    return {
      locked: false,
      cyclesRemaining: 0,
      count: 0,
      remaining: cfg.maxPurchases || 3,
      maxPurchases: cfg.maxPurchases || 3,
      price: cfg.basePrice,
    };
  }

  function recordQuotaSafe(hero, key, cfg) {
    if (typeof window.recordCycleQuotaPurchase === "function") {
      window.recordCycleQuotaPurchase(hero, key, cfg);
    }
  }

  function getKorvusScoutsQuota(hero) {
    return getQuotaSafe(hero, "korvus_scouts", {
      basePrice: getCampScaledPrice(hero, 240, 22),
      maxPurchases: 3,
      stepMult: 1.65,
      cooldownCycles: 3,
    });
  }

  function getKorvusKitQuota(hero) {
    return getQuotaSafe(hero, "korvus_kit", {
      basePrice: getCampScaledPrice(hero, 280, 20),
      maxPurchases: 3,
      stepMult: 1.6,
      cooldownCycles: 3,
    });
  }

  function getVarekSparringQuota(hero) {
    const pastCount = Number((hero && hero.campVarekSparCount) || 0);
    return getQuotaSafe(hero, "varek_sparring", {
      basePrice: getCampScaledPrice(hero, 550 + pastCount * 350, 45),
      maxPurchases: 1,
      stepMult: 1.5,
      cooldownCycles: 3,
    });
  }

  function getTrainingGoldCost(hero) {
    const arenaLvl = hero && hero.campStructures ? hero.campStructures.arena_treino || 0 : 0;
    const discount = Math.min(0.6, arenaLvl * 0.12);
    const sessions = Math.max(0, Number(hero && hero.campTrainCount) || 0);
    const progressiveBase = 220 + sessions * 145 + Math.floor(sessions * sessions * 12);
    return Math.max(120, Math.round((progressiveBase * (1 - discount)) / 5) * 5);
  }

  function notify(msg) {
    if (typeof triggerToast === "function") triggerToast(msg);
  }

  function persistAndRefresh() {
    if (typeof commitStorage === "function") commitStorage();
    if (typeof renderAllEngines === "function") {
      renderAllEngines();
    } else {
      refresh();
    }
  }

  function repairEquippedItems(hero, ratio) {
    if (!hero || !hero.equipment) return 0;
    let repaired = 0;
    Object.values(hero.equipment).forEach((item) => {
      if (item && typeof item.durability === "number") {
        const maxD = item.maxDurability || 100;
        const add = Math.ceil(maxD * ratio);
        if (item.durability < maxD) {
          item.durability = Math.min(maxD, item.durability + add);
          repaired++;
        }
      }
    });
    return repaired;
  }

  // ---------------------------------------------------------
  // AÇÕES — ESTAÇÃO 1: FOGUEIRA & VIGÍLIA
  // ---------------------------------------------------------
  const WARM_BONFIRE_COST = 500;

  function warmAtBonfire() {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureCampState(hero);
    const calc = getStatsSafe();

    if (hero.campBonfireLockedUntilNextFloor) {
      if (window.AudioEngine) window.AudioEngine.play("ui_error");
      notify("Brasas esgotadas neste andar! Avance para o próximo andar para aquecer novamente.");
      return;
    }

    if ((hero.gold || 0) < WARM_BONFIRE_COST) {
      if (window.AudioEngine) window.AudioEngine.play("ui_error");
      notify(`Ouro insuficiente! Aquecer nas brasas custa ${WARM_BONFIRE_COST} PO.`);
      return;
    }

    const fireLvl = hero.campStructures.fogueira || 0;
    const stGain = Math.floor(60 + fireLvl * 15);
    const sanGain = Math.floor(20 + fireLvl * 5);

    hero.gold -= WARM_BONFIRE_COST;
    hero.stamina = Math.min(calc.maxStamina, (hero.stamina || 0) + stGain);
    hero.sanity = Math.min(hero.maxSanity, (hero.sanity || 0) + sanGain);
    hero.campBonfireLockedUntilNextFloor = true;
    hero.campBonfireUsedFloor = hero.dungeonLevel || 1;

    if (window.AudioEngine) {
      window.AudioEngine.play("fire_cast");
    }
    notify(`Brasas revigorantes! +${stGain} Estamina e +${sanGain} Sanidade (sem perder o andar). Disponível novamente após passar de andar.`);
    persistAndRefresh();
  }

  function sharpenFieldBlade() {
    const hero = getHeroSafe();
    if (!hero) return;
    const cost = getCampScaledPrice(hero, 180, 20);

    if ((hero.gold || 0) < cost) {
      notify(`Ouro insuficiente! A Pedra de Amolar custa ${cost} PO.`);
      return;
    }

    hero.gold -= cost;
    hero.campBuff = {
      id: "lamina_afiada",
      name: "Lâmina Afiada",
      stat: "atkMult",
      value: 0.15,
      combatsLeft: 3,
      shortLabel: "+15% ATK",
      color: "#f97316",
      svg: "/assets/images/icons/attack.svg",
    };
    if (window.AudioEngine) window.AudioEngine.play("sharpen");
    notify("Lâmina Afiada ativa! +15% Ataque nos próximos 3 combates.");
    persistAndRefresh();
  }

  function reinforceFieldGear() {
    const hero = getHeroSafe();
    if (!hero) return;
    const cost = getCampScaledPrice(hero, 170, 20);

    if ((hero.gold || 0) < cost) {
      notify(`Ouro insuficiente! Os Cuidados de Campanha custam ${cost} PO.`);
      return;
    }

    hero.gold -= cost;
    repairEquippedItems(hero, 0.5);
    hero.campBuff = {
      id: "guarda_campanha",
      name: "Guarda de Campanha",
      stat: "defMult",
      value: 0.15,
      combatsLeft: 3,
      shortLabel: "+15% DEF",
      color: "#38bdf8",
      svg: "/assets/images/icons/shield.svg",
    };
    if (window.AudioEngine) window.AudioEngine.play("forge_anvil");
    notify("Equipamentos reforçados (+50% Durabilidade) e +15% Defesa por 3 combates!");
    persistAndRefresh();
  }

  function scavengePerimeter() {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureCampState(hero);
    const stCost = 20;

    if ((hero.stamina || 0) < stCost) {
      notify(`Estamina insuficiente! São necessários ${stCost} de Estamina.`);
      return;
    }

    hero.stamina -= stCost;
    const goldGain = 45 + Math.floor(Math.random() * 51);
    hero.gold = (hero.gold || 0) + goldGain;

    const pool = ["ferro", "cobre", "couro", "carvao", "osso", "erva_sangue", "raiz_forte"];
    const foundNames = [];
    for (let i = 0; i < 2; i++) {
      const pick = pool[Math.floor(Math.random() * pool.length)];
      hero.materials[pick] = (hero.materials[pick] || 0) + 1;
      foundNames.push(getMaterialMeta(pick).name);
    }

    if (window.AudioEngine) {
      window.AudioEngine.play("footstep");
      window.AudioEngine.play("coins", { volume: 0.72 });
    }
    notify(`Expedição concluída: +${goldGain} PO e +1 ${foundNames[0]}, +1 ${foundNames[1]}!`);
    persistAndRefresh();
  }

  // ---------------------------------------------------------
  // AÇÕES — ESTAÇÃO 2: ESTRUTURAS DA BASE
  // ---------------------------------------------------------
  function canUpgradeStructure(hero, struct) {
    const lvl = (hero.campStructures && hero.campStructures[struct.id]) || 0;
    if (lvl >= struct.maxLevel) return false;
    const req = struct.costs[lvl];
    if ((hero.gold || 0) < req.gold) return false;
    return Object.entries(req.mats).every(
      ([matId, qty]) => Number(hero.materials[matId] || 0) >= qty,
    );
  }

  function upgradeStructure(structId) {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureCampState(hero);

    const struct = STRUCTURES.find((s) => s.id === structId);
    if (!struct) return;
    const curLvl = hero.campStructures[struct.id] || 0;
    if (curLvl >= struct.maxLevel) {
      notify(`${struct.name} já está no nível máximo!`);
      return;
    }

    if (!canUpgradeStructure(hero, struct)) {
      notify("Ouro ou materiais insuficientes para evoluir esta estrutura.");
      return;
    }

    const req = struct.costs[curLvl];
    hero.gold -= req.gold;
    Object.entries(req.mats).forEach(([matId, qty]) => {
      hero.materials[matId] = Math.max(0, Number(hero.materials[matId] || 0) - qty);
    });
    hero.campStructures[struct.id] = curLvl + 1;

    if (window.AudioEngine) window.AudioEngine.play("weapon_upgrade");
    if (typeof triggerScreenShake === "function") triggerScreenShake("light");
    if (window.JuiceEngine) {
      const pt = window.JuiceEngine.getLastPointer();
      window.JuiceEngine.spawnSparks(pt.x, pt.y, { count: 10, color: "#fbbf24", spread: 70, gravity: 35, size: 4.5 });
    }
    notify(`${struct.name} evoluída para Nível ${curLvl + 1}/${struct.maxLevel}!`);
    persistAndRefresh();
  }

  // ---------------------------------------------------------
  // AÇÕES — ESTAÇÃO 3: CAMPO DE TREINO
  // ---------------------------------------------------------
  function trainAttribute(attr) {
    const hero = getHeroSafe();
    if (!hero || !hero.attributes) return;
    ensureCampState(hero);

    const goldCost = getTrainingGoldCost(hero);
    const stCost = 30;
    if ((hero.gold || 0) < goldCost || (hero.stamina || 0) < stCost) {
      notify(`Necessário ${goldCost} PO e ${stCost} Estamina para treinar.`);
      return;
    }

    hero.gold -= goldCost;
    hero.stamina -= stCost;
    hero.attributes[attr] = Number(hero.attributes[attr] || 10) + 1;
    hero.campTrainCount = (hero.campTrainCount || 0) + 1;

    const drill = TRAINING_DRILLS.find((d) => d.attr === attr);
    if (window.AudioEngine) window.AudioEngine.play("hit_blunt");
    if (typeof triggerScreenShake === "function") triggerScreenShake("micro");
    if (window.JuiceEngine) {
      const pt = window.JuiceEngine.getLastPointer();
      window.JuiceEngine.spawnSparks(pt.x, pt.y, { count: 8, color: "#f97316", spread: 60, gravity: 20, size: 4 });
    }
    notify(`Treino concluído! +1 ${drill ? drill.abbr : attr.toUpperCase()} permanente.`);
    persistAndRefresh();
  }

  // ---------------------------------------------------------
  // AÇÕES — ESTAÇÃO 4: NPCS DO ACAMPAMENTO
  // ---------------------------------------------------------
  function doVarekSparring() {
    const hero = getHeroSafe();
    if (!hero) return;
    const q = getVarekSparringQuota(hero);
    if (q.locked) {
      notify(`Varek precisa de descanso! Novo sparring disponível em ${q.cyclesRemaining} ciclo(s) Dia/Noite.`);
      return;
    }
    if ((hero.gold || 0) < q.price || (hero.stamina || 0) < 45) {
      notify(`Necessário ${q.price} PO e 45 Estamina para o sparring com Varek.`);
      return;
    }
    hero.gold -= q.price;
    hero.stamina -= 45;
    hero.campVarekSparCount = (hero.campVarekSparCount || 0) + 1;
    recordQuotaSafe(hero, "varek_sparring", {
      basePrice: q.price,
      maxPurchases: 1,
      stepMult: 1.5,
      cooldownCycles: 3,
    });
    hero.statPoints = (hero.statPoints || 0) + 1;
    if (window.AudioEngine) window.AudioEngine.play("parry");
    if (typeof addExperience === "function") addExperience(60);
    lastNpcFeedback = `Varek aprova sua postura! +1 Ponto de Atributo Livre e +60 XP (-${q.price} PO). Próxima sessão em 3 ciclos Dia/Noite.`;
    notify(lastNpcFeedback);
    persistAndRefresh();
  }

  function applyVarekTactics() {
    const hero = getHeroSafe();
    if (!hero) return;
    const cost = getCampScaledPrice(hero, 240, 25);
    if ((hero.gold || 0) < cost) {
      notify(`Ouro insuficiente! São necessários ${cost} PO.`);
      return;
    }
    hero.gold -= cost;
    hero.campBuff = {
      id: "foco_tatico",
      name: "Foco Tático de Varek",
      stat: "atkCrit",
      value: 0.15,
      critValue: 0.08,
      combatsLeft: 3,
      shortLabel: "+15% ATK · +8% Crit",
      color: "#f97316",
      svg: "/assets/images/icons/attack.svg",
    };
    if (window.AudioEngine) window.AudioEngine.play("sword_unsheath");
    lastNpcFeedback = "Foco Tático ativo! +15% Ataque e +8% Crítico pelos próximos 3 combates.";
    notify(lastNpcFeedback);
    persistAndRefresh();
  }

  function doIsoldeHeal() {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureCampState(hero);
    const calc = getStatsSafe();
    const cost = getCampScaledPrice(hero, 120, 18);
    if ((hero.gold || 0) < cost) {
      notify(`Ouro insuficiente! São necessários ${cost} PO.`);
      return;
    }
    hero.gold -= cost;
    hero.currentHp = calc.maxHp;
    hero.sanity = Math.min(hero.maxSanity, (hero.sanity || 0) + 35);
    if (window.AudioEngine) window.AudioEngine.play("heal_skill");
    lastNpcFeedback = "Irmã Isolde tratou suas feridas: 100% Vida e +35 Sanidade restaurados!";
    notify(lastNpcFeedback);
    persistAndRefresh();
  }

  function doIsoldePurify() {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureCampState(hero);
    const calc = getStatsSafe();
    const cost = getCampScaledPrice(hero, 260, 28);
    if ((hero.gold || 0) < cost) {
      notify(`Ouro insuficiente! São necessários ${cost} PO.`);
      return;
    }
    hero.gold -= cost;
    hero.currentHp = calc.maxHp;
    hero.currentMana = calc.maxMp;
    hero.sanity = hero.maxSanity;
    if (window.AudioEngine) window.AudioEngine.play("holy_choir");
    lastNpcFeedback = "Purificação concluída: Vida, Mana e Sanidade restauradas em 100%!";
    notify(lastNpcFeedback);
    persistAndRefresh();
  }

  function doKorvusScouts() {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureCampState(hero);
    const q = getKorvusScoutsQuota(hero);
    if (q.locked) {
      notify(`Os batedores de Korvus estão exaustos! Retornam em ${q.cyclesRemaining} ciclo(s) Dia/Noite.`);
      return;
    }
    if ((hero.gold || 0) < q.price) {
      notify(`Ouro insuficiente! Despachar os batedores custa ${q.price} PO.`);
      return;
    }
    hero.gold -= q.price;
    recordQuotaSafe(hero, "korvus_scouts", {
      basePrice: q.price,
      maxPurchases: 3,
      stepMult: 1.65,
      cooldownCycles: 3,
    });
    const floor = hero.dungeonLevel || 1;
    const pool =
      floor >= 5
        ? ["ferro", "prata", "mithril", "carvao", "escamas", "ouro_minerio"]
        : ["ferro", "cobre", "carvao", "couro", "osso", "prata"];
    const qty = 3 + Math.floor(Math.random() * 3);
    const gained = {};
    for (let i = 0; i < qty; i++) {
      const id = pool[Math.floor(Math.random() * pool.length)];
      hero.materials[id] = (hero.materials[id] || 0) + 1;
      gained[id] = (gained[id] || 0) + 1;
    }
    const text = Object.entries(gained)
      .map(([id, n]) => `+${n} ${getMaterialMeta(id).name}`)
      .join(", ");
    const nextQ = getKorvusScoutsQuota(hero);
    const remNote = nextQ.locked
      ? " (Batedores entraram em recarga por 3 ciclos Dia/Noite.)"
      : ` (Restam ${nextQ.remaining}/${nextQ.maxPurchases} nesta janela — próximo custo: ${nextQ.price} PO)`;
    if (window.AudioEngine) window.AudioEngine.play("bag_rustle");
    lastNpcFeedback = `Batedores de Korvus retornaram com: ${text}!${remNote}`;
    notify(lastNpcFeedback);
    persistAndRefresh();
  }

  function doKorvusKit() {
    const hero = getHeroSafe();
    if (!hero) return;
    const q = getKorvusKitQuota(hero);
    if (q.locked) {
      notify(`Estoque de rações de Korvus esgotado! Novo carregamento em ${q.cyclesRemaining} ciclo(s) Dia/Noite.`);
      return;
    }
    if ((hero.gold || 0) < q.price) {
      notify(`Ouro insuficiente! O Kit de Rações custa ${q.price} PO.`);
      return;
    }
    hero.gold -= q.price;
    recordQuotaSafe(hero, "korvus_kit", {
      basePrice: q.price,
      maxPurchases: 3,
      stepMult: 1.6,
      cooldownCycles: 3,
    });
    hero.inventory = hero.inventory || [];
    if (typeof window.addConsumableToInventory === "function") {
      window.addConsumableToInventory(
        hero,
        {
          name: "Elixir de Vida",
          type: "consumivel_hp",
          rarity: "Comum",
          power: 160,
          desc: "Restaura 160 de Vida.",
        },
        2,
      );
      window.addConsumableToInventory(
        hero,
        {
          name: "Elixir de Mana",
          type: "consumivel_mp",
          rarity: "Comum",
          power: 120,
          desc: "Restaura 120 de Mana.",
        },
        1,
      );
    } else {
      for (let i = 0; i < 2; i++) {
        hero.inventory.push({
          name: "Elixir de Vida",
          type: "consumivel_hp",
          rarity: "Comum",
          power: 160,
          desc: "Restaura 160 de Vida.",
        });
      }
      hero.inventory.push({
        name: "Elixir de Mana",
        type: "consumivel_mp",
        rarity: "Comum",
        power: 120,
        desc: "Restaura 120 de Mana.",
      });
    }
    const nextQ = getKorvusKitQuota(hero);
    const remNote = nextQ.locked
      ? " (Estoque zerado — reabastece em 3 ciclos Dia/Noite.)"
      : ` (Restam ${nextQ.remaining}/${nextQ.maxPurchases} nesta janela — próximo custo: ${nextQ.price} PO)`;
    if (window.AudioEngine) window.AudioEngine.play("bag_rustle");
    lastNpcFeedback = `Kit entregue: +2 Elixir de Vida e +1 Elixir de Mana!${remNote}`;
    notify(lastNpcFeedback);
    persistAndRefresh();
  }

  function doKaelenIntel() {
    const hero = getHeroSafe();
    if (!hero) return;
    const floor = hero.dungeonLevel || 1;
    if (hero.campIntelFloor === floor) {
      notify("Você já ouviu os relatos de Kaelen para este andar.");
      return;
    }
    hero.campIntelFloor = floor;
    if ((hero.floorExploration || 0) < 100) {
      hero.floorExploration = Math.min(100, (hero.floorExploration || 0) + 15);
      lastNpcFeedback = `Atalhos anotados! Exploração do Andar ${floor} avançou para ${hero.floorExploration}%.`;
    } else {
      if (typeof addExperience === "function") addExperience(80);
      lastNpcFeedback = "Kaelen compartilhou táticas veteranas: +80 XP!";
    }
    if (window.AudioEngine) window.AudioEngine.play("map_open");
    notify(lastNpcFeedback);
    persistAndRefresh();
  }

  function doKaelenMaintenance() {
    const hero = getHeroSafe();
    if (!hero) return;
    const cost = getCampScaledPrice(hero, 220, 22);
    if ((hero.gold || 0) < cost) {
      notify(`Ouro insuficiente! A manutenção completa custa ${cost} PO.`);
      return;
    }
    hero.gold -= cost;
    repairEquippedItems(hero, 1);
    if (window.AudioEngine) window.AudioEngine.play("sharpen");
    hero.campBuff = {
      id: "blindagem_kaelen",
      name: "Blindagem de Kaelen",
      stat: "defMult",
      value: 0.15,
      combatsLeft: 3,
      shortLabel: "+15% DEF",
      color: "#60a5fa",
      svg: "/assets/images/icons/shield.svg",
    };
    lastNpcFeedback = "Todas as peças equipadas foram restauradas a 100% + +15% Defesa por 3 combates!";
    notify(lastNpcFeedback);
    persistAndRefresh();
  }

  // ---------------------------------------------------------
  // RENDERERS
  // ---------------------------------------------------------
  function switchTab(tabId) {
    activeSubTab = tabId;
    document.querySelectorAll("#tab-acampamento .camp-subtab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.campTab === tabId);
    });
    document.querySelectorAll("#tab-acampamento .camp-station-view").forEach((view) => {
      view.classList.toggle("hidden", view.id !== `camp-view-${tabId}`);
    });
    refresh();
  }

  function selectNpc(npcId) {
    selectedNpcId = npcId;
    lastNpcFeedback = "";
    renderNpcsStation(getHeroSafe());
  }

  function renderHeaderPills(hero) {
    const goldEl = document.getElementById("camp-gold-val");
    if (goldEl) {
      goldEl.textContent = `${(hero ? hero.gold || 0 : 0).toLocaleString("pt-BR")} PO`;
    }

    const baseLvlEl = document.getElementById("camp-base-lvl");
    if (baseLvlEl && hero) {
      const total = Object.values(hero.campStructures || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);
      baseLvlEl.textContent = `${total}/${STRUCTURES.length * 3}`;
    }

    const floorEl = document.getElementById("camp-floor-val");
    if (floorEl && hero) {
      floorEl.textContent = `Andar ${hero.dungeonLevel || 1} · ${hero.floorExploration || 0}%`;
    }

    const buffPill = document.getElementById("camp-active-buff-pill");
    if (buffPill) {
      const b = hero && hero.campBuff;
      if (b && b.combatsLeft > 0) {
        buffPill.style.display = "inline-flex";
        buffPill.innerHTML = `<span class="camp-svg-icon" style="width:14px;height:14px;--cmp-icon:url('${b.svg || "/assets/images/icons/camp.svg"}');color:${b.color || "#fb923c"};"></span> <span>${b.name}</span> <strong>${b.shortLabel} (${b.combatsLeft}c)</strong>`;
      } else {
        buffPill.style.display = "none";
      }
    }
  }

  function renderBonfireStation(hero) {
    if (!hero) return;
    const calc = getStatsSafe();

    const vitalsEl = document.getElementById("camp-vitals-strip");
    if (vitalsEl) {
      vitalsEl.innerHTML = `
        <div class="camp-vital-box">
          <span class="camp-vital-lbl">Vida</span>
          <span class="camp-vital-val" style="color:#f87171;">${Math.floor(hero.currentHp || 0)}/${calc.maxHp}</span>
        </div>
        <div class="camp-vital-box">
          <span class="camp-vital-lbl">Mana</span>
          <span class="camp-vital-val" style="color:#60a5fa;">${Math.floor(hero.currentMana || 0)}/${calc.maxMp}</span>
        </div>
        <div class="camp-vital-box">
          <span class="camp-vital-lbl">Estamina</span>
          <span class="camp-vital-val" style="color:#fbbf24;">${Math.floor(hero.stamina || 0)}/${calc.maxStamina}</span>
        </div>
        <div class="camp-vital-box">
          <span class="camp-vital-lbl">Sanidade</span>
          <span class="camp-vital-val" style="color:#c084fc;">${Math.floor(hero.sanity ?? 100)}/${hero.maxSanity || 100}</span>
        </div>
      `;
    }

    const warmBtn = document.getElementById("camp-btn-warm");
    if (warmBtn) {
      if (hero.campBonfireLockedUntilNextFloor) {
        warmBtn.textContent = "Avance 1 Andar";
        warmBtn.disabled = true;
        warmBtn.title = "Disponível novamente após avançar para o próximo andar";
      } else {
        warmBtn.textContent = `${WARM_BONFIRE_COST} PO`;
        warmBtn.disabled = (hero.gold || 0) < WARM_BONFIRE_COST;
        warmBtn.title = "";
      }
    }
    const sharpenBtn = document.getElementById("camp-btn-sharpen");
    if (sharpenBtn) sharpenBtn.textContent = `${getCampScaledPrice(hero, 180, 20)} PO`;
    const reinforceBtn = document.getElementById("camp-btn-reinforce");
    if (reinforceBtn) reinforceBtn.textContent = `${getCampScaledPrice(hero, 170, 20)} PO`;

    const retreatNotice = document.getElementById("camp-retreat-notice");
    if (retreatNotice) {
      const willDropFloor = (hero.dungeonLevel || 1) > 1 && (hero.floorExploration || 0) > 0;
      retreatNotice.className = `camp-retreat-warn ${willDropFloor ? "is-penalty" : "is-safe"}`;
      retreatNotice.innerHTML = willDropFloor
        ? `<strong>Atenção:</strong> Você tem ${hero.floorExploration}% explorado no Andar ${hero.dungeonLevel}. Dormir na retirada fará recuar para o Andar ${hero.dungeonLevel - 1}.`
        : `<strong>Retirada Segura:</strong> Sem exploração pendente neste andar — você descansará 100% sem recuar.`;
    }
  }

  function renderStructuresStation(hero) {
    const grid = document.getElementById("camp-structures-grid");
    if (!grid || !hero) return;

    grid.innerHTML = STRUCTURES.map((s) => {
      const lvl = hero.campStructures[s.id] || 0;
      const isMax = lvl >= s.maxLevel;
      const req = isMax ? null : s.costs[lvl];
      const canBuy = !isMax && canUpgradeStructure(hero, s);

      const reqHtml = isMax
        ? `<span class="camp-mat-chip">Estrutura Completa (Nv. Máximo)</span>`
        : `<span class="camp-mat-chip${(hero.gold || 0) >= req.gold ? "" : " missing"}">${req.gold} PO</span>` +
          Object.entries(req.mats)
            .map(([matId, qty]) => {
              const mat = getMaterialMeta(matId);
              const have = Number(hero.materials[matId] || 0);
              const ok = have >= qty;
              const img = mat.icon ? `<img src="${mat.icon}" alt="${mat.name}" />` : "";
              return `<span class="camp-mat-chip${ok ? "" : " missing"}">${img}${have}/${qty} ${mat.name}</span>`;
            })
            .join("");

      return `
        <div class="camp-struct-card" style="--str-color:${s.color};">
          <div>
            <div class="camp-struct-head">
              <div class="camp-struct-title-wrap">
                <div class="camp-service-icon" style="--svc-color:${s.color};">
                  <span class="camp-svg-icon" style="--cmp-icon:url('${s.svg}');"></span>
                </div>
                <h4 style="margin:0;font-family:'Cinzel',serif;font-size:0.94rem;color:#f7ead1;">${s.name}</h4>
              </div>
              <span class="camp-struct-lvl-badge">Nv. ${lvl}/${s.maxLevel}</span>
            </div>
            <div class="camp-struct-bonus" style="margin-top:10px;">
              <strong>Por nível:</strong> ${s.bonusPerLevel}
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;">
            <div class="camp-struct-reqs">${reqHtml}</div>
            <button type="button" class="camp-action-btn${isMax ? " btn-emerald" : ""}" style="width:100%;" onclick="window.CampEngine.upgradeStructure('${s.id}')" ${canBuy ? "" : "disabled"}>
              ${isMax ? "Construção Concluída" : lvl === 0 ? "Construir (Nv. 1)" : `Evoluir para Nv. ${lvl + 1}`}
            </button>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderTrainingStation(hero) {
    const grid = document.getElementById("camp-training-grid");
    const banner = document.getElementById("camp-training-banner");
    if (!grid || !hero) return;

    const goldCost = getTrainingGoldCost(hero);
    const arenaLvl = hero.campStructures.arena_treino || 0;

    if (banner) {
      banner.innerHTML = `
        <span>Sessões concluídas neste herói: <strong style="color:#fbbf24;">${hero.campTrainCount || 0}</strong></span>
        <span>Arena de Combate Nv. ${arenaLvl}/3 · Desconto atual: <strong style="color:#34d399;">-${arenaLvl * 15}% Ouro</strong></span>
      `;
    }

    const canTrain = (hero.gold || 0) >= goldCost && (hero.stamina || 0) >= 30;
    grid.innerHTML = TRAINING_DRILLS.map((d) => {
      const val = Number((hero.attributes && hero.attributes[d.attr]) || 10);
      return `
        <div class="camp-train-card" style="--tr-color:${d.color};">
          <div>
            <div class="camp-train-top">
              <div class="camp-service-icon" style="--svc-color:${d.color};">
                <span class="camp-svg-icon" style="--cmp-icon:url('${d.svg}');"></span>
              </div>
              <span class="camp-train-attr-val">${d.abbr} ${val}</span>
            </div>
            <h4 class="camp-train-title" style="margin-top:10px;">${d.title}</h4>
            <p class="camp-train-desc" style="margin-top:4px;">${d.desc}</p>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;">
            <div class="camp-train-cost">
              <span>${goldCost} PO</span>
              <span>30 Estamina</span>
            </div>
            <button type="button" class="camp-action-btn" style="width:100%;" onclick="window.CampEngine.trainAttribute('${d.attr}')" ${canTrain ? "" : "disabled"}>
              Treinar (+1 ${d.abbr})
            </button>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderNpcsStation(hero) {
    const rosterEl = document.getElementById("camp-npcs-roster");
    const detailEl = document.getElementById("camp-npc-detail");
    if (!rosterEl || !detailEl) return;

    rosterEl.innerHTML = CAMP_NPCS.map((npc) => {
      const isActive = npc.id === selectedNpcId;
      return `
        <div class="camp-npc-card${isActive ? " active" : ""}" style="--npc-color:${npc.color};" onclick="window.CampEngine.selectNpc('${npc.id}')">
          <img class="camp-npc-thumb" src="${npc.portrait}" alt="${npc.name}" />
          <div class="camp-npc-info">
            <span class="camp-npc-name">${npc.name}</span>
            <span class="camp-npc-role">${npc.role}</span>
            <span class="camp-npc-desc">${npc.shortDesc}</span>
          </div>
        </div>
      `;
    }).join("");

    const npc = CAMP_NPCS.find((n) => n.id === selectedNpcId) || CAMP_NPCS[0];
    detailEl.style.setProperty("--npc-color", npc.color);

    const actionsHtml = npc.actions
      .map((act) => {
        const done = act.isDone ? act.isDone(hero) : false;
        const dynState = !done && act.getState ? act.getState(hero) : null;
        const isDisabled = done || Boolean(dynState && dynState.disabled);
        const btnLabel = done
          ? act.doneLabel || "Concluído"
          : dynState
            ? dynState.label
            : act.costLabel;
        return `
          <div class="camp-service-card" style="--svc-color:${npc.color};">
            <div class="camp-service-icon">
              <span class="camp-svg-icon" style="--cmp-icon:url('/assets/images/icons/camp.svg');"></span>
            </div>
            <div class="camp-service-body">
              <h4>${act.title}</h4>
              <p>${act.desc}</p>
            </div>
            <button type="button" class="camp-action-btn ${act.btnClass || ""}" data-camp-npc-act="${act.id}" ${isDisabled ? "disabled" : ""}>
              ${btnLabel}
            </button>
          </div>
        `;
      })
      .join("");

    const feedbackBox = lastNpcFeedback
      ? `<div class="camp-feedback-banner">${lastNpcFeedback}</div>`
      : "";

    detailEl.innerHTML = `
      <div class="camp-npc-stage">
        <div class="camp-npc-header">
          <img class="camp-npc-portrait" src="${npc.portrait}" alt="${npc.name}" />
          <div class="camp-npc-quote-wrap">
            <h3 class="camp-npc-quote-name">${npc.name}</h3>
            <div class="camp-npc-quote-role">${npc.role}</div>
            <div class="camp-npc-quote">"${npc.dialogue}"</div>
          </div>
        </div>
        ${feedbackBox}
        <div class="camp-service-list">${actionsHtml}</div>
      </div>
    `;

    npc.actions.forEach((act) => {
      const btn = detailEl.querySelector(`[data-camp-npc-act="${act.id}"]`);
      if (btn) btn.addEventListener("click", act.run);
    });
  }

  // ---------------------------------------------------------
  // EASTER EGG: ESPADA ESQUECIDA DO CRIADOR NO CENÁRIO
  // ---------------------------------------------------------
  function buildCreatorRelicSword(hero) {
    const lvl = Math.max(1, Number(hero && hero.level) || 1);
    const dmg = Math.max(48, Math.floor(lvl * 9 + 42));
    return {
      id: "relic_creator_sword_" + Date.now(),
      name: "Relíquia: Lâmina Esquecida de Nefhing",
      type: "arma",
      rarity: "Mitico",
      isRelic: true,
      icon: CREATOR_RELIC_ICON,
      damage: dmg,
      defense: 0,
      power: dmg,
      durability: 180,
      maxDurability: 180,
      temperLevel: 0,
      intrinsic: {
        type: "critChance",
        value: 0.12,
        label: "Lâmina de Nefhing (+12% Crit)",
      },
      desc: `Esquecida encostada numa pedra do Acampamento pelo próprio ${CREATOR_DEITY_NAME}, o Primeiro e Último Nephalem. Ainda emana calor de forja celestial e um leve cheiro de café virado de madrugada.`,
    };
  }

  function showCreatorRelicModal(relicItem) {
    const prev = document.getElementById("creator-sword-modal");
    if (prev) prev.remove();

    const backdrop = document.createElement("div");
    backdrop.id = "creator-sword-modal";
    backdrop.className = "creator-relic-modal-backdrop";
    backdrop.innerHTML = `
      <div class="creator-relic-modal" role="dialog" aria-modal="true">
        <div class="creator-relic-kicker">✦ Intervenção do Criador ✦</div>
        <h3 class="creator-relic-deity">${CREATOR_DEITY_NAME}</h3>
        <div class="creator-relic-sub">${CREATOR_DEITY_TITLE}</div>

        <div class="creator-relic-speech">
          “...ESPERA AÍ! O que você tá fazendo mexendo no cenário?!<br><br>
          Como é que eu fui esquecer de tirar essa espada dali?! Deixei ela encostada nessa pedra quando montei o acampamento...<br><br>
          Tá bom, já que você reparou — e ainda cutucou duas vezes — pode ficar com ela. Mandei direto pro seu Inventário como uma <strong>Relíquia</strong>. Só não espalha pros deuses do Panteão que eu perdi minha própria espada por distração!”
        </div>

        <div class="creator-relic-item-card">
          <div class="creator-relic-item-icon">
            <img src="${relicItem.icon}" alt="${relicItem.name}" />
          </div>
          <div>
            <span class="creator-relic-badge">Relíquia Única · Mítico</span>
            <div class="creator-relic-item-name">${relicItem.name}</div>
            <div class="creator-relic-item-stats">Dano: +${relicItem.damage} · Durabilidade: ${relicItem.durability}/${relicItem.maxDurability}</div>
            <div class="creator-relic-item-passive">✦ ${relicItem.intrinsic.label}</div>
          </div>
        </div>

        <button type="button" class="creator-relic-close-btn" id="creator-relic-close-btn">
          Guardar a Relíquia e Fingir que Não Vi Nada
        </button>
      </div>
    `;

    const closeModal = () => {
      if (window.AudioEngine) window.AudioEngine.play("equip_weapon");
      backdrop.remove();
    };
    backdrop.addEventListener("click", (ev) => {
      if (ev.target === backdrop) closeModal();
    });
    const closeBtn = backdrop.querySelector("#creator-relic-close-btn");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);

    document.body.appendChild(backdrop);
  }

  function handleSecretSwordClick(ev) {
    if (ev) ev.stopPropagation();
    const hero = getHeroSafe();
    if (!hero) return;

    const hotspot = document.getElementById("camp-secret-sword-hotspot");
    const pt = ev
      ? { x: ev.clientX, y: ev.clientY }
      : { x: window.innerWidth * 0.9, y: window.innerHeight * 0.85 };

    if (hero.campSwordEggClaimed) {
      if (window.AudioEngine) window.AudioEngine.play("parry", { volume: 0.65 });
      const msg = CREATOR_ALREADY_CLAIMED_QUIPS[secretSwordQuipIndex % CREATOR_ALREADY_CLAIMED_QUIPS.length];
      secretSwordQuipIndex++;
      notify(msg);
      return;
    }

    secretSwordClicks++;
    if (secretSwordResetTimer) clearTimeout(secretSwordResetTimer);

    if (secretSwordClicks === 1) {
      if (hotspot) hotspot.classList.add("is-awakened");
      if (window.AudioEngine) window.AudioEngine.play("sword_unsheath", { volume: 0.85 });
      if (window.JuiceEngine) {
        window.JuiceEngine.spawnSparks(pt.x, pt.y, { count: 7, color: "#fbbf24", spread: 55, gravity: 15, size: 4 });
      }
      notify("Você toca o punho frio de uma espada esquecida na pedra... ela parece solta.");
      secretSwordResetTimer = setTimeout(() => {
        secretSwordClicks = 0;
        if (hotspot) hotspot.classList.remove("is-awakened");
      }, 8000);
      return;
    }

    // 2º CLIQUE: REVELAÇÃO DO DEUS CRIADOR + RELÍQUIA NO INVENTÁRIO!
    secretSwordClicks = 0;
    if (hotspot) hotspot.classList.remove("is-awakened");
    hero.campSwordEggClaimed = true;
    hero.inventory = hero.inventory || [];

    const relicSword = buildCreatorRelicSword(hero);
    hero.inventory.push(relicSword);

    if (window.AudioEngine) {
      window.AudioEngine.play("fusion_burst");
      window.AudioEngine.play("achieve", { volume: 0.85 });
    }
    if (typeof triggerScreenShake === "function") triggerScreenShake("medium");
    if (window.JuiceEngine) {
      window.JuiceEngine.spawnImpactRing(pt.x, pt.y, "#fbbf24", 160, 520);
      window.JuiceEngine.spawnImpactRing(pt.x, pt.y, "#f43f5e", 210, 620);
      window.JuiceEngine.spawnSparks(pt.x, pt.y, { count: 22, color: "#fde047", spread: 135, gravity: -15, size: 5.5 });
    }
    if (typeof window.writeAutoDiary === "function") {
      window.writeAutoDiary({
        eventType: "secret_relic",
        baseText: `Encontrei uma lâmina estranha encostada nas pedras do Acampamento. Uma voz vinda além do céu — ${CREATOR_DEITY_NAME} — reclamou de ter esquecido a própria espada no cenário e acabou me entregando a ${relicSword.name}.`,
      });
    }

    persistAndRefresh();
    showCreatorRelicModal(relicSword);
  }

  function ensureSecretSwordHotspot() {
    const panel = document.querySelector("#tab-acampamento .camp-hub-panel");
    if (!panel || document.getElementById("camp-secret-sword-hotspot")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "camp-secret-sword-hotspot";
    btn.className = "camp-secret-sword-hotspot";
    btn.setAttribute("aria-hidden", "true");
    btn.tabIndex = -1;
    btn.addEventListener("click", handleSecretSwordClick);
    panel.appendChild(btn);
  }

  function sanitizeCreatorRelicSword(hero) {
    if (!hero) return;
    const fixItem = (it) => {
      if (it && String(it.id || "").startsWith("relic_creator_sword_") && it.intrinsic && it.intrinsic.value > 1) {
        it.intrinsic.value = 0.12;
        it.intrinsic.label = "Lâmina de Nefhing (+12% Crit)";
      }
    };
    if (hero.equipment) Object.values(hero.equipment).forEach(fixItem);
    if (Array.isArray(hero.inventory)) hero.inventory.forEach(fixItem);
  }

  function refresh() {
    const hero = getHeroSafe();
    if (hero) {
      ensureCampState(hero);
      sanitizeCreatorRelicSword(hero);
    }
    ensureSecretSwordHotspot();
    renderHeaderPills(hero);
    renderBonfireStation(hero);
    renderStructuresStation(hero);
    renderTrainingStation(hero);
    renderNpcsStation(hero);
  }

  return {
    refresh,
    switchTab,
    selectNpc,
    warmAtBonfire,
    sharpenFieldBlade,
    reinforceFieldGear,
    scavengePerimeter,
    upgradeStructure,
    trainAttribute,
  };
})();
