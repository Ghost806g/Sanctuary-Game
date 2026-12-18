window.TavernEngine = (function () {
  // ---------------------------------------------------------
  // DADOS DE REFEIÇÕES, EXILADOS E APOSTAS
  // ---------------------------------------------------------
  const MEALS = [
    {
      id: "ensopado_cacador",
      name: "Ensopado do Caçador",
      price: 240,
      color: "#ef4444",
      svg: "/assets/images/icons/health.svg",
      desc: "Caldo quente de javali e ervas: +18% de Vida Máxima por 4 combates.",
      buff: {
        id: "ensopado_cacador",
        name: "Ensopado do Caçador",
        stat: "hpMult",
        value: 0.18,
        combatsLeft: 4,
        shortLabel: "+18% HP Máx",
        color: "#ef4444",
        svg: "/assets/images/icons/health.svg",
      },
    },
    {
      id: "assado_javali",
      name: "Assado de Javali Real",
      price: 320,
      color: "#f59e0b",
      svg: "/assets/images/icons/status/buff_atk.svg",
      desc: "Banquete digno de veteranos: +20% Ouro e +20% XP em combate por 4 combates.",
      buff: {
        id: "assado_javali",
        name: "Assado de Javali Real",
        stat: "goldXpMult",
        value: 0.2,
        combatsLeft: 4,
        shortLabel: "+20% Ouro/XP",
        color: "#f59e0b",
        svg: "/assets/images/icons/status/buff_atk.svg",
      },
    },
    {
      id: "vinho_abissal",
      name: "Vinho Abissal Envelhecido",
      price: 280,
      color: "#c084fc",
      svg: "/assets/images/icons/mana.svg",
      desc: "Acalma os nervos (+25 Sanidade agora) e dá +15% Mana Máx & +25% Resist. Status por 4 combates.",
      instantSanity: 25,
      buff: {
        id: "vinho_abissal",
        name: "Vinho Abissal",
        stat: "manaResist",
        value: 0.15,
        resistValue: 0.25,
        combatsLeft: 4,
        shortLabel: "+15% MP · +25% Res",
        color: "#c084fc",
        svg: "/assets/images/icons/mana.svg",
      },
    },
  ];

  const EXILES = [
    {
      id: "eremita",
      name: "O Sábio Eremita",
      role: "Erudito do Éter",
      portrait: "./assets/tarot/tarot_class_arcanist.webp",
      color: "#60a5fa",
      shortDesc: "Transmuta ouro em iluminação arcana e refaz o destino de seus atributos.",
      dialogue:
        "Ah... mais um exilado buscando clareza entre as cinzas. O ouro nada vale para os mortos, mas nas mãos certas ele abre portões da mente. Qual ritual procura hoje?",
      actions: [
        {
          id: "buy_skill",
          title: "Comprar Iluminação (+1 Ponto de Habilidade)",
          desc: "Concede +1 Ponto de Habilidade permanente para evoluir seu Grimório.",
          costLabel: "2.000 PO",
          btnClass: "btn-violet",
          run: () => {
            if (typeof window.buySkillPoint === "function") {
              window.buySkillPoint();
            }
          },
        },
        {
          id: "reset_attrs",
          title: "Ritual de Esquecimento (Reset de Atributos)",
          desc: "Devolve todos os pontos de atributo investidos acima de 10 para você redistribuir sua build.",
          getState: (h) => ({ disabled: false, label: `${getResetCost(h)} PO` }),
          btnClass: "",
          run: () => resetHeroAttributes(),
        },
      ],
    },
    {
      id: "cartografo",
      name: "O Cartógrafo das Sombras",
      role: "Batedor dos Abismos",
      portrait: "./assets/tarot/tarot_class_ranger.webp",
      color: "#34d399",
      shortDesc: "Negocia mapas proibidos e rumores certeiros de salas de tesouro nas masmorras.",
      dialogue:
        "Sobreviveu tempo suficiente para cruzar meu caminho de novo. Tenho mapas traçados com sangue seco e rumores frescos de cofres escondidos logo abaixo de nós.",
      actions: [
        {
          id: "buy_rumor",
          title: "Comprar Rumor de Tesouro",
          desc: "Sua próxima vitória em combate garante +50% Ouro e +1 Equipamento Raro ou superior bônus.",
          getState: (h) => ({ disabled: false, label: `${getTavernScaledPrice(h, 420, 35)} PO` }),
          btnClass: "btn-emerald",
          isDone: (h) => Boolean(h && h.tavernRumor),
          doneLabel: "Rumor Ativo",
          run: () => buyDungeonRumor(),
        },
        {
          id: "buy_secret_map",
          title: "Mapa Secreto Permanente",
          desc: "Revela definitivamente as coordenadas da Masmorra Secreta do Santuário.",
          costLabel: "15.000 PO",
          btnClass: "",
          isDone: (h) => Boolean(h && h.hasSecretMap),
          doneLabel: "Já Adquirido",
          run: () => {
            if (typeof window.buySecretMap === "function") {
              window.buySecretMap();
            }
          },
        },
      ],
    },
    {
      id: "bardo",
      name: "O Bardo das Cinzas",
      role: "Trovador do Refúgio",
      portrait: "./assets/tarot/tarot_race_elf.webp",
      color: "#fbbf24",
      shortDesc: "Restaura sua sanidade com melodias antigas e inspira golpes críticos em batalha.",
      dialogue:
        "As catacumbas roubam a razão antes de ceifarem o corpo, viajante. Sente-se perto da lareira — por algumas moedas, minhas cordas espantam os sussurros do abismo.",
      actions: [
        {
          id: "bard_sanity",
          title: "Balada da Serenidade",
          desc: "Restaura 100% da sua Sanidade mental instantaneamente.",
          getState: (h) => ({ disabled: false, label: `${getTavernScaledPrice(h, 180, 18)} PO` }),
          btnClass: "btn-emerald",
          run: () => playSerenityBallad(),
        },
        {
          id: "bard_inspire",
          title: "Hino dos Conquistadores (Inspiração)",
          desc: "Concede +12% Chance de Crítico e +15% Dano Crítico pelos próximos 4 combates.",
          getState: (h) => ({ disabled: false, label: `${getTavernScaledPrice(h, 340, 28)} PO` }),
          btnClass: "btn-violet",
          run: () => playConquerorHymn(),
        },
      ],
    },
    {
      id: "contrabandista",
      name: "O Contrabandista Encapuzado",
      role: "Mercado Clandestino",
      portrait: "./assets/tarot/tarot_prof_mercenary.webp",
      color: "#f87171",
      shortDesc: "Traz caixas misteriosas contrabandeadas (cota a cada 3 ciclos Dia/Noite) e baús abissais.",
      dialogue:
        "Fale baixo... O guarda da ponte acha que isto aqui é só vinho azedo. Só consigo escoar duas caixas a cada três dias — se insistir na segunda, o suborno sai mais caro.",
      actions: [
        {
          id: "smuggler_crate",
          title: "Abrir Caixa Contrabandeada",
          desc: "Equipamento Raro/Épico, Essências, 5 Ervas ou Ouro. Limite de 2× por janela (+65% preço na 2ª · recarga 3 ciclos Dia/Noite).",
          getState: (h) => {
            const q = getSmugglerCrateQuota(h);
            return q.locked
              ? { disabled: true, label: `Recarga (${q.cyclesRemaining}c Dia/Noite)` }
              : { disabled: false, label: `${q.price} PO (${q.remaining}/${q.maxPurchases})` };
          },
          btnClass: "",
          run: () => openSmugglerCrate(),
        },
        {
          id: "abyssal_box",
          title: "Baú Abissal Clandestino",
          desc: "Baú de alta raridade com chance elevada de equipamento Raro ou Lendário.",
          costLabel: "2.500 PO",
          btnClass: "btn-violet",
          run: () => {
            if (typeof window.buyGachaBox === "function") {
              window.buyGachaBox("abyssal");
            }
          },
        },
      ],
    },
  ];

  const BET_OPTIONS = [50, 150, 400, 1000];

  // Pip positions on a 3x3 grid (indices 0..8)
  const DIE_PIPS = {
    1: [4],
    2: [2, 6],
    3: [2, 4, 6],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };

  // Estado local da UI
  let activeSubTab = "hearth"; // "hearth" | "exiles" | "dice"
  let selectedExileId = "eremita";
  let lastSmugglerMessage = "";

  let diceState = {
    bet: 50,
    phase: "idle", // "idle" | "rolled" | "resolved"
    playerDice: [0, 0],
    houseDice: [0, 0],
    rerolled: false,
    bannerText: "Escolha sua aposta e lance os dados de osso contra a Casa.",
    bannerTone: "",
  };

  // ---------------------------------------------------------
  // HELPERS
  // ---------------------------------------------------------
  function getHeroSafe() {
    if (typeof getActiveHero === "function") return getActiveHero();
    if (window.hero) return window.hero;
    return null;
  }

  function getStatsSafe() {
    if (typeof computeLiveStats === "function") {
      return computeLiveStats();
    }
    return { maxHp: 150, maxMp: 100, maxStamina: 100 };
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

  function ensureTavernStats(hero) {
    if (!hero) return;
    if (!hero.tavernDiceStats) {
      hero.tavernDiceStats = { wins: 0, streak: 0, netGold: 0, trophyWon: false };
    }
    if (hero.maxSanity === undefined) hero.maxSanity = 100;
    if (hero.sanity === undefined) hero.sanity = hero.maxSanity;
    if (!hero.gameTime) hero.gameTime = { turnos: 0, isNight: false };
  }

  function rollD6() {
    return 1 + Math.floor(Math.random() * 6);
  }

  // ---------------------------------------------------------
  // AÇÕES — ESTAÇÃO 1: BALCÃO & LAREIRA
  // ---------------------------------------------------------
  function drinkMead() {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureTavernStats(hero);
    const calc = getStatsSafe();
    const cost = 45;

    if ((hero.gold || 0) < cost) {
      notify(`Ouro insuficiente! A caneca custa ${cost} PO.`);
      return;
    }

    hero.gold -= cost;
    hero.sanity = Math.min(hero.maxSanity, (hero.sanity || 0) + 45);
    hero.stamina = Math.min(calc.maxStamina, (hero.stamina || 0) + 50);
    if (window.AudioEngine) window.AudioEngine.play("drink_mead");
    notify("Hidromel quente servido! +45 Sanidade e +50 Estamina.");
    persistAndRefresh();
  }

  function restInInn() {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureTavernStats(hero);
    const calc = getStatsSafe();
    const cost = 120;

    if ((hero.gold || 0) < cost) {
      notify(`Ouro insuficiente! O quarto na pousada custa ${cost} PO.`);
      return;
    }

    hero.gold -= cost;
    hero.currentHp = calc.maxHp;
    hero.currentMana = calc.maxMp;
    hero.stamina = calc.maxStamina;
    hero.sanity = hero.maxSanity;
    if (window.AudioEngine) window.AudioEngine.play("bard_serenity");
    notify("Descanso revigorante! Vida, Mana, Estamina e Sanidade restauradas ao máximo.");
    persistAndRefresh();
  }

  function getTavernScaledPrice(hero, base, perFloor) {
    const floor = Math.max(1, Number(hero && hero.dungeonLevel) || 1);
    return Math.round((base + floor * perFloor) / 5) * 5;
  }

  function getResetCost(hero) {
    const lvl = Math.max(1, Number(hero && hero.level) || 1);
    return Math.round((750 + lvl * 60) / 5) * 5;
  }

  function getMealPrice(hero, meal) {
    return getTavernScaledPrice(hero, meal.price, 16);
  }

  function getSmugglerCrateQuota(hero) {
    const cfg = {
      basePrice: getTavernScaledPrice(hero, 520, 45),
      maxPurchases: 2,
      stepMult: 1.65,
      cooldownCycles: 3,
    };
    if (typeof window.getCycleQuotaState === "function") {
      return window.getCycleQuotaState(hero, "smuggler_crate", cfg);
    }
    return { locked: false, cyclesRemaining: 0, count: 0, remaining: 2, maxPurchases: 2, price: cfg.basePrice };
  }

  function toggleDayNight() {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureTavernStats(hero);
    const cost = getTavernScaledPrice(hero, 150, 20);

    if ((hero.gold || 0) < cost) {
      notify(`Ouro insuficiente! Passar as horas na lareira custa ${cost} PO.`);
      return;
    }

    hero.gold -= cost;
    const targetNight = !hero.gameTime.isNight;
    // Ajusta turnos para casar com a regra turnos % 30 >= 15
    const baseCycle = Math.floor((hero.gameTime.turnos || 0) / 30) * 30;
    hero.gameTime.turnos = targetNight ? baseCycle + 15 : baseCycle + 30;
    hero.gameTime.isNight = targetNight;

    if (typeof updateTimeUI === "function") updateTimeUI();
    if (window.AudioEngine) window.AudioEngine.play("bell_low", { volume: 0.72 });
    notify(
      targetNight
        ? "O sol se põe além das muralhas. Agora é Noite no Santuário!"
        : "A aurora rompe a neblina. Agora é Dia no Santuário!",
    );
    persistAndRefresh();
  }

  function orderMeal(mealId) {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureTavernStats(hero);

    const meal = MEALS.find((m) => m.id === mealId);
    if (!meal) return;
    const price = getMealPrice(hero, meal);

    if ((hero.gold || 0) < price) {
      notify(`Ouro insuficiente! ${meal.name} custa ${price} PO.`);
      return;
    }

    hero.gold -= price;
    hero.tavernBuff = { ...meal.buff };
    if (meal.instantSanity) {
      hero.sanity = Math.min(hero.maxSanity, (hero.sanity || 0) + meal.instantSanity);
    }
    if (window.AudioEngine) window.AudioEngine.play("eat_meal");
    notify(`${meal.name} servido (-${price} PO)! Bônus ativo: ${meal.buff.shortLabel} (4 combates).`);
    persistAndRefresh();
  }

  // ---------------------------------------------------------
  // AÇÕES — ESTAÇÃO 2: EXILADOS NAS MESAS
  // ---------------------------------------------------------
  function resetHeroAttributes() {
    const hero = getHeroSafe();
    if (!hero || !hero.attributes) return;
    const cost = getResetCost(hero);

    if ((hero.gold || 0) < cost) {
      notify(`Ouro insuficiente! O Ritual de Esquecimento custa ${cost} PO.`);
      return;
    }

    const keys = ["forca", "constituicao", "agilidade", "inteligencia", "sabedoria"];
    let refunded = 0;
    keys.forEach((k) => {
      const cur = Number(hero.attributes[k] || 10);
      if (cur > 10) {
        refunded += cur - 10;
      }
    });

    if (refunded <= 0) {
      notify("Todos os seus atributos já estão na base (10). Nada para resetar.");
      return;
    }

    hero.gold -= cost;
    keys.forEach((k) => {
      if (Number(hero.attributes[k] || 10) > 10) {
        hero.attributes[k] = 10;
      }
    });
    hero.statPoints = (hero.statPoints || 0) + refunded;
    if (window.AudioEngine) window.AudioEngine.play("memory_seal");
    notify(`Ritual concluído! +${refunded} Pontos de Atributo devolvidos à sua Ficha.`);
    persistAndRefresh();
  }

  function buyDungeonRumor() {
    const hero = getHeroSafe();
    if (!hero) return;
    const cost = getTavernScaledPrice(hero, 420, 35);

    if (hero.tavernRumor) {
      notify("Você já possui um Rumor de Tesouro ativo para o próximo combate!");
      return;
    }
    if ((hero.gold || 0) < cost) {
      notify(`Ouro insuficiente! O rumor custa ${cost} PO.`);
      return;
    }

    hero.gold -= cost;
    hero.tavernRumor = true;
    if (window.AudioEngine) window.AudioEngine.play("map_open");
    notify(`Rumor adquirido (-${cost} PO)! Sua próxima vitória renderá +50% Ouro e 1 Equipamento Raro+ garantido.`);
    persistAndRefresh();
  }

  function playSerenityBallad() {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureTavernStats(hero);
    const cost = getTavernScaledPrice(hero, 180, 18);

    if (hero.sanity >= hero.maxSanity) {
      notify("Sua Sanidade já está em paz absoluta!");
      return;
    }
    if ((hero.gold || 0) < cost) {
      notify(`Ouro insuficiente! A balada custa ${cost} PO.`);
      return;
    }

    hero.gold -= cost;
    hero.sanity = hero.maxSanity;
    if (window.AudioEngine) window.AudioEngine.play("bard_serenity");
    notify("A melodia do Bardo dissipa o terror abissal. Sanidade 100% restaurada!");
    persistAndRefresh();
  }

  function playConquerorHymn() {
    const hero = getHeroSafe();
    if (!hero) return;
    const cost = getTavernScaledPrice(hero, 340, 28);

    if ((hero.gold || 0) < cost) {
      notify(`Ouro insuficiente! O Hino custa ${cost} PO.`);
      return;
    }

    hero.gold -= cost;
    hero.tavernBuff = {
      id: "hino_conquistadores",
      name: "Inspiração do Bardo",
      stat: "critInspire",
      value: 0.12,
      critDmgValue: 0.15,
      combatsLeft: 4,
      shortLabel: "+12% Crit · +15% Dano Crit",
      color: "#fbbf24",
      svg: "/assets/images/icons/status/buff_atk.svg",
    };
    if (window.AudioEngine) window.AudioEngine.play("bard_conqueror");
    notify("Inspiração do Bardo ativa! +12% Crítico e +15% Dano Crítico por 4 combates.");
    persistAndRefresh();
  }

  function openSmugglerCrate() {
    const hero = getHeroSafe();
    if (!hero) return;
    const q = getSmugglerCrateQuota(hero);
    if (q.locked) {
      notify(`O Contrabandista está sem carga! Novas caixas em ${q.cyclesRemaining} ciclo(s) Dia/Noite.`);
      return;
    }
    if ((hero.gold || 0) < q.price) {
      notify(`Ouro insuficiente! A Caixa Contrabandeada custa ${q.price} PO.`);
      return;
    }

    hero.gold -= q.price;
    if (typeof window.recordCycleQuotaPurchase === "function") {
      window.recordCycleQuotaPurchase(hero, "smuggler_crate", {
        basePrice: q.price,
        maxPurchases: 2,
        stepMult: 1.65,
        cooldownCycles: 3,
      });
    }
    hero.materials = hero.materials || {};
    hero.inventory = hero.inventory || [];

    const roll = Math.random();
    if (roll < 0.32 && typeof generateProceduralLoot === "function") {
      const rar = Math.random() < 0.3 ? "Epico" : "Raro";
      const loot = generateProceduralLoot(hero.dungeonLevel || 1, rar);
      hero.inventory.push(loot);
      lastSmugglerMessage = `Equipamento contrabandeado: ${loot.name} [${loot.rarity}] enviado ao seu Arsenal!`;
    } else if (roll < 0.62) {
      hero.materials.essencia_menor = (hero.materials.essencia_menor || 0) + 2;
      hero.materials.essencia_maior = (hero.materials.essencia_maior || 0) + 1;
      lastSmugglerMessage = "Pacote Arcano: +2 Essência Menor e +1 Essência Maior adicionadas ao Baú!";
    } else if (roll < 0.85) {
      const herbs = ["erva_sangue", "flor_lotus", "raiz_forte", "gosma_toxica", "cogumelo_umbrifugo"];
      herbs.forEach((id) => {
        hero.materials[id] = (hero.materials[id] || 0) + 1;
      });
      lastSmugglerMessage = "Bolsa Botânica Clandestina: +1 de cada uma das 5 ervas alquímicas!";
    } else {
      const bonusGold = 360 + Math.floor(Math.random() * 241);
      hero.gold += bonusGold;
      lastSmugglerMessage = `Jackpot Clandestino! Você encontrou um saco de moedas com +${bonusGold} PO!`;
    }

    if (window.AudioEngine) window.AudioEngine.play("chest_open");
    notify(lastSmugglerMessage);
    persistAndRefresh();
  }

  // ---------------------------------------------------------
  // AÇÕES — ESTAÇÃO 3: MESA DOS DADOS MALDITOS
  // ---------------------------------------------------------
  function setBet(amount) {
    if (diceState.phase === "rolled") return;
    diceState.bet = amount;
    if (window.AudioEngine) window.AudioEngine.play("chips");
    renderDiceStation(getHeroSafe());
  }

  function startDiceRound() {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureTavernStats(hero);

    if (diceState.phase === "rolled") return;
    if ((hero.gold || 0) < diceState.bet) {
      notify(`Ouro insuficiente para apostar ${diceState.bet} PO!`);
      return;
    }

    hero.gold -= diceState.bet;
    diceState.playerDice = [rollD6(), rollD6()];
    diceState.houseDice = [rollD6(), rollD6()];
    if (window.AudioEngine) {
      window.AudioEngine.play("dice_shake", { volume: 0.72 });
      window.AudioEngine.play("dice_roll");
    }
    diceState.phase = "rolled";
    diceState.rerolled = false;

    const pSum = diceState.playerDice[0] + diceState.playerDice[1];
    diceState.bannerText = `Você rolou ${pSum}. A Casa mostra [${diceState.houseDice[0]} + ?]. Mantenha ou clique em 1 dado para rerrolar!`;
    diceState.bannerTone = "";
    persistAndRefresh();
  }

  function rerollPlayerDie(idx) {
    const hero = getHeroSafe();
    if (!hero || diceState.phase !== "rolled" || diceState.rerolled) return;
    if (idx !== 0 && idx !== 1) return;

    const rerollCost = Math.max(10, Math.floor(diceState.bet * 0.25));
    if ((hero.gold || 0) < rerollCost) {
      notify(`Ouro insuficiente! Rerrolar custa ${rerollCost} PO.`);
      return;
    }

    hero.gold -= rerollCost;
    diceState.playerDice[idx] = rollD6();
    if (window.AudioEngine) window.AudioEngine.play("dice_roll");
    diceState.rerolled = true;
    const pSum = diceState.playerDice[0] + diceState.playerDice[1];
    diceState.bannerText = `Dado ${idx + 1} rerrolado! Sua nova soma é ${pSum}. Clique em Revelar para decidir!`;
    persistAndRefresh();
  }

  function resolveDiceRound() {
    const hero = getHeroSafe();
    if (!hero || diceState.phase !== "rolled") return;
    ensureTavernStats(hero);

    const pSum = diceState.playerDice[0] + diceState.playerDice[1];
    const hSum = diceState.houseDice[0] + diceState.houseDice[1];
    const isDouble = diceState.playerDice[0] === diceState.playerDice[1];
    const stats = hero.tavernDiceStats;
    const rerollCost = diceState.rerolled ? Math.max(10, Math.floor(diceState.bet * 0.25)) : 0;
    const totalSpent = diceState.bet + rerollCost;

    diceState.phase = "resolved";

    if (pSum > hSum) {
      const mult = isDouble || pSum === 12 ? 3 : 2;
      const payout = diceState.bet * mult;
      hero.gold += payout;
      stats.wins += 1;
      stats.streak += 1;
      stats.netGold += payout - totalSpent;

      const label = mult === 3 ? "DUPLA DA FORTUNA (3×)!" : "VITÓRIA (2×)!";
      diceState.bannerText = `${label} Você (${pSum}) venceu a Casa (${hSum}) e ganhou +${payout} PO!`;
      diceState.bannerTone = "banner-win";
      if (window.AudioEngine) {
        window.AudioEngine.play("coins");
        window.AudioEngine.play("reward", { volume: 0.75 });
      }

      if (stats.streak >= 3 && !stats.trophyWon) {
        stats.trophyWon = true;
        hero.inventory = hero.inventory || [];
        hero.inventory.push({
          id: "tavern_lucky_die_" + Date.now(),
          name: "Dado de Osso da Fortuna",
          type: "colar",
          damage: 14,
          defense: 14,
          power: 14,
          durability: 100,
          maxDurability: 100,
          rarity: "Raro",
          intrinsic: { label: "+10% Chance Crítica", type: "critChance", value: 0.1 },
          desc: "Troféu raro conquistado ao vencer 3 partidas seguidas na Mesa dos Dados Malditos.",
        });
        notify("3 vitórias seguidas! Você conquistou o colar raro: Dado de Osso da Fortuna!");
      }
    } else if (pSum === hSum) {
      hero.gold += diceState.bet;
      stats.netGold -= rerollCost;
      if (window.AudioEngine) window.AudioEngine.play("chips");
      diceState.bannerText = `EMPATE (${pSum} vs ${hSum})! Sua aposta de ${diceState.bet} PO foi devolvida.`;
      diceState.bannerTone = "banner-draw";
    } else {
      stats.streak = 0;
      stats.netGold -= totalSpent;
      if (window.AudioEngine) window.AudioEngine.play("temper_fail");
      diceState.bannerText = `A CASA VENCEU (${hSum} contra seus ${pSum}). Mais sorte na próxima rolagem!`;
      diceState.bannerTone = "banner-lose";
    }

    persistAndRefresh();
  }

  // ---------------------------------------------------------
  // RENDERERS
  // ---------------------------------------------------------
  function switchTab(tabId) {
    activeSubTab = tabId;
    document.querySelectorAll("#tab-taverna .tavern-subtab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tavernTab === tabId);
    });
    document.querySelectorAll("#tab-taverna .tavern-station-view").forEach((view) => {
      view.classList.toggle("hidden", view.id !== `tavern-view-${tabId}`);
    });
    refresh();
  }

  function selectExile(exileId) {
    selectedExileId = exileId;
    lastSmugglerMessage = "";
    renderExilesStation(getHeroSafe());
  }

  function renderTopPills(hero) {
    const goldEl = document.getElementById("tavern-gold-val");
    if (goldEl) {
      goldEl.textContent = `${(hero ? hero.gold || 0 : 0).toLocaleString("pt-BR")} PO`;
    }

    const cyclePill = document.getElementById("tavern-cycle-pill");
    if (cyclePill && hero) {
      const isNight = Boolean(hero.gameTime && hero.gameTime.isNight);
      cyclePill.classList.toggle("pill-night", isNight);
      cyclePill.innerHTML = `<span>Ciclo</span> <strong>${isNight ? "Noite" : "Dia"}</strong>`;
    }

    const buffPill = document.getElementById("tavern-active-buff-pill");
    if (buffPill) {
      const b = hero && hero.tavernBuff;
      if (b && b.combatsLeft > 0) {
        buffPill.style.display = "inline-flex";
        buffPill.innerHTML = `<span class="tavern-svg-icon" style="width:14px;height:14px;--tav-icon:url('${b.svg || "/assets/images/icons/camp.svg"}');color:${b.color || "#fbbf24"};"></span> <span>${b.name}</span> <strong>${b.shortLabel} (${b.combatsLeft}c)</strong>`;
      } else {
        buffPill.style.display = "none";
      }
    }

    const rumorPill = document.getElementById("tavern-rumor-pill");
    if (rumorPill) {
      rumorPill.style.display = hero && hero.tavernRumor ? "inline-flex" : "none";
    }
  }

  function renderHearthStation(hero) {
    if (!hero) return;
    const calc = getStatsSafe();

    const vitalsEl = document.getElementById("tavern-vitals-strip");
    if (vitalsEl) {
      vitalsEl.innerHTML = `
        <div class="tavern-vital-box">
          <span class="tavern-vital-lbl">Vida</span>
          <span class="tavern-vital-val" style="color:#f87171;">${Math.floor(hero.currentHp || 0)}/${calc.maxHp}</span>
        </div>
        <div class="tavern-vital-box">
          <span class="tavern-vital-lbl">Mana</span>
          <span class="tavern-vital-val" style="color:#60a5fa;">${Math.floor(hero.currentMana || 0)}/${calc.maxMp}</span>
        </div>
        <div class="tavern-vital-box">
          <span class="tavern-vital-lbl">Estamina</span>
          <span class="tavern-vital-val" style="color:#fbbf24;">${Math.floor(hero.stamina || 0)}/${calc.maxStamina}</span>
        </div>
        <div class="tavern-vital-box">
          <span class="tavern-vital-lbl">Sanidade</span>
          <span class="tavern-vital-val" style="color:#c084fc;">${Math.floor(hero.sanity ?? 100)}/${hero.maxSanity || 100}</span>
        </div>
      `;
    }

    const cycleBtn = document.getElementById("tavern-toggle-cycle-btn");
    if (cycleBtn) {
      const isNight = Boolean(hero.gameTime && hero.gameTime.isNight);
      const cycleCost = getTavernScaledPrice(hero, 150, 20);
      cycleBtn.textContent = isNight
        ? `Esperar Amanhecer (${cycleCost} PO)`
        : `Esperar Anoitecer (${cycleCost} PO)`;
    }

    const mealsEl = document.getElementById("tavern-meals-list");
    if (mealsEl) {
      mealsEl.innerHTML = MEALS.map((m) => {
        const active = hero.tavernBuff && hero.tavernBuff.id === m.id && hero.tavernBuff.combatsLeft > 0;
        const mealPrice = getMealPrice(hero, m);
        const canAfford = (hero.gold || 0) >= mealPrice;
        return `
          <div class="tavern-service-card" style="--svc-color:${m.color};">
            <div class="tavern-service-icon">
              <span class="tavern-svg-icon" style="--tav-icon:url('${m.svg}');"></span>
            </div>
            <div class="tavern-service-body">
              <h4>${m.name}</h4>
              <p>${m.desc}</p>
            </div>
            <button type="button" class="tavern-action-btn" onclick="window.TavernEngine.orderMeal('${m.id}')" ${canAfford ? "" : "disabled"}>
              ${active ? `Renovar (${mealPrice} PO)` : `Pedir (${mealPrice} PO)`}
            </button>
          </div>
        `;
      }).join("");
    }
  }

  function renderExilesStation(hero) {
    const rosterEl = document.getElementById("tavern-exiles-roster");
    const detailEl = document.getElementById("tavern-exile-detail");
    if (!rosterEl || !detailEl) return;

    rosterEl.innerHTML = EXILES.map((npc) => {
      const isActive = npc.id === selectedExileId;
      return `
        <div class="tavern-exile-card${isActive ? " active" : ""}" style="--npc-color:${npc.color};" onclick="window.TavernEngine.selectExile('${npc.id}')">
          <img class="tavern-exile-thumb" src="${npc.portrait}" alt="${npc.name}" />
          <div class="tavern-exile-info">
            <span class="tavern-exile-name">${npc.name}</span>
            <span class="tavern-exile-role">${npc.role}</span>
            <span class="tavern-exile-desc">${npc.shortDesc}</span>
          </div>
        </div>
      `;
    }).join("");

    const npc = EXILES.find((n) => n.id === selectedExileId) || EXILES[0];
    detailEl.style.setProperty("--npc-color", npc.color);

    const actionsHtml = npc.actions
      .map((act) => {
        const done = act.isDone ? act.isDone(hero) : false;
        const dynState = !done && act.getState ? act.getState(hero) : null;
        const isDisabled = done || Boolean(dynState && dynState.disabled);
        const btnLabel = done
          ? act.doneLabel || "Ativo"
          : dynState
            ? dynState.label
            : act.costLabel;
        return `
          <div class="tavern-service-card" style="--svc-color:${npc.color};">
            <div class="tavern-service-icon">
              <span class="tavern-svg-icon" style="--tav-icon:url('/assets/images/icons/scroll.svg');"></span>
            </div>
            <div class="tavern-service-body">
              <h4>${act.title}</h4>
              <p>${act.desc}</p>
            </div>
            <button type="button" class="tavern-action-btn ${act.btnClass || ""}" data-exile-action="${act.id}" ${isDisabled ? "disabled" : ""}>
              ${btnLabel}
            </button>
          </div>
        `;
      })
      .join("");

    const smugglerBox =
      npc.id === "contrabandista" && lastSmugglerMessage
        ? `<div class="tavern-smuggler-result">${lastSmugglerMessage}</div>`
        : "";

    detailEl.innerHTML = `
      <div class="tavern-dialogue-stage">
        <div class="tavern-dialogue-header">
          <img class="tavern-dialogue-portrait" src="${npc.portrait}" alt="${npc.name}" />
          <div class="tavern-dialogue-quote-wrap">
            <h3 class="tavern-dialogue-name">${npc.name}</h3>
            <div class="tavern-dialogue-subtitle">${npc.role}</div>
            <div class="tavern-dialogue-quote">"${npc.dialogue}"</div>
          </div>
        </div>
        ${smugglerBox}
        <div class="tavern-npc-actions">${actionsHtml}</div>
      </div>
    `;

    npc.actions.forEach((act) => {
      const btn = detailEl.querySelector(`[data-exile-action="${act.id}"]`);
      if (btn) btn.addEventListener("click", act.run);
    });
  }

  function renderDieHtml(value, isHidden, canReroll, idx) {
    if (isHidden || !value) {
      return `<div class="bone-die is-hidden">?</div>`;
    }
    const pips = DIE_PIPS[value] || [];
    let cells = "";
    for (let cell = 0; cell < 9; cell++) {
      cells += pips.includes(cell) ? `<span class="bone-pip"></span>` : `<span></span>`;
    }
    const cls = `bone-die is-rolling${canReroll ? " can-reroll" : ""}`;
    const attrs = canReroll
      ? ` onclick="window.TavernEngine.rerollPlayerDie(${idx})" title="Clique para rerrolar este dado"`
      : "";
    return `<div class="${cls}"${attrs}>${cells}</div>`;
  }

  function renderDiceStation(hero) {
    const betChipsEl = document.getElementById("tavern-bet-chips");
    const playerDiceEl = document.getElementById("tavern-player-dice");
    const houseDiceEl = document.getElementById("tavern-house-dice");
    const playerSumEl = document.getElementById("tavern-player-sum");
    const houseSumEl = document.getElementById("tavern-house-sum");
    const controlsEl = document.getElementById("tavern-dice-controls");
    const bannerEl = document.getElementById("tavern-dice-banner");
    const statsEl = document.getElementById("tavern-dice-stats");

    if (!betChipsEl || !playerDiceEl) return;

    const locked = diceState.phase === "rolled";
    betChipsEl.innerHTML = BET_OPTIONS.map(
      (amt) =>
        `<button type="button" class="tavern-bet-chip${diceState.bet === amt ? " active" : ""}" onclick="window.TavernEngine.setBet(${amt})" ${locked ? "disabled" : ""}>${amt} PO</button>`,
    ).join("");

    const canReroll = diceState.phase === "rolled" && !diceState.rerolled;
    playerDiceEl.innerHTML =
      renderDieHtml(diceState.playerDice[0], diceState.phase === "idle", canReroll, 0) +
      renderDieHtml(diceState.playerDice[1], diceState.phase === "idle", canReroll, 1);

    const hideHouseFirst = diceState.phase === "idle";
    const hideHouseSecond = diceState.phase !== "resolved";
    houseDiceEl.innerHTML =
      renderDieHtml(diceState.houseDice[0], hideHouseFirst, false, 0) +
      renderDieHtml(diceState.houseDice[1], hideHouseSecond, false, 1);

    if (playerSumEl) {
      playerSumEl.textContent =
        diceState.phase === "idle"
          ? "Soma: —"
          : `Soma: ${diceState.playerDice[0] + diceState.playerDice[1]}`;
    }
    if (houseSumEl) {
      if (diceState.phase === "idle") houseSumEl.textContent = "Soma: —";
      else if (diceState.phase === "rolled") houseSumEl.textContent = `Soma: ${diceState.houseDice[0]} + ?`;
      else houseSumEl.textContent = `Soma: ${diceState.houseDice[0] + diceState.houseDice[1]}`;
    }

    if (controlsEl) {
      if (diceState.phase === "rolled") {
        const rerollCost = Math.max(10, Math.floor(diceState.bet * 0.25));
        const rerollHint = diceState.rerolled
          ? "Rerrolagem usada"
          : `Clique em 1 dado seu para rerrolar (${rerollCost} PO)`;
        controlsEl.innerHTML = `
          <button type="button" class="tavern-action-btn btn-emerald" onclick="window.TavernEngine.resolveDiceRound()">Manter &amp; Revelar Casa</button>
          <span class="tavern-card-hint">${rerollHint}</span>
        `;
      } else {
        const canAfford = hero && (hero.gold || 0) >= diceState.bet;
        controlsEl.innerHTML = `
          <button type="button" class="tavern-action-btn" onclick="window.TavernEngine.startDiceRound()" ${canAfford ? "" : "disabled"}>
            Lançar os Dados (${diceState.bet} PO)
          </button>
        `;
      }
    }

    if (bannerEl) {
      bannerEl.className = `tavern-dice-banner ${diceState.bannerTone}`.trim();
      bannerEl.textContent = diceState.bannerText;
    }

    if (statsEl && hero) {
      ensureTavernStats(hero);
      const s = hero.tavernDiceStats;
      const netColor = s.netGold >= 0 ? "#34d399" : "#f87171";
      const netSign = s.netGold > 0 ? "+" : "";
      statsEl.innerHTML = `
        <div class="tavern-dice-stat"><span>Vitórias</span><strong>${s.wins}</strong></div>
        <div class="tavern-dice-stat"><span>Sequência</span><strong>${s.streak}/3</strong></div>
        <div class="tavern-dice-stat"><span>Saldo</span><strong style="color:${netColor};">${netSign}${s.netGold} PO</strong></div>
      `;
    }
  }

  function refresh() {
    const hero = getHeroSafe();
    if (hero) ensureTavernStats(hero);
    renderTopPills(hero);
    renderHearthStation(hero);
    renderExilesStation(hero);
    renderDiceStation(hero);
  }

  // Compatibilidade com renderAllEngines existente
  function renderList() {
    refresh();
  }

  return {
    refresh,
    renderList,
    switchTab,
    selectExile,
    drinkMead,
    restInInn,
    toggleDayNight,
    orderMeal,
    setBet,
    startDiceRound,
    rerollPlayerDie,
    resolveDiceRound,
  };
})();
