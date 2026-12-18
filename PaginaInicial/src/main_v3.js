// =========================================================================
// SISTEMA DE TRATAMENTO GLOBAL DE ERROS
// =========================================================================
window.addEventListener("error", function (e) {
  console.error("Global Error Caught:", e.error);
  if (typeof triggerToast === "function") {
    triggerToast(`⚠️ Erro Fatal: ${e.message}`, "error");
  }
});

window.addEventListener("unhandledrejection", function (e) {
  console.error("Unhandled Promise Rejection:", e.reason);
  if (typeof triggerToast === "function") {
    triggerToast(`⚠️ Falha no Vazio: ${e.reason?.message || e.reason}`, "error");
  }
});

// =========================================================================
// SISTEMA DE TRATAMENTO GLOBAL DE ERROS
// =========================================================================
window.addEventListener("error", function (e) {
  console.error("Global Error Caught:", e.error);
  if (typeof triggerToast === "function") {
    triggerToast(`⚠️ Erro Fatal: ${e.message}`, "error");
  }
});

window.addEventListener("unhandledrejection", function (e) {
  console.error("Unhandled Promise Rejection:", e.reason);
  if (typeof triggerToast === "function") {
    triggerToast(`⚠️ Falha no Vazio: ${e.reason?.message || e.reason}`, "error");
  }
});

// =========================================================================
// BANCO DE DADOS E VARIÁVEIS GLOBAIS DE JOGO
// =========================================================================
const DATABASE_KEY_V5 = "SANCTUARY_APEX_V5";

// ===== Constantes de IDs e classes CSS reutilizados =====
const MV_CLASS_APPLY_SHAKE = "apply-shake";
const MV_ID_ENEMY_CARD = "enemy-viewport-card";
const MV_ID_ENEMY_NAME = "enemy-display-name";
const MV_ID_ENEMY_IMG = "enemy-display-image";
const MV_CLASS_AVATAR_HIT = "avatar-hit";
const MV_ID_CREATION = "creation-chamber";
const MV_ID_HERO_INPUT = "input-hero-name";
const MV_ID_FAST_TRAVEL = "fast-travel-modal";
const MV_ID_DEATH_OVERLAY = "death-overlay";
const MV_ID_GOD_SEAL = "god-mode-seal";
const MV_CLASS_FLASH = "flash";
const MV_CLASS_CRITICAL_HP = "critical-hp";
const MV_CLASS_VALID_DROP = "valid-drop-target";
const MV_CLASS_DRAG_HOVER = "drag-hover";
const MV_TAB_DUNGEON = "tab-dungeon";
const MV_TAB_FICHA = "tab-ficha";
const MV_TAB_SKILLS = "tab-skills";
const MV_TAB_CONQUISTAS = "tab-conquistas";

let appState = {
  activeSlotIndex: 0,
  slots: [null, null, null],
};

window.activeCombatInstance = null;
window.heroCombatState = { statuses: [] }; // Guarda status temporários no combate

// =========================================================================
// MATERIAIS DE FORJA E CRAFTING
// =========================================================================
// Matriz Expandida de 18 Materiais de Forja e Mineração

// =========================================================================
// SISTEMA DE CRIAÇÃO E INICIALIZAÇÃO DE HERÓIS
// =========================================================================
function createFreshHero(name, cls, race, profession) {
  const baseAttrs = {
    forca: 10,
    constituicao: 10,
    agilidade: 10,
    inteligencia: 10,
    sabedoria: 10,
  };

  if (cls === "Bárbaro") {
    cls = "Barbaro";
  }

  // Bônus de Classe
  if (cls === "Guerreiro") {
    baseAttrs.forca = 15;
    baseAttrs.constituicao = 13;
  } else if (cls === "Arcanista") {
    baseAttrs.inteligencia = 16;
    baseAttrs.sabedoria = 12;
  } else if (cls === "Ranger") {
    baseAttrs.agilidade = 16;
    baseAttrs.sabedoria = 12;
  } else if (cls === "Barbaro") {
    baseAttrs.forca = 17;
    baseAttrs.constituicao = 12;
  } else if (cls === "Paladino") {
    baseAttrs.constituicao = 14;
    baseAttrs.sabedoria = 14;
  } else if (cls === "Necromante") {
    baseAttrs.inteligencia = 15;
    baseAttrs.sabedoria = 13;
  }

  // Bônus de Raça
  if (race === "Humano") {
    baseAttrs.forca += 1;
    baseAttrs.constituicao += 1;
    baseAttrs.agilidade += 1;
    baseAttrs.inteligencia += 1;
    baseAttrs.sabedoria += 1;
  } else if (race === "Elfo Sombrio") {
    baseAttrs.agilidade += 3;
    baseAttrs.inteligencia += 2;
  } else if (race === "Anão da Forja") {
    baseAttrs.constituicao += 3;
    baseAttrs.forca += 2;
  } else if (race === "Orc Decaído") {
    baseAttrs.constituicao += 5;
    baseAttrs.forca += 1;
    baseAttrs.inteligencia -= 1;
  }

  // Bônus de Profissão (30 Profissões Especializadas)
  const profBonuses = {
    // Guerreiro
    "Ferreiro de Guerra": { forca: 2, constituicao: 2 },
    "Mercenário de Fossa": { forca: 2, agilidade: 2 },
    "Mestre de Armas": { forca: 2, sabedoria: 2 },
    "Vanguarda Sangrenta": { constituicao: 4 },
    "Cavaleiro Caído": { forca: 2, inteligencia: 2 },
    // Arcanista
    "Erudito do Vazio": { inteligencia: 2, sabedoria: 2 },
    "Alquimista Louco": { inteligencia: 2, constituicao: 2 },
    "Tecelão do Caos": { inteligencia: 2, agilidade: 2 },
    "Arquivista da Ruína": { sabedoria: 4 },
    "Invocador de Cinzas": { inteligencia: 2, forca: 2 },
    // Ranger
    "Caçador de Cabeças": { agilidade: 2, forca: 2 },
    "Batedor das Sombras": { agilidade: 4 },
    "Mestre das Feras": { agilidade: 2, constituicao: 2 },
    "Franco-Atirador Arcano": { agilidade: 2, inteligencia: 2 },
    "Sobrevivente do Ermo": { agilidade: 2, sabedoria: 2 },
    // Barbaro
    "Executor Bestial": { forca: 4 },
    "Devorador de Carniças": { constituicao: 4 },
    "Gladiador Esquecido": { forca: 2, agilidade: 2 },
    "Xamã de Sangue": { constituicao: 2, sabedoria: 2 },
    "Quebrador de Crânios": { forca: 2, constituicao: 2 },
    // Paladino
    "Inquisidor do Sol": { sabedoria: 2, forca: 2 },
    "Clérigo de Batalha": { sabedoria: 4 },
    "Guardião do Juramento": { sabedoria: 2, constituicao: 2 },
    "Templário de Prata": { sabedoria: 2, agilidade: 2 },
    "Exorcista Cego": { sabedoria: 2, inteligencia: 2 },
    // Necromante
    "Mestre de Ossos": { inteligencia: 2, forca: 2 },
    "Sacerdote da Morte": { inteligencia: 2, sabedoria: 2 },
    "Colhedor de Almas": { inteligencia: 2, forca: 2 },
    "Coveiro Maldito": { inteligencia: 2, constituicao: 2 },
    "Ocultista Sombrio": { inteligencia: 4 },
  };

  const profBonus = profBonuses[profession];
  if (profBonus) {
    if (profBonus.forca) baseAttrs.forca += profBonus.forca;
    if (profBonus.agilidade) baseAttrs.agilidade += profBonus.agilidade;
    if (profBonus.inteligencia)
      baseAttrs.inteligencia += profBonus.inteligencia;
    if (profBonus.constituicao)
      baseAttrs.constituicao += profBonus.constituicao;
    if (profBonus.sabedoria) baseAttrs.sabedoria += profBonus.sabedoria;
    if (profBonus.sorte) baseAttrs.sorte += profBonus.sorte;
  }

  const mats = {};
  ALL_MATERIALS.forEach((m) => (mats[m.id] = 0));
  mats.ferro = 6;
  mats.couro = 4; // Start Setup

  const skillTree = {};
  MASTER_SKILLS_DATA[cls].forEach((s) => (skillTree[s.id] = 0));
  skillTree[MASTER_SKILLS_DATA[cls][0].id] = 1;

  return {
    name: name,
    class: cls,
    race: race || "Desconhecido",
    profession: profession || "Nenhuma",
    skills: skillTree,
    level: 1,
    xp: 0,
    maxXp: 120,
    gold: 200,
    stamina: 100,
    statPoints: 0,
    skillPoints: 2,
    dungeonLevel: 1,
    currentHp: 150 + baseAttrs.constituicao * 5, // HP Bônus por CON
    currentMana: 100 + baseAttrs.inteligencia * 5, // MP Bônus por INT
    furia: 0, // Foco / Ultimate
    attributes: baseAttrs,
    materials: mats,
    inBossRestArea: false,
    pantheon: {},
    bestiary: {},
    loreChapters: {},
    floorExploration: 0,
    floorProgress: 0,
    maxDungeonLevel: 1,
    lastBonfireLevel: 1,
    equipment: {
      arma: null,
      capacete: null,
      armadura: null,
      luvas: null,
      botas: null,
      escudo: null,
      anel1: null,
      anel2: null,
      colar1: null,
      colar2: null,
    },
    inventory: [
      {
        id: "init_w",
        name: "Lâmina Enferrujada",
        type: "arma",
        damage: 8,
        power: 8,
        defense: 0,
        durability: 45,
        maxDurability: 100,
        rarity: "Normal",
        desc: "Uma lâmina velha e cheia de ferrugem.",
        intrinsic: null,
      },
      {
        id: "init_p1",
        name: "Elixir de Vida",
        type: "consumivel_hp",
        power: 150,
        rarity: "Normal",
        desc: "Restaura vasto HP.",
      },
    ],
    companions: [
      {
        id: "c_init",
        name: "Lyra, a Silenciosa",
        desc: "Aumenta Chance Crítica.",
        affinity: 10,
        equipped: false,
        passiveId: "cp_crit",
        avatar: "assets/lyra.webp",
      },
    ],
    quests: [],
  };
}

function getActiveHero() {
  const hero = appState.slots[appState.activeSlotIndex];
  if (hero && (isNaN(hero.currentHp) || hero.currentHp === null)) {
    hero.currentHp = 100; // Será ajustado para o maxHp depois, apenas tira do estado NaN
  }
  return hero;
}

// ====================== EMPILHAMENTO DE CONSUMÍVEIS (POÇÕES) ======================
const _CONSUMABLE_RARITY_RANK = {
  Comum: 1,
  Normal: 1,
  Incomum: 2,
  Magico: 2,
  Mágico: 2,
  Raro: 3,
  Epico: 4,
  Épico: 4,
  Lendario: 5,
  Lendário: 5,
  Mitico: 6,
  Mítico: 6,
};

function isConsumableItem(item) {
  return Boolean(item && String(item.type || "").includes("consumivel"));
}

function getConsumableStackKey(item) {
  const type = String(item.type || "").trim().toLowerCase();
  const name = String(item.name || "").trim().toLowerCase();
  const buff = String(item.buffType || "").trim().toLowerCase();
  return `${type}|${name}|${buff}`;
}

function _mergeConsumableFields(target, incoming) {
  const curRank = _CONSUMABLE_RARITY_RANK[target.rarity] || 1;
  const incRank = _CONSUMABLE_RARITY_RANK[incoming.rarity] || 1;
  if (incRank > curRank) target.rarity = incoming.rarity;
  if ((Number(incoming.power) || 0) > (Number(target.power) || 0)) {
    target.power = incoming.power;
  }
  if (!target.icon && incoming.icon) target.icon = incoming.icon;
  if (!target.desc && incoming.desc) target.desc = incoming.desc;
}

function normalizeConsumableStacks(hero) {
  if (!hero || !Array.isArray(hero.inventory)) return false;
  const seen = new Map();
  const next = [];
  let changed = false;

  for (let i = 0; i < hero.inventory.length; i++) {
    const item = hero.inventory[i];
    if (!item) {
      changed = true;
      continue;
    }
    if (!isConsumableItem(item)) {
      next.push(item);
      continue;
    }
    const qty = Math.max(0, Math.floor(Number(item.qty ?? 1)));
    if (qty <= 0) {
      changed = true;
      continue;
    }
    const key = getConsumableStackKey(item);
    if (seen.has(key)) {
      const existing = seen.get(key);
      existing.qty = (Number(existing.qty) || 1) + qty;
      _mergeConsumableFields(existing, item);
      changed = true;
    } else {
      if (item.qty !== qty) {
        item.qty = qty;
        changed = true;
      }
      seen.set(key, item);
      next.push(item);
    }
  }

  if (changed) {
    hero.inventory = next;
  }
  return changed;
}

function addConsumableToInventory(hero, item, amount = 1) {
  if (!hero || !item) return -1;
  if (!Array.isArray(hero.inventory)) hero.inventory = [];
  const addQty = Math.max(1, Math.floor(Number(item.qty ?? amount) || 1));

  if (!isConsumableItem(item)) {
    hero.inventory.push(item);
    return hero.inventory.length - 1;
  }

  normalizeConsumableStacks(hero);
  const key = getConsumableStackKey(item);
  const existingIdx = hero.inventory.findIndex(
    (it) => isConsumableItem(it) && getConsumableStackKey(it) === key,
  );
  if (existingIdx !== -1) {
    const existing = hero.inventory[existingIdx];
    existing.qty = (Number(existing.qty) || 1) + addQty;
    _mergeConsumableFields(existing, item);
    return existingIdx;
  }

  const stacked = { ...item, qty: addQty };
  hero.inventory.push(stacked);
  return hero.inventory.length - 1;
}

function consumeInventoryStackUnit(hero, index) {
  if (!hero || !Array.isArray(hero.inventory)) return false;
  const item = hero.inventory[index];
  if (!item) return false;
  if (isConsumableItem(item)) {
    const curQty = Math.max(1, Math.floor(Number(item.qty ?? 1)));
    if (curQty > 1) {
      item.qty = curQty - 1;
      return true;
    }
  }
  hero.inventory.splice(index, 1);
  return true;
}

function countHeroConsumables(hero, predicate) {
  if (!hero || !Array.isArray(hero.inventory)) return 0;
  let total = 0;
  for (let i = 0; i < hero.inventory.length; i++) {
    const it = hero.inventory[i];
    if (it && predicate(it)) {
      total += Math.max(1, Math.floor(Number(it.qty ?? 1)));
    }
  }
  return total;
}

// ====================== MOTOR DE COTAS DE CICLO DIA/NOITE & ECONOMIA ======================
function getHeroDayCycle(hero) {
  const turnos = hero && hero.gameTime ? Number(hero.gameTime.turnos) || 0 : 0;
  return Math.floor(turnos / 30);
}

function getCycleQuotaState(hero, quotaKey, cfg) {
  const maxPurchases = Math.max(1, Number(cfg.maxPurchases) || 3);
  const stepMult = Number(cfg.stepMult) || 1.6;
  const cooldownCycles = Math.max(1, Number(cfg.cooldownCycles) || 3);
  const basePrice = Math.max(10, Number(cfg.basePrice) || 100);
  const currentCycle = getHeroDayCycle(hero);

  if (!hero) {
    return {
      locked: false,
      cyclesRemaining: 0,
      count: 0,
      remaining: maxPurchases,
      maxPurchases,
      price: basePrice,
      currentCycle: 0,
    };
  }

  if (!hero.economyQuotas || typeof hero.economyQuotas !== "object") {
    hero.economyQuotas = {};
  }
  const rec = hero.economyQuotas[quotaKey] || { count: 0, cooldownUntilCycle: null };

  if (rec.cooldownUntilCycle !== null && currentCycle >= rec.cooldownUntilCycle) {
    rec.count = 0;
    rec.cooldownUntilCycle = null;
    hero.economyQuotas[quotaKey] = rec;
  }

  const locked = rec.cooldownUntilCycle !== null && currentCycle < rec.cooldownUntilCycle;
  const cyclesRemaining = locked ? Math.max(1, rec.cooldownUntilCycle - currentCycle) : 0;
  const count = locked ? maxPurchases : Math.max(0, Number(rec.count) || 0);
  const remaining = Math.max(0, maxPurchases - count);
  const rawPrice = basePrice * Math.pow(stepMult, count);
  const price = Math.max(10, Math.round(rawPrice / 5) * 5);

  return {
    locked,
    cyclesRemaining,
    count,
    remaining,
    maxPurchases,
    price,
    currentCycle,
  };
}

function recordCycleQuotaPurchase(hero, quotaKey, cfg) {
  if (!hero) return;
  const maxPurchases = Math.max(1, Number(cfg.maxPurchases) || 3);
  const cooldownCycles = Math.max(1, Number(cfg.cooldownCycles) || 3);
  const currentCycle = getHeroDayCycle(hero);

  if (!hero.economyQuotas || typeof hero.economyQuotas !== "object") {
    hero.economyQuotas = {};
  }
  const rec = hero.economyQuotas[quotaKey] || { count: 0, cooldownUntilCycle: null };
  if (rec.cooldownUntilCycle !== null && currentCycle >= rec.cooldownUntilCycle) {
    rec.count = 0;
    rec.cooldownUntilCycle = null;
  }
  rec.count = (Number(rec.count) || 0) + 1;
  if (rec.count >= maxPurchases) {
    rec.cooldownUntilCycle = currentCycle + cooldownCycles;
  }
  hero.economyQuotas[quotaKey] = rec;
}

function getBazaarSupplyPricing(hero) {
  const floor = Math.max(1, Number(hero && hero.dungeonLevel) || 1);
  const hpPrice = Math.round((95 + floor * 12) / 5) * 5;
  const mpPrice = Math.round((95 + floor * 12) / 5) * 5;
  const packBase = Math.round((780 + floor * 85) / 5) * 5;
  const packQuota = getCycleQuotaState(hero, "bazaar_pack", {
    basePrice: packBase,
    maxPurchases: 2,
    stepMult: 1.5,
    cooldownCycles: 3,
  });
  return { hpPrice, mpPrice, packQuota };
}

window.getHeroDayCycle = getHeroDayCycle;
window.getCycleQuotaState = getCycleQuotaState;
window.recordCycleQuotaPurchase = recordCycleQuotaPurchase;
window.getBazaarSupplyPricing = getBazaarSupplyPricing;

window.isConsumableItem = isConsumableItem;
window.normalizeConsumableStacks = normalizeConsumableStacks;
window.addConsumableToInventory = addConsumableToInventory;
window.consumeInventoryStackUnit = consumeInventoryStackUnit;
window.countHeroConsumables = countHeroConsumables;

async function commitStorage() {
  const hero = getActiveHero();
  if (!hero) return;

  normalizeConsumableStacks(hero);

  // === SEMPRE salva no localStorage (para navegação Lore ↔ Jogo) ===
  try {
    localStorage.setItem("SANCTUARY_APEX_V5", JSON.stringify(appState));
  } catch (e) {
    console.warn("Falha ao salvar no localStorage:", e);
  }

  // === Salva no SQLite se tiver ID associado ===
  if (!window.mysqlHeroId) return;
  try {
    if (!window.dbService) return;
    await window.dbService.saveHero({
      id: window.mysqlHeroId,
      name: hero.name,
      class: hero.class,
      race: hero.race,
      level: hero.level || 1,
      experience: hero.exp || 0,
      gold: hero.gold || 0,
      save_data: hero,
      current_hp: hero.hp,
      current_mana: hero.mana
    });
  } catch (e) {
    console.error("Falha ao sincronizar com o banco de dados:", e);
  }
}

async function initializeEngine() {
  // Limpa o estado atual
  appState.slots = [null];
  appState.activeSlotIndex = 0;

  // === AUTO-LOAD DO RITUAL DO MENU ===
  const pendingRitual = localStorage.getItem("SANCTUARY_RITUAL_PENDING");
  console.log("[INIT] pendingRitual=", pendingRitual);
  if (pendingRitual) {
    try {
      const ritualData = JSON.parse(pendingRitual);
      console.log("[INIT] parsed ritualData=", ritualData);
      if (ritualData.name && ritualData.class) {
        const newHero = createFreshHero(
          ritualData.name,
          ritualData.class,
          ritualData.race,
          ritualData.profession,
        );
        appState.slots[0] = newHero;

        // Dispara o POST pra salvar no SQLite
        let insertId = null;
        if (window.dbService) {
          insertId = await window.dbService.saveHero({
            name: newHero.name,
            class: newHero.class,
            race: newHero.race,
            level: newHero.level || 1,
            save_data: newHero,
          });
        }
        window.mysqlHeroId = insertId;
        if (insertId !== null && insertId !== undefined) {
          localStorage.setItem("SANCTUARY_ACTIVE_PROFILE_ID", String(insertId));
        }

        localStorage.removeItem("SANCTUARY_RITUAL_PENDING");
        localStorage.setItem("SANCTUARY_APEX_V5", JSON.stringify(appState));
        
        // Removemos o return; para não abortar a inicialização do engine.
        // E redirecionamos para a Ficha após a inicialização.
        setTimeout(() => {
          navigate(MV_TAB_FICHA);
          if (typeof triggerToast === 'function') {
            triggerToast(`O mundo sangra novamente, seja bem-vindo ${ritualData.name}.`);
          }
        }, 100);
      }
    } catch (e) {
      console.error(e);
    }
  }

  // === CARREGAR HERÓI DO BANCO DE DADOS (PERFIL SELECIONADO NO MENU) ===
  const loadHeroId =
    sessionStorage.getItem("SANCTUARY_LOAD_HERO_ID") ||
    localStorage.getItem("SANCTUARY_ACTIVE_PROFILE_ID");
  if (!appState.slots[0] && loadHeroId) {
    try {
      let heroes = [];
      if (window.dbService) {
        heroes = await window.dbService.getHeroes();
      }
      const target = heroes.find((h) => String(h.id) === String(loadHeroId));
      if (target) {
        if (target.save_data && target.save_data.name) {
          appState.slots[0] = target.save_data;
        } else {
          // Fallback se o save_data for null no banco
          appState.slots[0] = createFreshHero(
            target.name,
            target.class,
            target.race,
            "Nenhuma",
          );
        }
        window.mysqlHeroId = target.id;
        localStorage.setItem("SANCTUARY_ACTIVE_PROFILE_ID", String(target.id));
        localStorage.setItem("SANCTUARY_APEX_V5", JSON.stringify(appState));
        sessionStorage.removeItem("SANCTUARY_LOAD_HERO_ID");
      }
    } catch (e) {
      console.error("Erro ao carregar herói do banco:", e);
      window.lastDbError = String(e);
    }
  }

  // === FALLBACK: CARREGAR DO MySQL/LOCALSTORAGE (ex: voltando da Lore) ===
  if (!appState.slots[0]) {
    // Prioridade 1: Carregar o herói mais recente do MySQL (tem o save mais atualizado)
    try {
      let heroes = [];
      if (window.dbService) {
        heroes = await window.dbService.getHeroes();
      }
      if (heroes && heroes.length > 0) {
        const latest = heroes[0]; // ORDER BY id DESC, então o primeiro é o mais recente
        if (latest.save_data) {
          appState.slots[0] = latest.save_data;
        } else {
          appState.slots[0] = createFreshHero(
            latest.name,
            latest.class,
            latest.race,
            "Nenhuma",
          );
        }
        window.mysqlHeroId = latest.id;
        console.log("[INIT] Herói carregado do MySQL (fallback):", latest.name);
      }
    } catch (dbErr) {
      console.warn("Falha ao carregar do MySQL no fallback:", dbErr);
    }

    // Prioridade 2: Carregar do localStorage (caso MySQL falhe)
    if (!appState.slots[0]) {
      try {
        const savedData = localStorage.getItem("SANCTUARY_APEX_V5");
        if (savedData) {
          let parsed = JSON.parse(savedData);
          if (parsed.appState) parsed = parsed.appState;
          if (parsed && Array.isArray(parsed.slots)) {
            const idx =
              typeof parsed.activeSlotIndex === "number"
                ? parsed.activeSlotIndex
                : 0;
            const hero = parsed.slots[idx];
            if (hero && hero.name) {
              appState.slots = parsed.slots;
              appState.activeSlotIndex = idx;
              console.log(
                "[INIT] Herói carregado do localStorage (fallback):",
                hero.name,
              );
            }
          }
        }
      } catch (e) {
        console.error("Erro ao carregar do localStorage:", e);
      }
    }
  }

  // Se nada carregar, redireciona para o Menu
  if (!appState.slots[0]) {
    alert(
      `Falha ao carregar herói. loadHeroId: ${loadHeroId}, error: ${window.lastDbError}`,
    );
    window.location.href = "MenuPrincipal.html";
    return;
  }

  // Corrige ou adiciona arrays que possam faltar em saves antigos (Patch v5.0)
  appState.slots.forEach((hero) => {
    if (hero) {
      if (!hero.materials) {
        hero.materials = {};
      }
      ALL_MATERIALS.forEach((m) => {
        if (hero.materials[m.id] === undefined) {
          hero.materials[m.id] = 0;
        }
      });
      if (!hero.skills) {
        hero.skills = {};
      }
      if (!hero.quests) {
        hero.quests = [];
      }
      if (!hero.companions) {
        hero.companions = [];
      }
      if (hero.inBossRestArea === undefined) {
        hero.inBossRestArea = false;
      }
      if (!hero.pantheon) {
        hero.pantheon = {};
      }
      if (!hero.bestiary) {
        hero.bestiary = {};
      }
      if (!hero.loreChapters) {
        hero.loreChapters = {};
      }

      // COLOQUE ESTAS TRÊS LINHAS AQUI PARA SALVAR OS PERSONAGENS ANTIGOS:
      if (hero.lastBonfireLevel === undefined) {
        hero.lastBonfireLevel = hero.dungeonLevel || 1;
      }
      if (hero.floorExploration === undefined) {
        hero.floorExploration = 0;
      }
      if (hero.floorProgress === undefined) {
        hero.floorProgress = 0;
      }
      // Migração única de reequilíbrio v2 para equipamentos existentes no save
      if (!hero.rebalanceV2Applied) {
        rebalanceHeroGearV2(hero);
      }
      // Migração única de pontos de atributo justos (3 pontos por nível, sem bônus inicial inflado)
      if (!hero.statPointsRebalanceV1) {
        rebalanceHeroStatPointsV1(hero);
      }
      // Empilha automaticamente poções/consumíveis duplicados já existentes no inventário
      normalizeConsumableStacks(hero);
      // Garante que todos os skills da classe existam (retrocompatibilidade)
      const className = hero.class === "Bárbaro" ? "Barbaro" : hero.class;
      if (className && MASTER_SKILLS_DATA[className]) {
        MASTER_SKILLS_DATA[className].forEach((s) => {
          if (hero.skills[s.id] === undefined) {
            hero.skills[s.id] = 0;
          }
        });
      }
    }
  });
  if (typeof loadUnlockedFusions === "function") {
    appState.slots.forEach((h) => {
      if (h) loadUnlockedFusions(h);
    });
  }
  generateGlobalMarket(); // Inicializa o mercado global ao carregar
  renderAllEngines();

  if (getActiveHero()) {
    setTimeout(() => navigate(MV_TAB_FICHA), 50);
  } else {
    window.location.href = "MenuPrincipal.html";
  }
}

function rebalanceSingleItemV2(item, floor) {
  if (!item || typeof item !== "object") return false;
  const t = item.type || "";
  if (
    !["arma", "capacete", "armadura", "luvas", "botas", "escudo", "anel", "colar"].includes(t)
  ) {
    return false;
  }
  if (String(item.id || "").startsWith("ee_")) return false; // Preserva Easter Eggs

  const multMap =
    typeof window !== "undefined" && window.RARITY_POWER_MULTS
      ? window.RARITY_POWER_MULTS
      : { Normal: 1.0, Comum: 1.0, Incomum: 1.2, Magico: 1.2, Raro: 1.45, Epico: 1.75, Lendario: 2.2, Mitico: 2.85 };

  const mult = multMap[item.rarity] || 1.0;
  const temperMult = 1 + (item.temperLevel || 0) * 0.16;
  const newBase = Math.floor(Math.max(1, floor) * 4.5 + 8);
  const newPower = Math.max(5, Math.floor(newBase * mult * temperMult));

  // Só reduz/ajusta itens que estão acima da nova curva (mantém armas iniciais simples intactas)
  const curRaw = item.power || item.damage || item.defense || 0;
  if (curRaw <= newPower && t !== "anel" && t !== "colar") {
    return false;
  }

  item.power = newPower;
  if (t === "arma") {
    item.damage = newPower;
    item.defense = 0;
  } else if (t === "anel") {
    item.damage = Math.max(3, Math.floor(newPower * 0.22));
    item.defense = 0;
  } else if (t === "colar") {
    item.damage = 0;
    item.defense = Math.max(3, Math.floor(newPower * 0.22));
    item.hpBonus = Math.max(8, Math.floor(newPower * 0.85));
    item.mpBonus = Math.max(5, Math.floor(newPower * 0.45));
  } else {
    item.defense = newPower;
    item.damage = 0;
  }
  return true;
}

function rebalanceHeroStatPointsV1(hero) {
  if (!hero || !hero.attributes) return;
  const tpl =
    typeof createFreshHero === "function"
      ? createFreshHero(
          hero.name || "Herói",
          hero.class || "Guerreiro",
          hero.race || "Humano",
          hero.profession || "Nenhuma",
        )
      : null;
  const sumAttrs = (obj) =>
    Object.values(obj || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);

  const baseSum = tpl && tpl.attributes ? sumAttrs(tpl.attributes) : 67;
  const currentSum = sumAttrs(hero.attributes);
  const spent = Math.max(0, currentSum - baseSum);
  const fairEarned = Math.max(0, ((hero.level || 1) - 1) * 3);
  const fairRemaining = Math.max(0, fairEarned - spent);

  if ((hero.statPoints || 0) > fairRemaining) {
    hero.statPoints = fairRemaining;
  }
  hero.statPointsRebalanceV1 = true;
  if (typeof commitStorage === "function") commitStorage();
}

function rebalanceHeroGearV2(hero) {
  if (!hero) return;
  const floor = Math.max(1, hero.dungeonLevel || 1);
  let adjusted = 0;

  if (hero.equipment && typeof hero.equipment === "object") {
    Object.values(hero.equipment).forEach((item) => {
      if (rebalanceSingleItemV2(item, floor)) adjusted++;
    });
  }
  if (Array.isArray(hero.inventory)) {
    hero.inventory.forEach((item) => {
      if (rebalanceSingleItemV2(item, floor)) adjusted++;
    });
  }

  hero.rebalanceV2Applied = true;
  if (typeof commitStorage === "function") commitStorage();
  if (adjusted > 0 && typeof triggerToast === "function") {
    setTimeout(() => {
      triggerToast(
        `Equilíbrio v2 aplicado: ${adjusted} equipamento(s) recalibrado(s) para a nova curva do Santuário.`,
      );
    }, 600);
  }
}

// =========================================================================
//  CÁLCULO MATEMÁTICO REAL DO ENGINE RPG
// =========================================================================
function _getItemScore(item) {
  if (!item) return 0;
  return (item.damage || 0) + (item.defense || 0) + Math.floor((item.hpBonus || 0) * 0.35) + Math.floor((item.mpBonus || 0) * 0.35) + (item.damage || item.defense ? 0 : Math.floor((item.power || 0) * 0.25));
}

function _getCompareSlotKey(hero, itemType) {
  const eq = (hero && hero.equipment) || {};
  if (itemType === "anel") {
    if (!eq.anel1) return "anel1";
    if (!eq.anel2) return "anel2";
    return _getItemScore(eq.anel1) <= _getItemScore(eq.anel2) ? "anel1" : "anel2";
  }
  if (itemType === "colar") {
    if (!eq.colar1) return "colar1";
    if (!eq.colar2) return "colar2";
    return _getItemScore(eq.colar1) <= _getItemScore(eq.colar2) ? "colar1" : "colar2";
  }
  return itemType;
}

function _resolveSlotContribution(slotKey, item) {
  const isRing = slotKey.startsWith("anel") || item.type === "anel";
  const isNeck = slotKey.startsWith("colar") || item.type === "colar";
  if (isRing) {
    const legacyHybrid = item.damage > 0 && item.defense > 0;
    const rawAtk = legacyHybrid || !item.damage
      ? Math.max(3, Math.floor((item.power || item.damage || 10) * 0.22))
      : item.damage;
    return { atk: rawAtk, def: 0, hp: item.hpBonus || 0, mp: item.mpBonus || 0 };
  }
  if (isNeck) {
    const isLegacyNeck = item.hpBonus == null || (item.damage > 0 && item.defense > 0);
    const basePwr = item.power || item.defense || 10;
    const rawDef = isLegacyNeck || !item.defense
      ? Math.max(3, Math.floor(basePwr * 0.22))
      : item.defense;
    const rawHp = item.hpBonus != null ? item.hpBonus : Math.max(8, Math.floor(basePwr * 0.85));
    const rawMp = item.mpBonus != null ? item.mpBonus : Math.max(5, Math.floor(basePwr * 0.45));
    return { atk: 0, def: rawDef, hp: rawHp, mp: rawMp };
  }
  if (slotKey === "arma" || item.type === "arma") {
    return { atk: item.damage || item.power || 0, def: 0, hp: item.hpBonus || 0, mp: item.mpBonus || 0 };
  }
  return { atk: 0, def: item.defense || item.power || 0, hp: item.hpBonus || 0, mp: item.mpBonus || 0 };
}

const PCT_PASSIVE_TYPES = new Set([
  "critChance",
  "critDamage",
  "lifeSteal",
  "ignoreDef",
  "reflectDmg",
  "damageReduction",
  "magicResist",
  "defMult",
  "evasion",
  "staggerBonus",
  "executeDmg",
  "bossDmg",
  "skillPowerBonus",
  "bleedChance",
  "poisonChance",
  "freezeChance",
  "shockChance",
  "statusResist",
  "dotResist",
  "hpMult",
  "hpRegenPct",
  "atkMult",
  "manaCostReduction",
  "manaRegenPct",
  "healBonus",
  "atbSpeed",
  "goldFind",
  "xpBonus",
  "durabilitySave",
  "thorns",
]);

const LEGACY_PASSIVE_ALIASES = {
  dodge: "evasion",
  dmgRed: "damageReduction",
  physicalResist: "damageReduction",
  blockChance: "damageReduction",
  fireResist: "magicResist",
  fireDamage: "skillPowerBonus",
  lifesteal: "lifeSteal",
};

function _applyItemPassiveEntry(passives, p) {
  if (!p || !p.type) return;
  const resolvedType = LEGACY_PASSIVE_ALIASES[p.type] || p.type;
  if (passives[resolvedType] !== undefined) {
    let val = Number(p.value) || 0;
    if (PCT_PASSIVE_TYPES.has(resolvedType) && val > 1) {
      val = val / 100;
      p.value = val;
    }
    passives[resolvedType] += val;
  }
}

function _applyRuneEffect(passives, effect) {
  if (!effect || typeof effect !== "object") return;
  Object.entries(effect).forEach(([k, v]) => {
    if (k === "burn" && v && typeof v === "object") {
      passives.burnPower += Number(v.power) || 0;
      passives.burnDuration = Math.max(passives.burnDuration, Number(v.duration) || 3);
      return;
    }
    const resolvedKey = LEGACY_PASSIVE_ALIASES[k] || k;
    if (passives[resolvedKey] !== undefined) {
      passives[resolvedKey] += Number(v) || 0;
    }
  });
}

function _calcEquipStats(hero, passives) {
  let gearAtk = 0;
  let gearDef = 0;
  let gearHp = 0;
  let gearMp = 0;
  const setCounts = {};

  Object.entries(hero.equipment || {}).forEach(([slotKey, item]) => {
    if (!item) {
      return;
    }
    if (item.set) {
      setCounts[item.set] = (setCounts[item.set] || 0) + 1;
    }

    const contrib = _resolveSlotContribution(slotKey, item);
    const dmgPenalty = item.durability === 0 ? 0.65 : 1; // Item Danificado (-35%) em vez de ser deletado!
    let itemAtk = Math.floor(contrib.atk * dmgPenalty);
    let itemDef = Math.floor(contrib.def * dmgPenalty);

    if (typeof HeroTraits !== "undefined") {
      const mods = HeroTraits.getEquipStatsMod(hero, item, itemAtk, itemDef);
      itemAtk = mods.atk;
      itemDef = mods.def;
    }

    gearAtk += itemAtk;
    gearDef += itemDef;
    gearHp += contrib.hp;
    gearMp += contrib.mp;

    _applyItemPassiveEntry(passives, item.intrinsic);
    if (Array.isArray(item.bonusPassives)) {
      item.bonusPassives.forEach((bp) => _applyItemPassiveEntry(passives, bp));
    }
    // Suporte retrocompatível a drops fixos antigos que usavam item.passives (array)
    if (Array.isArray(item.passives)) {
      item.passives.forEach((lp) => _applyItemPassiveEntry(passives, lp));
    }

    if (Array.isArray(item.sockets)) {
      item.sockets.forEach((rune) => {
        if (rune && rune.effect) {
          _applyRuneEffect(passives, rune.effect);
        }
      });
    }
  });

  passives.epicPassives = passives.epicPassives || [];
  
  if (typeof window !== "undefined") {
     const allSets = [];
     if (window.BOSS_SETS) allSets.push(...Object.values(window.BOSS_SETS));
     if (window.ELITE_SETS) allSets.push(...Object.values(window.ELITE_SETS));

     Object.keys(setCounts).forEach(setName => {
        const count = setCounts[setName];
        const setDef = allSets.find(s => s.setName === setName);
        if (setDef) {
           setDef.passives.forEach(p => {
              if (count >= p.req) {
                 if (p.type.startsWith("epic_")) {
                    if (!passives.epicPassives.includes(p.type)) {
                        passives.epicPassives.push(p.type);
                    }
                 } else {
                    if (passives[p.type] === undefined) passives[p.type] = 0;
                    passives[p.type] += p.value;
                 }
              }
           });
        }
     });
  }

  return { gearAtk, gearDef, gearHp, gearMp };
}

function _calcCompanionStats(hero, passives, gearAtk, gearDef) {
  const out = {
    gearAtk,
    gearDef,
    compAtkMult: 0,
    compDefMult: 0,
    compHpMult: 0,
    compMpMult: 0,
  };
  const equippedComps = (hero.companions || []).filter((c) => c.equipped);
  equippedComps.forEach((comp) => {
    const cp = COMPANION_PASSIVES.find((p) => p.id === comp.passiveId);
    if (!cp || !cp.buff) return;
    const bondLvl = Math.min(10, Math.max(1, Number(comp.affinity) || 1));
    const gearTier = Math.min(5, Math.max(0, Number(comp.gearTier) || 0));
    const scale = 1 + (bondLvl - 1) * 0.05 + gearTier * 0.15;
    if (gearTier > 0) {
      out.compAtkMult += gearTier * 0.02;
      out.compDefMult += gearTier * 0.02;
    }
    const b = cp.buff;

    if (b.critChance) passives.critChance += b.critChance * scale;
    if (b.dmgMult) out.compAtkMult += b.dmgMult * scale;
    if (b.defMult) {
      out.compDefMult += b.defMult * scale;
      passives.defMult += b.defMult * scale;
    }
    if (b.dodgeMult) passives.evasion += b.dodgeMult * scale;
    if (b.hpMult) out.compHpMult += b.hpMult * scale;
    if (b.critDmgMult) passives.critDamage += b.critDmgMult * scale;
    if (b.lifesteal) passives.lifeSteal += b.lifesteal * scale;
    if (b.allStatsMult) {
      const allV = b.allStatsMult * scale;
      out.compHpMult += allV;
      out.compMpMult += allV;
      out.compAtkMult += allV;
      out.compDefMult += allV;
    }
  });

  // Sinergia de Bando (2 aliados na Linha de Frente)
  if (equippedComps.length >= 2) {
    out.compAtkMult += 0.05;
    out.compDefMult += 0.05;
  }

  return out;
}

function _applyPatronPact(patronId, p, passives) {
  if (patronId === "god_war") {
    passives.critDamage += 0.1;
    passives.ignoreDef += 0.06;
  } else if (patronId === "god_shield") {
    passives.damageReduction += 0.08;
    p.pantheonMaxHp += 40;
  } else if (patronId === "god_vampire") {
    passives.lifeSteal += 0.06;
  } else if (patronId === "god_eye") {
    passives.evasion += 0.08;
    passives.critChance += 0.05;
  } else if (patronId === "god_greed") {
    p.pantheonGoldFind += 0.25;
  } else if (patronId === "god_arcane") {
    passives.magicResist += 0.12;
    passives.healPower += 0.15;
  }
}

function _calcPantheonAscensionMult(totalDevotion) {
  if (totalDevotion >= 45) return 0.2;
  if (totalDevotion >= 30) return 0.15;
  if (totalDevotion >= 15) return 0.1;
  if (totalDevotion >= 5) return 0.05;
  return 0;
}

function _calcPantheonStats(hero, passives) {
  const p = {
    pantheonDmgMult: 0,
    pantheonDefMult: 0,
    pantheonHpMult: 0,
    pantheonMaxHp: 0,
    pantheonMaxMp: 0,
    pantheonGoldFind: 0,
  };
  if (hero.pantheon) {
    if (hero.pantheon.god_war) {
      p.pantheonDmgMult = hero.pantheon.god_war * 0.02;
    }
    if (hero.pantheon.god_shield) {
      p.pantheonDefMult = hero.pantheon.god_shield * 0.03;
    }
    if (hero.pantheon.god_vampire) {
      passives.lifeSteal += hero.pantheon.god_vampire * 0.03;
    }
    if (hero.pantheon.god_eye) {
      passives.critChance += hero.pantheon.god_eye * 0.01;
    }
    if (hero.pantheon.god_greed) {
      p.pantheonGoldFind = hero.pantheon.god_greed * 0.05;
    }
    if (hero.pantheon.god_arcane) {
      p.pantheonMaxMp = hero.pantheon.god_arcane * 15;
    }

    const totalDevotion = Object.values(hero.pantheon).reduce(
      (sum, lvl) => sum + (Number(lvl) || 0),
      0,
    );
    const ascMult = _calcPantheonAscensionMult(totalDevotion);
    if (ascMult > 0) {
      p.pantheonDmgMult += ascMult;
      p.pantheonDefMult += ascMult;
      p.pantheonHpMult += ascMult;
    }

    if (hero.pantheonPatron && (hero.pantheon[hero.pantheonPatron] || 0) >= 1) {
      _applyPatronPact(hero.pantheonPatron, p, passives);
    }
  }
  return p;
}

function _calcRelicStats(hero, passives) {
  const r = { relicHp: 0, relicMp: 0, relicAtk: 0, relicDef: 0, extraPotionSlots: 0 };
  (hero.inventory || []).forEach((item) => {
    if (item && item.type === "relic" && item.relicBonus) {
      const rb = item.relicBonus;
      if (rb.hp) r.relicHp += rb.hp;
      if (rb.mp) r.relicMp += rb.mp;
      if (rb.atk) r.relicAtk += rb.atk;
      if (rb.def) r.relicDef += rb.def;
      if (rb.extraPotionSlots) r.extraPotionSlots += rb.extraPotionSlots;
      if (passives && rb.passives && typeof rb.passives === "object") {
        Object.entries(rb.passives).forEach(([k, v]) => {
          if (passives[k] !== undefined) {
            passives[k] += Number(v) || 0;
          }
        });
      }
    }
  });
  return r;
}

const LORE_CHAPTER_SEALS = {
  catacumbas: {
    name: "Selo do Ossuário",
    summary: "+5% Chance Crítica · +10% Dano Crítico",
  },
  pantano: {
    name: "Selo do Antídoto Ancestral",
    summary: "-25% dano de Veneno/Sangramento · +10% Curas & Poções",
  },
  magma: {
    name: "Selo da Bigorna Viva",
    summary: "+8% Poder de Combate · -20% desgaste de durabilidade",
  },
  cristal: {
    name: "Selo da Lucidez Eterna",
    summary: "+12% Mana Máxima · +8% Poder das Habilidades · +3% Mana/turno",
  },
};

function computeLoreSealBonuses(hero) {
  const res = {
    critChance: 0,
    critDamage: 0,
    dotResist: 0,
    healBonus: 0,
    atkMult: 0,
    durabilitySave: 0,
    mpMult: 0,
    skillPowerBonus: 0,
    manaRegenPct: 0,
    activeSeals: [],
  };
  const chs = hero && hero.loreChapters;
  if (!chs || typeof chs !== "object") return res;

  const isDone = (key) => {
    const ch = chs[key];
    if (!ch) return false;
    return Boolean(ch.completed) || (Array.isArray(ch.fragments) && ch.fragments.length >= 3);
  };

  if (isDone("catacumbas")) {
    res.critChance += 0.05;
    res.critDamage += 0.1;
    res.activeSeals.push({ key: "catacumbas", ...LORE_CHAPTER_SEALS.catacumbas });
  }
  if (isDone("pantano")) {
    res.dotResist += 0.25;
    res.healBonus += 0.1;
    res.activeSeals.push({ key: "pantano", ...LORE_CHAPTER_SEALS.pantano });
  }
  if (isDone("magma")) {
    res.atkMult += 0.08;
    res.durabilitySave += 0.2;
    res.activeSeals.push({ key: "magma", ...LORE_CHAPTER_SEALS.magma });
  }
  if (isDone("cristal")) {
    res.mpMult += 0.12;
    res.skillPowerBonus += 0.08;
    res.manaRegenPct += 0.03;
    res.activeSeals.push({ key: "cristal", ...LORE_CHAPTER_SEALS.cristal });
  }
  return res;
}

window.computeLoreSealBonuses = computeLoreSealBonuses;

function computeLiveStats() {
  const hero = getActiveHero();
  if (!hero) {
    return null;
  }

  const passives = {
    critChance: 0.05,
    critDamage: 1.5,
    lifeSteal: 0,
    ignoreDef: 0,
    reflectDmg: 0,
    damageReduction: 0,
    magicResist: 0,
    defMult: 0,
    hpMult: 0,
    atkMult: 0,
    bestiaryDmg: 0,
    poisonChance: 0,
    bleedChance: 0,
    shockChance: 0,
    evasion: 0,
    staggerBonus: 0,
    executeDmg: 0,
    bossDmg: 0,
    skillPowerBonus: 0,
    freezeChance: 0,
    burnPower: 0,
    burnDuration: 0,
    statusResist: 0,
    dotResist: 0,
    healPower: 1.0,
    healBonus: 0,
    hpRegenPct: 0,
    maxStaminaBonus: 0,
    staminaRegen: 0,
    manaCostReduction: 0,
    manaRegenPct: 0,
    durabilitySave: 0,
    atbSpeed: 0,
    goldFind: 0,
    xpBonus: 0,
    thorns: 0,
  };

  const equipStats = _calcEquipStats(hero, passives);
  const compStats = _calcCompanionStats(
    hero,
    passives,
    equipStats.gearAtk,
    equipStats.gearDef,
  );
  const pStats = _calcPantheonStats(hero, passives);
  const rStats = _calcRelicStats(hero, passives);

  // === INNATE CLASS PASSIVES ===
  const lvlScale = Math.floor((hero.level || 1) / 3);
  if (hero.class === "Guerreiro") {
    passives.damageReduction += 0.05 + (lvlScale * 0.01); // Postura de Ferro: 5% DR + 1% a cada 3 nvs
  } else if (hero.class === "Ranger") {
    passives.evasion += 0.10 + (lvlScale * 0.01); // Passos Leves: +10% Evasão + 1% a cada 3 nvs
  } else if (hero.class === "Arcanista") {
    passives.ignoreDef += 0.15 + (lvlScale * 0.015); // Sobrecarga Arcana: 15% Armor Pen + 1.5% a cada 3 nvs
  } else if (["Necromante"].includes(hero.class)) {
    passives.lifeSteal += 0.10 + (lvlScale * 0.01); // Devorador de Vida: 10% Lifesteal + 1% a cada 3 nvs
  } else if (hero.class === "Paladino") {
    passives.statusResist += 0.10 + (lvlScale * 0.02); // Pureza: 10% Resistência a Status + 2% a cada 3 nvs
    passives.healPower += (lvlScale * 0.02); // Amplifica a cura
  }
  
  let barbDmgMult = 1;
  if (["Bárbaro", "Barbaro"].includes(hero.class)) {
    // Fúria Cega: +1% Crítico e +1% Dano a cada 5% de HP perdido
    let maxHp = Math.floor(hero.attributes.constituicao * 15 + 50 + rStats.relicHp);
    let missingHpPercent = 1 - (hero.currentHp / maxHp);
    if (missingHpPercent < 0) missingHpPercent = 0;
    
    let bonusStacks = Math.floor(missingHpPercent / 0.05); // a cada 5%
    passives.critChance += bonusStacks * 0.01;
    barbDmgMult = 1 + (bonusStacks * 0.01);
  }

  let rawAttackScaling = 0;
  const cls = hero.class;
  const levelMult = 1 + Math.log2(hero.level || 1) * 0.3; // Escala logarítmica suave
  
  if (["Guerreiro"].includes(cls)) {
    rawAttackScaling = (hero.attributes.forca * 1.2) * levelMult;
  } else if (["Bárbaro", "Barbaro"].includes(cls)) {
    rawAttackScaling = (hero.attributes.forca * 1.2) * levelMult * barbDmgMult;
  } else if (["Arcanista", "Necromante"].includes(cls)) {
    rawAttackScaling = (hero.attributes.inteligencia * 1.2) * levelMult;
  } else if (["Ranger"].includes(cls)) {
    rawAttackScaling = (hero.attributes.agilidade * 1.2) * levelMult;
  } else if (["Paladino"].includes(cls)) {
    rawAttackScaling = (hero.attributes.sabedoria * 1.2) * levelMult;
  } else {
    rawAttackScaling = (hero.attributes.sabedoria * 1.2) * levelMult;
  }

  let necroSacrificeAtk = 0;
  let necroSacrificeMp = 0;
  let necroSacrificeDef = 0;

  if (cls === "Necromante" && hero.necromancyBook) {
     if (hero.necromancyBook.guerreiro === 2) necroSacrificeAtk = 15;
     if (hero.necromancyBook.mago === 2) necroSacrificeMp = 30;
     if (hero.necromancyBook.guardiao === 2) necroSacrificeDef = 20;
  }

  let finalDef = (hero.attributes.constituicao * 0.5 +
    compStats.gearDef +
    rStats.relicDef +
    necroSacrificeDef) *
    (1 + pStats.pantheonDefMult);

  if (typeof HeroTraits !== "undefined") {
    finalDef = HeroTraits.getDefenseMod(hero, finalDef);
    // Convertendo Evasão (0-100) para multiplicador 0-1
    let traitEv = HeroTraits.getEvasionMod(hero, passives.evasion * 100);
    passives.evasion = traitEv / 100;
  }

  // === GUILD UPGRADES ===
  let guildHpBonus = 0;
  let guildMpBonus = 0;
  let guildStaminaBonus = 0;
  let guildAtkMult = 0;
  if (hero.guildUpgrades) {
    if (hero.guildUpgrades.includes("g_upg_tenda")) guildHpBonus += 25;
    if (hero.guildUpgrades.includes("g_upg_forja")) guildStaminaBonus += 10;
    if (hero.guildUpgrades.includes("g_upg_mapa")) passives.critDamage += 0.05;
    if (hero.guildUpgrades.includes("g_upg_bando")) guildAtkMult += 0.08;
    if (hero.guildUpgrades.includes("g_upg_santuario")) {
      guildHpBonus += 15;
      guildMpBonus += 15;
    }
    if (hero.guildUpgrades.includes("g_upg_cofre")) {
      passives.staggerBonus += 0.15;
      guildStaminaBonus += 20;
    }
    if (hero.guildUpgrades.includes("g_upg_trono")) {
      passives.hpMult += 0.1;
      passives.atkMult += 0.1;
      passives.defMult += 0.1;
    }
  }

  // === ESTRUTURAS PERMANENTES DO ACAMPAMENTO ===
  const cs = hero.campStructures || {};
  const campHpBonus = (cs.tenda_medica || 0) * 35;
  const campMpBonus = (cs.altar_meditacao || 0) * 25;
  const campStaminaBonus = (cs.fogueira || 0) * 12;
  const campAtkBonus = (cs.arena_treino || 0) * 5;
  const campDefBonus = (cs.palicada || 0) * 6;
  if (cs.palicada) passives.damageReduction += (cs.palicada || 0) * 0.03;
  if (cs.altar_meditacao) passives.ignoreDef += (cs.altar_meditacao || 0) * 0.04;

  // === ELIXIR ALQUÍMICO, BANQUETE DA TAVERNA & BUFF DE CAMPO ATIVOS ===
  let elixirAtkMult = 0;
  let elixirDefMult = 0;
  if (hero.activeElixir && hero.activeElixir.combatsLeft > 0) {
    const elx = hero.activeElixir;
    if (elx.stat === "atkMult") elixirAtkMult += elx.value || 0;
    else if (elx.stat === "defMult") elixirDefMult += elx.value || 0;
    else if (elx.stat === "allMult") {
      elixirAtkMult += elx.value || 0;
      elixirDefMult += elx.value || 0;
    } else if (elx.stat === "poisonCrit") {
      passives.critChance += elx.value || 0;
      passives.poisonChance += elx.poisonValue || 0;
    }
  }

  let campAtkMult = 0;
  let campDefMult = 0;
  if (hero.campBuff && hero.campBuff.combatsLeft > 0) {
    const cb = hero.campBuff;
    if (cb.stat === "atkMult") campAtkMult += cb.value || 0;
    else if (cb.stat === "defMult") campDefMult += cb.value || 0;
    else if (cb.stat === "atkCrit") {
      campAtkMult += cb.value || 0;
      passives.critChance += cb.critValue || 0;
    }
  }

  let tavernHpMult = 0;
  let tavernMpMult = 0;
  if (hero.tavernBuff && hero.tavernBuff.combatsLeft > 0) {
    const tb = hero.tavernBuff;
    if (tb.stat === "hpMult") tavernHpMult += tb.value || 0;
    else if (tb.stat === "manaResist") {
      tavernMpMult += tb.value || 0;
      passives.statusResist += tb.resistValue || 0;
    } else if (tb.stat === "critInspire") {
      passives.critChance += tb.value || 0;
      passives.critDamage += tb.critDmgValue || 0;
    }
  }

  // === RENOME DO NEPHALEM (BÔNUS PERMANENTES DE CONQUISTAS) ===
  let renownHpMpMult = 0;
  let renownAtkDefMult = 0;
  if (
    typeof window !== "undefined" &&
    window.AchievementsEngine &&
    typeof window.AchievementsEngine.getRenownBonuses === "function"
  ) {
    const ren = window.AchievementsEngine.getRenownBonuses(hero);
    if (ren) {
      renownHpMpMult = ren.hpMpMult || 0;
      renownAtkDefMult = ren.atkDefMult || 0;
      passives.critChance += ren.critChance || 0;
      passives.critDamage += ren.critDamage || 0;
    }
  }

  // === SELOS ANCESTRAIS DAS MEMÓRIAS (CAPÍTULOS 3/3 COMPLETOS) ===
  const loreSeals = computeLoreSealBonuses(hero);
  passives.critChance += loreSeals.critChance;
  passives.critDamage += loreSeals.critDamage;
  passives.dotResist = (passives.dotResist || 0) + loreSeals.dotResist;
  passives.healBonus = (passives.healBonus || 0) + loreSeals.healBonus;
  passives.durabilitySave = (passives.durabilitySave || 0) + loreSeals.durabilitySave;
  passives.skillPowerBonus = (passives.skillPowerBonus || 0) + loreSeals.skillPowerBonus;
  passives.manaRegenPct = (passives.manaRegenPct || 0) + loreSeals.manaRegenPct;
  passives.activeLoreSeals = loreSeals.activeSeals;

  // === CAPS DE EQUILÍBRIO AAA (evita imortalidade ou stunlock infinito) ===
  passives.critChance = Math.min(0.85, Math.max(0, passives.critChance));
  passives.ignoreDef = Math.min(0.75, Math.max(0, passives.ignoreDef));
  passives.lifeSteal = Math.min(0.35, Math.max(0, passives.lifeSteal));
  passives.evasion = Math.min(0.45, Math.max(0, passives.evasion));
  passives.damageReduction = Math.min(0.55, Math.max(0, passives.damageReduction));
  passives.magicResist = Math.min(0.55, Math.max(0, passives.magicResist));
  passives.statusResist = Math.min(0.75, Math.max(0, passives.statusResist));
  passives.dotResist = Math.min(0.75, Math.max(0, passives.dotResist));
  passives.manaCostReduction = Math.min(0.5, Math.max(0, passives.manaCostReduction));
  passives.manaRegenPct = Math.min(0.25, Math.max(0, passives.manaRegenPct));
  passives.hpRegenPct = Math.min(0.15, Math.max(0, passives.hpRegenPct));
  passives.atbSpeed = Math.min(0.55, Math.max(0, passives.atbSpeed));
  passives.poisonChance = Math.min(0.65, Math.max(0, passives.poisonChance));
  passives.bleedChance = Math.min(0.65, Math.max(0, passives.bleedChance));
  passives.shockChance = Math.min(0.65, Math.max(0, passives.shockChance));
  passives.freezeChance = Math.min(0.35, Math.max(0, passives.freezeChance));

  // Evita contagem dupla de defMult entre passives.defMult (que inclui compDefMult) e compStats.compDefMult
  const gearOnlyDefMult = Math.max(0, (passives.defMult || 0) - (compStats.compDefMult || 0));

  return {
    maxHp: Math.floor(
      (hero.attributes.constituicao * 15 +
        50 +
        rStats.relicHp +
        (equipStats.gearHp || 0) +
        guildHpBonus +
        campHpBonus +
        pStats.pantheonMaxHp) *
        (1 +
          (passives.hpMult || 0) +
          tavernHpMult +
          pStats.pantheonHpMult +
          renownHpMpMult +
          (compStats.compHpMult || 0)),
    ),
    maxMp: Math.floor(
      (hero.attributes.inteligencia * 10 +
        20 +
        pStats.pantheonMaxMp +
        rStats.relicMp +
        (equipStats.gearMp || 0) +
        necroSacrificeMp +
        campMpBonus +
        guildMpBonus) *
        (1 + tavernMpMult + renownHpMpMult + loreSeals.mpMult + (compStats.compMpMult || 0)),
    ),
    maxStamina: Math.floor(
      100 +
        hero.attributes.constituicao * 3 +
        guildStaminaBonus +
        campStaminaBonus +
        (passives.maxStaminaBonus || 0),
    ),
    attack: Math.floor(
      (rawAttackScaling + compStats.gearAtk + rStats.relicAtk + necroSacrificeAtk + campAtkBonus) *
        (1 +
          (passives.atkMult || 0) +
          pStats.pantheonDmgMult +
          elixirAtkMult +
          campAtkMult +
          renownAtkDefMult +
          guildAtkMult +
          loreSeals.atkMult +
          (compStats.compAtkMult || 0)),
    ),
    defense: Math.floor(
      (finalDef + campDefBonus) *
        (1 +
          gearOnlyDefMult +
          elixirDefMult +
          campDefMult +
          renownAtkDefMult +
          (compStats.compDefMult || 0)),
    ),
    goldFind: pStats.pantheonGoldFind + (passives.goldFind || 0),
    maxPotionsPerCombat: 2 + (rStats.extraPotionSlots || 0),
    passives: passives,
  };
}


function applyDamageToHero(dmg, type = "physical") {
  const hero = getActiveHero();
  const calc = computeLiveStats();
  let finalDmg = dmg;

  // Redução Proporcional pela Defesa (Padrão AAA)
  // Fórmula: Dano = Dano * (Constante / (Constante + Defesa))
  // Retornos decrescentes: previne imunidade e previne hit-kill absurdo.
  const defenseConstant = 100;
  finalDmg = Math.max(
    1,
    Math.floor(finalDmg * (defenseConstant / (defenseConstant + calc.defense))),
  );

  // Passivas de Defesa
  if (type === "physical") {
    finalDmg = Math.floor(finalDmg * (1 - calc.passives.damageReduction));
  } else {
    finalDmg = Math.floor(finalDmg * (1 - calc.passives.magicResist));
  }

  // Reflexão
  if (calc.passives.reflectDmg > 0) {
    const reflected = Math.floor(finalDmg * calc.passives.reflectDmg);
    if (activeCombatInstance) {
      activeCombatInstance.hp -= reflected;
      appendTerminalLog(
        `🔄 Reflexão punitiva devolveu ${reflected} de dano!`,
        "status",
      );
    }
    triggerToast(`🔄 Reflexão: ${reflected} dano!`);
  }

  // Aplica dano final
  hero.currentHp = Math.max(0, hero.currentHp - finalDmg);
}

// =========================================================================
//  FEEDBACKS, TRANSIÇÕES E JUICE UI GLOBAIS
// =========================================================================
function triggerToast(msg, type) {
  const carrier = document.getElementById("toast-carrier");
  const box = document.createElement("div");
  box.className = "toast-box";
  box.innerHTML = msg;
  carrier.appendChild(box);
  setTimeout(() => {
    box.remove();
  }, 3500);
}

window.writeAutoDiary = async function (payload, type = "auto") {
  const hero = getActiveHero();
  if (!hero) {
    return;
  }
  if (!Array.isArray(hero.diaryEntries)) {
    hero.diaryEntries = [];
  }

  const isObject = typeof payload === "object" && payload !== null;
  const isAI = Boolean(isObject && payload.useAI && typeof window.fetchDynamicDiaryEntry === "function");
  const baseText = isObject ? payload.baseText : String(payload || "");
  const eventType = isObject ? payload.eventType || "milestone" : "milestone";

  let category = (isObject && payload.category) || "milestone";
  let title = (isObject && payload.title) || "Marco da Jornada";
  if (eventType === "boss_kill") {
    category = "combat";
    title = `Queda de ${payload.enemyName || "um Guardião"}`;
  } else if (eventType === "death") {
    category = "combat";
    title = "Ecos da Queda";
  } else if (eventType === "pantheon_patron") {
    category = "milestone";
    title = `Pacto com ${payload.patronName || "os Esquecidos"}`;
  } else if (eventType === "ally_recruited") {
    category = "milestone";
    title = `Aliança: ${payload.allyName || "Novo Renegado"}`;
  } else if (eventType === "level_up") {
    category = "milestone";
    title = `Ascensão ao Nível ${hero.level || 1}`;
  }

  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const date = new Date();
  const dateString = `${date.getDate().toString().padStart(2, "0")}/${(date.getMonth() + 1).toString().padStart(2, "0")} · ${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;

  const entryObj = {
    id,
    title,
    text: baseText || "Um novo capítulo se grava nas cinzas do Santuário.",
    category,
    type,
    date: dateString,
    floor: hero.dungeonLevel || 1,
    level: hero.level || 1,
    pinned: false,
    source: "auto",
  };

  hero.diaryEntries.push(entryObj);
  commitStorage();

  if (typeof triggerToast === "function") {
    triggerToast("Nova página selada no seu Diário de Campanha.");
  }
  if (!isAI && typeof appendTerminalLog === "function") {
    appendTerminalLog("📜 [DIÁRIO] " + entryObj.text, "reward");
  }

  if (window.renderDiaryFeed) {
    window.renderDiaryFeed();
  }

  if (isAI) {
    try {
      const res = await window.fetchDynamicDiaryEntry({
        ...payload,
        heroName: hero.name,
        heroClass: hero.class,
        level: hero.level,
        dungeonLevel: hero.dungeonLevel,
      });
      const aiText = typeof res === "string" ? res : res && res.text ? res.text : "";
      const entry = hero.diaryEntries.find((e) => e.id === id);
      if (entry && aiText) {
        entry.text = aiText;
        entry.source = res && res.source ? res.source : "ollama";
        commitStorage();
        if (typeof appendTerminalLog === "function") {
          appendTerminalLog("📜 [DIÁRIO] " + aiText, "reward");
        }
        if (window.renderDiaryFeed) window.renderDiaryFeed();
      }
    } catch (e) {
      console.warn("Falha ao enriquecer entrada do diário via Ollama:", e);
    }
  }
};

// ====================== TOOLTIP FLUTUANTE DETALHADO ======================

function showItemTooltip(item, e) {
  const tooltip = document.getElementById("item-tooltip");
  if (!item) {
    return;
  }

  const hero = getActiveHero();
  const isAlreadyEquipped =
    hero && hero.equipment ? Object.values(hero.equipment).includes(item) : false;
  const cmpKey = _getCompareSlotKey(hero, item.type);
  const eq = !isAlreadyEquipped && hero && hero.equipment ? hero.equipment[cmpKey] : null;
  const itemContrib = _resolveSlotContribution(cmpKey, item);
  const eqContrib = eq ? _resolveSlotContribution(cmpKey, eq) : { atk: 0, def: 0, hp: 0, mp: 0 };

  let html = `
        <div class="tooltip-rarity rare-${item.rarity}">${item.rarity}${isAlreadyEquipped ? " • EQUIPADO" : ""}</div>
        <strong style="font-size:1.15rem; color:var(--gold-glowing);">${item.name}${isConsumableItem(item) ? ` <span style="color:#fde68a;font-size:0.95rem;">(x${Math.max(1, Number(item.qty) || 1)})</span>` : ""}</strong><br>
        <small style="color:var(--text-muted);">${item.type.toUpperCase()}</small>
    `;

  function getDiffHtml(val, eqVal) {
    if (isAlreadyEquipped) {
      return "";
    }
    if (!eqVal) {
      return `<span style="color:#10b981; font-size:0.8rem; margin-left:5px;">(▲ +${val})</span>`;
    }
    const diff = val - eqVal;
    if (diff > 0) {
      return `<span style="color:#10b981; font-size:0.8rem; margin-left:5px;">(▲ +${diff})</span>`;
    }
    if (diff < 0) {
      return `<span style="color:#ef4444; font-size:0.8rem; margin-left:5px;">(▼ ${diff})</span>`;
    }
    return `<span style="color:#9ca3af; font-size:0.8rem; margin-left:5px;">(=)</span>`;
  }

  if (itemContrib.atk > 0) {
    html +=
      `<br><span style="color:#f87171;">Dano: +${itemContrib.atk}</span>` +
      getDiffHtml(itemContrib.atk, eqContrib.atk);
  }
  if (itemContrib.def > 0) {
    html +=
      `<br><span style="color:#60a5fa;">Defesa: +${itemContrib.def}</span>` +
      getDiffHtml(itemContrib.def, eqContrib.def);
  }
  if (itemContrib.hp > 0) {
    html +=
      `<br><span style="color:#34d399;">Vida Máxima: +${itemContrib.hp}</span>` +
      getDiffHtml(itemContrib.hp, eqContrib.hp);
  }
  if (itemContrib.mp > 0) {
    html +=
      `<br><span style="color:#c084fc;">Mana Máxima: +${itemContrib.mp}</span>` +
      getDiffHtml(itemContrib.mp, eqContrib.mp);
  }
  if (item.durability) {
    html +=
      `<br><span style="color:#fcd34d;">Durabilidade: ${item.durability}</span>` +
      getDiffHtml(item.durability, eq?.durability || 0);
  }

  if (item.intrinsic) {
    html += `<div style="margin:10px 0 4px; padding:8px; background:rgba(0,0,0,0.4); border-left:3px solid #a7f3d0;">
            ✨ <strong>${item.intrinsic.label}</strong>
        </div>`;
  }
  if (Array.isArray(item.bonusPassives) && item.bonusPassives.length > 0) {
    item.bonusPassives.forEach((bp) => {
      html += `<div style="margin:4px 0; padding:6px 8px; background:rgba(0,0,0,0.35); border-left:3px solid #c084fc; font-size:0.85rem;">
            ✦ <strong>${bp.label}</strong>
        </div>`;
    });
  }
  if (Array.isArray(item.passives) && item.passives.length > 0) {
    item.passives.forEach((lp) => {
      html += `<div style="margin:4px 0; padding:6px 8px; background:rgba(0,0,0,0.35); border-left:3px solid #fbbf24; font-size:0.85rem;">
            ✦ <strong>${lp.label || lp.type}</strong>
        </div>`;
    });
  }
  if (Array.isArray(item.sockets) && item.sockets.length > 0) {
    const filledRunes = item.sockets.filter(Boolean);
    const emptyCount = item.sockets.length - filledRunes.length;
    html += `<div style="margin:6px 0; padding:6px 8px; background:rgba(15,10,4,0.6); border-left:3px solid #fde047; font-size:0.82rem;">`;
    filledRunes.forEach((r) => {
      html += `<div style="color:#fde047;">⚡ <strong>${r.name}</strong>${r.desc ? ` — <span style="color:#d6d0c4;">${r.desc}</span>` : ""}</div>`;
    });
    if (emptyCount > 0) {
      html += `<div style="color:#94a3b8;font-style:italic;">◌ ${emptyCount} socket(s) vazio(s)</div>`;
    }
    html += `</div>`;
  }

  html += `<div style="margin-top:12px; font-size:0.85rem; color:var(--text-muted); line-height:1.4;">
        "${item.desc || "Um artefato ancestral do Santuário."}"
    </div>`;

  hideAllTooltips();
  tooltip.innerHTML = html;
  tooltip.classList.add("show");
  positionTooltip(tooltip, e, 340, 260);
}

function hideItemTooltip() {
  const tooltip = document.getElementById("item-tooltip");
  tooltip.classList.remove("show");
}

const STATUS_EFFECTS_DB = {
  burn: {
    name: "Queimadura",
    svg: "/assets/images/icons/status/burn.svg",
    desc: "Chamas consomem a carne, causando dano de fogo contínuo a cada turno.",
    color: "#fb923c",
    glow: "rgba(249, 115, 22, 0.65)",
    isBuff: false,
  },
  poison: {
    name: "Veneno",
    svg: "/assets/images/icons/status/poison.svg",
    desc: "Toxina corrosiva que drena vitalidade continuamente a cada turno.",
    color: "#34d399",
    glow: "rgba(16, 185, 129, 0.65)",
    isBuff: false,
  },
  bleed: {
    name: "Sangramento",
    svg: "/assets/images/icons/status/bleed.svg",
    desc: "Ferida profunda aberta. Perde sangue continuamente e pode reagir com Gelo (Necrose).",
    color: "#f87171",
    glow: "rgba(220, 38, 38, 0.72)",
    isBuff: false,
  },
  freeze: {
    name: "Congelamento",
    svg: "/assets/images/icons/status/freeze.svg",
    desc: "Cristais de gelo imobilizam o alvo, impedindo sua ação.",
    color: "#7dd3fc",
    glow: "rgba(56, 189, 248, 0.65)",
    isBuff: false,
  },
  stun: {
    name: "Atordoamento",
    svg: "/assets/images/icons/status/stun.svg",
    desc: "Choque violento que neutraliza o alvo e faz perder o turno.",
    color: "#fde047",
    glow: "rgba(245, 158, 11, 0.7)",
    isBuff: false,
  },
  blind: {
    name: "Cegueira",
    svg: "/assets/images/icons/status/blind.svg",
    desc: "Sombras cobrem a visão, reduzindo drasticamente a precisão dos ataques.",
    color: "#cbd5e1",
    glow: "rgba(148, 163, 184, 0.55)",
    isBuff: false,
  },
  necrosis: {
    name: "Necrose Profunda",
    svg: "/assets/images/icons/status/necrosis.svg",
    desc: "Reação sombria que apodrece o alvo e derrete severamente sua defesa.",
    color: "#c084fc",
    glow: "rgba(168, 85, 247, 0.75)",
    isBuff: false,
  },
  armor_break: {
    name: "Armadura Quebrada",
    svg: "/assets/images/icons/status/armor_break.svg",
    desc: "Defesa estilhaçada: o alvo sofre dano ampliado de ataques recebidos.",
    color: "#f59e0b",
    glow: "rgba(217, 119, 6, 0.68)",
    isBuff: false,
  },
  weakness: {
    name: "Fraqueza",
    svg: "/assets/images/icons/status/weakness.svg",
    desc: "Força drenada, reduzindo o poder ofensivo do alvo.",
    color: "#f59e0b",
    glow: "rgba(217, 119, 6, 0.6)",
    isBuff: false,
  },
  curse: {
    name: "Maldição",
    svg: "/assets/images/icons/status/curse.svg",
    desc: "Selo profano que enfraquece a alma e amplifica aflições.",
    color: "#c084fc",
    glow: "rgba(168, 85, 247, 0.72)",
    isBuff: false,
  },
  buff_atk: {
    name: "Fúria de Combate",
    svg: "/assets/images/icons/status/buff_atk.svg",
    desc: "Poder ofensivo amplificado nos golpes.",
    color: "#fbbf24",
    glow: "rgba(251, 191, 36, 0.68)",
    isBuff: true,
  },
  buff_def: {
    name: "Égide Protetora",
    svg: "/assets/images/icons/status/buff_def.svg",
    desc: "Postura fortificada que reduz o dano recebido.",
    color: "#60a5fa",
    glow: "rgba(59, 130, 246, 0.68)",
    isBuff: true,
  },
  regen: {
    name: "Regeneração",
    svg: "/assets/images/icons/status/regen.svg",
    desc: "Vitalidade renovada: recupera HP continuamente a cada turno.",
    color: "#4ade80",
    glow: "rgba(34, 197, 94, 0.7)",
    isBuff: true,
  },
  lifesteal: {
    name: "Sede de Sangue",
    svg: "/assets/images/icons/status/lifesteal.svg",
    desc: "Parte do dano infligido drena vitalidade e cura o portador.",
    color: "#fb7185",
    glow: "rgba(244, 63, 94, 0.7)",
    isBuff: true,
  },
  reflect: {
    name: "Aura de Espinhos",
    svg: "/assets/images/icons/shield.svg",
    desc: "Pontas místicas devolvem parte do dano recebido de volta ao agressor.",
    color: "#fbbf24",
    glow: "rgba(251, 191, 36, 0.8)",
    isBuff: true,
  },
};

function normalizeStatusKey(rawType) {
  if (!rawType) return "curse";
  const key = String(rawType).trim();
  if (key === "armorBreak" || key === "armor_break") return "armor_break";
  if (STATUS_EFFECTS_DB[key]) return key;
  const lower = key.toLowerCase();
  if (lower === "armorbreak") return "armor_break";
  return lower;
}

function getStatusMeta(rawType) {
  const key = normalizeStatusKey(rawType);
  return (
    STATUS_EFFECTS_DB[key] || {
      name: String(rawType || "Efeito").replace(/_/g, " ").toUpperCase(),
      svg: "/assets/images/icons/skull.svg",
      desc: "Efeito ativo durante o combate.",
      color: "#d4d4d8",
      glow: "rgba(212, 212, 216, 0.45)",
      isBuff: false,
    }
  );
}

function buildStatusMedallionHtml(st, compact = false) {
  if (!st || !st.type) return "";
  const cssKey = normalizeStatusKey(st.type);
  const meta = getStatusMeta(st.type);
  const dur = Math.max(1, Number(st.duration) || 1);
  const pwr = Number(st.power) || 0;
  const safeType = String(st.type).replace(/'/g, "");
  const classes = [
    "status-badge",
    `status-${cssKey}`,
    meta.isBuff ? "status-is-buff" : "status-is-debuff",
    compact ? "status-medallion-sm" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return `<span class="${classes}" data-status="${cssKey}" onmouseenter="showStatusTooltip('${safeType}', ${dur}, event, ${pwr})" onmouseleave="hideStatusTooltip()"><span class="status-icon-mask" style="--status-icon: url('${meta.svg}');"></span><span class="status-turns">${dur}t</span></span>`;
}

if (typeof window !== "undefined") {
  window.STATUS_EFFECTS_DB = STATUS_EFFECTS_DB;
  window.buildStatusMedallionHtml = buildStatusMedallionHtml;
  window.getStatusMeta = getStatusMeta;
}
function positionTooltip(t, e, w = 360, h = 240) {
  if (!t) return;
  t.style.position = "fixed";
  t.style.maxHeight = "calc(100vh - 24px)";
  t.style.overflowY = "auto";
  t.style.pointerEvents = "none";

  const rect = t.getBoundingClientRect();
  const tipW = rect.width > 20 ? rect.width : w;
  const tipH = rect.height > 20 ? rect.height : h;
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 720;
  const margin = 12;

  const cx = e && typeof e.clientX === "number" ? e.clientX : vw / 2;
  const cy = e && typeof e.clientY === "number" ? e.clientY : vh / 2;

  // Horizontal: prefere direita do cursor; se não couber, joga para a esquerda
  let x = cx + 18;
  if (x + tipW > vw - margin) {
    x = cx - tipW - 18;
  }
  x = Math.max(margin, Math.min(vw - tipW - margin, x));

  // Vertical: prefere abaixo/alinhado ao cursor; se estourar embaixo, sobe acima do cursor e clampa na viewport
  let y = cy + 12;
  if (y + tipH > vh - margin) {
    const aboveY = cy - tipH - 12;
    y = aboveY >= margin ? aboveY : vh - tipH - margin;
  }
  y = Math.max(margin, Math.min(vh - tipH - margin, y));

  t.style.left = `${Math.round(x)}px`;
  t.style.top = `${Math.round(y)}px`;
}
function hideAllTooltips() {
  document
    .querySelectorAll(".tooltip")
    .forEach((t) => t.classList.remove("show"));
}
if (typeof window !== "undefined" && !window.__SANCTUARY_TOOLTIP_GUARD__) {
  window.__SANCTUARY_TOOLTIP_GUARD__ = true;
  window.hideAllTooltips = hideAllTooltips;
  document.addEventListener("mousedown", () => hideAllTooltips(), true);
  document.addEventListener("dragstart", () => hideAllTooltips(), true);
  window.addEventListener("scroll", () => hideAllTooltips(), true);
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") hideAllTooltips();
  });
}
function getEffectDescription(e) {
  if (!e) {
    return "Sem efeito especial.";
  }
  const t = e.type;
  if (t === "ignoreDef") {
    return `Ignora <strong>${Math.round(e.value * 100)}%</strong> da defesa.`;
  }
  if (t === "burn") {
    return `Queimadura: <strong>${Math.round(e.ratio * 100)}%</strong> dano/turno por <strong>${e.duration}</strong>t.`;
  }
  if (t === "poison") {
    return `Veneno: <strong>${e.power}</strong> dano/turno por <strong>${e.duration}</strong>t.`;
  }
  if (t === "freeze") {
    return `<strong>${Math.round(e.chance * 100)}%</strong> chance congelar.`;
  }
  if (t === "stun") {
    return `<strong>${Math.round(e.chance * 100)}%</strong> chance atordoar.`;
  }
  if (t === "lifeSteal") {
    return `Converte <strong>${Math.round(e.value * 100)}%</strong> dano em cura.`;
  }
  if (t === "buff_def") {
    return `Defesa +<strong>${e.value}</strong>.`;
  }
  if (t === "heal") {
    return `Cura escala x<strong>${e.ratio}</strong>.`;
  }
  return "Efeito aplicado.";
}
function showSkillTooltip(s, e, r = 0) {
  hideAllTooltips();
  const t = document.getElementById("skill-tooltip");
  const activeHero = typeof getActiveHero === "function" ? getActiveHero() : null;
  const costText =
    typeof getGrimoireSkillCostLabel === "function"
      ? getGrimoireSkillCostLabel(activeHero ? activeHero.class : "", s)
      : `${s.cost} MP`;
  let h = `<div class="skill-tooltip-header"><div><div class="tooltip-title" style="color:#d8b4fe;">${s.name}</div><div style="font-size:0.8rem;color:#c084fc;">Rank ${r}/5</div></div><div class="skill-tooltip-cost">Custo: ${costText}</div></div><div style="color:#a7f3d0;margin:6px 0;">Tipo: <strong>${s.type.toUpperCase()}</strong></div><div style="color:#fbbf24;margin:6px 0;">Atributo Escala: <strong>${s.stats.toUpperCase()}</strong></div><div style="color:#fca5a5;margin:6px 0;">Escalador: <strong>x${s.ratio}</strong></div>`;
  if (s.effect) {
    h += `<div class="skill-tooltip-effect"><strong>⚡Efeito Adicional:</strong><br/>${getEffectDescription(s.effect)}</div>`;
  }
  if (s.reqStat) {
    h += `<div class="skill-tooltip-passive" style="color:#ef4444; margin:6px 0;"><strong>⚔️ Requisito P/ Uso:</strong><br/>${s.reqStat.id.toUpperCase()} >= ${s.reqStat.value}</div>`;
  }
  h += `<div class="skill-tooltip-passive"><strong>✨ Passiva Rank 5:</strong><br/>${s.passives}</div><div style="margin-top:10px;font-size:0.8rem;color:var(--text-muted);">${s.desc}</div>`;
  t.innerHTML = h;
  t.classList.add("show");
  positionTooltip(t, e, 380, 380);
}
function hideSkillTooltip() {
  document.getElementById("skill-tooltip").classList.remove("show");
}
function showStatusTooltip(sType, dur, e, pwr = null) {
  hideAllTooltips();
  const t = document.getElementById("status-tooltip");
  const inf = getStatusMeta(sType);
  const tagClass = inf.isBuff ? "buff" : "debuff";
  const tagLabel = inf.isBuff ? "BUFF" : "DEBUFF";
  let h = `
    <div class="status-tooltip-header">
      <div class="status-tooltip-medallion" style="--st-color:${inf.color};--st-glow:${inf.glow};">
        <span class="status-icon-mask" style="--status-icon: url('${inf.svg}'); --st-color:${inf.color}; --st-glow:${inf.glow};"></span>
      </div>
      <div>
        <div class="tooltip-title" style="color:${inf.color};margin-bottom:2px;">
          ${inf.name}
          <span class="status-tooltip-tag ${tagClass}">${tagLabel}</span>
        </div>
        <div style="color:var(--text-muted);font-size:0.82rem;">Duração restante: <strong style="color:#fef3c7;">${dur} turno(s)</strong></div>
      </div>
    </div>
    <div class="status-tooltip-effect" style="border-left-color:${inf.color};">${inf.desc}</div>`;
  if (pwr !== null && Number(pwr) > 0) {
    h += `<div style="color:#fbbf24;font-size:0.85rem;margin-top:8px;">Potência: <strong>${pwr}</strong></div>`;
  }
  t.innerHTML = h;
  t.classList.add("show");
  positionTooltip(t, e, 330, 210);
}
function hideStatusTooltip() {
  document.getElementById("status-tooltip").classList.remove("show");
}
function showCompanionTooltip(comp, pass, e) {
  hideAllTooltips();
  const t = document.getElementById("companion-tooltip");
  let h = `<div class="tooltip-title"style="color:var(--gold-glowing);">${comp.name}</div><div style="color:var(--text-muted);font-size:0.85rem;margin-bottom:10px;">${comp.desc}</div><div class="companion-tooltip-stat"><span>Lealdade:</span><span style="color:#6ee7b7;font-weight:bold;">💚${comp.affinity}</span></div>`;
  if (pass) {
    h += `<div class="companion-tooltip-passive"><strong>🔮Passiva:</strong><br/>${pass.desc}</div>`;
  }
  h += `<div style="margin-top:8px;font-size:0.8rem;color:var(--text-muted);">Status:${comp.equipped ? "⚔️Equipado" : "⏸️Inativo"}</div>`;
  t.innerHTML = h;
  t.classList.add("show");
  positionTooltip(t, e, 340, 280);
}
function hideCompanionTooltip() {
  document.getElementById("companion-tooltip").classList.remove("show");
}
function showMaterialTooltip(mat, qty, e) {
  hideAllTooltips();
  const t = document.getElementById("material-tooltip");
  const iconHtml = mat.icon
    ? `<img src="${mat.icon}" width="32" height="32" style="object-fit:contain;filter:drop-shadow(0 0 6px ${mat.color});flex-shrink:0;" alt="">`
    : "";
  const h = `<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">${iconHtml}<div class="tooltip-title" style="color:${mat.color};margin:0;">${mat.name}</div></div><div class="material-tooltip-info"><div class="material-tooltip-stat">Em Estoque: <strong style="color:${mat.color};">${qty}</strong></div></div><div style="font-size:0.78rem;color:var(--text-muted);margin-top:8px;">Usado em Forja, Alquimia, Picareta e Contratos.</div>`;
  t.innerHTML = h;
  t.classList.add("show");
  positionTooltip(t, e, 300, 190);
}
function hideMaterialTooltip() {
  document.getElementById("material-tooltip").classList.remove("show");
}
function showButtonTooltip(ttl, desc, e) {
  hideAllTooltips();
  const t = document.getElementById("button-tooltip");
  const h = `<div class="tooltip-title"style="color:#fca5a5;">${ttl}</div><div class="button-tooltip-desc">${desc}</div>`;
  t.innerHTML = h;
  t.classList.add("show");
  positionTooltip(t, e, 300, 150);
}
function hideButtonTooltip() {
  document.getElementById("button-tooltip").classList.remove("show");
}

function triggerScreenShake(intensity = "light") {
  if (window.JuiceEngine) {
    window.JuiceEngine.shake(intensity);
  } else {
    const el = document.getElementById("viewports-wrapper");
    if (!el) return;
    el.classList.remove(MV_CLASS_APPLY_SHAKE);
    void el.offsetWidth;
    el.classList.add(MV_CLASS_APPLY_SHAKE);
  }
}

const FLOATER_STYLE_MAP = {
  heal: { prefix: "+", sfx: "heal_skill" },
  mana: { prefix: "+", sfx: "potion_mp" },
  damage: { prefix: "-", color: "#f87171", sfx: "hit" },
  glancing: { prefix: "-", sfx: "hit_blunt" },
  crit: { prefix: "CRÍTICO -", suffix: "!", sfx: "crit" },
  parry: { prefix: "", sfx: "parry" },
  dodge: { prefix: "", sfx: "dodge" },
  block: { prefix: "", sfx: "parry" },
  thorns: { prefix: "", sfx: "thorns" },
  stagger: { prefix: "", sfx: "stagger_break" },
};

function generateFloatingText(amount, type = "damage", target = "center", sfxOverride = null) {
  const floater = document.createElement("div");
  floater.className = `dmg-floater type-${type}`;

  const styleCfg = FLOATER_STYLE_MAP[type] || { prefix: "" };
  if (styleCfg.color) floater.style.color = styleCfg.color;
  const sfxKey = sfxOverride === false ? null : (sfxOverride || styleCfg.sfx);
  if (sfxKey && window.AudioEngine) window.AudioEngine.play(sfxKey);

  floater.innerText = `${styleCfg.prefix}${amount}${styleCfg.suffix || ""}`;

  const anchor = window.JuiceEngine
    ? window.JuiceEngine.getAnchorCenter(target)
    : { x: window.innerWidth / 2, y: window.innerHeight * 0.42 };

  const spreadX = (Math.random() - 0.5) * 76;
  const spreadY = (Math.random() - 0.5) * 34 - 28;
  floater.style.left = `${(anchor.x + spreadX).toFixed(1)}px`;
  floater.style.top = `${(anchor.y + spreadY).toFixed(1)}px`;

  const xEnd = (Math.random() - 0.5) * 58;
  const yEnd = type === "crit" ? -110 : -82 - Math.random() * 24;
  floater.style.setProperty("--x-end", `${xEnd.toFixed(1)}px`);
  floater.style.setProperty("--y-end", `${yEnd.toFixed(1)}px`);

  document.body.appendChild(floater);
  setTimeout(() => floater.remove(), 1160);
}

function appendTerminalLog(text, classType = "normal") {
  // Still write to terminal in case it's ever re-enabled
  const box = document.getElementById("combat-terminal-logs");
  if (box) {
    let col = "#fff";
    if (classType === "combat") col = "var(--red-blood)";
    if (classType === "reward") col = "var(--gold-glowing)";
    if (classType === "system") col = "var(--mana-blue)";
    if (classType === "status") col = "var(--rank-max)";
    box.innerHTML += `<div style="color:${col}; margin-bottom: 5px;">▶ ${text}</div>`;
    box.scrollTop = box.scrollHeight;
  }

  // === FLOATING NOTIFICATION (Crônica Lateral) ===
  const container = document.getElementById("floating-log-container");
  if (!container) return;

  let color = "#e4e4e7";
  let accent = "#a1a1aa";
  let logTypeClass = "log-type-default";

  if (classType === "danger" || classType === "warning") {
    color = "#fecaca";
    accent = "#ef4444";
    logTypeClass = "log-type-danger";
  } else if (classType === "combat") {
    color = "#fca5a5";
    accent = "#dc2626";
    logTypeClass = "log-type-combat";
  } else if (classType === "reward") {
    color = "#fde68a";
    accent = "#fbbf24";
    logTypeClass = "log-type-reward";
  } else if (classType === "system") {
    color = "#bfdbfe";
    accent = "#3b82f6";
    logTypeClass = "log-type-system";
  } else if (classType === "status") {
    color = "#fed7aa";
    accent = "#f97316";
    logTypeClass = "log-type-status";
  }

  const entry = document.createElement("div");
  entry.className = `floating-log-entry ${logTypeClass}`;
  entry.style.color = color;
  entry.style.setProperty("--log-accent", accent);
  // eslint-disable-next-line no-misleading-character-class
  entry.textContent = text.replace(/[▶►⚔️🛡️⚡🔨✨💀☠️🩸⬅️⬆️➡️]/gu, "").trim();
  container.appendChild(entry);

  // Limit to 4 visible notifications on the side chronicle
  while (container.children.length > 4) {
    container.removeChild(container.firstChild);
  }

  // Auto-remove after animation ends
  setTimeout(() => {
    if (entry.parentNode) entry.parentNode.removeChild(entry);
  }, 4300);
}

// === WEAPON ATTACK VISUAL FX ===
const WEAPON_FX_MAP = {
  Guerreiro: { img: "assets/animations/sword_slash.jpg", anim: "anim-slash" },
  Bárbaro:   { img: "assets/animations/axe_slash.jpg",   anim: "anim-slash" },
  Barbaro:   { img: "assets/animations/axe_slash.jpg",   anim: "anim-slash" },
  Paladino:  { img: "assets/animations/sword_slash.jpg", anim: "anim-slash" },
  Ranger:    { img: "assets/animations/arrow_shot.jpg",  anim: "anim-arrow" },
  Arcanista: { img: "assets/animations/magic_blast.jpg", anim: "anim-magic" },
  Necromante:{ img: "assets/animations/magic_blast.jpg", anim: "anim-magic" },
};

function playWeaponSlashFX(skillObj = null, isCrit = false) {
  const hero = typeof getActiveHero === "function" ? getActiveHero() : null;
  const heroClass = hero ? hero.class : "Guerreiro";
  const enemyImg = document.getElementById("enemy-display-image");
  if (!enemyImg || enemyImg.style.display === "none") return;

  // Determina o estilo do golpe pelo efeito/tipo da skill ou classe
  let slashStyle = "physical";
  if (skillObj && skillObj.effect && skillObj.effect.type) {
    const et = skillObj.effect.type;
    if (et === "burn") slashStyle = "fire";
    else if (et === "freeze") slashStyle = "ice";
    else if (et === "poison") slashStyle = "poison";
    else if (et === "lifeSteal" || et === "curse") slashStyle = "shadow";
  } else if (heroClass === "Ranger") {
    slashStyle = "arrow";
  } else if (heroClass === "Arcanista") {
    slashStyle = "arcane";
  } else if (heroClass === "Necromante") {
    slashStyle = "shadow";
  } else if (heroClass === "Paladino") {
    slashStyle = "holy";
  }

  if (window.JuiceEngine) {
    window.JuiceEngine.spawnCombatSlash(enemyImg, slashStyle, isCrit);
    window.JuiceEngine.pulseElement(
      enemyImg,
      isCrit ? "enemy-recoil-heavy" : "enemy-recoil",
      isCrit ? 400 : 320,
    );
    const heroCard = document.getElementById("player-avatar-combat");
    if (heroCard) {
      window.JuiceEngine.pulseElement(heroCard, "hero-lunge", 260);
    }
  }
}
window.playWeaponSlashFX = playWeaponSlashFX;

const NAV_CATEGORIES = {
  jornada: [
    { id: MV_TAB_DUNGEON, label: "Masmorra [M]" },
    { id: "tab-quests", label: "Caçadas [Q]" },
    { id: "tab-mina", label: "Mina Abissal" },
  ],
  nephalem: [
    { id: MV_TAB_FICHA, label: "Ficha & Baú [I]" },
    { id: MV_TAB_SKILLS, label: "Grimório [K]" },
    { id: "tab-companheiros", label: "Aliados [C]" },
  ],
  refugio: [
    { id: "tab-acampamento", label: "Acampamento" },
    { id: "tab-taverna", label: "A Taverna" },
    { id: "tab-forge", label: "Forja & Loja [F]" },
    { id: "tab-alquimia", label: "Alquimia Maldita [A]" },
    { id: "tab-panteao", label: "O Panteão" },
  ],
  registros: [
    { id: MV_TAB_CONQUISTAS, label: "Conquistas" },
  ],
};

window.switchNavCategory = function (catName) {
  document
    .querySelectorAll(".nav-main-item")
    .forEach((el) => el.classList.remove("active"));
  const catEl = document.getElementById("nav-cat-" + catName);
  if (catEl) {
    catEl.classList.add("active");
  }

  const subContainer = document.getElementById("nav-sub");
  if (!subContainer) {
    return;
  }

  subContainer.innerHTML = "";
  const tabs = NAV_CATEGORIES[catName];
  if (!tabs) {
    return;
  }

  tabs.forEach((tab) => {
    const labelStr = window.t ? window.t('sidebar.' + tab.id) : tab.label;
    subContainer.innerHTML += `<li class="nav-sub-item" id="btn-${tab.id}" onclick="navigate('${tab.id}')">${labelStr}</li>`;
  });

  navigate(tabs[0].id);
};
window.playScreenTransition = function (callback) {
  document.body.classList.add("screen-transitioning");
  setTimeout(() => {
    if (callback) callback();
    setTimeout(() => {
      document.body.classList.remove("screen-transitioning");
    }, 150);
  }, 150);
};

window.navigate = function (tabId, skipCategorySwitch = false) {
  _doNavigate(tabId, skipCategorySwitch);
};

function _doNavigate(tabId, skipCategorySwitch) {
  const comboEl = document.getElementById("combo-counter");
  if (comboEl && tabId !== "tab-dungeon") {
    comboEl.classList.remove("visible");
  }
  if (!skipCategorySwitch) {
    // Find which category this tab belongs to
    let parentCat = null;
    for (const [catName, tabs] of Object.entries(NAV_CATEGORIES)) {
      if (tabs.some((t) => t.id === tabId)) {
        parentCat = catName;
        break;
      }
    }

    // If we found a category, we need to ensure its sub-tabs are rendered
    // But we don't want switchNavCategory to auto-navigate to [0] and override our tabId.
    if (parentCat) {
      document
        .querySelectorAll(".nav-main-item")
        .forEach((el) => el.classList.remove("active"));
      const catEl = document.getElementById("nav-cat-" + parentCat);
      if (catEl) {
        catEl.classList.add("active");
      }

      const subContainer = document.getElementById("nav-sub");
      if (subContainer) {
        subContainer.innerHTML = "";
        NAV_CATEGORIES[parentCat].forEach((tab) => {
          subContainer.innerHTML += `<li class="nav-sub-item" id="btn-${tab.id}" onclick="navigate('${tab.id}', true)">${tab.label}</li>`;
        });
      }
    }
  }

  document
    .querySelectorAll(".viewport-content")
    .forEach((el) => el.classList.add("hidden"));
  document
    .querySelectorAll(".nav-sub-item")
    .forEach((el) => el.classList.remove("active"));

  const target = document.getElementById(tabId);
  if (target) {
    target.classList.remove("hidden");
  }

  const subBtn = document.getElementById("btn-" + tabId);
  if (subBtn) {
    subBtn.classList.add("active");
  }

  // Toggle Grimoire Canvas
  if (tabId === MV_TAB_SKILLS && window.startGrimoireCanvas) {
    window.startGrimoireCanvas();
  } else if (window.stopGrimoireCanvas) {
    window.stopGrimoireCanvas();
  }

  // Handle Background Music switching (contextual por combate / bioma / hub)
  if (window.MusicManager && typeof window.MusicManager.syncContext === "function") {
    window.MusicManager.syncContext({ tabId });
  }

  renderAllEngines();
}

function renderAllEngines() {
  if (typeof hideAllTooltips === "function") hideAllTooltips();
  window.hero = getActiveHero();
  const hero = getActiveHero();
  const hud = document.getElementById("persistent-hud");
  const nav = document.getElementById("game-navigation");

  if (window.TavernEngine) window.TavernEngine.renderList();

  if (hero) {
    if (typeof hero.xp !== "number" || isNaN(hero.xp) || hero.xp === null)
      hero.xp = 0;
    if (
      typeof hero.maxXp !== "number" ||
      isNaN(hero.maxXp) ||
      hero.maxXp <= 100
    ) {
      // Calculate maxXp based on level (120 * 1.65^level-1)
      let calculatedMax = 120;
      let lvl = parseInt(hero.level) || 1;
      for (let i = 1; i < lvl; i++) {
        calculatedMax = Math.floor(calculatedMax * 1.65);
      }
      hero.maxXp = calculatedMax;
    }
  }

  if (typeof checkAndRenderGodModeSeal === "function") {
    checkAndRenderGodModeSeal(hero);
  }

  if (!hero) {
    hud.style.display = "none";
    nav.style.display = "none";

    renderSavesTab();
    return;
  }

  hud.style.display = "flex";
  nav.style.display = "flex"; // Usar flex para triptych-left

  const calc = computeLiveStats();

  // Limites rígidos para Vitalidade e Barra HUD Superior
  if (hero.currentHp > calc.maxHp) {
    hero.currentHp = calc.maxHp;
  }
  if (hero.currentMana > calc.maxMp) {
    hero.currentMana = calc.maxMp;
  }
  if (hero.stamina > calc.maxStamina) {
    hero.stamina = calc.maxStamina;
  }

  document.getElementById("hud-char-name").innerText = hero.name;
  if (window.AchievementsEngine && typeof window.AchievementsEngine.syncHudTitle === "function") {
    window.AchievementsEngine.syncHudTitle(hero);
  }
  document.getElementById("hud-char-level").innerText =
    `Nv. ${hero.level} ${hero.class}`;

  // Variáveis Auxiliares (Visuais - Arredondadas)
  const hpText = `${Math.floor(hero.currentHp)}/${calc.maxHp}`;
  const hpPercent = `${(hero.currentHp / calc.maxHp) * 100}%`;
  const mpText = `${Math.floor(hero.currentMana)}/${calc.maxMp}`;
  const mpPercent = `${(hero.currentMana / calc.maxMp) * 100}%`;
  const stText =
    hero.stamina <= 0
      ? `EXAUSTO (${Math.floor(hero.stamina)}/${calc.maxStamina})`
      : `${Math.floor(hero.stamina)}/${calc.maxStamina}`;
  const stPercent = `${(hero.stamina / calc.maxStamina) * 100}%`;
  const stBg =
    hero.stamina <= 0 ? "#ef4444" : "linear-gradient(90deg, #10b981, #059669)";

  let secondaryResVal = 0;
  let secondaryResMax = 100;
  let resLabel = "Fúria";
  let resColor = "#fb923c"; // Orange
  
  if (["Bárbaro", "Barbaro"].includes(hero.class)) {
    secondaryResVal = hero.adrenalina || 0;
    resLabel = "Sangue";
    resColor = "#ef4444"; // Red
  } else if (hero.class === "Paladino") {
    secondaryResVal = hero.fe || 0;
    resLabel = "Fé";
    resColor = "#fde047"; // Yellow
  } else if (hero.class === "Ranger") {
    secondaryResVal = hero.foco !== undefined ? hero.foco : 100;
    resLabel = "Foco";
    resColor = "#86efac"; // Green
  } else if (["Necromante", "Arcanista"].includes(hero.class)) {
    secondaryResVal = hero.almas || 0;
    resLabel = "Almas";
    resColor = "#c084fc"; // Purple
  } else {
    secondaryResVal = hero.furia || 0;
  }

  const fcText = `${Math.floor(secondaryResVal)}/${secondaryResMax}`;
  const fcPercent = `${Math.min(100, Math.max(0, (secondaryResVal / secondaryResMax) * 100))}%`;

  // HUD PERSISTENTE
  document.getElementById("hud-txt-hp").innerText = hpText;
  document.getElementById("hud-fill-hp").style.width = hpPercent;
  document.getElementById("hud-txt-mp").innerText = mpText;
  document.getElementById("hud-fill-mp").style.width = mpPercent;
  document.getElementById("hud-txt-st").innerText = stText;
  document.getElementById("hud-fill-st").style.width = stPercent;
  document.getElementById("hud-fill-st").style.background = stBg;

  const hudFcTxt = document.getElementById("hud-txt-fc");
  if (hudFcTxt) {
    hudFcTxt.innerText = fcText;
    const fillFc = document.getElementById("hud-fill-fc");
    if (fillFc) {
      fillFc.style.width = fcPercent;
      fillFc.style.background = resColor;
    }
    const lblFc = document.getElementById("hud-lbl-fc");
    if (lblFc) {
      lblFc.innerText = resLabel;
      lblFc.style.color = resColor;
    }
  }

  // PAINEL TÁTICO DE COMBATE
  const cTxtHp = document.getElementById("combat-txt-hp");
  if (cTxtHp) {
    cTxtHp.innerText = hpText;
    document.getElementById("combat-fill-hp").style.width = hpPercent;
    document.getElementById("combat-txt-mp").innerText = mpText;
    document.getElementById("combat-fill-mp").style.width = mpPercent;
    document.getElementById("combat-txt-st").innerText = stText;
    document.getElementById("combat-fill-st").style.width = stPercent;
    document.getElementById("combat-fill-st").style.background = stBg;

    const combatFcTxt = document.getElementById("combat-txt-fc");
    if (combatFcTxt) {
      combatFcTxt.innerText = fcText;
      const combatFillFc = document.getElementById("combat-fill-fc");
      if (combatFillFc) {
        combatFillFc.style.width = fcPercent;
        combatFillFc.style.background = resColor;
      }
      const combatLblFc = document.getElementById("combat-lbl-fc");
      if (combatLblFc) {
        let labelText = `🔥 ${resLabel}`;
        if (hero.class === "Necromante" && typeof heroCombatState !== "undefined" && heroCombatState.activeMinions && heroCombatState.activeMinions.length > 0) {
           const minionStr = heroCombatState.activeMinions.map(m => `[${m.icon}${m.hp}]`).join(" ");
           labelText += ` (Tropa: ${minionStr})`;
        }
        combatLblFc.innerText = labelText;
        combatLblFc.style.color = resColor;
      }
    }

    // NOVO: BARRA DE SANIDADE (DARKEST DUNGEON STRESS — MEDIDOR FORJADO)
    let sanityContainer = document.getElementById("combat-sanity-container");
    if (!sanityContainer) {
       sanityContainer = document.createElement("div");
       sanityContainer.id = "combat-sanity-container";
       sanityContainer.style.marginTop = "6px";
       sanityContainer.innerHTML = `
          <div class="df-bar-label-row">
             <span style="color: #c084fc">👁️ Sanidade</span>
             <span class="df-bar-val" id="combat-txt-san">100/100</span>
          </div>
          <div class="df-bar-track df-track-san">
             <div class="df-bar-fill df-fill-san" id="combat-fill-san"></div>
          </div>
       `;
       const parentDash = cTxtHp.parentElement.parentElement;
       if (parentDash) {
          parentDash.appendChild(sanityContainer);
       }
    }
    
    hero.maxSanity = hero.maxSanity || 100;
    if (hero.sanity === undefined) hero.sanity = hero.maxSanity;
    
    const txtSan = document.getElementById("combat-txt-san");
    const fillSan = document.getElementById("combat-fill-san");
    if (txtSan && fillSan) {
      txtSan.innerText = `${Math.floor(hero.sanity)}/${hero.maxSanity}`;
      fillSan.style.width = `${Math.max(0, (hero.sanity / hero.maxSanity) * 100)}%`;
      
      if (hero.sanity < 30) {
        fillSan.style.background = "linear-gradient(180deg, #ef4444 0%, #b91c1c 50%, #5c0a0a 100%)";
        fillSan.style.color = "#f87171";
        txtSan.style.color = "#f87171";
      } else {
        fillSan.style.background = "";
        fillSan.style.color = "";
        txtSan.style.color = "#f4f4f5";
      }
    }
  }

  // === AVATAR DO JOGADOR NO COMBATE ===
  const avatarImg = document.getElementById("player-avatar-combat-img");
  const avatarName = document.getElementById("player-avatar-combat-name");
  if (avatarImg && avatarName) {
    const classToTarot = {
      Guerreiro: "tarot_class_warrior",
      Arcanista: "tarot_class_arcanist",
      Ranger: "tarot_class_ranger",
      Barbaro: "tarot_class_barbarian",
      Paladino: "tarot_class_paladin",
      Necromante: "tarot_class_necromancer",
    };
    const tarotFile = classToTarot[hero.class] || "tarot_class_warrior";
    avatarImg.src = `./assets/tarot/${tarotFile}.webp`;
    avatarImg.style.display = "block";
    avatarName.innerText = hero.name;
  }

  document.getElementById("hud-txt-gold").innerText = (
    hero.gold || 0
  ).toLocaleString("pt-BR");
  document.getElementById("hud-txt-fragments").innerText = (
    hero.inventory || []
  ).filter((i) => i && i.type === "lore_fragment").length;
  document.getElementById("hud-txt-chapters").innerText = Object.values(
    hero.loreChapters || {},
  ).filter((ch) => ch.completed).length;

  // === BARRA DE XP NA HUD ===
  const hudXpFill = document.getElementById("hud-fill-xp");
  const hudXpText = document.getElementById("hud-txt-xp");
  if (hudXpFill && hudXpText) {
    const xpPercent = Math.min(100, (hero.xp / hero.maxXp) * 100);
    hudXpFill.style.width = `${xpPercent}%`;
    hudXpText.innerText = `XP: ${hero.xp}/${hero.maxXp}`;
  }

  // === FEEDBACK VISUAL DE HP/MANA CRÍTICOS ===
  const hpWrap = document.querySelector(
    "#hud-bars-wrap .bar-wrap:nth-child(1)",
  );
  const mpWrap = document.querySelector(
    "#hud-bars-wrap .bar-wrap:nth-child(2)",
  );
  if (hpWrap) {
    hpWrap.classList.toggle("hp-critical", hero.currentHp / calc.maxHp < 0.3);
  }
  if (mpWrap) {
    mpWrap.classList.toggle("mp-critical", hero.currentMana / calc.maxMp < 0.2);
  }

  // === INDICADOR DE BIOMA NO HUD ===
  const biomeBadge = document.getElementById("hud-biome-badge");
  if (biomeBadge) {
    try {
      const biome = getCurrentBiome();
      biomeBadge.innerText = biome.name;
      biomeBadge.style.color = biome.color;
      biomeBadge.style.borderColor = biome.color;
      biomeBadge.style.background = biome.color + "15";

      let bgPath = "/assets/images/biomes/bg_catacumbas.webp";
      const bName = biome.name.toLowerCase();
      if (bName.includes("catacumba"))
        bgPath = "/assets/images/biomes/bg_catacumbas.webp";
      else if (bName.includes("pantano") || bName.includes("pântano"))
        bgPath = "/assets/images/biomes/bg_pantano.webp";
      else if (bName.includes("forja"))
        bgPath = "/assets/images/biomes/bg_forja.webp";
      else if (bName.includes("magma") || bName.includes("vulc"))
        bgPath = "/assets/images/biomes/bg_magma.webp";
      else if (bName.includes("floresta"))
        bgPath = "/assets/images/biomes/bg_floresta.webp";
      else if (bName.includes("cristal"))
        bgPath = "/assets/images/biomes/bg_cristal.webp";
      else if (bName.includes("eclipse"))
        bgPath = "/assets/images/biomes/bg_eclipse.jpg";

      document.body.style.backgroundImage = "none";
      const dungeonTabEl = document.getElementById(MV_TAB_DUNGEON);
      if (dungeonTabEl) {
        dungeonTabEl.style.backgroundImage = `url('${bgPath}')`;
        dungeonTabEl.style.backgroundSize = "cover";
        dungeonTabEl.style.backgroundPosition = "center";
        dungeonTabEl.style.backgroundRepeat = "no-repeat";
        dungeonTabEl.style.backgroundAttachment = "fixed";
      }
    } catch (error_) {
      console.error(error_);
    }
  }

  // Sincroniza trilha sonora com o contexto atual (combate, chefe, bioma ou hub)
  if (window.MusicManager && typeof window.MusicManager.syncContext === "function") {
    window.MusicManager.syncContext();
  }

  // Renderiza Views Especificas Baseadas na aba
  try {
    renderSavesTab();
  } catch (e) {
    console.error("Error in renderSavesTab:", e);
  }
  try {
    renderFichaTab(calc);
  } catch (e) {
    console.error("Error in renderFichaTab:", e);
  }
  try {
    renderGrimorioTab();
  } catch (e) {
    console.error("Error in renderGrimorioTab:", e);
  }
  try {
    renderDungeonTab();
  } catch (e) {
    console.error("Error in renderDungeonTab:", e);
  }
  try {
    renderCompanionsTab();
  } catch (e) {
    console.error("Error in renderCompanionsTab:", e);
  }
  try {
    if (typeof renderMinaTab === "function") renderMinaTab();
  } catch (e) {
    console.error("Error in renderMinaTab:", e);
  }
  try {
    renderForgeAndMarket();
  } catch (e) {
    console.error("Error in renderForgeAndMarket:", e);
  }
  try {
    if (window.AlquimiaEngine && typeof window.AlquimiaEngine.refresh === "function") {
      window.AlquimiaEngine.refresh();
    }
  } catch (e) {
    console.error("Error in AlquimiaEngine.refresh:", e);
  }
  try {
    if (window.CampEngine && typeof window.CampEngine.refresh === "function") {
      window.CampEngine.refresh();
    }
  } catch (e) {
    console.error("Error in CampEngine.refresh:", e);
  }
  try {
    if (typeof renderUpgradeMesh === "function") renderUpgradeMesh();
  } catch (e) {
    console.error("Error in renderUpgradeMesh:", e);
  }
  try {
    if (typeof renderRepairMesh === "function") renderRepairMesh();
  } catch (e) {
    console.error("Error in renderRepairMesh:", e);
  }
  try {
    if (typeof renderQuestsBoard === "function") renderQuestsBoard();
  } catch (e) {
    console.error("Error in renderQuestsBoard:", e);
  }
  try {
    renderPantheonTab();
  } catch (e) {
    console.error("Error in renderPantheonTab:", e);
  }
  try {
    renderBestiaryTab();
  } catch (e) {
    console.error("Error in renderBestiaryTab:", e);
  }
  try {
    renderSavesTab();
  } catch (e) {
    console.error("Error in renderSavesTab:", e);
  }
  
  // ================= i18n GATILHO GLOBAL =================
  if (typeof window.translateDOM === "function") {
    window.translateDOM();
  }
}

// =========================================================================
//  RENDERIZAÇÃO DAS ABAS - FUNÇÕES DE DOM MESHING
// =========================================================================

// 1. GESTÃO DOS AKÁSHICOS (SAVES)
function renderSavesTab() {
  const container = document.getElementById("save-slots-deck");
  if (!container) return;

  if (!window.allHeroesCache) {
    container.innerHTML =
      "<p style='color:var(--text-muted);'>Conectando aos Registros Akáshicos...</p>";
    window.allHeroesCache = "loading";
    if (!window.dbService) {
      window.allHeroesCache = [
        { id: 1, name: "Dev Hero", class: "Guerreiro", level: 1 },
      ];
      renderSavesTab();
      return;
    }
    window.dbService.getHeroes()
      .then((data) => {
        window.allHeroesCache = data;
        renderSavesTab();
      })
      .catch((_err) => {
        window.allHeroesCache = null;
        container.innerHTML =
          "<p style='color:#fca5a5;'>Falha ao conectar com o banco de dados local.</p>";
      });
    return;
  }

  if (window.allHeroesCache === "loading") return;

  container.innerHTML = "";

  try {
    if (!Array.isArray(window.allHeroesCache)) {
      throw new Error("allHeroesCache is not an array: " + typeof window.allHeroesCache);
    }
    
    window.allHeroesCache.forEach((hero) => {
      const isCurrent = window.mysqlHeroId === hero?.id;
      container.innerHTML += `
                      <div class="save-slot-card ${isCurrent ? "active-slot" : ""}">
                          <h4 style="font-family:'UnifrakturCook'; font-size:1.8rem; color:var(--gold-glowing);">${hero?.name || "Desconhecido"}</h4>
                          <p style="font-size:0.9rem; color:var(--text-muted); margin: 15px 0;">
                              O <strong>${hero?.class || "N/A"}</strong> — Nível Espiritual ${hero?.level || 1}
                          </p>
                          ${
                            isCurrent
                              ? `<button class="btn btn-small" disabled style="margin-bottom:10px; filter: grayscale(1);">Consciência Ativa</button>`
                              : `<button class="btn btn-small" onclick="loadMySQLHero(${hero?.id})" style="margin-bottom:10px;">Encarnar Consciência</button>`
                          }
                          <button class="btn btn-secondary btn-small" style="color:#fca5a5" onclick="purgeMySQLHero(${hero?.id})">Deletar Registro</button>
                      </div>
                  `;
    });

    // O botão de Vazio fica no final sempre
    container.innerHTML += `
        <div class="save-slot-card">
            <h4 style="font-family:'UnifrakturCook'; font-size:1.8rem; color:var(--gold-glowing);">Altar Espiritual Vazio</h4>
            <p style="font-size:0.9rem; color:var(--text-muted); margin: 15px 0;">
                Uma alma vaga esperando seu mestre místico.
            </p>
            <button class="btn" onclick="openCreationPanel()">Assumir Controle do Vazio</button>
        </div>
    `;
  } catch (err) {
    console.error("Render Saves Error:", err);
    container.innerHTML = `<p style="color: red;">Erro Crítico ao Renderizar: ${err.message}</p>`;
  }
}
function openCreationPanel(index) {
  window.targetSlotForCreation = index;
  document.getElementById(MV_ID_CREATION).classList.remove("hidden");

  // Puxa os dados do Ritual do Menu Principal
  try {
    const tempHero = localStorage.getItem("Sanctuary_NewHeroTemp");
    if (tempHero) {
      const data = JSON.parse(tempHero);
      if (data.name) {
        document.getElementById(MV_ID_HERO_INPUT).value = data.name;
      }
    }
  } catch (error_) {
    console.error(error_);
  }
}
const ROCK_EASTER_EGGS = [
  {
    trigger: "freddie",
    msg: "🎸 O panteão do rock reconhece seu nome! O show deve continuar...",
    item: {
      id: "ee_freddie",
      name: "Microfone Rainha",
      type: "colar",
      rarity: "Mitico",
      power: 150,
      desc: '"O show deve continuar." Pertenceu a uma lenda da realeza do Rock.',
      durability: 999,
      maxDurability: 999,
      intrinsic: {
        type: "critChance",
        value: 0.15,
        label: "+15% Chance de Crítico",
      },
      bonusPassives: [
        { type: "critDamage", value: 2.0, label: "+200% Dano Crítico" },
      ],
    },
  },
  {
    trigger: "ozzy",
    msg: "🦇 O Príncipe das Trevas abençoa sua jornada maldita.",
    item: {
      id: "ee_ozzy",
      name: "Morcego Decapitado",
      type: "relic",
      rarity: "Lendario",
      desc: '"Deixa um gosto estranho na boca." Herança do Príncipe das Trevas. (Efeito Ativo na Mochila)',
      relicBonus: { lifeSteal: 0.2 },
    },
  },
  {
    trigger: "dio",
    msg: "🤘 Holy Diver! Rock N' Roll nunca morre.",
    item: {
      id: "ee_dio",
      name: "Holy Diver",
      type: "anel",
      rarity: "Mitico",
      power: 250,
      desc: '"Você foi longe demais no mar negro..."',
      durability: 999,
      maxDurability: 999,
      intrinsic: {
        type: "critDamage",
        value: 1.5,
        label: "+150% Dano Crítico",
      },
    },
  },
  {
    trigger: "kurt",
    msg: "🎸 Cheira a espírito Nephalem...",
    item: {
      id: "ee_kurt",
      name: "Guitarra Quebrada",
      type: "arma",
      rarity: "Mitico",
      damage: 300,
      desc: '"Cheira a espírito adolescente." Suja e desbotada.',
      durability: 999,
      maxDurability: 999,
      intrinsic: { type: "dmgMult", value: 0.2, label: "+20% Dano Bruto" },
    },
  },
  {
    trigger: "axl",
    msg: "🌹 Bem-vindo à selva, Nephalem. Vai ser um inferno.",
    item: {
      id: "ee_axl",
      name: "Bandana da Destruição",
      type: "capacete",
      rarity: "Mitico",
      defense: 200,
      desc: "Uma bandana vermelha ensopada de suor e glória.",
      durability: 999,
      maxDurability: 999,
      intrinsic: { type: "lifeSteal", value: 0.1, label: "+10% Roubo de Vida" },
    },
  },
  {
    trigger: "bruce",
    msg: "🗡️ Grite por mim, Santuário! O Medo do Escuro chegou.",
    item: {
      id: "ee_bruce",
      name: "A Dama de Ferro",
      type: "armadura",
      rarity: "Mitico",
      defense: 300,
      desc: "Forjada pelos medos do escuro e sangue de donzelas de ferro.",
      durability: 999,
      maxDurability: 999,
      intrinsic: { type: "defMult", value: 0.3, label: "+30% Defesa Total" },
    },
  },
  {
    trigger: "lemmy",
    msg: "♠️ Você sabe que nasceu pra perder, e o jogo é pra otários.",
    item: {
      id: "ee_lemmy",
      name: "Ás de Espadas",
      type: "relic",
      rarity: "Mitico",
      desc: '"Nascido pra perder, vivendo pra vencer." (Efeito Ativo na Mochila)',
      relicBonus: { critChance: 0.15, critDamage: 1.0 },
    },
  },
];

function confirmCharacterCreation() {
  try {
    const name = document.getElementById(MV_ID_HERO_INPUT).value.trim();
    const cls = document.getElementById("select-hero-class").value;
    if (!name) {
      triggerToast("Um Nephalem verdadeiro exige um nome de glória.");
      return;
    }

    const newHero = createFreshHero(name, cls);

    // === APLICA BÔNUS DO RITUAL ===
    try {
      const tempHero = localStorage.getItem("SANCTUARY_RITUAL_PENDING");
      if (tempHero) {
        const data = JSON.parse(tempHero);
        if (data.name === name) {
          // Confirma que é o personagem do ritual
          // Bônus de Origem
          if (data.origin === "Survivor") {
            newHero.attributes.constituicao += 2;
          }
          if (data.origin === "Betrayed") {
            newHero.attributes.forca += 2;
          }
          if (data.origin === "Pactbound") {
            newHero.attributes.inteligencia += 2;
          }

          // Bônus Final
          if (data.bonus === "Power") {
            newHero.attributes.forca += 1;
            newHero.attributes.inteligencia += 1;
          }
          if (data.bonus === "Redemption") {
            newHero.attributes.sabedoria += 2;
          }
          if (data.bonus === "Oblivion") {
            newHero.gold += 50;
          } // Começa com mais moedas

          localStorage.removeItem("SANCTUARY_RITUAL_PENDING"); // Limpa após o uso
        }
      }
    } catch (error_) {
      console.error(error_);
    }

    // Easter Egg Logic
    const lowerName = name.toLowerCase();
    const nameParts = lowerName.split(" ");
    let eggFound = null;
    
    if (typeof ROCK_EASTER_EGGS !== 'undefined') {
      for (const egg of ROCK_EASTER_EGGS) {
        if (nameParts.includes(egg.trigger) || lowerName === egg.trigger) {
          eggFound = egg;
          break;
        }
      }
    }

    if (eggFound) {
      const clonedItem = structuredClone(eggFound.item);
      clonedItem.id = clonedItem.id + "_" + Date.now();
      newHero.inventory.push(clonedItem);

      // Tocar a música respectiva do Easter Egg (assets/audio/ee_nome.mp3)
      try {
        const eeMusic = new Audio("assets/audio/ee_" + eggFound.trigger + ".mp3");
        eeMusic.volume = 0.6;
        if (window.MusicManager && typeof window.MusicManager.pauseForExternalTrack === "function") {
          window.MusicManager.pauseForExternalTrack(eeMusic);
        }
        eeMusic
          .play()
          .catch((e) =>
            console.log("Áudio do Easter Egg não encontrado ou bloqueado:", e),
          );

        // Encurtar música (fade out e parar após 15 segundos)
        setTimeout(() => {
          let vol = eeMusic.volume;
          const fade = setInterval(() => {
            vol -= 0.05;
            if (vol <= 0) {
              clearInterval(fade);
              eeMusic.pause();
              eeMusic.dispatchEvent(new Event("ended"));
            } else {
              eeMusic.volume = vol;
            }
          }, 200);
        }, 15000);
      } catch (err) {
        console.log("Áudio do Easter Egg falhou:", err);
      }

      // Cria no SQLite (com Easter Egg)
      const createPromise = window.dbService ? window.dbService.saveHero({
        name: newHero.name,
        class: newHero.class,
        race: newHero.race || "Humano",
        level: 1,
        save_data: newHero,
      }) : Promise.resolve(Math.floor(Math.random() * 1000));
      
      createPromise
        .then((insertId) => {
          appState.slots[0] = newHero;
          window.mysqlHeroId = insertId;
          localStorage.setItem("SANCTUARY_APEX_V5", JSON.stringify(appState));
          document.getElementById(MV_ID_CREATION).classList.add("hidden");
          document.getElementById(MV_ID_HERO_INPUT).value = "";

          window.allHeroesCache = null;

          navigate(MV_TAB_FICHA);
          triggerToast(eggFound.msg);
        })
        .catch((err) => {
          console.error(err);
          alert("Erro ao criar personagem no banco de dados.");
        });

      setTimeout(
        () =>
          alert(
            eggFound.msg +
              "\n\nItem LENDÁRIO desbloqueado: " +
              eggFound.item.name +
              "!",
          ),
        300,
      );
    } else {
      // Cria no SQLite (sem Easter Egg)
      const createPromise = window.dbService ? window.dbService.saveHero({
        name: newHero.name,
        class: newHero.class,
        race: newHero.race || "Humano",
        level: 1,
        save_data: newHero,
      }) : Promise.resolve(Math.floor(Math.random() * 1000));
      
      createPromise
        .then((insertId) => {
          appState.slots[0] = newHero;
          window.mysqlHeroId = insertId;
          localStorage.setItem("SANCTUARY_APEX_V5", JSON.stringify(appState));
          document.getElementById(MV_ID_CREATION).classList.add("hidden");
          document.getElementById(MV_ID_HERO_INPUT).value = "";

          window.allHeroesCache = null;

          navigate(MV_TAB_FICHA);
          triggerToast(`O mundo sangra novamente, seja bem-vindo ${name}.`);
        })
        .catch((err) => {
          console.error(err);
          alert("Erro ao criar personagem no banco de dados.");
        });
    }
  } catch (err) {
    console.error("Critical error in confirmCharacterCreation:", err);
    alert("Erro crítico durante a criação: " + err.message);
  }
}
window.loadMySQLHero = async function (id) {
  if (!window.allHeroesCache || window.allHeroesCache === "loading") return;
  const target = window.allHeroesCache.find((h) => h.id === id);
  if (target && target.save_data) {
    appState.slots[0] = target.save_data;
    window.mysqlHeroId = target.id;
    localStorage.setItem("SANCTUARY_APEX_V5", JSON.stringify(appState));
    navigate(MV_TAB_FICHA);
    renderSavesTab(); // Atualiza a aba para marcar como ativo
    triggerToast("Alma encarnada com sucesso.");
  }
};

window.purgeMySQLHero = async function (id) {
  if (
    !confirm(
      "Tem certeza que deseja apagar essa alma para sempre do Banco de Dados?",
    )
  )
    return;
  try {
    if (window.dbService) {
      await window.dbService.deleteHero(id);
    }

    window.allHeroesCache = null; // forçar recarregamento

    // Se deletou o herói atual, manda de volta pro menu
    if (window.mysqlHeroId === id) {
      window.location.href = "MenuPrincipal.html";
      return;
    }
    renderSavesTab();
  } catch (e) {
    console.error(e);
    alert("Erro fatal ao deletar herói.");
  }
};
// 2. FICHA, ATRIBUTOS E INVENTÁRIO (BUBBLE SORT) - VERSÃO PROFISSIONAL + TOOLTIP
function _collectTemporaryBuffs(hero) {
  if (!hero) return [];
  const list = [];
  if (hero.activeElixir && hero.activeElixir.combatsLeft > 0) {
    const elx = hero.activeElixir;
    const label = elx.shortLabel || elx.desc || "Bônus Alquímico";
    list.push({
      tag: "ALQUIMIA",
      name: elx.name || "Elixir Ativo",
      effect: label,
      left: elx.combatsLeft,
      tone: "tone-alchemy",
    });
  }
  if (hero.campBuff && hero.campBuff.combatsLeft > 0) {
    const cb = hero.campBuff;
    list.push({
      tag: "ACAMPAMENTO",
      name: cb.name || "Preparo de Campo",
      effect: cb.shortLabel || "Bônus de Campanha",
      left: cb.combatsLeft,
      tone: "tone-camp",
    });
  }
  if (hero.tavernBuff && hero.tavernBuff.combatsLeft > 0) {
    const tb = hero.tavernBuff;
    list.push({
      tag: "TAVERNA",
      name: tb.name || "Banquete",
      effect: tb.shortLabel || "Bênção da Taverna",
      left: tb.combatsLeft,
      tone: "tone-tavern",
    });
  }
  return list;
}

function _collectCombatStatRows(calc) {
  const p = (calc && calc.passives) || {};
  const critTotal = Math.round((p.critChance || 0.05) * 100);
  const critBonus = Math.max(0, Math.round(((p.critChance || 0.05) - 0.05) * 100));
  const critDmgTotal = Math.round((p.critDamage || 1.5) * 100);
  const critDmgBonus = Math.max(0, Math.round(((p.critDamage || 1.5) - 1.5) * 100));

  const offense = [
    {
      label: "Chance Crítica",
      val: `${critTotal}%`,
      tip: `5% base + ${critBonus}% de equipamentos, selos e bênçãos`,
    },
    {
      label: "Dano Crítico",
      val: `${critDmgTotal}%`,
      tip: `150% base + ${critDmgBonus}% de bônus de potência crítica`,
    },
  ];
  if (p.ignoreDef > 0) {
    offense.push({ label: "Penetração", val: `${Math.round(p.ignoreDef * 100)}%`, tip: "Ignora parte da defesa inimiga (teto 75%)" });
  }
  if (p.lifeSteal > 0) {
    offense.push({ label: "Roubo de Vida", val: `${Math.round(p.lifeSteal * 100)}%`, tip: "Converte parte do dano causado em cura (teto 35%)" });
  }
  if (p.skillPowerBonus > 0) {
    offense.push({ label: "Poder de Skills", val: `+${Math.round(p.skillPowerBonus * 100)}%`, tip: "Amplifica o dano base das habilidades" });
  }
  if (p.staggerBonus > 0) {
    offense.push({ label: "Dano de Postura", val: `+${Math.round(p.staggerBonus * 100)}%`, tip: "Acelera a quebra de postura de inimigos e chefes" });
  }
  if (p.executeDmg > 0) {
    offense.push({ label: "Execução (<35% HP)", val: `+${Math.round(p.executeDmg * 100)}%`, tip: "Dano extra contra alvos abaixo de 35% de vida" });
  }
  if (p.bossDmg > 0) {
    offense.push({ label: "vs Elites & Boss", val: `+${Math.round(p.bossDmg * 100)}%`, tip: "Dano amplificado contra Elites e Chefes" });
  }
  if (p.bleedChance > 0) {
    offense.push({ label: "Sangramento", val: `${Math.round(p.bleedChance * 100)}%`, tip: "Chance de infligir Hemorragia ao atacar" });
  }
  if (p.poisonChance > 0) {
    offense.push({ label: "Veneno no Golpe", val: `${Math.round(p.poisonChance * 100)}%`, tip: "Chance de envenenar ao atacar" });
  }
  if (p.burnPower > 0) {
    offense.push({ label: "Queimadura", val: `${Math.round(p.burnPower)}/t`, tip: "22% chance de incendiar o alvo ao atacar" });
  }
  if (p.shockChance > 0) {
    offense.push({ label: "Choque Voltaico", val: `${Math.round(p.shockChance * 100)}%`, tip: "Chance de causar +15% dano elétrico e -20 ATB" });
  }
  if (p.freezeChance > 0) {
    offense.push({ label: "Congelamento", val: `${Math.round(p.freezeChance * 100)}%`, tip: "Chance de congelar o inimigo (pula 1 turno)" });
  }

  const defense = [];
  if (p.defMult > 0) {
    defense.push({ label: "Carapaça (DEF)", val: `+${Math.round(p.defMult * 100)}%`, tip: "Multiplicador defensivo real de equipamentos e aliados" });
  }
  if (p.hpMult > 0) {
    defense.push({ label: "Vitalidade (HP)", val: `+${Math.round(p.hpMult * 100)}%`, tip: "Multiplicador de Vida Máxima" });
  }
  if (p.damageReduction > 0) {
    defense.push({ label: "Redução Física", val: `-${Math.round(p.damageReduction * 100)}%`, tip: "Mitigação direta contra golpes físicos (teto 55%)" });
  }
  if (p.magicResist > 0) {
    defense.push({ label: "Resist. Mágica", val: `-${Math.round(p.magicResist * 100)}%`, tip: "Reduz dano de magias inimigas (teto 55%)" });
  }
  if (p.evasion > 0) {
    defense.push({ label: "Evasão Passiva", val: `${Math.round(p.evasion * 100)}%`, tip: "Chance de desviar completamente golpes inimigos (teto 45%)" });
  }
  if (p.reflectDmg > 0 || p.thorns > 0) {
    defense.push({ label: "Reflexão / Espinhos", val: `${Math.round(((p.reflectDmg || 0) + (p.thorns || 0)) * 100)}%`, tip: "Devolve parte do dano ao agressor" });
  }
  if (p.statusResist > 0) {
    defense.push({ label: "Resist. Debuffs", val: `${Math.round(p.statusResist * 100)}%`, tip: "Chance de resistir a efeitos negativos" });
  }
  if (p.dotResist > 0) {
    defense.push({ label: "Resist. DoTs", val: `-${Math.round(p.dotResist * 100)}%`, tip: "Reduz dano contínuo de veneno, queimadura e sangramento" });
  }
  if (p.hpRegenPct > 0) {
    defense.push({ label: "Regen. HP / Turno", val: `+${Math.round(p.hpRegenPct * 100)}%`, tip: "Recupera vida ao final de cada turno" });
  }
  const totalHealBoost = Math.round(((Number(p.healPower) || 1) * (1 + (p.healBonus || 0)) - 1) * 100);
  if (totalHealBoost > 0) {
    defense.push({ label: "Curas & Poções", val: `+${totalHealBoost}%`, tip: "Amplifica toda cura de habilidades e poções" });
  }
  if (p.maxStaminaBonus > 0) {
    defense.push({ label: "Estamina Extra", val: `+${Math.round(p.maxStaminaBonus)}`, tip: "Bônus de Estamina Máxima de equipamentos" });
  }
  if (p.staminaRegen > 0) {
    defense.push({ label: "Estamina / Turno", val: `+${Math.round(p.staminaRegen)}⚡`, tip: "Recupera estamina ao fim de cada turno" });
  }
  if (p.manaCostReduction > 0) {
    defense.push({ label: "Economia de Mana", val: `-${Math.round(p.manaCostReduction * 100)}%`, tip: "Reduz o custo de MP das habilidades (teto 50%)" });
  }
  if (p.manaRegenPct > 0) {
    defense.push({ label: "Mana / Turno", val: `+${Math.round(p.manaRegenPct * 100)}%`, tip: "Recupera mana ao final de cada turno" });
  }
  if (p.atbSpeed > 0) {
    defense.push({ label: "Velocidade ATB", val: `+${Math.round(p.atbSpeed * 100)}%`, tip: "Acelera o preenchimento da sua barra de turno" });
  }
  if (p.durabilitySave > 0) {
    defense.push({ label: "Preservar Forja", val: `-${Math.round(p.durabilitySave * 100)}%`, tip: "Reduz desgaste de durabilidade em combate" });
  }
  if (calc && calc.goldFind > 0) {
    defense.push({ label: "Ouro Extra", val: `+${Math.round(calc.goldFind * 100)}%`, tip: "Aumenta ouro obtido nas batalhas" });
  }
  if (p.xpBonus > 0) {
    defense.push({ label: "Bônus de XP", val: `+${Math.round(p.xpBonus * 100)}%`, tip: "Aumenta a experiência recebida nas batalhas" });
  }

  return { offense, defense };
}

function _collectPermanentSources(hero, calc) {
  const sources = [];
  const p = (calc && calc.passives) || {};

  if (Array.isArray(p.activeLoreSeals)) {
    p.activeLoreSeals.forEach((seal) => {
      sources.push({
        origin: "MEMÓRIA",
        name: seal.name,
        summary: seal.summary,
        tone: "src-seal",
      });
    });
  }

  if (hero && hero.pantheon && typeof hero.pantheon === "object") {
    const pt = hero.pantheon;
    const totalDev = Object.values(pt).reduce((sum, v) => sum + (Number(v) || 0), 0);
    if (totalDev > 0) {
      const parts = [];
      if (pt.god_war) parts.push(`+${pt.god_war * 2}% ATK`);
      if (pt.god_shield) parts.push(`+${pt.god_shield * 10} HP`);
      if (pt.god_vampire) parts.push(`+${pt.god_vampire}% Vamp`);
      if (pt.god_eye) parts.push(`+${pt.god_eye}% Crit`);
      if (pt.god_greed) parts.push(`+${pt.god_greed * 4}% PO`);
      if (pt.god_arcane) parts.push(`+${pt.god_arcane * 8} MP`);
      sources.push({
        origin: "PANTEÃO",
        name: `Devoção Nv. ${totalDev}`,
        summary: parts.join(" · ") || "Bênçãos ativas",
        tone: "src-pantheon",
      });
    }
  }

  if (
    hero &&
    typeof window !== "undefined" &&
    window.AchievementsEngine &&
    typeof window.AchievementsEngine.getRenownBonuses === "function"
  ) {
    const ren = window.AchievementsEngine.getRenownBonuses(hero);
    const renParts = [];
    if (ren && ren.atkDefMult) renParts.push(`+${Math.round(ren.atkDefMult * 100)}% ATK/DEF`);
    if (ren && ren.hpMpMult) renParts.push(`+${Math.round(ren.hpMpMult * 100)}% HP/MP`);
    if (ren && ren.critChance) renParts.push(`+${Math.round(ren.critChance * 100)}% Crit`);
    if (renParts.length > 0) {
      sources.push({
        origin: "RENOME",
        name: "Conquistas do Nephalem",
        summary: renParts.join(" · "),
        tone: "src-renown",
      });
    }
  }

  const cs = (hero && hero.campStructures) || {};
  const campParts = [];
  if (cs.fogueira) campParts.push(`+${cs.fogueira * 18} HP / +${cs.fogueira * 12} Est`);
  if (cs.arena_treino) campParts.push(`+${cs.arena_treino * 5} ATK`);
  if (cs.palicada) campParts.push(`+${cs.palicada * 6} DEF / -${cs.palicada * 3}% Dano`);
  if (cs.altar_meditacao) campParts.push(`+${cs.altar_meditacao * 14} MP / +${cs.altar_meditacao * 4}% Pen`);
  if (campParts.length > 0) {
    sources.push({
      origin: "BASE",
      name: "Estruturas do Acampamento",
      summary: campParts.join(" · "),
      tone: "src-camp",
    });
  }

  const squad = (hero && Array.isArray(hero.activeSquad) ? hero.activeSquad : []).filter(Boolean);
  if (squad.length > 0 && hero && Array.isArray(hero.companions)) {
    const activeNames = squad
      .map((id) => hero.companions.find((c) => c && (c.id === id || c.name === id)))
      .filter(Boolean)
      .map((c) => c.name);
    if (activeNames.length > 0) {
      sources.push({
        origin: "GUILDA",
        name: `Linha de Frente (${activeNames.length})`,
        summary: activeNames.join(" · "),
        tone: "src-guild",
      });
    }
  }

  return sources;
}

function _renderStatRowHtml(row, cls) {
  return `<div class="sb-stat-row ${cls}" title="${row.tip}"><span class="sb-stat-label">${row.label}</span><strong class="sb-stat-val">${row.val}</strong></div>`;
}

function _buildPassivesHtml(calc, heroOverride) {
  const hero = heroOverride || (typeof getActiveHero === "function" ? getActiveHero() : null);
  const tempBuffs = _collectTemporaryBuffs(hero);
  const { offense, defense } = _collectCombatStatRows(calc);
  const permSources = _collectPermanentSources(hero, calc);

  const tempHtml =
    tempBuffs.length > 0
      ? tempBuffs
          .map((b) => {
            const turnWord = b.left === 1 ? "combate" : "combates";
            return `<div class="sb-temp-pill ${b.tone}"><div class="sb-temp-top"><span class="sb-origin-tag">${b.tag}</span><span class="sb-temp-turns">${b.left} ${turnWord}</span></div><div class="sb-temp-name">${b.name}</div><div class="sb-temp-eff">${b.effect}</div></div>`;
          })
          .join("")
      : `<div class="sb-empty-line">Nenhum buff temporário ativo (Alquimia · Acampamento · Taverna)</div>`;

  const offenseHtml = offense.map((r) => _renderStatRowHtml(r, "stat-off")).join("");
  const defenseHtml =
    defense.length > 0
      ? defense.map((r) => _renderStatRowHtml(r, "stat-def")).join("")
      : `<div class="sb-empty-mini">Sem modificadores defensivos extras</div>`;

  const permHtml =
    permSources.length > 0
      ? permSources
          .map(
            (s) =>
              `<div class="sb-source-row ${s.tone}"><span class="sb-source-origin">${s.origin}</span><div class="sb-source-body"><strong>${s.name}</strong><span>${s.summary}</span></div></div>`,
          )
          .join("")
      : `<div class="sb-empty-line">Complete capítulos nas Memórias, erga estruturas ou faça tributos no Panteão.</div>`;

  return `
    <div class="sheet-buffs-hub">
      <div class="sb-section">
        <div class="sb-section-head">
          <span class="sb-section-title">Buffs Temporários</span>
          <span class="sb-section-count">${tempBuffs.length} ativo${tempBuffs.length === 1 ? "" : "s"}</span>
        </div>
        <div class="sb-temp-grid">${tempHtml}</div>
      </div>

      <div class="sb-section">
        <div class="sb-section-head">
          <span class="sb-section-title">Atributos de Combate</span>
          <span class="sb-section-hint">Valores totais aplicados</span>
        </div>
        <div class="sb-combat-cols">
          <div class="sb-col">
            <div class="sb-col-title col-off">Ofensivos</div>
            ${offenseHtml}
          </div>
          <div class="sb-col">
            <div class="sb-col-title col-def">Defesa & Utilidade</div>
            ${defenseHtml}
          </div>
        </div>
      </div>

      <div class="sb-section">
        <div class="sb-section-head">
          <span class="sb-section-title">Bênçãos & Selos Permanentes</span>
          <span class="sb-section-count">${permSources.length} fonte${permSources.length === 1 ? "" : "s"}</span>
        </div>
        <div class="sb-sources-list">${permHtml}</div>
      </div>
    </div>
  `;
}

function _buildAttributesHtml(hero) {
  // Define global handler if it isn't defined yet
  if (!window.allocateAttributePoint) {
    window.allocateAttributePoint = function (attr) {
      const h = getActiveHero();
      if (!h || h.statPoints <= 0) return;
      if (h.attributes[attr] !== undefined) {
        h.statPoints -= 1;
        h.attributes[attr] += 1;

        if (attr === "constituicao") {
          h.currentHp += 15;
        } else if (attr === "inteligencia") {
          h.currentMana += 10;
        }

        commitStorage();
        if (typeof renderAllEngines === "function") renderAllEngines();
        if (typeof triggerToast === "function")
          triggerToast(`✨ Ponto alocado em ${attr.toUpperCase()}!`);
      }
    };
  }

  const ATTR_TOOLTIPS = {
    forca:
      "FOR — +1.5 Dano Físico/pt. Escala: Guerreiro, Bárbaro, Paladino(Martelo).",
    constituicao: "CON — +15 HP Máx/pt, +0.5 Defesa/pt, +3 Estamina Máx/pt.",
    agilidade: "AGI — +1.5 Dano/pt (Ranger). Afeta evasão e velocidade.",
    inteligencia:
      "INT — +10 Mana Máx/pt, +1.5 Dano Mágico/pt (Arcanista, Necromante).",
    sabedoria: "SAB — +1.5 Dano/pt (Paladino). Escala curas e suportes.",
  };

  let html = "";
  Object.keys(hero.attributes).forEach((attr) => {
    const tooltip = (window.t ? window.t('attr.' + attr + '_tooltip') : ATTR_TOOLTIPS[attr]) || "";
    const attrName = window.t ? window.t('attr.' + attr) : attr;
    html += `
            <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(12,4,6,0.72); padding:11px 14px; border-radius:5px; border:1px solid rgba(180,120,45,0.22);" title="${tooltip}">
                <span style="display:inline-flex; align-items:center; gap:8px; text-transform:uppercase; font-family:'Cinzel',serif; font-size:0.86rem; font-weight:800; color:#d9a65a; letter-spacing:1px;">${attrName} <span class="attr-tooltip-badge">?</span></span>
                <div style="display:flex; align-items:center; gap:14px;">
                    <strong style="font-size:1.35rem; color:#fff; font-variant-numeric:tabular-nums; text-shadow:0 0 6px #000;">${hero.attributes[attr]}</strong>
                    ${hero.statPoints > 0 ? `<button class="btn btn-success" style="padding:4px 12px; width:auto; border-radius:5px;" onclick="allocateAttributePoint('${attr}')">+1</button>` : ""}
                </div>
            </div>
        `;
  });
  return html;
}

const WEAPON_ICON_POOLS = {
  voraz: [35, 45, 27],
  sword: [27, 45, 35, 25, 37, 34],
  axe: [26, 28, 30, 47],
  dagger: [1, 4, 8, 21, 31, 49, 50],
  mace: [46, 38, 19, 9, 14, 33, 42],
  scythe: [29, 44],
  spear: [36, 43, 30],
  staff: [43, 32, 36],
  ranged: [23, 39, 40, 18, 48, 2, 15],
  claw: [22, 16, 20, 5],
  fallback: [27, 45, 35, 25, 26, 37, 36, 43, 38, 46, 29, 34],
};

function _hashItemKey(str) {
  const s = String(str || "");
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function _pickWeaponPoolByName(normName) {
  if (/(voraz|dente|sangu|profan|abiss)/.test(normName) && /(espada|lamina|sabre)/.test(normName)) {
    return WEAPON_ICON_POOLS.voraz;
  }
  if (/(espada|lamina|sabre|montante|florete|gladio|katana|cimitarra|alfanje)/.test(normName)) {
    return WEAPON_ICON_POOLS.sword;
  }
  if (/(machad|cutel|alabard|picaret)/.test(normName)) return WEAPON_ICON_POOLS.axe;
  if (/(adaga|punhal|faca|estilete|kunai|sai)/.test(normName)) return WEAPON_ICON_POOLS.dagger;
  if (/(maca|martel|clava|mangual|chicote|corrente|porrete)/.test(normName)) return WEAPON_ICON_POOLS.mace;
  if (/(foice|gadanho|ceifador)/.test(normName)) return WEAPON_ICON_POOLS.scythe;
  if (/(lanca|tridente|pique|arpao|glaive)/.test(normName)) return WEAPON_ICON_POOLS.spear;
  if (/(cajado|cetro|varinha|bastao|orbe|totem|grimorio)/.test(normName)) return WEAPON_ICON_POOLS.staff;
  if (/(arco|besta|flecha|chakram|shuriken|zarabatana)/.test(normName)) return WEAPON_ICON_POOLS.ranged;
  if (/(garra|soqueira|punho|manopla)/.test(normName)) return WEAPON_ICON_POOLS.claw;
  return WEAPON_ICON_POOLS.fallback;
}

function resolveEquipmentArtIcon(item) {
  if (!item) return null;
  if (
    item.icon &&
    typeof item.icon === "string" &&
    (item.icon.includes("/") || /\.(webp|png|svg)$/i.test(item.icon))
  ) {
    return item.icon;
  }
  const t = String(item.type || "").toLowerCase();
  const normName = String(item.name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  const h = _hashItemKey(normName || item.id || t);

  if (t === "arma" || t === "weapon") {
    const pool = _pickWeaponPoolByName(normName);
    const num = pool[h % pool.length];
    return `/assets/images/icons/weapons/${num}.png`;
  }
  if (t === "luvas") {
    const pool = WEAPON_ICON_POOLS.claw;
    const num = pool[h % pool.length];
    return `/assets/images/icons/weapons/${num}.png`;
  }
  return null;
}

window.resolveEquipmentArtIcon = resolveEquipmentArtIcon;

function _buildForgeSocketInnerHtml(item, fallbackSvg, sizePx) {
  const artIcon = resolveEquipmentArtIcon(item);
  if (artIcon) {
    const altSafe = String((item && item.name) || "Item").replace(/"/g, "&quot;");
    return `<img src="${artIcon}" alt="${altSafe}" class="forge-item-art-img" onerror="this.style.display='none'">`;
  }
  const sz = sizePx ? `width:${sizePx}px;height:${sizePx}px;` : "";
  return `<span class="anvil-slot-svg" style="${sz}--slot-svg: url('${fallbackSvg}')"></span>`;
}

let activeFichaSubtab = "hero";

window.switchFichaSubtab = function (viewId) {
  activeFichaSubtab = viewId === "stats" ? "stats" : "hero";
  document.querySelectorAll(".ficha-subtab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.fview === activeFichaSubtab);
  });
  const heroPane = document.getElementById("ficha-view-hero");
  const statsPane = document.getElementById("ficha-view-stats");
  const arsenalPane = document.querySelector(".ficha-arsenal-panel");
  if (heroPane) heroPane.classList.toggle("hidden", activeFichaSubtab !== "hero");
  if (statsPane) statsPane.classList.toggle("hidden", activeFichaSubtab !== "stats");
  if (arsenalPane) arsenalPane.classList.toggle("hidden", activeFichaSubtab !== "hero");
};

function _buildPaperdollHtml(hero, calc) {
  const classToTarot = {
    Guerreiro: "tarot_class_warrior",
    Arcanista: "tarot_class_arcanist",
    Ranger: "tarot_class_ranger",
    Bárbaro: "tarot_class_barbarian",
    Barbaro: "tarot_class_barbarian",
    Paladino: "tarot_class_paladin",
    Necromante: "tarot_class_necromancer",
  };
  const tarotFile = classToTarot[hero.class] || "tarot_class_warrior";

  // 5 slots na esquerda + 5 slots na direita (simetria pura estilo Diablo IV, só ícone!)
  const leftSlots = [
    { key: "capacete", label: "Capacete", svg: "/assets/images/icons/slots/helm.svg" },
    { key: "armadura", label: "Armadura", svg: "/assets/images/icons/slots/armor.svg" },
    { key: "luvas", label: "Luvas", svg: "/assets/images/icons/slots/gloves.svg" },
    { key: "botas", label: "Botas", svg: "/assets/images/icons/slots/boots.svg" },
    { key: "arma", label: "Arma Principal", svg: "/assets/images/icons/attack.svg" },
  ];

  const rightSlots = [
    { key: "escudo", label: "Escudo", svg: "/assets/images/icons/shield.svg" },
    { key: "anel1", label: "Anel Esquerdo", svg: "/assets/images/icons/slots/ring.svg" },
    { key: "anel2", label: "Anel Direito", svg: "/assets/images/icons/slots/ring.svg" },
    { key: "colar1", label: "Colar 1", svg: "/assets/images/icons/slots/amulet.svg" },
    { key: "colar2", label: "Colar 2", svg: "/assets/images/icons/slots/amulet.svg" },
  ];

  function buildIconSlot(slot) {
    const item = hero.equipment && hero.equipment[slot.key];
    const labelStr = window.t ? window.t("equipment." + slot.key) : slot.label;

    let iconHtml = `<span class="d4-slot-svg" style="--slot-icon: url('${slot.svg}');"></span>`;
    const resolvedArt = item ? resolveEquipmentArtIcon(item) : null;
    if (resolvedArt) {
      const safeAlt = String(item.name || slot.label).replace(/"/g, "&quot;");
      iconHtml = `<img src="${resolvedArt}" alt="${safeAlt}" class="d4-slot-art-img" onerror="this.outerHTML='<span class=\\'d4-slot-svg\\' style=\\'--slot-icon: url(${slot.svg});\\'></span>'">`;
    }

    const rarityClass =
      item && item.rarity
        ? `rarity-${String(item.rarity).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}`
        : "";
    const temperBadge =
      item && item.temperLevel > 0 ? `<span class="d4-slot-temper">+${item.temperLevel}</span>` : "";
    const brokenBadge =
      item && item.durability === 0 ? `<span class="d4-slot-broken" title="Danificado (-35%)">⚠️</span>` : "";
    const socketsHtml =
      item && Array.isArray(item.sockets) && item.sockets.length > 0
        ? `<div class="d4-slot-sockets">${item.sockets
            .map((s) => `<span class="d4-slot-gem ${s ? "filled" : ""}"></span>`)
            .join("")}</div>`
        : "";

    return `
      <div class="eq-slot d4-eq-slot ${item ? "active-equip" : "empty-equip"} ${rarityClass}"
           data-slot-key="${slot.key}"
           title="${item ? "" : `${labelStr} (Vazio — arraste um item do Arsenal)`}"
           ondragenter="event.preventDefault()"
           ondragover="window.handleDragOver(event)"
           ondragleave="window.handleDragLeave(event)"
           ondrop="window.handleDrop(event, '${slot.key}')"
           onclick="unequipItem('${slot.key}')"
           onmouseenter="${item ? `showItemTooltip(hero.equipment['${slot.key}'], event)` : ""}"
           onmouseleave="hideItemTooltip()">
        ${iconHtml}
        ${temperBadge}
        ${brokenBadge}
        ${socketsHtml}
      </div>
    `;
  }

  const leftHtml = leftSlots.map(buildIconSlot).join("");
  const rightHtml = rightSlots.map(buildIconSlot).join("");
  const raceLabel = hero.race || "Nephalem";
  const classLabel = hero.class === "Barbaro" ? "Bárbaro" : hero.class || "Guerreiro";
  const lvlLabel = hero.level || 1;
  const xpPct = Math.min(100, Math.max(0, Math.round(((hero.xp || 0) / Math.max(1, hero.maxXp || 100)) * 100)));

  const ptsPill =
    hero.statPoints > 0
      ? `<span class="ficha-points-pill">+${hero.statPoints}</span>`
      : "";

  const has3D = Boolean(
    typeof window !== "undefined" &&
      window.Hero3DViewer &&
      window.Hero3DViewer.hasModelForClass(hero.class),
  );
  const stage3DHooks = has3D
    ? ""
    : 'onmousemove="window.handlePaperdoll3D(event)" onmouseleave="window.resetPaperdoll3D()"';

  return `
    <div class="d4-hero-stage" ${stage3DHooks}>
      <div class="d4-slot-col d4-col-left">
        ${leftHtml}
      </div>

      <div class="d4-center-figure">
        <div class="d4-figure-wrap" id="pd-avatar-mesh">
          <div class="d4-figure-halo"></div>
          <img src="./assets/tarot/${tarotFile}.webp" alt="${classLabel}" class="d4-figure-img" onerror="this.src='./assets/tarot/tarot_class_warrior.webp'">
          <div id="d4-hero-3d-host" class="d4-3d-host" data-hero-class="${hero.class || ""}"></div>
          <div class="d4-3d-hint">⟳ Arraste para girar 360° · 2× clique centraliza</div>
          <div class="d4-figure-caption">
            <div class="d4-figure-name">${hero.name || "Nephalem"}</div>
            <div class="d4-figure-meta">${raceLabel} • ${classLabel} • Nv. ${lvlLabel}</div>
            <div class="d4-figure-xp">
              <div class="d4-figure-xp-label">
                <span>Experiência</span>
                <span>${hero.xp || 0} / ${hero.maxXp || 100}</span>
              </div>
              <div class="df-bar-track df-track-fc" style="height: 6px;">
                <div class="df-bar-fill df-fill-fc" style="width:${xpPct}%;"></div>
              </div>
            </div>
            <div class="d4-figure-actions">
              <button type="button" class="d4-stage-stats-btn" onclick="window.switchFichaSubtab('stats')">
                📊 Estatísticas ${ptsPill}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="d4-slot-col d4-col-right">
        ${rightHtml}
      </div>
    </div>
  `;
}

function _getInventoryItemSvg(item) {
  const t = String(item?.type || "").toLowerCase();
  if (t === "arma") return "/assets/images/icons/attack.svg";
  if (t === "capacete") return "/assets/images/icons/slots/helm.svg";
  if (t === "armadura") return "/assets/images/icons/slots/armor.svg";
  if (t === "escudo") return "/assets/images/icons/shield.svg";
  if (t === "luvas") return "/assets/images/icons/slots/gloves.svg";
  if (t === "botas") return "/assets/images/icons/slots/boots.svg";
  if (t === "anel") return "/assets/images/icons/slots/ring.svg";
  if (t === "colar") return "/assets/images/icons/slots/amulet.svg";
  if (t.includes("mana") || t.includes("mp") || t.includes("sanity")) return "/assets/images/icons/mana.svg";
  if (t.includes("stamina") || t.includes("panacea")) return "/assets/images/icons/status/regen.svg";
  if (t.includes("buff")) return "/assets/images/icons/status/buff_atk.svg";
  if (t.includes("consumivel")) return "/assets/images/icons/health.svg";
  if (t === "lore_fragment" || t === "relic") return "/assets/images/icons/scroll.svg";
  return "/assets/images/icons/attack.svg";
}

if (typeof window !== "undefined") {
  window.selectInventoryFilterTab = function (filterVal, btnEl) {
    const sel = document.getElementById("inventory-filter-select");
    if (sel) sel.value = filterVal;
    document.querySelectorAll("#inv-filter-tabs .inv-tab-btn").forEach((b) => {
      b.classList.toggle("active", b === btnEl || b.dataset.filter === filterVal);
    });
    if (typeof setInventoryFilter === "function") {
      setInventoryFilter(filterVal);
    }
  };
}

function _buildInventoryDeckHtml(hero, filter) {
  normalizeConsumableStacks(hero);
  let contentHTML = "";
  let itemCount = 0;
  hero.inventory.forEach((item, index) => {
    const isEquip = [
      "arma",
      "capacete",
      "armadura",
      "luvas",
      "botas",
      "escudo",
      "anel",
      "colar",
    ].includes(item.type);
    const isPot = item.type.includes("consumivel");
    const potQty = isPot ? Math.max(1, Math.floor(Number(item.qty ?? 1))) : 1;
    const isSpecial = item.type === "lore_fragment" || item.type === "relic";

    if (filter === "Equipamentos" && !isEquip) {
      return;
    }
    if (filter === "Consumíveis" && !isPot) {
      return;
    }
    if (filter === "Especiais" && !isSpecial) {
      return;
    }
    itemCount++;

    const statChips = [];
    if (isPot) {
      statChips.push(`<span class="inv-stat-chip chip-dur">Qtd. <strong>x${potQty}</strong></span>`);
    }
    if (item.type === "anel" || item.type === "colar") {
      const c = _resolveSlotContribution(item.type, item);
      if (c.atk > 0) statChips.push(`<span class="inv-stat-chip chip-dmg">Dano <strong>+${c.atk}</strong></span>`);
      if (c.def > 0) statChips.push(`<span class="inv-stat-chip chip-def">Defesa <strong>+${c.def}</strong></span>`);
      if (c.hp > 0) statChips.push(`<span class="inv-stat-chip chip-pwr">HP <strong>+${c.hp}</strong></span>`);
      if (c.mp > 0) statChips.push(`<span class="inv-stat-chip chip-pwr">MP <strong>+${c.mp}</strong></span>`);
    } else {
      if (item.damage) statChips.push(`<span class="inv-stat-chip chip-dmg">Dano <strong>${item.damage}</strong></span>`);
      if (item.defense) statChips.push(`<span class="inv-stat-chip chip-def">Defesa <strong>${item.defense}</strong></span>`);
      if (item.power && !item.damage && !item.defense) statChips.push(`<span class="inv-stat-chip chip-pwr">Poder <strong>+${item.power}</strong></span>`);
    }
    if (item.durability) statChips.push(`<span class="inv-stat-chip chip-dur">Durab. <strong>${item.durability}</strong></span>`);

    const svgPath = _getInventoryItemSvg(item);
    let iconBadgeHtml = `<span class="inv-item-svg" style="--item-icon: url('${svgPath}');"></span>`;
    const resolvedInvArt = resolveEquipmentArtIcon(item);
    if (resolvedInvArt) {
      const safeAlt = String(item.name || "Item").replace(/"/g, "&quot;");
      iconBadgeHtml = `<img src="${resolvedInvArt}" alt="${safeAlt}" class="inv-item-img" onerror="this.outerHTML='<span class=\\'inv-item-svg\\' style=\\'--item-icon: url(${svgPath});\\'></span>'">`;
    }
    const stackBadgeHtml = isPot ? `<span class="inv-stack-badge">x${potQty}</span>` : "";

    let extraPassives = "";
    if (item.bonusPassives && item.bonusPassives.length > 0) {
      extraPassives = item.bonusPassives
        .map(
          (p) =>
            `<div class="inv-item-extra-passive">✦ ${p.label}</div>`,
        )
        .join("");
    }

    const rareNorm = String(item.rarity || "Comum").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const potConsumeSuffix = potQty > 1 ? ` (1/${potQty})` : "";
    let invActionsHtml = `<button class="inv-action-btn inv-btn-consume" onclick="useConsumable(${index})">Consumir${potConsumeSuffix}</button>`;
    if (item.type === "lore_fragment") {
      const fragArg = String(item.fragmentId || item.id || "").replace(/'/g, "");
      invActionsHtml = `<button class="inv-action-btn inv-btn-primary" onclick="openLoreWithFragment('${fragArg}')">Ler Fragmento</button>`;
    } else if (item.type === "relic") {
      invActionsHtml = `<span class="inv-relic-active">✦ Ativo no Baú</span>`;
    } else if (!isPot) {
      invActionsHtml = `<button class="inv-action-btn inv-btn-primary" onclick="equipItemFromInventory(${index})">Equipar</button><button class="inv-action-btn inv-btn-danger" onclick="disassembleItem(${index})">Desmontar</button>`;
    }

    contentHTML += `
            <div class="item-card rare-${rareNorm}" 
                 ${isEquip ? `draggable="true" ondragstart="window.handleDragStart(event, ${index}, '${item.type}')" ondragend="window.handleDragEnd(event)"` : ""}
                 onmouseenter="showItemTooltip(hero.inventory[${index}], event)" 
                 onmouseleave="hideItemTooltip()"
                 style="cursor: ${isEquip ? "grab" : "default"};">
                <div class="inv-card-body" style="pointer-events: none;">
                    <div class="inv-card-head">
                        <div class="inv-item-socket">${iconBadgeHtml}${stackBadgeHtml}</div>
                        <div class="inv-card-titles">
                            <strong class="item-name">${item.name}</strong>
                            <span class="item-rarity-tag">${item.rarity || "Comum"}</span>
                        </div>
                    </div>
                    ${statChips.length ? `<div class="inv-stats-chips">${statChips.join("")}</div>` : ""}
                    ${item.intrinsic ? `<div class="item-passive-box">✦ ${item.intrinsic.label}</div>${extraPassives}` : ""}
                    ${
                      item.sockets
                        ? `<div class="eq-slot-sockets">` +
                          item.sockets
                            .map((s) =>
                              s
                                ? `<div class="eq-gem-dot filled" title="${s.name}"></div>`
                                : `<div class="eq-gem-dot"></div>`,
                            )
                            .join("") +
                          `</div>`
                        : ""
                    }
                    <div class="item-desc-text">"${item.desc || "Um artefato ancestral do Santuário."}"</div>
                </div>
                <div class="inv-card-actions">
                    ${invActionsHtml}
                </div>
            </div>
        `;
  });

  const countPill = document.getElementById("inv-count-pill");
  if (countPill) {
    const slots = hero.inventory ? hero.inventory.length : 0;
    const totalUnits = (hero.inventory || []).reduce(
      (sum, it) => sum + (isConsumableItem(it) ? Math.max(1, Number(it.qty) || 1) : 1),
      0,
    );
    countPill.textContent =
      totalUnits > slots
        ? `${slots} ${slots === 1 ? "slot" : "slots"} · ${totalUnits} un.`
        : `${slots} ${slots === 1 ? "item" : "itens"}`;
  }

  const MIN_SLOTS = 16;
  const targetSlots = Math.max(MIN_SLOTS, Math.ceil(itemCount / 4) * 4);
  for (let i = itemCount; i < targetSlots; i++) {
    contentHTML += `<div class="empty-slot"><span class="empty-vault-rune">✦</span><span class="empty-vault-label">Compartimento Vazio</span></div>`;
  }

  return contentHTML;
}

function renderFichaTab(calc) {
  const hero = getActiveHero();
  document.getElementById("char-sheet-title").innerText =
    `${hero.name} — ${hero.class}`;
  document.getElementById("sheet-stat-attack").innerText = calc.attack;
  document.getElementById("sheet-stat-defense").innerText = calc.defense;
  const hpEl = document.getElementById("sheet-stat-hp");
  if (hpEl) hpEl.innerText = calc.maxHp;
  const mpEl = document.getElementById("sheet-stat-mp");
  if (mpEl) mpEl.innerText = calc.maxMp;
  document.getElementById("sheet-txt-xp").innerText =
    `${hero.xp}/${hero.maxXp}`;
  document.getElementById("sheet-fill-xp").style.width =
    `${(hero.xp / hero.maxXp) * 100}%`;

  document.getElementById("sheet-passives-summary").innerHTML =
    _buildPassivesHtml(calc, hero);

  const ptBadge = document.getElementById("sheet-stat-points");
  if (hero.statPoints > 0) {
    ptBadge.innerText = `${hero.statPoints} Pontos Livres`;
    ptBadge.style.display = "inline-block";
  } else {
    ptBadge.style.display = "none";
  }

  const necroContainer = document.getElementById("necromancer-book-container");
  if (necroContainer) {
    if (hero.class === "Necromante") {
      necroContainer.innerHTML = `
        <button class="btn btn-magic" style="width: 100%; margin-bottom: 25px; padding: 15px; font-size: 1.2rem; border-color: #c084fc; color: #e9d5ff;" onclick="openNecromancyBook()">
          💀 Abrir Livro dos Mortos
        </button>
      `;
    } else {
      necroContainer.innerHTML = "";
    }
  }

  const subPts = document.getElementById("ficha-subtab-pts");
  if (subPts) {
    if (hero.statPoints > 0) {
      subPts.innerText = `+${hero.statPoints}`;
      subPts.style.display = "inline-block";
    } else {
      subPts.style.display = "none";
    }
  }

  const attrBox = document.getElementById("attributes-allocation-engine");
  attrBox.innerHTML = _buildAttributesHtml(hero);

  const CLASS_PROFILE_BACKGROUNDS = {
    Paladino: "/assets/images/profile_bg/paladin_bg.webp",
  };
  const heroCanvas = document.querySelector(".ficha-hero-canvas");
  if (heroCanvas) {
    const bgUrl = CLASS_PROFILE_BACKGROUNDS[hero.class];
    if (bgUrl) {
      heroCanvas.style.setProperty("--hero-profile-bg", `url('${bgUrl}')`);
      heroCanvas.classList.add("has-class-bg");
    } else {
      heroCanvas.style.removeProperty("--hero-profile-bg");
      heroCanvas.classList.remove("has-class-bg");
    }
  }

  const paperdoll = document.getElementById("paperdoll-slots-mesh");
  paperdoll.style.gridTemplateColumns = "";
  paperdoll.style.gap = "";
  paperdoll.innerHTML = _buildPaperdollHtml(hero, calc);
  const host3D = document.getElementById("d4-hero-3d-host");
  if (host3D && window.Hero3DViewer && typeof window.Hero3DViewer.mount === "function") {
    window.Hero3DViewer.mount(host3D, hero.class);
  }

  window.setInventoryFilter = function (f) {
    window.currentInventoryFilter = f;
    renderAllEngines();
  };

  const invDeck = document.getElementById("inventory-deck-mesh");
  const filter = window.currentInventoryFilter || "Tudo";

  const filterSelect = document.getElementById("inventory-filter-select");
  if (filterSelect && filterSelect.value !== filter) {
    filterSelect.value = filter;
  }

  invDeck.innerHTML = _buildInventoryDeckHtml(hero, filter);
}

window.handlePaperdoll3D = function (e) {
  const container = e.currentTarget;
  const avatar = document.getElementById("pd-avatar-mesh");
  if (!avatar) return;
  const rect = container.getBoundingClientRect();
  const x = e.clientX - rect.left - rect.width / 2;
  const y = e.clientY - rect.top - rect.height / 2;
  const rotateX = -(y / rect.height) * 20; // 20 deg tilt
  const rotateY = (x / rect.width) * 20;
  avatar.style.transform = `translateZ(30px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  avatar.style.transition = "transform 0.1s ease-out";
};

window.resetPaperdoll3D = function () {
  const avatar = document.getElementById("pd-avatar-mesh");
  if (avatar) {
    avatar.style.transform = "translateZ(0) rotateX(0deg) rotateY(0deg)";
    avatar.style.transition = "transform 0.5s ease-out";
  }
};

async function openLoreWithFragment(fragmentId) {
  try {
    await commitStorage();
  } catch (err) {
    console.warn("Falha ao sincronizar save antes de abrir Lore:", err);
  }
  const safeId = String(fragmentId || "").trim();
  const query = safeId ? `?fragment=${encodeURIComponent(safeId)}` : "";
  window.location.href = `Lore.html${query}`;
}

window.handleDragStart = function (event, index, itemType) {
  // Fix for Tauri/WebView dataTransfer: use global variables
  window._draggedItemIndex = index;
  window._draggedItemType = itemType;

  // Also try dataTransfer as fallback
  try {
    event.dataTransfer.setData("text/plain", index);
  } catch (e) {
    /* dataTransfer fallback */
  }

  event.target.style.opacity = "0.5";

  document.querySelectorAll(".eq-slot").forEach((slot) => {
    const slotKey = slot.dataset.slotKey;
    if (!slotKey) return;
    if (
      slotKey === itemType ||
      (itemType === "anel" && slotKey.startsWith("anel")) ||
      (itemType === "colar" && slotKey.startsWith("colar"))
    ) {
      slot.classList.add(MV_CLASS_VALID_DROP);
    } else {
      slot.classList.add("invalid-drop-target");
    }
  });
};

window.handleDragEnd = function (event) {
  event.target.style.opacity = "1";
  document.querySelectorAll(".eq-slot").forEach((slot) => {
    slot.classList.remove(MV_CLASS_VALID_DROP);
    slot.classList.remove("invalid-drop-target");
    slot.classList.remove(MV_CLASS_DRAG_HOVER);
  });
  setTimeout(() => {
    window._draggedItemIndex = null;
    window._draggedItemType = null;
  }, 100);
};

window.handleDragOver = function (event) {
  event.preventDefault(); // Necessary to allow dropping
  const slot = event.currentTarget;
  if (slot.classList.contains(MV_CLASS_VALID_DROP)) {
    slot.classList.add(MV_CLASS_DRAG_HOVER);
  }
};

window.handleDragLeave = function (event) {
  event.currentTarget.classList.remove(MV_CLASS_DRAG_HOVER);
};

window.handleDrop = function (event, targetSlotKey) {
  event.preventDefault();
  event.stopPropagation();
  event.currentTarget.classList.remove(MV_CLASS_DRAG_HOVER);

  let index = window._draggedItemIndex;
  let itemType = window._draggedItemType;

  // Fallback
  if (index == null) {
    const indexStr = event.dataTransfer.getData("text/plain");
    if (indexStr) index = parseInt(indexStr);
  }

  if (index == null) {
    triggerToast(
      "Erro interno: Item n\u00E3o reconhecido no drag and drop.",
      "error",
    );
    return;
  }

  let isValid = false;
  if (targetSlotKey === itemType) isValid = true;
  if (itemType === "anel" && targetSlotKey.startsWith("anel")) isValid = true;
  if (itemType === "colar" && targetSlotKey.startsWith("colar")) isValid = true;

  if (isValid) {
    equipItemToSpecificSlot(index, targetSlotKey);
  } else {
    triggerToast("Este item n\u00E3o pode ser equipado neste slot!", "error");
  }
};

function equipItemToSpecificSlot(index, slotKey) {
  const hero = getActiveHero();
  const item = hero.inventory[index];
  if (!item) return;

  const currentEquipped = hero.equipment[slotKey];
  hero.equipment[slotKey] = item;
  hero.inventory.splice(index, 1);

  if (currentEquipped) {
    hero.inventory.push(currentEquipped);
  }

  commitStorage();
  renderAllEngines();
  if (window.JuiceEngine) {
    window.JuiceEngine.shake("micro");
    const slotEl = document.querySelector(`[data-slot="${slotKey}"]`);
    if (slotEl) {
      window.JuiceEngine.pulseElement(slotEl, "slot-equip-flash", 420);
      const c = window.JuiceEngine.getAnchorCenter(slotEl);
      window.JuiceEngine.spawnSparks(c.x, c.y, { count: 7, color: "#fbbf24", spread: 48, gravity: 10, size: 4 });
    }
  }
  if (window.AudioEngine) {
    window.AudioEngine.play(item.type === "arma" ? "equip_weapon" : "equip_armor");
  }
  triggerToast(`Equipado: ${item.name}`);
}

function equipItemFromInventory(index) {
  const hero = getActiveHero();
  const item = hero.inventory[index];
  if (!item) {
    return;
  }

  // Mapeamento inteligente: preenche slot vazio ou substitui o mais fraco entre 1 e 2
  const slotKey = _getCompareSlotKey(hero, item.type);

  const currentEquipped = hero.equipment[slotKey];
  hero.equipment[slotKey] = item;
  hero.inventory.splice(index, 1);

  if (currentEquipped) {
    hero.inventory.push(currentEquipped);
  }

  commitStorage();
  renderAllEngines();
  if (window.JuiceEngine) {
    window.JuiceEngine.shake("micro");
    const slotEl = document.querySelector(`[data-slot="${slotKey}"]`);
    if (slotEl) {
      window.JuiceEngine.pulseElement(slotEl, "slot-equip-flash", 420);
      const c = window.JuiceEngine.getAnchorCenter(slotEl);
      window.JuiceEngine.spawnSparks(c.x, c.y, { count: 7, color: "#fbbf24", spread: 48, gravity: 10, size: 4 });
    }
  }
  if (window.AudioEngine) {
    window.AudioEngine.play(item.type === "arma" ? "equip_weapon" : "equip_armor");
  }
  triggerToast(`Equipado: ${item.name} → ${slotKey}`);
}

function unequipItem(slotKey) {
  const hero = getActiveHero();
  const item = hero.equipment[slotKey];
  if (!item) {
    return;
  }

  hero.equipment[slotKey] = null;
  hero.inventory.push(item);

  commitStorage();
  renderAllEngines();
  if (window.AudioEngine) window.AudioEngine.play("unequip");
  triggerToast(`Desequipado: ${item.name}`);
}

window.disassembleItem = function (index) {
  const hero = getActiveHero();
  const item = hero.inventory[index];
  if (!item) {
    return;
  }

  // Calcula recompensas
  const goldReturn = Math.floor((item.power || item.damage || 10) * 1.5);
  const materialAmount = Math.floor((item.power || item.damage || 10) / 8) + 2;

  const goodMats = [
    "mithril",
    "prata",
    "ouro_bruto",
    "esmeralda",
    "adamantium",
    "diamante",
    "lagrima_divina",
  ];
  const commonMats = ["ferro", "cobre", "couro", "carvao"];

  // Distribui materiais
  for (let i = 0; i < materialAmount; i++) {
    let chosenMat;
    if (Math.random() /* nosonar */ < 0.45 && item.rarity !== "Normal") {
      chosenMat =
        goodMats[Math.floor(Math.random() /* nosonar */ * goodMats.length)];
    } else {
      chosenMat =
        commonMats[Math.floor(Math.random() /* nosonar */ * commonMats.length)];
    }
    hero.materials[chosenMat] = (hero.materials[chosenMat] || 0) + 1;
  }

  hero.gold += goldReturn;

  const itemName = item.name;
  hero.inventory.splice(index, 1);

  commitStorage();
  renderAllEngines();

  triggerScreenShake("micro");
  if (window.AudioEngine) window.AudioEngine.play("disassemble");
  if (window.JuiceEngine) {
    const pt = window.JuiceEngine.getLastPointer();
    window.JuiceEngine.spawnSparks(pt.x, pt.y, {
      count: 10,
      color: "#f59e0b",
      spread: 68,
      gravity: 48,
      size: 4.5,
    });
  }
  triggerToast(
    `⚒️ ${itemName} foi desmontado com sucesso!<br>+${goldReturn} 🪙 | +${materialAmount} materiais`,
  );
};

function triggerInventorySort(criteria) {
  const hero = getActiveHero();
  if (!hero || hero.inventory.length <= 1) {
    return;
  }
  if (window.AudioEngine) window.AudioEngine.play("bag_rustle");
  const arr = hero.inventory;
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      let shouldSwap = false;
      if (criteria === "dano" && arr[j].power < arr[j + 1].power) {
        shouldSwap = true;
      }
      if (criteria === "raridade") {
        const weight = { Normal: 1, Magico: 2, Raro: 3, Lendario: 4 };
        if (weight[arr[j].rarity] < weight[arr[j + 1].rarity]) {
          shouldSwap = true;
        }
      }
      if (shouldSwap) {
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
      }
    }
  }
  hero.inventory = arr;
  commitStorage();
  renderAllEngines();
  triggerToast(
    `A magia Bubble Sort reordenou fisicamente o seu inventário procedimental.`,
  );
}

// 3. GRIMÓRIO MÍSTICO (MMO / ARPG: HOTBAR 7-SLOTS + ACERVO + INSPETOR)
let selectedGrimoireSkillId = null;
let activeGrimoireFilter = "all";

const GRIMOIRE_EFFECT_LABELS = {
  bleed: "Sangramento",
  blind: "Cegueira",
  blind_self: "Autocegueira",
  blood_to_mana: "Sangue em Mana",
  buff_atk: "Bônus de Ataque",
  buff_def: "Escudo Defensivo",
  burn: "Queimadura",
  crit_bonus: "Crítico Aprimorado",
  dodge: "Esquiva Garantida",
  execute: "Execução",
  freeze: "Congelamento",
  heal: "Cura",
  heal_self: "Cura Própria",
  ignoreDef: "Ignora Defesa",
  lifeSteal: "Roubo de Vida",
  ma_fury_buff: "Fúria Ancestral",
  poison: "Veneno",
  reflectDmg: "Refletir Dano",
  regen: "Regeneração",
  sacrificeMinion: "Sacrifício Sombrio",
  self_dmg: "Custo Vital",
  stun: "Atordoamento",
  summonMinion: "Invocação",
};

const GRIMOIRE_STAT_LABELS = {
  forca: "Força",
  constituicao: "Constituição",
  agilidade: "Agilidade",
  inteligencia: "Inteligência",
  sabedoria: "Sabedoria",
};

function getGrimoireClassKey(heroClass) {
  return heroClass === "Bárbaro" ? "Barbaro" : heroClass;
}

function getGrimoireUltimateResource(heroClass) {
  if (["Bárbaro", "Barbaro"].includes(heroClass)) return "Adrenalina";
  if (heroClass === "Guerreiro") return "Fúria";
  if (heroClass === "Paladino") return "Fé";
  if (heroClass === "Ranger") return "Foco";
  if (["Necromante", "Arcanista"].includes(heroClass)) return "Almas";
  return "Energia";
}

function getGrimoireSkillCostLabel(heroClass, skill) {
  if (!skill) return "0 MP";
  if (skill.costType === "focus" || skill.costType === "ultimate") {
    return `100 ${getGrimoireUltimateResource(heroClass)}`;
  }
  return `${skill.cost} MP`;
}

function getGrimoireTypeSlug(typeStr) {
  return `type-${String(typeStr || "fisico")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")}`;
}

function renderGrimoireRankPips(currentRank, maxRank = 5) {
  const isMaxed = currentRank >= maxRank;
  let html = '<span class="g-rank-pips" aria-label="Rank">';
  for (let i = 1; i <= maxRank; i++) {
    const cls = i <= currentRank ? (isMaxed ? "g-pip filled maxed" : "g-pip filled") : "g-pip";
    html += `<span class="${cls}"></span>`;
  }
  html += "</span>";
  return html;
}

function evaluateGrimoireReqs(hero, skill, classSkills) {
  const reqs = [];
  if (skill.reqStat) {
    const statId = skill.reqStat.id;
    const statLabel = GRIMOIRE_STAT_LABELS[statId] || statId;
    const currentVal = (hero.attributes && hero.attributes[statId]) || 0;
    const met = currentVal >= skill.reqStat.value;
    reqs.push({
      met,
      text: `${statLabel} ${currentVal}/${skill.reqStat.value}`,
    });
  }
  if (skill.reqSkill) {
    const reqObj = classSkills.find((s) => s.id === skill.reqSkill.id);
    const reqName = reqObj ? reqObj.name : skill.reqSkill.id;
    const curRank = (hero.skills && hero.skills[skill.reqSkill.id]) || 0;
    const met = curRank >= skill.reqSkill.rank;
    reqs.push({
      met,
      text: `${reqName} Rank ${curRank}/${skill.reqSkill.rank}`,
    });
  }
  const allMet = reqs.every((r) => r.met);
  return { reqs, allMet };
}

window.selectGrimoireSkill = function (skillId) {
  selectedGrimoireSkillId = skillId;
  renderGrimorioTab();
};

window.setGrimoireFilter = function (filterMode, btnEl) {
  activeGrimoireFilter = filterMode || "all";
  const tabsWrap = document.getElementById("grimoire-filter-tabs");
  if (tabsWrap) {
    tabsWrap.querySelectorAll(".grimoire-filter-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.gfilter === activeGrimoireFilter);
    });
  } else if (btnEl) {
    btnEl.classList.add("active");
  }
  renderGrimorioTab();
};

// ====================== ESCALA REAL DE HABILIDADES (RANK 1–5 + BUILD) ======================
function getSkillRankMultiplier(rank, kind = "damage") {
  const r = Math.max(1, Math.min(5, Math.floor(Number(rank) || 1)));
  if (kind === "heal") {
    const table = [1.0, 1.18, 1.36, 1.54, 1.8];
    return table[r - 1];
  }
  if (kind === "buff") {
    const table = [1.0, 1.2, 1.4, 1.6, 1.85];
    return table[r - 1];
  }
  // damage: +15% por rank, +20% no despertar Rank 5 (1.65x total)
  const table = [1.0, 1.15, 1.3, 1.45, 1.65];
  return table[r - 1];
}

function normalizeAtkBuffBasePercent(rawVal) {
  const v = Number(rawVal);
  if (!Number.isFinite(v) || v <= 0) return 20;
  if (v > 1 && v <= 4) return Math.round((v - 1) * 100);
  if (v > 0 && v <= 1) return Math.round(v * 100);
  return Math.round(v);
}

function getSkillReflectRatio(skillObj, rank) {
  const r = Math.max(1, Math.min(5, Math.floor(Number(rank) || 1)));
  const base = Number((skillObj && skillObj.effect && skillObj.effect.value) || 0.5);
  const maxVal = Math.max(base, 1.0);
  const ratio = base + ((maxVal - base) * (r - 1)) / 4;
  return parseFloat(ratio.toFixed(3));
}

function computeSkillBaseRawPower(hero, calc, skillObj, rankOverride) {
  if (!hero || !skillObj) return 0;
  const ratio = Number(skillObj.ratio) || 0;
  if (ratio <= 0) return 0;
  const rank = rankOverride !== undefined ? rankOverride : (hero.skills && hero.skills[skillObj.id]) || 1;
  const statKey = skillObj.stats || skillObj.stat || "forca";
  const statVal = Number((hero.attributes && hero.attributes[statKey]) || 10);
  const combatAtk = Number(calc && calc.attack) || 10;
  // Combina Poder da Build (Arma, Anéis, Forja, Têmpera, Panteão, Aliados) + Atributo da Skill
  const hybridBase = combatAtk * 0.65 + statVal * 1.6;
  const sealSkillMult = 1 + ((calc && calc.passives && calc.passives.skillPowerBonus) || 0);
  return Math.max(
    1,
    Math.round(hybridBase * ratio * getSkillRankMultiplier(rank, "damage") * sealSkillMult),
  );
}

function computeSkillHealPower(hero, calc, skillObj, rankOverride) {
  if (!hero || !skillObj) return 0;
  const rank = rankOverride !== undefined ? rankOverride : (hero.skills && hero.skills[skillObj.id]) || 1;
  const statKey = skillObj.stats || skillObj.stat || "sabedoria";
  const statVal = Number((hero.attributes && hero.attributes[statKey]) || 10);
  const healRatio = Number((skillObj.effect && skillObj.effect.ratio) || 1.5);
  const maxHp = Number(calc && calc.maxHp) || 150;
  const baseHeal = statVal * healRatio * 1.4 + maxHp * 0.06 * healRatio;
  const sealHealMult =
    (Number(calc && calc.passives && calc.passives.healPower) || 1) *
    (1 + ((calc && calc.passives && calc.passives.healBonus) || 0));
  return Math.max(
    10,
    Math.round(baseHeal * getSkillRankMultiplier(rank, "heal") * sealHealMult),
  );
}

function formatRankMetricPair(currentRank, displayRank, nextRank, labels) {
  return {
    curLabel: currentRank > 0 ? `${labels.curActive} (Rank ${displayRank})` : labels.curBase,
    curText: labels.curText,
    nextLabel: nextRank ? `No Rank ${nextRank}` : "Rank Máximo",
    nextText: nextRank ? labels.nextText : labels.maxText,
  };
}

function buildSkillPreviewMetrics(hero, calc, skillObj, currentRank) {
  const displayRank = Math.max(1, currentRank || 1);
  const nextRank = displayRank < 5 ? displayRank + 1 : null;
  const effType = skillObj && skillObj.effect ? skillObj.effect.type : "";
  const ratio = Number(skillObj && skillObj.ratio) || 0;

  if (effType === "heal" || effType === "heal_self") {
    const cur = computeSkillHealPower(hero, calc, skillObj, displayRank);
    const nxt = nextRank ? computeSkillHealPower(hero, calc, skillObj, nextRank) : null;
    return formatRankMetricPair(currentRank, displayRank, nextRank, {
      curActive: "Cura Atual",
      curBase: "Cura no Rank 1",
      curText: `~${cur} HP`,
      nextText: nxt ? `~${nxt} HP (+${nxt - cur})` : "",
      maxText: "Desperto (1.80×)",
    });
  }
  if (effType === "reflectDmg") {
    const curPct = Math.round(getSkillReflectRatio(skillObj, displayRank) * 100);
    const nxtPct = nextRank ? Math.round(getSkillReflectRatio(skillObj, nextRank) * 100) : null;
    return formatRankMetricPair(currentRank, displayRank, nextRank, {
      curActive: "Reflexão",
      curBase: "Reflexão no Rank 1",
      curText: `${curPct}% do dano`,
      nextText: nxtPct ? `${nxtPct}% (+${nxtPct - curPct}%)` : "",
      maxText: "100% Integral",
    });
  }
  if (ratio <= 0 && (effType === "buff_def" || effType === "buff_atk")) {
    const isAtk = effType === "buff_atk";
    const baseVal = isAtk ? normalizeAtkBuffBasePercent(skillObj.effect.value) : Number(skillObj.effect.value) || 20;
    const cur = Math.round(baseVal * getSkillRankMultiplier(displayRank, "buff"));
    const nxt = nextRank ? Math.round(baseVal * getSkillRankMultiplier(nextRank, "buff")) : null;
    const unit = isAtk ? "% ATK" : " DEF";
    return formatRankMetricPair(currentRank, displayRank, nextRank, {
      curActive: "Bônus",
      curBase: "Bônus no Rank 1",
      curText: `+${cur}${unit}`,
      nextText: nxt ? `+${nxt}${unit} (+${nxt - cur})` : "",
      maxText: "Poder Máximo",
    });
  }
  if (ratio > 0) {
    const cur = computeSkillBaseRawPower(hero, calc, skillObj, displayRank);
    const nxt = nextRank ? computeSkillBaseRawPower(hero, calc, skillObj, nextRank) : null;
    return formatRankMetricPair(currentRank, displayRank, nextRank, {
      curActive: "Poder Real",
      curBase: "Poder no Rank 1",
      curText: `~${cur} Dano`,
      nextText: nxt ? `~${nxt} (+${nxt - cur})` : "",
      maxText: "Desperto (1.65×)",
    });
  }
  return null;
}

window.getSkillRankMultiplier = getSkillRankMultiplier;
window.getSkillReflectRatio = getSkillReflectRatio;
window.computeSkillBaseRawPower = computeSkillBaseRawPower;
window.computeSkillHealPower = computeSkillHealPower;

function renderGrimorioTab() {
  const hero = getActiveHero();
  const shelf = document.getElementById("skills-shelf-mesh");
  const equippedBar = document.getElementById("skills-equipped-mesh");
  const inspector = document.getElementById("grimoire-inspector-mesh");

  if (!shelf || !hero) return;
  shelf.innerHTML = "";
  if (equippedBar) equippedBar.innerHTML = "";

  if (!hero.skills) hero.skills = {};
  if (!hero.equippedSkills) hero.equippedSkills = [];

  const totalEquipped = hero.equippedSkills.length;
  const freePtsEl = document.getElementById("skills-free-points");
  if (freePtsEl) freePtsEl.innerText = `${hero.skillPoints || 0}`;
  const eqCountEl = document.getElementById("skills-equipped-count");
  if (eqCountEl) eqCountEl.innerText = `${totalEquipped}/7`;

  // Sincroniza estado visual das abas de filtro
  const tabsWrap = document.getElementById("grimoire-filter-tabs");
  if (tabsWrap) {
    tabsWrap.querySelectorAll(".grimoire-filter-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.gfilter === activeGrimoireFilter);
    });
  }

  const className = getGrimoireClassKey(hero.class);
  const classSkills = MASTER_SKILLS_DATA[className] || [];

  // Garante uma skill selecionada válida para o inspetor lateral
  if (
    !selectedGrimoireSkillId ||
    !classSkills.some((s) => s.id === selectedGrimoireSkillId)
  ) {
    const firstEquipped = hero.equippedSkills.find((id) =>
      classSkills.some((s) => s.id === id),
    );
    selectedGrimoireSkillId =
      firstEquipped || (classSkills[0] ? classSkills[0].id : null);
  }

  // 1. RENDERIZA HOTBAR DE 7 SLOTS EQUIPADOS ([5], [6], [7], [8], [9], [0], [-])
  const grimoireHotkeys = ["5", "6", "7", "8", "9", "0", "-"];
  if (equippedBar) {
    let barHtml = "";
    for (let slotIdx = 0; slotIdx < 7; slotIdx++) {
      const hotkeyNum = grimoireHotkeys[slotIdx] || String(slotIdx + 5);
      const skillId = hero.equippedSkills[slotIdx];
      const skill = skillId ? classSkills.find((s) => s.id === skillId) : null;

      if (skill) {
        const rank = hero.skills[skill.id] || 0;
        const typeCls = getGrimoireTypeSlug(skill.type);
        const isSel = skill.id === selectedGrimoireSkillId;
        barHtml += `
          <div class="grimoire-hotbar-slot filled ${typeCls} ${isSel ? "is-selected" : ""}" onclick="window.selectGrimoireSkill('${skill.id}')">
            <span class="gh-keybind">${hotkeyNum}</span>
            <button class="gh-unequip-btn" title="Desequipar da barra" onclick="event.stopPropagation(); toggleSkillEquip('${skill.id}')">×</button>
            <div class="gh-icon-frame">
              ${skill.icon ? `<img src="${skill.icon}" width="48" height="48" alt="${skill.name}" onerror="this.style.display='none'">` : `<span class="gh-fallback-sigil">✦</span>`}
            </div>
            <div class="gh-slot-name" title="${skill.name}">${skill.name}</div>
            <div class="gh-slot-meta">
              <span class="gh-cost">${getGrimoireSkillCostLabel(hero.class, skill)}</span>
              ${renderGrimoireRankPips(rank)}
            </div>
          </div>
        `;
      } else {
        barHtml += `
          <div class="grimoire-hotbar-slot empty">
            <span class="gh-keybind">${hotkeyNum}</span>
            <span class="gh-empty-rune">✦</span>
            <span class="gh-empty-label">Slot Livre</span>
          </div>
        `;
      }
    }
    equippedBar.innerHTML = barHtml;
  }

  // 2. RENDERIZA GRADE COMPACTA DO ACERVO ANCESTRAL
  let rosterHtml = "";
  let visibleCount = 0;

  classSkills.forEach((skill) => {
    const currentRank = hero.skills[skill.id] || 0;
    const isMaxed = currentRank >= 5;
    const isEquipped = hero.equippedSkills.includes(skill.id);
    const reqStatus = evaluateGrimoireReqs(hero, skill, classSkills);
    const isLocked = currentRank === 0 && !reqStatus.allMet;

    if (activeGrimoireFilter === "learned" && currentRank === 0) return;
    if (activeGrimoireFilter === "equipped" && !isEquipped) return;
    if (activeGrimoireFilter === "locked" && !isLocked) return;

    visibleCount++;
    const typeCls = getGrimoireTypeSlug(skill.type);
    const isSel = skill.id === selectedGrimoireSkillId;
    const effectLabel = skill.effect
      ? GRIMOIRE_EFFECT_LABELS[skill.effect.type] || skill.effect.type
      : "";

    const isUltimate = /ultimate/i.test(skill.name || "");
    const cleanSkillName = (skill.name || "").replace(/\s*\(ULTIMATE\)/i, "");
    let stateBadge = "";
    if (isEquipped) {
      const slotPos = hero.equippedSkills.indexOf(skill.id) + 5;
      stateBadge = `<span class="gt-badge badge-equipped">Slot [${slotPos}]</span>`;
    } else if (isMaxed) {
      stateBadge = `<span class="gt-badge badge-master">Mestre</span>`;
    } else if (isLocked) {
      stateBadge = `<span class="gt-badge badge-locked">Bloqueada</span>`;
    } else if (currentRank > 0) {
      stateBadge = `<span class="gt-badge badge-learned">Aprendida</span>`;
    }
    const ultBadge = isUltimate ? `<span class="gt-badge badge-ultimate">Ultimate</span>` : "";

    rosterHtml += `
      <div class="grimoire-skill-tile ${typeCls} ${isSel ? "is-selected" : ""} ${isMaxed ? "maxed-out" : ""} ${isLocked ? "is-locked" : ""}" onclick="window.selectGrimoireSkill('${skill.id}')">
        <div class="gt-icon-socket">
          ${skill.icon ? `<img src="${skill.icon}" width="54" height="54" alt="${cleanSkillName}" onerror="this.style.display='none'">` : `<span class="gh-fallback-sigil">✦</span>`}
        </div>
        <div class="gt-body">
          <div class="gt-top-row">
            <span class="gt-name" title="${skill.name}">${cleanSkillName}</span>
            <span class="gt-badges">${ultBadge}${stateBadge}</span>
          </div>
          <div class="gt-meta-row">
            <span class="gt-chip chip-cost">${getGrimoireSkillCostLabel(hero.class, skill)}</span>
            <span class="gt-chip chip-type">${skill.type}</span>
            ${effectLabel ? `<span class="gt-chip chip-effect">${effectLabel}</span>` : ""}
          </div>
          <div class="gt-bottom-row">
            ${renderGrimoireRankPips(currentRank)}
            <span class="gt-rank-text">Rank ${currentRank}/5</span>
          </div>
        </div>
      </div>
    `;
  });

  if (visibleCount === 0) {
    rosterHtml = `<div class="grimoire-empty-filter">Nenhuma técnica corresponde ao filtro selecionado.</div>`;
  }
  shelf.innerHTML = rosterHtml;

  // 3. RENDERIZA PAINEL INSPETOR LATERAL (TOMO DETALHADO)
  if (inspector) {
    const selSkill = classSkills.find((s) => s.id === selectedGrimoireSkillId);
    if (!selSkill) {
      inspector.innerHTML = `<div class="grimoire-inspector-card"><p class="gi-empty">Selecione uma habilidade no acervo para inspecionar seus segredos.</p></div>`;
    } else {
      const rank = hero.skills[selSkill.id] || 0;
      const isMaxed = rank >= 5;
      const isEquipped = hero.equippedSkills.includes(selSkill.id);
      const equippedSlot = isEquipped ? hero.equippedSkills.indexOf(selSkill.id) + 5 : null;
      const typeCls = getGrimoireTypeSlug(selSkill.type);
      const reqStatus = evaluateGrimoireReqs(hero, selSkill, classSkills);
      const statLabel = GRIMOIRE_STAT_LABELS[selSkill.stats] || selSkill.stats;
      const effectParts = [];
      if (selSkill.effect && selSkill.effect.type) {
        effectParts.push(GRIMOIRE_EFFECT_LABELS[selSkill.effect.type] || selSkill.effect.type);
      }
      if (selSkill.secondaryEffect && selSkill.secondaryEffect.type) {
        effectParts.push(GRIMOIRE_EFFECT_LABELS[selSkill.secondaryEffect.type] || selSkill.secondaryEffect.type);
      }
      const effectLabel = effectParts.length > 0 ? effectParts.join(" + ") : "Dano / Ação Direta";

      const canUpgrade = !isMaxed && (hero.skillPoints || 0) > 0 && reqStatus.allMet;
      let upgradeBtnLabel = "Aprofundar (+1 Rank)";
      if (isMaxed) upgradeBtnLabel = "Iluminação Alcançada";
      else if (!reqStatus.allMet) upgradeBtnLabel = "Requisito Pendente";
      else if ((hero.skillPoints || 0) <= 0) upgradeBtnLabel = "Sem Pontos de Erudição";

      const nextFreeSlot = Math.min(hero.equippedSkills.length + 5, 11);
      const equipBtnLabel = isEquipped
        ? `Desequipar do Slot [${equippedSlot}]`
        : rank === 0
          ? "Aprenda (Rank 1) para Equipar"
          : hero.equippedSkills.length >= 7
            ? "Barra Cheia (7/7)"
            : `Equipar no Slot [${nextFreeSlot}]`;

      const canEquipToggle = isEquipped || (rank > 0 && hero.equippedSkills.length < 7);

      const reqsHtml =
        reqStatus.reqs.length > 0
          ? `<div class="gi-reqs-box">
              ${reqStatus.reqs
                .map(
                  (r) =>
                    `<div class="gi-req-item ${r.met ? "req-met" : "req-missing"}">
                      <span>${r.met ? "✓" : "✗"}</span>
                      <span>Requisito: ${r.text}</span>
                    </div>`,
                )
                .join("")}
            </div>`
          : "";

      const masteryPct = Math.min(100, Math.round((rank / 5) * 100));
      const liveCalc = typeof computeLiveStats === "function" ? computeLiveStats() : { attack: 15, maxHp: 150 };
      const previewMetrics = buildSkillPreviewMetrics(hero, liveCalc, selSkill, rank);
      const rankScaleBoxesHtml = previewMetrics
        ? `
            <div class="gi-metric-box">
              <span class="gi-metric-label">${previewMetrics.curLabel}</span>
              <strong class="gi-metric-val val-gold">${previewMetrics.curText}</strong>
            </div>
            <div class="gi-metric-box">
              <span class="gi-metric-label">${previewMetrics.nextLabel}</span>
              <strong class="gi-metric-val" style="color:#4ade80;">${previewMetrics.nextText}</strong>
            </div>
          `
        : "";

      const skillIconHtml = selSkill.icon
        ? `<img src="${selSkill.icon}" width="72" height="72" alt="${selSkill.name}" onerror="this.style.display='none'">`
        : `<span class="gh-fallback-sigil">✦</span>`;

      inspector.innerHTML = `
        <div class="grimoire-inspector-card ${typeCls} ${isMaxed ? "maxed-out" : ""}">
          <div class="gi-head">
            <div class="gi-icon-frame">
              ${skillIconHtml}
            </div>
            <div class="gi-head-info">
              <div class="gi-type-line">
                <span class="gi-type-tag">${selSkill.type}</span>
                <span class="gi-cost-tag">${getGrimoireSkillCostLabel(hero.class, selSkill)}</span>
              </div>
              <h4 class="gi-title">${selSkill.name}</h4>
              <div class="gi-rank-line">
                ${renderGrimoireRankPips(rank)}
                <span class="gi-rank-label">Rank ${rank} / 5</span>
              </div>
              <div class="gi-mastery-bar"><div class="gi-mastery-fill" style="width:${masteryPct}%"></div></div>
            </div>
          </div>

          <div class="gi-metrics-grid">
            <div class="gi-metric-box">
              <span class="gi-metric-label">Escala de Poder</span>
              <strong class="gi-metric-val val-gold">${statLabel} + ATK (×${selSkill.ratio})</strong>
            </div>
            <div class="gi-metric-box">
              <span class="gi-metric-label">Efeito Especial</span>
              <strong class="gi-metric-val val-arcane">${effectLabel}</strong>
            </div>
            ${rankScaleBoxesHtml}
          </div>

          ${reqsHtml}

          <div class="gi-desc-block">
            <div class="gi-block-title">Descrição Arcana</div>
            <p class="gi-desc-text">${selSkill.desc}</p>
          </div>

          <div class="gi-awakening-box ${isMaxed ? "unlocked" : ""}">
            <div class="gi-awakening-head">
              <span>${isMaxed ? "✦ Poder Desperto Ativo" : "Selo Adormecido — Rank 5"}</span>
            </div>
            <p class="gi-awakening-text">${selSkill.passives}</p>
          </div>

          <div class="gi-actions">
            <button class="gi-btn gi-btn-upgrade" ${canUpgrade ? "" : "disabled"} onclick="upgradeSkillRank('${selSkill.id}')">
              ${upgradeBtnLabel}
            </button>
            <button class="gi-btn ${isEquipped ? "gi-btn-unequip" : "gi-btn-equip"}" ${canEquipToggle ? "" : "disabled"} onclick="toggleSkillEquip('${selSkill.id}')">
              ${equipBtnLabel}
            </button>
          </div>
        </div>
      `;
    }
  }

  updateFusionDropdowns();
}

function updateFusionDropdowns() {
  if (window.FusionEngine && typeof window.FusionEngine.renderAltar === "function") {
    window.FusionEngine.renderAltar();
  }
}

function upgradeSkillRank(id) {
  const hero = getActiveHero();
  const className = getGrimoireClassKey(hero.class);
  const classSkills = MASTER_SKILLS_DATA[className] || [];
  const sk = classSkills.find((s) => s.id === id);

  if (sk && sk.reqStat && (hero.attributes[sk.reqStat.id] || 0) < sk.reqStat.value) {
    const statLabel = GRIMOIRE_STAT_LABELS[sk.reqStat.id] || sk.reqStat.id;
    return triggerToast(`Requisito não atendido: ${statLabel} >= ${sk.reqStat.value}`);
  }

  if (sk && sk.reqSkill) {
    const reqRank = (hero.skills && hero.skills[sk.reqSkill.id]) || 0;
    if (reqRank < sk.reqSkill.rank) {
      return triggerToast(`Habilidade anterior insuficiente (Requer Rank ${sk.reqSkill.rank})`);
    }
  }

  if (hero.skillPoints > 0 && (hero.skills[id] || 0) < 5) {
    hero.skills[id] = (hero.skills[id] || 0) + 1;
    hero.skillPoints--;
    selectedGrimoireSkillId = id;
    commitStorage();
    renderAllEngines();
    triggerToast("O selo místico da habilidade foi quebrado e expandido!");
  } else if (hero.skillPoints <= 0) {
    triggerToast("Pontos de Erudição insuficientes!");
  }
}

window.toggleSkillEquip = function (id) {
  const hero = getActiveHero();
  if (!hero) return;
  if (!hero.equippedSkills) hero.equippedSkills = [];

  const index = hero.equippedSkills.indexOf(id);
  if (index > -1) {
    // Desequipa
    hero.equippedSkills.splice(index, 1);
  } else {
    // Equipa
    if (hero.equippedSkills.length >= 7) {
      return triggerToast(
        "Você só pode equipar até 7 magias ativas no deck de combate.",
      );
    }
    hero.equippedSkills.push(id);
  }
  commitStorage();
  renderAllEngines();
};

// 4. COMPANHEIROS / GUILDA DOS RENEGADOS (DELEGADO AO GuildEngine.js)
function renderCompanionsTab() {
  if (window.GuildEngine && typeof window.GuildEngine.refresh === "function") {
    window.GuildEngine.refresh();
  }
}
function interactCompanion(id) {
  if (window.GuildEngine && typeof window.GuildEngine.interactCompanion === "function") {
    window.GuildEngine.interactCompanion(id);
  }
}
function toggleCompanion(id) {
  if (window.GuildEngine && typeof window.GuildEngine.toggleCompanion === "function") {
    window.GuildEngine.toggleCompanion(id);
  }
}
function summonCompanion() {
  if (window.GuildEngine && typeof window.GuildEngine.summonCompanion === "function") {
    window.GuildEngine.summonCompanion();
  }
}
function exploreCompanion(id) {
  if (window.GuildEngine && typeof window.GuildEngine.exploreCompanion === "function") {
    window.GuildEngine.exploreCompanion(id);
  }
}
function buyGuildUpgrade(id) {
  if (window.GuildEngine && typeof window.GuildEngine.buyGuildUpgrade === "function") {
    window.GuildEngine.buyGuildUpgrade(id);
  }
}

// 5. A MINA ABISSAL (ESCAVAÇÃO TÁTICA + 3 FERRAMENTAS + PICARETA + ARCA)
const MINE_COLS = 6;
const MINE_ROWS = 5;

const MINE_PICKAXE_TIERS = [
  { level: 1, name: "Picareta de Ferro", doubleChance: 0.15, maxTier: 2, nextGold: 400, nextMatId: "ferro", nextMatQty: 8, perk: "15% Colheita Dupla • Veios até Tier 2" },
  { level: 2, name: "Picareta de Aço Temperado", doubleChance: 0.3, maxTier: 3, nextGold: 950, nextMatId: "prata", nextMatQty: 8, perk: "30% Colheita Dupla • Libera Mithril, Esmeralda e Rubi" },
  { level: 3, name: "Picareta de Mithril Rúnico", doubleChance: 0.45, maxTier: 4, nextGold: 2200, nextMatId: "mithril", nextMatQty: 8, perk: "45% Colheita Dupla • Libera Adamantium e Diamante" },
  { level: 4, name: "Picareta de Adamantium Abissal", doubleChance: 0.65, maxTier: 4, nextGold: 0, nextMatId: null, nextMatQty: 0, perk: "65% Colheita Dupla • Geodos Ricos garantidos!" },
];

const MINE_MATERIAL_TIERS = {
  ferro: { key: "t1", label: "Comum" },
  cobre: { key: "t1", label: "Comum" },
  carvao: { key: "t1", label: "Comum" },
  couro: { key: "t1", label: "Comum" },
  prata: { key: "t2", label: "Raro" },
  ouro_bruto: { key: "t2", label: "Raro" },
  quartzo: { key: "t2", label: "Raro" },
  escamas: { key: "t2", label: "Raro" },
  mithril: { key: "t3", label: "Épico" },
  esmeralda: { key: "t3", label: "Épico" },
  rubi: { key: "t3", label: "Épico" },
  pano_espectral: { key: "t3", label: "Épico" },
  adamantium: { key: "t4", label: "Abissal" },
  platina: { key: "t4", label: "Abissal" },
  diamante: { key: "t4", label: "Abissal" },
  chifre_demoniaco: { key: "t4", label: "Abissal" },
  essencia_menor: { key: "t2", label: "Essência" },
  essencia_maior: { key: "t3", label: "Essência" },
  essencia_epica: { key: "t4", label: "Essência" },
  lagrima_divina: { key: "t4", label: "Relíquia" },
  erva_sangue: { key: "alchemy", label: "Alquimia" },
  gosma_toxica: { key: "alchemy", label: "Alquimia" },
  flor_lotus: { key: "alchemy", label: "Alquimia" },
  raiz_forte: { key: "alchemy", label: "Alquimia" },
  cogumelo_umbrifugo: { key: "alchemy", label: "Alquimia" },
};

let mineBoardState = [];
let activeMineTool = "pickaxe";
let activeMineVaultFilter = "all";
let mineShowUndiscovered = false;

function getHeroPickaxeTier(hero) {
  const lvl = Math.max(1, Math.min(4, (hero && hero.pickaxeLevel) || 1));
  return MINE_PICKAXE_TIERS[lvl - 1];
}

function rollMineMaterial(level, hero) {
  const pickTier = getHeroPickaxeTier(hero);
  const t1 = ["ferro", "cobre", "carvao", "couro"];
  const t2 = ["prata", "ouro_bruto", "quartzo", "escamas", "essencia_menor"];
  const t3 = ["mithril", "esmeralda", "rubi", "pano_espectral", "essencia_maior"];
  const t4 = ["adamantium", "platina", "diamante", "chifre_demoniaco", "essencia_epica"];

  let pool = [...t1];
  if (level >= 3 || pickTier.maxTier >= 2) pool = pool.concat(t2);
  if (level >= 8 || pickTier.maxTier >= 3) pool = pool.concat(t3);
  if (level >= 14 || pickTier.maxTier >= 4) pool = pool.concat(t4);

  return pool[Math.floor(Math.random() * pool.length)];
}

function getMineNeighbors(idx) {
  const r = Math.floor(idx / MINE_COLS);
  const c = idx % MINE_COLS;
  const out = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < MINE_ROWS && nc >= 0 && nc < MINE_COLS) {
        out.push(nr * MINE_COLS + nc);
      }
    }
  }
  return out;
}

function getMineCrossIndices(idx) {
  const r = Math.floor(idx / MINE_COLS);
  const c = idx % MINE_COLS;
  const candidates = [
    [r, c],
    [r - 1, c],
    [r + 1, c],
    [r, c - 1],
    [r, c + 1],
  ];
  return candidates
    .filter(([nr, nc]) => nr >= 0 && nr < MINE_ROWS && nc >= 0 && nc < MINE_COLS)
    .map(([nr, nc]) => nr * MINE_COLS + nc);
}

window.selectMineTool = function (toolId) {
  activeMineTool = toolId || "pickaxe";
  renderMineWorkspaceUI();
};

window.setMineVaultFilter = function (filterKey) {
  activeMineVaultFilter = filterKey || "all";
  renderMineVault();
};

window.toggleMineShowAll = function () {
  mineShowUndiscovered = !mineShowUndiscovered;
  renderMineVault();
};

window.goToCampFromMine = function () {
  if (typeof switchTab === "function") switchTab("tab-acampamento");
};

window.upgradeHeroPickaxe = function () {
  const hero = getActiveHero();
  if (!hero) return;
  const cur = getHeroPickaxeTier(hero);
  if (cur.level >= 4) return triggerToast("Sua picareta já atingiu o ápice abissal!");

  const matName = (ALL_MATERIALS.find((m) => m.id === cur.nextMatId) || {}).name || cur.nextMatId;
  const haveMat = (hero.materials && hero.materials[cur.nextMatId]) || 0;
  if ((hero.gold || 0) < cur.nextGold) {
    return triggerToast(`Ouro insuficiente! Necessário: ${cur.nextGold} PO.`);
  }
  if (haveMat < cur.nextMatQty) {
    return triggerToast(`Material insuficiente! Necessário: ${cur.nextMatQty}x ${matName}.`);
  }

  hero.gold -= cur.nextGold;
  hero.materials[cur.nextMatId] -= cur.nextMatQty;
  hero.pickaxeLevel = cur.level + 1;
  const next = getHeroPickaxeTier(hero);
  if (window.AudioEngine) window.AudioEngine.play("weapon_upgrade");
  commitStorage();
  renderAllEngines();
  triggerToast(`✦ Picareta aprimorada para ${next.name}!`);
};

window.generateMineGrid = function (level) {
  const hero = getActiveHero();
  const lvl = Math.max(1, level || (hero ? hero.dungeonLevel : 1));
  const pickTier = getHeroPickaxeTier(hero);
  const total = MINE_COLS * MINE_ROWS;

  // Monta distribuição balanceada e embaralha (Fisher-Yates)
  const slots = [];
  slots.push({ type: "chest", value: lvl });
  const geodeCount = pickTier.level >= 4 ? 2 : 1;
  for (let i = 0; i < geodeCount; i++) {
    slots.push({ type: "geode", value: rollMineMaterial(lvl + 4, hero) });
  }
  const oreCount = 8;
  for (let i = 0; i < oreCount; i++) {
    slots.push({ type: "material", value: rollMineMaterial(lvl, hero) });
  }
  for (let i = 0; i < 3; i++) {
    slots.push({ type: "gold", value: Math.floor(lvl * 12 + 25 + Math.random() * 20) });
  }
  const hazardCount = 4;
  for (let i = 0; i < hazardCount; i++) {
    slots.push({ type: "hazard", value: Math.floor(lvl * 9 + 10) });
  }
  while (slots.length < total) {
    slots.push({ type: "empty", value: null });
  }

  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }

  mineBoardState = slots.map((item, idx) => ({
    idx,
    type: item.type,
    value: item.value,
    revealed: false,
    scanned: false,
    disarmed: false,
    foundQty: 0,
  }));

  const resEl = document.getElementById("mining-result");
  if (resEl) {
    resEl.innerHTML = "Nova fissura exposta. Use a Picareta, o Sonar 3×3 ou a Carga Explosiva com estratégia.";
  }
  renderMineWorkspaceUI();
};

function renderMineCellInnerHtml(cell) {
  if (!cell.revealed) {
    if (!cell.scanned) return `<span class="mine-rock-rune">◆</span>`;
    if (cell.type === "chest") return `<span class="mine-scan-glyph">❖</span>`;
    if (cell.type === "material" || cell.type === "geode" || cell.type === "gold") {
      return `<span class="mine-scan-glyph">✦</span>`;
    }
    if (cell.type === "hazard") return `<span class="mine-scan-glyph">!</span>`;
    return `<span class="mine-scan-glyph">·</span>`;
  }

  if (cell.type === "material" || cell.type === "geode") {
    const mat = ALL_MATERIALS.find((m) => m.id === cell.value) || ALL_MATERIALS[0];
    return `
      <img class="mine-ore-img" src="${mat.icon}" width="38" height="38" alt="${mat.name}" style="--ore-color:${mat.color};">
      <span class="mine-cell-badge">+${cell.foundQty || 1}</span>
    `;
  }
  if (cell.type === "chest") {
    return `
      <span class="mine-cell-svg" style="--cell-svg: url('/assets/images/icons/shield.svg'); --cell-svg-color:#fde68a;"></span>
      <span class="mine-cell-badge">BAÚ</span>
    `;
  }
  if (cell.type === "gold") {
    return `
      <span class="mine-cell-svg" style="--cell-svg: url('/assets/images/icons/slots/ring.svg'); --cell-svg-color:#fbbf24;"></span>
      <span class="mine-cell-badge">+${cell.value}</span>
    `;
  }
  if (cell.type === "hazard") {
    const color = cell.disarmed ? "#34d399" : "#ef4444";
    return `<span class="mine-cell-svg" style="--cell-svg: url('/assets/images/icons/skull.svg'); --cell-svg-color:${color};"></span>`;
  }

  // Eco Geológico (bloco vazio revela perigos vizinhos + faísca se há veio/baú ao lado)
  const neighbors = getMineNeighbors(cell.idx).map((n) => mineBoardState[n]);
  const adjHazards = neighbors.filter((n) => n && n.type === "hazard" && !n.revealed).length;
  const adjValuable = neighbors.some(
    (n) => n && !n.revealed && (n.type === "material" || n.type === "geode" || n.type === "chest"),
  );
  const spark = adjValuable ? `<span class="mine-vein-spark" title="Eco de veio ou baú próximo!"></span>` : "";
  const center =
    adjHazards > 0
      ? `<span class="mine-echo-num" title="${adjHazards} perigo(s) adjacente(s)">${adjHazards}</span>`
      : `<span class="mine-echo-safe">·</span>`;
  return `${spark}${center}`;
}

function getMineCellClassList(cell) {
  const cls = ["mine-rock-tile"];
  if (!cell.revealed) {
    if (cell.scanned) {
      cls.push("is-scanned");
      if (cell.type === "chest") cls.push("scan-chest");
      else if (cell.type === "hazard") cls.push("scan-hazard");
      else if (cell.type === "empty") cls.push("scan-empty");
      else cls.push("scan-vein");
    }
    return cls.join(" ");
  }
  cls.push("is-revealed", `rev-${cell.type}`);
  if (cell.disarmed) cls.push("rev-disarmed");
  return cls.join(" ");
}

function revealSingleMineCell(cell, hero, safeDisarm = false) {
  if (!cell || cell.revealed) return null;
  cell.revealed = true;
  const pickTier = getHeroPickaxeTier(hero);
  const doubled = Math.random() < pickTier.doubleChance;

  if (cell.type === "material" || cell.type === "geode") {
    const mat = ALL_MATERIALS.find((m) => m.id === cell.value) || ALL_MATERIALS[0];
    let amt = cell.type === "geode" ? 2 : 1;
    if (doubled) amt *= 2;
    if (mat.id === "ferro" || mat.id === "couro") amt += 1;
    cell.foundQty = amt;
    hero.materials[mat.id] = (hero.materials[mat.id] || 0) + amt;
    if (cell.type === "geode") {
      const bonusGold = Math.floor((hero.dungeonLevel || 1) * 18 + 45);
      hero.gold += bonusGold;
      if (!safeDisarm && window.AudioEngine) window.AudioEngine.play("mine_geode");
      if (window.JuiceEngine) {
        const pt = window.JuiceEngine.getLastPointer();
        window.JuiceEngine.spawnSparks(pt.x, pt.y, { count: 12, color: mat.color || "#38bdf8", spread: 80, size: 4.5 });
      }
      triggerScreenShake("micro");
      return `<span style="color:${mat.color}">✦ Geodo Rico! +${amt}x ${mat.name} e +${bonusGold} PO!</span>`;
    }
    if (!safeDisarm && window.AudioEngine) window.AudioEngine.play("mine_ore");
    if (window.JuiceEngine) {
      const pt = window.JuiceEngine.getLastPointer();
      window.JuiceEngine.spawnSparks(pt.x, pt.y, { count: 6, color: mat.color || "#fbbf24", spread: 52, size: 3.8 });
    }
    return `<span style="color:${mat.color}">+${amt}x ${mat.name}${doubled ? " (Colheita Dupla!)" : ""}</span>`;
  }

  if (cell.type === "chest") {
    const rarity = Math.random() < 0.35 ? "Epico" : "Raro";
    const goldFound = Math.floor((hero.dungeonLevel || 1) * 30 + 90);
    hero.gold += goldFound;
    if (window.AudioEngine) window.AudioEngine.play("chest_open");
    if (window.JuiceEngine) {
      const pt = window.JuiceEngine.getLastPointer();
      window.JuiceEngine.spawnImpactRing(pt.x, pt.y, "#fbbf24", 110, 400);
      window.JuiceEngine.spawnSparks(pt.x, pt.y, { count: 14, color: "#fde047", spread: 95, size: 5 });
    }
    triggerScreenShake("light");
    if (typeof generateProceduralLoot === "function") {
      const gear = generateProceduralLoot(hero.dungeonLevel || 1, rarity);
      hero.inventory.push(gear);
      triggerToast(`✦ Baú Soterrado: ${gear.name} (${gear.rarity})!`);
      return `<span style="color:#fde68a">✦ Baú Soterrado! ${gear.name} (${gear.rarity}) + ${goldFound} PO!</span>`;
    }
    return `<span style="color:#fde68a">✦ Baú Soterrado! +${goldFound} PO!</span>`;
  }

  if (cell.type === "gold") {
    hero.gold += cell.value;
    if (!safeDisarm && window.AudioEngine) window.AudioEngine.play("coins");
    if (window.JuiceEngine) {
      const pt = window.JuiceEngine.getLastPointer();
      window.JuiceEngine.spawnSparks(pt.x, pt.y, { count: 8, color: "#fbbf24", spread: 60, size: 4 });
    }
    return `<span style="color:#fbbf24">Veio de Ouro Puro: +${cell.value} PO</span>`;
  }

  if (cell.type === "hazard") {
    if (safeDisarm) {
      cell.disarmed = true;
      return `<span style="color:#6ee7b7">Armadilha Abissal desarmada pela explosão!</span>`;
    }
    hero.currentHp = Math.max(1, hero.currentHp - cell.value);
    if (window.AudioEngine) window.AudioEngine.play("mine_bomb");
    triggerScreenShake("medium");
    if (window.JuiceEngine) {
      const pt = window.JuiceEngine.getLastPointer();
      window.JuiceEngine.spawnSparks(pt.x, pt.y, { count: 12, color: "#ef4444", spread: 90, size: 5 });
    }
    return `<span style="color:#f87171">Armadilha Abissal detonada! -${cell.value} HP</span>`;
  }

  if (!safeDisarm && window.AudioEngine) window.AudioEngine.play("mine_stone");
  return `<span style="color:#9ca3af">Rocha estéril — observe os ecos vizinhos.</span>`;
}

window.clickMineCell = function (idx) {
  const hero = getActiveHero();
  const cell = mineBoardState[idx];
  if (!hero || !cell) return;

  const toolCosts = { pickaxe: 3, sonar: 6, bomb: 12 };
  const cost = toolCosts[activeMineTool] || 3;

  if (activeMineTool === "pickaxe" && cell.revealed) return;
  if ((hero.stamina || 0) < cost) {
    const resEl = document.getElementById("mining-result");
    if (resEl) {
      resEl.innerHTML = `<span style="color:#f87171">Estamina insuficiente (Requer ${cost} ⚡). Descanse no Acampamento!</span>`;
    }
    return triggerToast(`Estamina insuficiente (${cost} ⚡ necessários).`);
  }

  hero.stamina -= cost;
  if (window.AchievementsEngine && typeof window.AchievementsEngine.recordStat === "function") {
    window.AchievementsEngine.recordStat("mines", 1);
  }
  let logMsg = "";

  if (activeMineTool === "sonar") {
    if (window.AudioEngine) window.AudioEngine.play("mine_sonar");
    const area = [idx, ...getMineNeighbors(idx)];
    let foundVeins = 0;
    let foundHazards = 0;
    area.forEach((nIdx) => {
      const c = mineBoardState[nIdx];
      if (c && !c.revealed) {
        c.scanned = true;
        if (c.type === "hazard") foundHazards++;
        else if (c.type !== "empty") foundVeins++;
      }
    });
    if (window.JuiceEngine) {
      const pt = window.JuiceEngine.getLastPointer();
      window.JuiceEngine.spawnImpactRing(pt.x, pt.y, "#38bdf8", 160, 500);
    }
    logMsg = `<span style="color:#7dd3fc">✦ Sonar 3×3 ativado: ${foundVeins} sinal(is) de tesouro e ${foundHazards} perigo(s) detectados!</span>`;
  } else if (activeMineTool === "bomb") {
    if (window.AudioEngine) window.AudioEngine.play("mine_bomb");
    const blastCells = getMineCrossIndices(idx);
    const msgs = [];
    blastCells.forEach((bIdx) => {
      const res = revealSingleMineCell(mineBoardState[bIdx], hero, true);
      if (res && !res.includes("Rocha estéril")) msgs.push(res);
    });
    triggerScreenShake("medium");
    if (window.JuiceEngine) {
      const pt = window.JuiceEngine.getLastPointer();
      window.JuiceEngine.spawnImpactRing(pt.x, pt.y, "#f97316", 155, 440);
      window.JuiceEngine.spawnSparks(pt.x, pt.y, { count: 16, color: "#fb923c", spread: 120, size: 5.5 });
    }
    logMsg = msgs.length > 0 ? msgs.join(" • ") : `<span style="color:#fca5a5">Explosão abriu a galeria sem encontrar minérios.</span>`;
  } else {
    logMsg = revealSingleMineCell(cell, hero, false) || "";
  }

  const resEl = document.getElementById("mining-result");
  if (resEl) resEl.innerHTML = logMsg;
  commitStorage();
  renderAllEngines();
};

function renderMineWorkspaceUI() {
  const hero = getActiveHero();
  if (!hero) return;
  const calc = computeLiveStats();
  const maxSt = Math.max(1, calc.maxStamina || 100);
  const stPct = Math.min(100, Math.round(((hero.stamina || 0) / maxSt) * 100));

  const floorEl = document.getElementById("mine-floor-indicator");
  if (floorEl) floorEl.textContent = hero.dungeonLevel || 1;

  const stEl = document.getElementById("mine-stamina-indicator");
  if (stEl) stEl.textContent = `${Math.floor(hero.stamina || 0)}/${maxSt}`;
  const stFill = document.getElementById("mine-stamina-fill");
  if (stFill) stFill.style.width = `${stPct}%`;

  // Contadores de blocos restantes na fissura
  const remVeins = mineBoardState.filter(
    (c) => !c.revealed && (c.type === "material" || c.type === "geode" || c.type === "gold"),
  ).length;
  const remChests = mineBoardState.filter((c) => !c.revealed && c.type === "chest").length;
  const remHazards = mineBoardState.filter((c) => !c.revealed && c.type === "hazard").length;

  const rcMesh = document.getElementById("mine-radar-counters");
  if (rcMesh) {
    rcMesh.innerHTML = `
      <span class="mine-rc-chip rc-veins">Veios: ${remVeins}</span>
      <span class="mine-rc-chip rc-chest">Baú: ${remChests}</span>
      <span class="mine-rc-chip rc-hazard">Perigos: ${remHazards}</span>
    `;
  }

  // Atualiza estado visual das 3 ferramentas
  document.querySelectorAll(".mine-tool-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tool === activeMineTool);
  });

  // Renderiza grade 6x5
  const grid = document.getElementById("mine-grid-container");
  if (grid) {
    grid.className = `mine-tactical-grid tool-${activeMineTool}`;
    grid.innerHTML = mineBoardState
      .map((cell) => {
        const mat = (cell.type === "material" || cell.type === "geode")
          ? ALL_MATERIALS.find((m) => m.id === cell.value)
          : null;
        const oreStyle = mat ? `style="--ore-color:${mat.color};"` : "";
        return `<div class="${getMineCellClassList(cell)}" ${oreStyle} onclick="clickMineCell(${cell.idx})">${renderMineCellInnerHtml(cell)}</div>`;
      })
      .join("");
  }

  // Renderiza caixa de Upgrade de Picareta
  const pickBox = document.getElementById("mine-pickaxe-box");
  if (pickBox) {
    const cur = getHeroPickaxeTier(hero);
    const matObj = cur.nextMatId ? ALL_MATERIALS.find((m) => m.id === cur.nextMatId) : null;
    const matName = matObj ? matObj.name : "";
    const haveMat = cur.nextMatId ? (hero.materials && hero.materials[cur.nextMatId]) || 0 : 0;
    const canUp = cur.level < 4 && (hero.gold || 0) >= cur.nextGold && haveMat >= cur.nextMatQty;

    const btnHtml =
      cur.level >= 4
        ? `<button class="mine-action-btn" disabled>Nível Máximo Alcançado</button>`
        : `<button class="mine-action-btn" ${canUp ? "" : "disabled"} onclick="window.upgradeHeroPickaxe()">Forjar Nv.${cur.level + 1} (${cur.nextGold} PO • ${haveMat}/${cur.nextMatQty} ${matName})</button>`;

    pickBox.innerHTML = `
      <div class="mine-box-title">Ferramenta de Escavação</div>
      <div class="mine-pickaxe-name">${cur.name}</div>
      <div class="mine-pickaxe-perk">✦ ${cur.perk}</div>
      ${btnHtml}
    `;
  }
}

function renderMineVault() {
  const hero = getActiveHero();
  const mesh = document.getElementById("materials-grid-mesh");
  if (!hero || !mesh) return;

  document.querySelectorAll(".mine-vault-tab").forEach((b) => {
    b.classList.toggle("active", b.dataset.mfilter === activeMineVaultFilter);
  });

  const toggleBtn = document.getElementById("btn-mine-toggle-all");
  if (toggleBtn) {
    toggleBtn.textContent = mineShowUndiscovered ? "Ocultar Zerados" : "Ver Coleção (25)";
  }

  const cards = [];
  ALL_MATERIALS.forEach((m) => {
    const qty = (hero.materials && hero.materials[m.id]) || 0;
    const tier = MINE_MATERIAL_TIERS[m.id] || { key: "t1", label: "Comum" };
    if (activeMineVaultFilter !== "all" && tier.key !== activeMineVaultFilter) return;
    if (!mineShowUndiscovered && qty <= 0) return;

    const undiscCls = qty <= 0 ? "is-undiscovered" : "";
    const safeName = m.name.replace(/'/g, "\\'");
    cards.push(`
      <div class="mine-mat-card ${undiscCls}" style="--mat-color:${m.color};" onmouseenter="showMaterialTooltip({name:'${safeName}', color:'${m.color}', icon:'${m.icon}'}, ${qty}, event)" onmouseleave="hideMaterialTooltip()">
        <div class="mine-mat-socket">
          <img src="${m.icon}" width="28" height="28" alt="${m.name}">
        </div>
        <div class="mine-mat-info">
          <div class="mine-mat-name" title="${m.name}">${m.name}</div>
          <div class="mine-mat-tier">${tier.label}</div>
        </div>
        <span class="mine-mat-qty">${qty}</span>
      </div>
    `);
  });

  mesh.innerHTML =
    cards.length > 0
      ? cards.join("")
      : `<div style="grid-column:1/-1;text-align:center;color:#9ca3af;font-style:italic;padding:24px;">Nenhum material nesta categoria ainda. Escave a fissura acima ou clique em "Ver Coleção (25)"!</div>`;
}

function renderMinaTab() {
  const hero = getActiveHero();
  if (!hero) return;
  if (mineBoardState.length !== MINE_COLS * MINE_ROWS) {
    generateMineGrid(hero.dungeonLevel || 1);
  } else {
    renderMineWorkspaceUI();
  }
  renderMineVault();
}

// 6. ACAMPAMENTO E TREINO
function performConditioning(attr) {
  const hero = getActiveHero();
  if (hero.gold < 50 || hero.stamina < 30) {
    return triggerToast(
      "A economia ou estamina corporal de Sanctuary estão exauridas em seu ser.",
    );
  }
  hero.gold -= 50;
  hero.stamina -= 30;
  hero.attributes[attr]++;
  triggerScreenShake();
  commitStorage();
  renderAllEngines();
  triggerToast(
    `🏋️ Músculo rasgado e curado. ${attr.toUpperCase()} escalado absurdamente no treinamento de base.`,
  );
}
function restCharacterFull() {
  const hero = getActiveHero();
  const calc = computeLiveStats();
  hero.stamina = calc.maxStamina;
  hero.currentHp = calc.maxHp;
  hero.currentMana = calc.maxMp;
  commitStorage();
  renderAllEngines();
  triggerToast(
    "As brasas celestes queimam... Seus status físicos, espirituais e estamina foram 100% restituídos nas fogueiras quentes.",
  );
}

// 7. LOJA E FORJA SUPREMA (BIGORNA + TÊMPERA + BAZAR + CUBO)
const FORGE_SLOT_META = {
  arma: { label: "Arma", icon: "/assets/images/icons/attack.svg", nouns: ["Espada", "Lâmina", "Machado", "Montante", "Maça", "Foice"] },
  armadura: { label: "Armadura", icon: "/assets/images/icons/slots/armor.svg", nouns: ["Couraça", "Armadura", "Placa", "Cota", "Manto"] },
  capacete: { label: "Elmo", icon: "/assets/images/icons/slots/helm.svg", nouns: ["Elmo", "Coroa", "Capuz", "Diadema", "Máscara"] },
  escudo: { label: "Escudo", icon: "/assets/images/icons/shield.svg", nouns: ["Égide", "Escudo", "Baluarte", "Broquel", "Pavês"] },
  luvas: { label: "Luvas", icon: "/assets/images/icons/slots/gloves.svg", nouns: ["Manoplas", "Luvas", "Braçadeiras", "Punhos"] },
  botas: { label: "Botas", icon: "/assets/images/icons/slots/boots.svg", nouns: ["Grevas", "Botas", "Passos", "Sabatons"] },
  anel: { label: "Anel", icon: "/assets/images/icons/slots/ring.svg", nouns: ["Anel", "Selo", "Aliança", "Aro"] },
  colar: { label: "Colar", icon: "/assets/images/icons/slots/amulet.svg", nouns: ["Amuleto", "Talismã", "Colar", "Pingente"] },
};

const FORGE_RARITY_COLORS = {
  Normal: "#cbd5e1",
  Comum: "#cbd5e1",
  Incomum: "#4ade80",
  Magico: "#4ade80",
  Raro: "#60a5fa",
  Epico: "#c084fc",
  Lendario: "#fb923c",
  Mitico: "#f43f5e",
  "Mítico": "#f43f5e",
};

const FORGE_RECIPES = {
  Normal: { label: "Normal", color: "#cbd5e1", baseAdd: 4, gold: 200, passives: "Sem passiva", mats: { ferro: 6, cobre: 4 } },
  Magico: { label: "Mágico", color: "#4ade80", baseAdd: 10, gold: 650, passives: "1 Passiva Mística", mats: { prata: 6, escamas: 4, quartzo: 2 } },
  Raro: { label: "Raro", color: "#60a5fa", baseAdd: 20, gold: 1800, passives: "2 Passivas Reforçadas", mats: { mithril: 6, ouro_bruto: 4, esmeralda: 2 } },
  Lendario: { label: "Lendário", color: "#fb923c", baseAdd: 38, gold: 4800, passives: "4 Passivas Supremas", mats: { adamantium: 8, diamante: 4, lagrima_divina: 2 } },
};

const FORGE_FOCUS_META = {
  balanced: { label: "Balanceado", desc: "Equilíbrio entre ataque, defesa e durabilidade." },
  damage: { label: "Fúria (+Dano)", desc: "+28% Poder ofensivo na forja." },
  defense: { label: "Muralha (+Def)", desc: "+22% Defesa e +20 Durabilidade." },
  crit: { label: "Lâmina Letal", desc: "Amplifica passivas de Crítico (+70%)." },
  vamp: { label: "Sede de Sangue", desc: "Amplifica passivas de Vampirismo (+90%)." },
};

let activeForgeStation = "anvil";
let activeForgeSlot = "arma";
let activeForgeTier = "Normal";
let activeForgeFocus = "balanced";
let lastForgedItemId = null;
let selectedTemperTargetKey = null;
let selectedEnchantPassiveIdx = 0;
let selectedRuneTargetKey = null;
let selectedRuneCraftId = "r_crit";
let lastGambledItemId = null;

function getForgeSlotIcon(type) {
  const m = FORGE_SLOT_META[type];
  return m ? m.icon : "/assets/images/icons/attack.svg";
}

function getRarityColor(rarity) {
  return FORGE_RARITY_COLORS[rarity] || "#cbd5e1";
}

function getHeroTrashItems(h) {
  return (h.inventory || []).filter(
    (i) =>
      i &&
      !String(i.type || "").includes("consumivel") &&
      !String(i.type || "").includes("lore") &&
      !String(i.type || "").includes("relic") &&
      (i.rarity === "Normal" || i.rarity === "Comum"),
  );
}

window.switchForgeStation = function (stationId) {
  activeForgeStation = stationId || "anvil";
  document.querySelectorAll(".forge-station-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.station === activeForgeStation);
  });
  document.querySelectorAll(".forge-station-pane").forEach((p) => {
    p.classList.toggle("hidden", p.id !== `forge-pane-${activeForgeStation}`);
  });
  renderForgeAndMarket();
};

window.switchBazaarSubtab = function (subId) {
  const target = subId || "market";
  document.querySelectorAll(".bazaar-subtab").forEach((b) => {
    b.classList.toggle("active", b.dataset.bsub === target);
  });
  document.querySelectorAll(".bazaar-subpane").forEach((p) => {
    p.classList.toggle("hidden", p.id !== `bazaar-subpane-${target}`);
  });
};

window.selectForgeSlot = function (slotType) {
  activeForgeSlot = slotType || "arma";
  renderAnvilStation();
};

window.selectForgeTier = function (tierKey) {
  activeForgeTier = tierKey || "Normal";
  const hiddenSel = document.getElementById("forge-tier-select");
  if (hiddenSel) hiddenSel.value = activeForgeTier;
  renderAnvilStation();
};

window.selectForgeFocus = function (focusKey) {
  activeForgeFocus = focusKey || "balanced";
  const hiddenSel = document.getElementById("forge-focus-select");
  if (hiddenSel) hiddenSel.value = activeForgeFocus;
  renderAnvilStation();
};

window.equipLastForgedItem = function () {
  const hero = getActiveHero();
  if (!hero || !lastForgedItemId) return;
  const idx = hero.inventory.findIndex((i) => i.id === lastForgedItemId);
  if (idx === -1) return triggerToast("Peça já equipada ou movida.");
  equipItemFromInventory(idx);
  lastForgedItemId = null;
  renderForgeAndMarket();
};

function buyShopItem(type) {
  const h = getActiveHero();
  if (!h) return;
  const pricing = getBazaarSupplyPricing(h);

  let cost = pricing.hpPrice;
  if (type === "pot_mp") cost = pricing.mpPrice;
  if (type === "pack_expedition") {
    if (pricing.packQuota.locked) {
      return triggerToast(
        `Pacote de Expedição esgotado! Novo carregamento em ${pricing.packQuota.cyclesRemaining} ciclo(s) de Dia/Noite.`,
      );
    }
    cost = pricing.packQuota.price;
  }

  if (h.gold < cost) {
    return triggerToast(`Ouro insuficiente (${cost} PO necessários)!`);
  }
  h.gold -= cost;

  if (type === "pot_hp") {
    addConsumableToInventory(
      h,
      {
        id: "pot_hp_" + Date.now(),
        name: "Elixir de Vida",
        type: "consumivel_hp",
        rarity: "Incomum",
        power: 200,
        desc: "Restaura vitalidade em combate ou exploração.",
      },
      1,
    );
  } else if (type === "pot_mp") {
    addConsumableToInventory(
      h,
      {
        id: "pot_mp_" + Date.now(),
        name: "Elixir de Mana",
        type: "consumivel_mp",
        rarity: "Incomum",
        power: 150,
        desc: "Restaura sua reserva de Mana.",
      },
      1,
    );
  } else if (type === "pack_expedition") {
    recordCycleQuotaPurchase(h, "bazaar_pack", {
      basePrice: pricing.packQuota.price,
      maxPurchases: 2,
      stepMult: 1.5,
      cooldownCycles: 3,
    });
    addConsumableToInventory(
      h,
      {
        id: `pot_hp_pk_${Date.now()}`,
        name: "Elixir de Vida",
        type: "consumivel_hp",
        rarity: "Incomum",
        power: 200,
        desc: "Restaura vitalidade em combate ou exploração.",
      },
      5,
    );
    addConsumableToInventory(
      h,
      {
        id: `pot_mp_pk_${Date.now()}`,
        name: "Elixir de Mana",
        type: "consumivel_mp",
        rarity: "Incomum",
        power: 150,
        desc: "Restaura sua reserva de Mana.",
      },
      5,
    );
  }
  commitStorage();
  renderAllEngines();
  if (window.AudioEngine) window.AudioEngine.play("coins");
  triggerToast(`Compra realizada com sucesso (-${cost} PO)!`);
}

function sellTrashLoot() {
  const h = getActiveHero();
  if (!h) return;
  const trash = getHeroTrashItems(h);
  if (trash.length === 0) {
    return triggerToast("Nenhuma sucata (Comum/Normal) na mochila para vender.");
  }
  const profit = trash.length * 25;
  const trashIds = new Set(trash.map((x) => x.id));
  h.inventory = h.inventory.filter((i) => !trashIds.has(i.id));
  h.gold += profit;
  commitStorage();
  renderAllEngines();
  if (window.AudioEngine) window.AudioEngine.play("coins");
  triggerToast(`Sucatas vendidas (${trash.length} itens Comuns): +${profit} PO!`);
}

// ====================== BIGORNA CÓSMICA (FORJA SOB MEDIDA) ======================
function executeBlacksmithForge() {
  const hero = getActiveHero();
  if (!hero) return;
  const tier = activeForgeTier || "Normal";
  const focus = activeForgeFocus || "balanced";
  const recipe = FORGE_RECIPES[tier] || FORGE_RECIPES.Normal;
  const req = recipe.mats;
  const forgeGold = recipe.gold || 0;

  if ((hero.gold || 0) < forgeGold) {
    return triggerToast(`Ouro insuficiente para a taxa da Bigorna (${forgeGold.toLocaleString("pt-BR")} PO necessários)!`);
  }
  const missing = Object.keys(req).some((k) => (hero.materials[k] || 0) < req[k]);
  if (missing) {
    return triggerToast("Faltam materiais na sua Arca para esta receita!");
  }

  hero.gold -= forgeGold;

  Object.keys(req).forEach((k) => {
    hero.materials[k] -= req[k];
  });
  if (window.AchievementsEngine && typeof window.AchievementsEngine.recordStat === "function") {
    window.AchievementsEngine.recordStat("forges", 1);
  }

  const cType = activeForgeSlot || "arma";
  const slotMeta = FORGE_SLOT_META[cType] || FORGE_SLOT_META.arma;
  const adjectives = ["Infernal", "Celestial", "Abissal", "Sanguíneo", "de Titã", "da Mortalha", "Voraz", "de Ébano"];
  const noun = slotMeta.nouns[Math.floor(Math.random() * slotMeta.nouns.length)];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];

  let basePower = Math.floor((hero.level || 1) * 4 + recipe.baseAdd);
  if (focus === "damage") basePower = Math.floor(basePower * 1.2);
  if (focus === "defense") basePower = Math.floor(basePower * 1.16);

  let damage = 0;
  let defense = 0;
  let hpBonus = 0;
  let mpBonus = 0;
  if (cType === "arma") {
    damage = basePower;
  } else if (cType === "anel") {
    damage = Math.max(3, Math.floor(basePower * 0.22));
  } else if (cType === "colar") {
    defense = Math.max(3, Math.floor(basePower * 0.22));
    hpBonus = Math.max(8, Math.floor(basePower * 0.85));
    mpBonus = Math.max(5, Math.floor(basePower * 0.45));
  } else {
    defense = Math.floor(basePower * 1.15);
  }

  let intrinsic = null;
  let bonusPassives = undefined;
  const forgePassiveCountMap = { Normal: 0, Comum: 0, Magico: 1, Incomum: 1, Raro: 2, Epico: 3, Lendario: 4, Mitico: 4 };
  const forgeScaleMap = { Normal: 1.0, Magico: 1.0, Raro: 1.08, Epico: 1.18, Lendario: 1.32, Mitico: 1.4 };
  const passiveCount = forgePassiveCountMap[tier] || 0;
  if (passiveCount > 0 && typeof window.pickItemPassives === "function") {
    const rolled = window.pickItemPassives(cType, passiveCount, forgeScaleMap[tier] || 1.0, focus);
    if (rolled.length > 0) {
      intrinsic = rolled[0];
      if (rolled.length > 1) bonusPassives = rolled.slice(1);
    }
  } else if (tier !== "Normal" && typeof ITEM_PASSIVES_POOL !== "undefined" && ITEM_PASSIVES_POOL.length > 0) {
    intrinsic = structuredClone(
      ITEM_PASSIVES_POOL[Math.floor(Math.random() * ITEM_PASSIVES_POOL.length)],
    );
  }

  const durability =
    45 + Math.floor((hero.level || 1) * 3) + (tier === "Lendario" ? 45 : 0) + (focus === "defense" ? 20 : 0);

  const newItem = {
    id: "forge_" + Date.now(),
    name: `${noun} ${adj}`,
    type: cType,
    rarity: tier,
    damage,
    defense,
    hpBonus: hpBonus || undefined,
    mpBonus: mpBonus || undefined,
    durability,
    maxDurability: durability,
    power: basePower,
    temperLevel: 0,
    desc: `Forjado na Bigorna Cósmica com foco em ${FORGE_FOCUS_META[focus]?.label || focus}.`,
    intrinsic,
    bonusPassives,
  };

  hero.inventory.push(newItem);
  lastForgedItemId = newItem.id;

  const isHighTier = tier === "Lendario" || tier === "Mitico" || tier === "Epico";
  if (window.AudioEngine) {
    window.AudioEngine.play("forge_anvil");
    if (isHighTier) window.AudioEngine.play("gem_collect", { volume: 0.78 });
  }
  triggerScreenShake(isHighTier ? "medium" : "light");
  if (window.JuiceEngine) {
    const pt = window.JuiceEngine.getLastPointer();
    const forgeCol = isHighTier ? "#fbbf24" : "#fb923c";
    window.JuiceEngine.spawnSparks(pt.x, pt.y, {
      count: isHighTier ? 16 : 10,
      color: forgeCol,
      spread: isHighTier ? 110 : 75,
      gravity: 55,
      size: 5,
    });
    window.JuiceEngine.spawnImpactRing(pt.x, pt.y, forgeCol, isHighTier ? 120 : 80, 380);
  }
  commitStorage();
  renderAllEngines();
  triggerToast(`⚒ Peça forjada: ${newItem.name} (${recipe.label})!`);
}

function renderAnvilStation() {
  const hero = getActiveHero();
  if (!hero) return;
  const recipe = FORGE_RECIPES[activeForgeTier] || FORGE_RECIPES.Normal;
  const slotMeta = FORGE_SLOT_META[activeForgeSlot] || FORGE_SLOT_META.arma;
  const focusMeta = FORGE_FOCUS_META[activeForgeFocus] || FORGE_FOCUS_META.balanced;

  document.querySelectorAll(".anvil-slot-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.fslot === activeForgeSlot);
  });
  document.querySelectorAll(".anvil-tier-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.ftier === activeForgeTier);
  });
  document.querySelectorAll(".anvil-focus-pill").forEach((b) => {
    b.classList.toggle("active", b.dataset.ffocus === activeForgeFocus);
  });

  const previewMesh = document.getElementById("anvil-preview-mesh");
  if (!previewMesh) return;

  let estPower = Math.floor((hero.level || 1) * 4 + recipe.baseAdd);
  if (activeForgeFocus === "damage") estPower = Math.floor(estPower * 1.2);
  if (activeForgeFocus === "defense") estPower = Math.floor(estPower * 1.16);
  if (activeForgeSlot === "anel" || activeForgeSlot === "colar") {
    estPower = Math.max(3, Math.floor(estPower * 0.22));
  }

  const forgeGold = recipe.gold || 0;
  const hasGold = (hero.gold || 0) >= forgeGold;
  let canCraft = hasGold;
  const ingRows = Object.entries(recipe.mats).map(([matId, need]) => {
    const mat = ALL_MATERIALS.find((m) => m.id === matId) || { name: matId, color: "#cbd5e1", icon: "" };
    const have = (hero.materials && hero.materials[matId]) || 0;
    const ok = have >= need;
    if (!ok) canCraft = false;
    return `
      <div class="anvil-ing-row ${ok ? "ing-ok" : "ing-missing"}">
        <div class="anvil-ing-left">
          ${mat.icon ? `<img src="${mat.icon}" width="24" height="24" alt="${mat.name}">` : ""}
          <span class="anvil-ing-name" style="color:${mat.color};">${mat.name}</span>
        </div>
        <span class="anvil-ing-qty">${have} / ${need}</span>
      </div>
    `;
  });
  ingRows.push(`
    <div class="anvil-ing-row ${hasGold ? "ing-ok" : "ing-missing"}">
      <div class="anvil-ing-left">
        <span class="anvil-ing-name" style="color:#fde68a;">🪙 Taxa da Bigorna (Ouro)</span>
      </div>
      <span class="anvil-ing-qty">${Math.floor(hero.gold || 0).toLocaleString("pt-BR")} / ${forgeGold.toLocaleString("pt-BR")} PO</span>
    </div>
  `);

  const lastItem = lastForgedItemId ? hero.inventory.find((i) => i.id === lastForgedItemId) : null;
  const lastHtml = lastItem
    ? `<div class="anvil-last-forged">
        <div>
          <div style="font-size:0.62rem;text-transform:uppercase;color:#fde68a;letter-spacing:0.8px;">Recém-Forjado</div>
          <strong style="color:${getRarityColor(lastItem.rarity)};font-family:'Cinzel',serif;font-size:0.86rem;">${lastItem.name}</strong>
          <div style="font-size:0.72rem;color:#c7bfb2;">${lastItem.damage ? `Dano +${lastItem.damage}` : `Defesa +${lastItem.defense}`}</div>
        </div>
        <button class="bazaar-buy-sm" onclick="window.equipLastForgedItem()">Equipar Agora</button>
      </div>`
    : "";

  previewMesh.innerHTML = `
    <div class="anvil-preview-card" style="--preview-col:${recipe.color};">
      <div class="anvil-preview-head">
        <div class="anvil-preview-socket">
          <span class="anvil-slot-svg" style="--slot-svg: url('${slotMeta.icon}')"></span>
        </div>
        <div>
          <h4 class="anvil-preview-title">${slotMeta.label} • ${recipe.label}</h4>
          <div class="anvil-preview-sub">${focusMeta.desc}</div>
        </div>
      </div>

      <div class="anvil-stats-est">
        <div class="anvil-est-box">
          <span>Poder Estimado</span>
          <strong>+${estPower} (${activeForgeSlot === "arma" ? "Dano" : "Defesa"})</strong>
        </div>
        <div class="anvil-est-box">
          <span>Propriedade Mística</span>
          <strong style="color:#d8b4fe;">${recipe.passives}</strong>
        </div>
      </div>

      <div>
        <div class="forge-step-label"><span>Materiais Necessários</span></div>
        <div class="anvil-recipe-list">${ingRows.join("")}</div>
      </div>

      <button class="anvil-hammer-btn" ${canCraft ? "" : "disabled"} onclick="executeBlacksmithForge()">
        ${canCraft ? `⚒ Bater o Martelo (${forgeGold.toLocaleString("pt-BR")} PO)` : "Ouro ou Materiais Insuficientes"}
      </button>
      ${lastHtml}
    </div>
  `;
}

// ====================== ESTAÇÃO 2: TÊMPERA (+1..+10) & OCULTISTA CIRÚRGICO ======================
function isGearItem(it) {
  if (!it || !it.type) return false;
  const t = String(it.type).toLowerCase();
  return (
    !t.includes("consumivel") &&
    !t.includes("lore") &&
    t !== "rune" &&
    t !== "relic" &&
    t !== "temper_seal"
  );
}

function collectHeroGearList(hero) {
  const list = [];
  const eq = hero.equipment || {};
  Object.keys(eq).forEach((slotKey) => {
    const it = eq[slotKey];
    if (isGearItem(it)) list.push({ key: `eq:${slotKey}`, source: "equipped", slotKey, item: it });
  });
  (hero.inventory || []).forEach((it, idx) => {
    if (isGearItem(it)) {
      list.push({ key: `inv:${it.id || idx}`, source: "inventory", invIndex: idx, item: it });
    }
  });
  return list;
}

const TEMPER_GOLD_CURVE = [220, 380, 620, 950, 1400, 2100, 3200, 4800, 7400, 12000];

function getTemperCost(item) {
  const curLvl = Math.max(0, Math.min(9, item.temperLevel || 0));
  const baseCurve = TEMPER_GOLD_CURVE[curLvl] || 12000;
  const rarMult =
    item.rarity === "Mitico" ? 1.35 : item.rarity === "Lendario" ? 1.2 : item.rarity === "Epico" ? 1.1 : 1.0;
  const gold = Math.round((baseCurve * rarMult) / 10) * 10;
  const matId = curLvl < 3 ? "ferro" : curLvl < 6 ? "prata" : curLvl < 8 ? "mithril" : "adamantium";
  const matQty = 3 + curLvl;
  return { gold, matId, matQty };
}

function getEnchantCost(item) {
  const count = Math.max(0, Number(item && item.enchantCount) || 0);
  const isHigh = item.rarity === "Epico" || item.rarity === "Lendario" || item.rarity === "Mitico";
  const baseGold = isHigh ? 550 : 350;
  const gold = Math.min(35000, Math.round((baseGold * Math.pow(1.85, count)) / 10) * 10);
  return {
    gold,
    matId: isHigh ? "essencia_maior" : "essencia_menor",
    matQty: isHigh ? 2 : 1,
    count,
  };
}

function getItemPassiveSlots(item) {
  const list = [];
  if (item && item.intrinsic) list.push({ slotIdx: 0, kind: "intrinsic", passive: item.intrinsic });
  if (item && Array.isArray(item.bonusPassives)) {
    item.bonusPassives.forEach((bp, i) => {
      if (bp) list.push({ slotIdx: i + 1, kind: "bonus", bonusIdx: i, passive: bp });
    });
  }
  return list;
}

window.selectTemperTarget = function (targetKey) {
  selectedTemperTargetKey = targetKey;
  selectedEnchantPassiveIdx = 0;
  renderTemperStation();
};

window.selectEnchantSlot = function (slotIdx) {
  selectedEnchantPassiveIdx = Math.max(0, Number(slotIdx) || 0);
  renderTemperStation();
};

window.executeItemTemper = function (targetKey, useMasterSeal = false) {
  const hero = getActiveHero();
  if (!hero) return;
  const entry = collectHeroGearList(hero).find((e) => e.key === targetKey);
  if (!entry) return;
  const item = entry.item;
  const curLvl = item.temperLevel || 0;
  if (curLvl >= 10) return triggerToast("Esta peça já atingiu a Têmpera Máxima (+10)!");

  let sealIdx = -1;
  if (useMasterSeal) {
    sealIdx = (hero.inventory || []).findIndex((i) => i && i.type === "temper_seal");
    if (sealIdx === -1) return triggerToast("Você não possui um Selo de Têmpera Mestre na mochila!");
  }

  const cost = getTemperCost(item);
  const haveMat = (hero.materials && hero.materials[cost.matId]) || 0;
  if (hero.gold < cost.gold) return triggerToast(`Ouro insuficiente (${cost.gold.toLocaleString("pt-BR")} PO necessários).`);
  if (haveMat < cost.matQty) return triggerToast("Minérios insuficientes para temperar esta peça!");

  hero.gold -= cost.gold;
  hero.materials[cost.matId] -= cost.matQty;
  if (useMasterSeal && sealIdx > -1) {
    if (typeof window.consumeInventoryStackUnit === "function") {
      window.consumeInventoryStackUnit(hero, sealIdx);
    } else {
      hero.inventory.splice(sealIdx, 1);
    }
  }

  const steps = useMasterSeal ? Math.min(2, 10 - curLvl) : 1;
  let totalGain = 0;
  for (let s = 0; s < steps; s++) {
    item.temperLevel = (item.temperLevel || 0) + 1;
    const prevPwr = item.power || item.damage || item.defense || 12;
    const gain = Math.max(4, Math.floor(prevPwr * 0.18));
    totalGain += gain;
    item.power = prevPwr + gain;

    if (item.type === "anel") {
      const curAtk = _resolveSlotContribution("anel1", item).atk;
      const atkGain = Math.max(2, Math.floor(curAtk * 0.18));
      item.damage = curAtk + atkGain;
      item.defense = 0;
    } else if (item.type === "colar") {
      const curC = _resolveSlotContribution("colar1", item);
      item.damage = 0;
      item.defense = curC.def + Math.max(2, Math.floor(curC.def * 0.18));
      item.hpBonus = curC.hp + Math.max(5, Math.floor(curC.hp * 0.18));
      item.mpBonus = curC.mp + Math.max(3, Math.floor(curC.mp * 0.18));
    } else if (item.type === "arma") {
      item.damage = (item.damage || prevPwr) + gain;
    } else {
      item.defense = (item.defense || prevPwr) + gain;
    }
    item.maxDurability = (item.maxDurability || 50) + 8;
    item.durability = item.maxDurability;
  }

  const baseName = item.name.replace(/\s*\+\d+$/, "");
  item.name = `${baseName} +${item.temperLevel}`;
  if (window.AchievementsEngine && typeof window.AchievementsEngine.recordStat === "function") {
    window.AchievementsEngine.recordStat("forges", 1);
  }

  triggerScreenShake(useMasterSeal ? "medium" : "light");
  if (window.AudioEngine) window.AudioEngine.play("weapon_upgrade");
  commitStorage();
  renderAllEngines();
  triggerToast(
    useMasterSeal
      ? `✦ SELO MESTRE! ${item.name} saltou +${steps} níveis (+${totalGain} Poder)!`
      : `🔥 ${item.name} temperado com sucesso! (+${totalGain} Poder)`,
  );
};

const CORE_DMG_PASSIVE_TYPES = new Set([
  "critChance",
  "critDamage",
  "ignoreDef",
  "executeDmg",
  "bossDmg",
  "skillPowerBonus",
]);

function isMythicRarity(rarity) {
  const r = String(rarity || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  return r === "mitico" || r === "mythic";
}

function getMaxImbuePassives(item) {
  return isMythicRarity(item && item.rarity) ? 4 : 3;
}

function getImbuePassiveCost(item, currentCount) {
  const maxSlots = getMaxImbuePassives(item);
  if (currentCount >= maxSlots) return null;
  if (currentCount <= 0) {
    return { gold: 800, mats: { essencia_menor: 2 }, scale: 0.95, nextSlot: 1 };
  }
  if (currentCount === 1) {
    return { gold: 2800, mats: { essencia_maior: 2 }, scale: 0.85, nextSlot: 2 };
  }
  if (currentCount === 2) {
    return { gold: 6500, mats: { essencia_epica: 2 }, scale: 0.78, nextSlot: 3 };
  }
  // 4º afixo exclusivo para itens Míticos
  return { gold: 15000, mats: { essencia_epica: 3, lagrima_divina: 1 }, scale: 0.72, nextSlot: 4 };
}

function _pickBalancedPassiveForItem(item, blockedTypes, existingCoreDmgCount, scaleMult) {
  const normSlot = String((item && item.type) || "all").replace(/[12]$/, "").toLowerCase();
  const blockCoreDmg = existingCoreDmgCount >= 2;

  const filterPool = (strictSlot, enforceCoreCap) =>
    ITEM_PASSIVES_POOL.filter((p) => {
      if (blockedTypes.has(p.type)) return false;
      if (enforceCoreCap && blockCoreDmg && CORE_DMG_PASSIVE_TYPES.has(p.type)) return false;
      if (strictSlot && Array.isArray(p.slots) && !p.slots.includes(normSlot)) return false;
      return true;
    });

  let pool = filterPool(true, true);
  if (pool.length === 0) pool = filterPool(false, true);
  if (pool.length === 0) pool = filterPool(true, false);
  if (pool.length === 0) pool = filterPool(false, false);
  if (pool.length === 0) pool = [...ITEM_PASSIVES_POOL];

  const rawPicked = pool[Math.floor(Math.random() * pool.length)];
  return typeof window.scaleItemPassive === "function"
    ? window.scaleItemPassive(rawPicked, scaleMult)
    : structuredClone(rawPicked);
}

window.executeItemImbueNewPassive = function (targetKey) {
  const hero = getActiveHero();
  if (!hero) return;
  const entry = collectHeroGearList(hero).find((e) => e.key === targetKey);
  if (!entry) return;
  const item = entry.item;

  const slots = getItemPassiveSlots(item);
  const maxSlots = getMaxImbuePassives(item);
  if (slots.length >= maxSlots) {
    return triggerToast(
      `Limite atingido! Esta peça (${item.rarity}) suporta no máximo ${maxSlots} passivas gravadas.`,
    );
  }
  const cost = getImbuePassiveCost(item, slots.length);
  if (!cost) return;

  if ((hero.gold || 0) < cost.gold) {
    return triggerToast(`Ouro insuficiente! Gravar o ${cost.nextSlot}º afixo custa ${cost.gold.toLocaleString("pt-BR")} PO.`);
  }
  const missingMat = Object.entries(cost.mats).find(
    ([mId, qty]) => ((hero.materials && hero.materials[mId]) || 0) < qty,
  );
  if (missingMat) {
    const matName = (ALL_MATERIALS.find((m) => m.id === missingMat[0]) || {}).name || missingMat[0];
    return triggerToast(`Faltam recursos: necessário ${missingMat[1]}× ${matName}!`);
  }

  hero.gold -= cost.gold;
  Object.entries(cost.mats).forEach(([mId, qty]) => {
    hero.materials[mId] = (hero.materials[mId] || 0) - qty;
  });

  const blockedTypes = new Set();
  let coreDmgCount = 0;
  slots.forEach((s) => {
    if (s.passive && s.passive.type) {
      blockedTypes.add(s.passive.type);
      if (CORE_DMG_PASSIVE_TYPES.has(s.passive.type)) coreDmgCount++;
    }
  });

  const picked = _pickBalancedPassiveForItem(item, blockedTypes, coreDmgCount, cost.scale);
  picked.imbued = true;
  picked.imbuedScale = cost.scale;

  if (!item.intrinsic) {
    item.intrinsic = picked;
    selectedEnchantPassiveIdx = 0;
  } else {
    if (!Array.isArray(item.bonusPassives)) item.bonusPassives = [];
    item.bonusPassives.push(picked);
    selectedEnchantPassiveIdx = item.bonusPassives.length; // já seleciona a nova linha
  }

  if (item.rarity === "Normal" || item.rarity === "Comum") item.rarity = "Magico";
  if (window.AchievementsEngine && typeof window.AchievementsEngine.recordStat === "function") {
    window.AchievementsEngine.recordStat("forges", 1);
  }

  triggerScreenShake(cost.nextSlot >= 4 ? "medium" : "light");
  if (window.AudioEngine) {
    window.AudioEngine.play("fusion_burst");
    if (cost.nextSlot >= 3) window.AudioEngine.play("gem_collect", { volume: 0.78 });
  }
  commitStorage();
  renderAllEngines();
  triggerToast(
    `✦ ${cost.nextSlot}º Afixo gravado em ${item.name} (-${cost.gold.toLocaleString("pt-BR")} PO): <strong>${picked.label}</strong>!`,
  );
};

window.executeItemEnchantReforge = function (targetKey, slotIdxOverride) {
  const hero = getActiveHero();
  if (!hero) return;
  const entry = collectHeroGearList(hero).find((e) => e.key === targetKey);
  if (!entry) return;
  const item = entry.item;
  const cost = getEnchantCost(item);
  const haveMat = (hero.materials && hero.materials[cost.matId]) || 0;

  if (hero.gold < cost.gold) return triggerToast(`Ouro insuficiente (${cost.gold.toLocaleString("pt-BR")} PO necessários).`);
  if (haveMat < cost.matQty) {
    const matName = (ALL_MATERIALS.find((m) => m.id === cost.matId) || {}).name || cost.matId;
    return triggerToast(`Necessário ${cost.matQty}x ${matName} para encantar!`);
  }
  if (typeof ITEM_PASSIVES_POOL === "undefined" || ITEM_PASSIVES_POOL.length === 0) return;

  hero.gold -= cost.gold;
  hero.materials[cost.matId] -= cost.matQty;

  const slots = getItemPassiveSlots(item);
  const targetIdx = slotIdxOverride !== undefined ? slotIdxOverride : selectedEnchantPassiveIdx;
  const targetSlot = slots.find((s) => s.slotIdx === targetIdx) || slots[0] || null;

  // Bloqueia tipos das passivas travadas + o tipo atual que estamos substituindo
  const blockedTypes = new Set();
  let otherCoreDmgCount = 0;
  slots.forEach((s) => {
    if (s.passive && s.passive.type) {
      blockedTypes.add(s.passive.type);
      if (s !== targetSlot && CORE_DMG_PASSIVE_TYPES.has(s.passive.type)) {
        otherCoreDmgCount++;
      }
    }
  });

  // Respeita a escala contida se a linha foi gravada artificialmente (anti-quebra!)
  const wasImbued = Boolean(targetSlot && targetSlot.passive && targetSlot.passive.imbued);
  const enchantMult = wasImbued
    ? Number(targetSlot.passive.imbuedScale) || 0.82
    : isMythicRarity(item.rarity)
      ? 1.15
      : item.rarity === "Lendario"
        ? 1.12
        : item.rarity === "Epico"
          ? 1.08
          : 1.0;

  const picked = _pickBalancedPassiveForItem(item, blockedTypes, otherCoreDmgCount, enchantMult);
  if (wasImbued) {
    picked.imbued = true;
    picked.imbuedScale = enchantMult;
  }

  if (!targetSlot || targetSlot.kind === "intrinsic") {
    item.intrinsic = picked;
  } else {
    item.bonusPassives[targetSlot.bonusIdx] = picked;
  }
  item.enchantCount = (item.enchantCount || 0) + 1;
  if (item.rarity === "Normal" || item.rarity === "Comum") item.rarity = "Magico";
  if (window.AchievementsEngine && typeof window.AchievementsEngine.recordStat === "function") {
    window.AchievementsEngine.recordStat("forges", 1);
  }

  if (window.AudioEngine) window.AudioEngine.play("fusion_burst");
  commitStorage();
  renderAllEngines();
  triggerToast(`✦ Ocultista reforjou linha #${targetSlot ? targetSlot.slotIdx + 1 : 1} de ${item.name}: ${picked.label}!`);
};

function renderTemperStation() {
  const hero = getActiveHero();
  const rosterEl = document.getElementById("temper-roster-mesh");
  const inspEl = document.getElementById("temper-inspector-mesh");
  if (!hero || !rosterEl || !inspEl) return;

  const gearList = collectHeroGearList(hero);
  if (gearList.length === 0) {
    rosterEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#9ca3af;font-style:italic;padding:30px;">Nenhum equipamento disponível. Forje ou compre uma peça primeiro!</div>`;
    inspEl.innerHTML = `<div class="forge-card" style="text-align:center;color:#9ca3af;">Selecione um equipamento para temperar ou encantar.</div>`;
    return;
  }

  if (!selectedTemperTargetKey || !gearList.some((e) => e.key === selectedTemperTargetKey)) {
    selectedTemperTargetKey = gearList[0].key;
    selectedEnchantPassiveIdx = 0;
  }

  rosterEl.innerHTML = gearList
    .map((entry) => {
      const it = entry.item;
      const col = getRarityColor(it.rarity);
      const isSel = entry.key === selectedTemperTargetKey;
      const statTxt = it.damage > 0 ? `Dano ${it.damage}` : `Defesa ${it.defense || it.power || 0}`;
      const pCount = getItemPassiveSlots(it).length;
      const tileIconHtml = _buildForgeSocketInnerHtml(it, getForgeSlotIcon(it.type), 24);
      return `
        <div class="temper-item-tile ${isSel ? "is-selected" : ""}" style="--item-col:${col};" onclick="window.selectTemperTarget('${entry.key}')">
          <div class="anvil-preview-socket" style="width:56px;height:56px;--preview-col:${col};">
            ${tileIconHtml}
          </div>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
              <strong style="color:${col};font-family:'Cinzel',serif;font-size:0.8rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${it.name}</strong>
              ${entry.source === "equipped" ? '<span class="temper-eq-badge">Equipado</span>' : ""}
            </div>
            <div style="font-size:0.7rem;color:#c7bfb2;margin-top:2px;">${statTxt} • ${it.rarity}${pCount > 0 ? ` • ${pCount} afixo${pCount > 1 ? "s" : ""}` : ""}</div>
            ${it.intrinsic ? `<div style="font-size:0.66rem;color:#6ee7b7;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">✦ ${it.intrinsic.label}</div>` : ""}
          </div>
        </div>
      `;
    })
    .join("");

  const sel = gearList.find((e) => e.key === selectedTemperTargetKey) || gearList[0];
  const it = sel.item;
  const col = getRarityColor(it.rarity);
  const tLvl = it.temperLevel || 0;
  const tCost = getTemperCost(it);
  const tMat = ALL_MATERIALS.find((m) => m.id === tCost.matId) || { name: tCost.matId, color: "#cbd5e1", icon: "" };
  const tHave = (hero.materials && hero.materials[tCost.matId]) || 0;
  const canTemper = tLvl < 10 && hero.gold >= tCost.gold && tHave >= tCost.matQty;
  const sealQty = (hero.inventory || [])
    .filter((x) => x && x.type === "temper_seal")
    .reduce((acc, x) => acc + Math.max(1, Number(x.qty) || 1), 0);

  const eCost = getEnchantCost(it);
  const eMat = ALL_MATERIALS.find((m) => m.id === eCost.matId) || { name: eCost.matId, color: "#c084fc", icon: "" };
  const eHave = (hero.materials && hero.materials[eCost.matId]) || 0;
  const canEnchant = hero.gold >= eCost.gold && eHave >= eCost.matQty;

  const passiveSlots = getItemPassiveSlots(it);
  if (selectedEnchantPassiveIdx >= passiveSlots.length) selectedEnchantPassiveIdx = 0;

  const maxImbue = getMaxImbuePassives(it);
  const imbueCost = getImbuePassiveCost(it, passiveSlots.length);
  let imbueBlockHtml = "";
  if (imbueCost) {
    const hasImbueGold = (hero.gold || 0) >= imbueCost.gold;
    const imbueMatsRows = Object.entries(imbueCost.mats)
      .map(([mId, qty]) => {
        const mDef = ALL_MATERIALS.find((m) => m.id === mId) || { name: mId, color: "#cbd5e1", icon: "" };
        const have = (hero.materials && hero.materials[mId]) || 0;
        return `<span class="${have >= qty ? "rmat-ok" : "rmat-miss"}">${mDef.name} ${have}/${qty}</span>`;
      })
      .join(" · ");
    const hasImbueMats = Object.entries(imbueCost.mats).every(
      ([mId, qty]) => ((hero.materials && hero.materials[mId]) || 0) >= qty,
    );
    const canImbue = hasImbueGold && hasImbueMats;
    const scalePct = Math.round(imbueCost.scale * 100);
    imbueBlockHtml = `
      <div class="imbue-affix-box">
        <div class="forge-step-label" style="margin:0;color:#fde68a;">
          <span>✧ Gravar ${imbueCost.nextSlot}º Afixo (${passiveSlots.length}/${maxImbue}${isMythicRarity(it.rarity) ? " ★ Mítico" : ""})</span>
        </div>
        <div style="font-size:0.7rem;color:#c7bfb2;line-height:1.35;">
          Adiciona nova passiva equilibrada (${scalePct}% potência · máx. 2 danos puros p/ peça).
        </div>
        <div class="rune-craft-mats" style="margin:2px 0;">${imbueMatsRows} · <strong style="color:${hasImbueGold ? "#fde68a" : "#fca5a5"};">${imbueCost.gold.toLocaleString("pt-BR")} PO</strong></div>
        <button class="imbue-affix-btn" ${canImbue ? "" : "disabled"} onclick="window.executeItemImbueNewPassive('${sel.key}')">
          + Gravar ${imbueCost.nextSlot}º Afixo (${imbueCost.gold.toLocaleString("pt-BR")} PO)
        </button>
      </div>
    `;
  } else {
    imbueBlockHtml = `
      <div class="imbue-affix-max">
        ✓ Capacidade de Afixos no Máximo (${passiveSlots.length}/${maxImbue}${isMythicRarity(it.rarity) ? " ★ Mítico" : ""})
      </div>
    `;
  }

  const occultistLinesHtml =
    passiveSlots.length > 0
      ? passiveSlots
          .map((ps) => {
            const active = ps.slotIdx === selectedEnchantPassiveIdx;
            const isSig = ps.slotIdx === 0 && isMythicRarity(it.rarity);
            return `
              <button type="button" class="occultist-slot-btn ${active ? "is-picked" : ""}" onclick="window.selectEnchantSlot(${ps.slotIdx})">
                <span class="occ-slot-badge">${active ? "✦ REFORJAR" : isSig ? "★ INATA" : "🔒 TRAVADA"}</span>
                <span class="occ-slot-label">${ps.passive.label}</span>
              </button>
            `;
          })
          .join("")
      : `<div style="font-size:0.74rem;color:#9ca3af;font-style:italic;padding:6px 0;">Peça sem passiva — desperte ou grave o 1º afixo abaixo!</div>`;

  const inspIconHtml = _buildForgeSocketInnerHtml(it, getForgeSlotIcon(it.type), null);
  inspEl.innerHTML = `
    <div class="anvil-preview-card" style="--preview-col:${col};">
      <div class="anvil-preview-head">
        <div class="anvil-preview-socket">
          ${inspIconHtml}
        </div>
        <div>
          <h4 class="anvil-preview-title">${it.name}</h4>
          <div class="anvil-preview-sub">${it.rarity} • Têmpera +${tLvl}/10 • Durab. ${it.durability || 50}/${it.maxDurability || 50}</div>
        </div>
      </div>

      <div class="temper-action-block">
        <div class="forge-step-label" style="margin:0;"><span>🔥 Temperar Peça (+${tLvl} → +${Math.min(10, tLvl + 1)})</span></div>
        <div style="font-size:0.74rem;color:#c7bfb2;">Eleva o poder em +18% e restaura a durabilidade ao máximo.</div>
        <div class="anvil-ing-row ${tHave >= tCost.matQty && hero.gold >= tCost.gold ? "ing-ok" : "ing-missing"}">
          <div class="anvil-ing-left">
            ${tMat.icon ? `<img src="${tMat.icon}" width="22" height="22" alt="">` : ""}
            <span class="anvil-ing-name" style="color:${tMat.color};">${tMat.name}</span>
          </div>
          <span class="anvil-ing-qty">${tHave}/${tCost.matQty} • ${tCost.gold.toLocaleString("pt-BR")} PO</span>
        </div>
        <button class="anvil-hammer-btn" style="padding:11px;font-size:0.78rem;" ${canTemper ? "" : "disabled"} onclick="window.executeItemTemper('${sel.key}', false)">
          ${tLvl >= 10 ? "Têmpera Máxima (+10)" : `Temperar (${tCost.gold.toLocaleString("pt-BR")} PO)`}
        </button>
        ${
          sealQty > 0 && tLvl < 10
            ? `<button class="temper-seal-btn" ${canTemper ? "" : "disabled"} onclick="window.executeItemTemper('${sel.key}', true)">
                 ✦ Usar Selo Mestre (+2 Níveis · ${sealQty} na mochila)
               </button>`
            : ""
        }
      </div>

      <div class="temper-action-block block-enchant">
        <div class="forge-step-label" style="margin:0;color:#d8b4fe;">
          <span>✦ Ocultista — Reforja Cirúrgica</span>
          <span class="forge-step-hint">${eCost.count}ª reforja nesta peça</span>
        </div>
        <div style="font-size:0.72rem;color:#c7bfb2;">Selecione qual passiva alterar. As demais permanecem travadas.</div>
        <div class="occultist-slots-list">${occultistLinesHtml}</div>
        <div class="anvil-ing-row ${eHave >= eCost.matQty && hero.gold >= eCost.gold ? "ing-ok" : "ing-missing"}">
          <div class="anvil-ing-left">
            ${eMat.icon ? `<img src="${eMat.icon}" width="22" height="22" alt="">` : ""}
            <span class="anvil-ing-name" style="color:${eMat.color};">${eMat.name}</span>
          </div>
          <span class="anvil-ing-qty">${eHave}/${eCost.matQty} • ${eCost.gold.toLocaleString("pt-BR")} PO</span>
        </div>
        <button class="temper-enchant-btn" ${canEnchant ? "" : "disabled"} onclick="window.executeItemEnchantReforge('${sel.key}', ${selectedEnchantPassiveIdx})">
          ${passiveSlots.length > 0 ? `Reforjar Linha #${selectedEnchantPassiveIdx + 1} (${eCost.gold.toLocaleString("pt-BR")} PO)` : `Despertar 1ª Passiva (${eCost.gold.toLocaleString("pt-BR")} PO)`}
        </button>
        ${imbueBlockHtml}
      </div>
    </div>
  `;
}

// ====================== ESTAÇÃO 4: CUBO DE TRANSMUTAÇÃO ======================
const CUBE_GOLD_COSTS = {
  Normal: 300,
  Magico: 900,
  Raro: 2500,
  Epico: 6500,
};

window.transmuteByRarity = function (sourceRarity) {
  const hero = getActiveHero();
  if (!hero) return;
  const ladder = { Normal: "Magico", Magico: "Raro", Raro: "Epico", Epico: "Lendario" };
  const targetRarity = ladder[sourceRarity];
  if (!targetRarity) return;

  const goldFee = CUBE_GOLD_COSTS[sourceRarity] || 500;
  if ((hero.gold || 0) < goldFee) {
    return triggerToast(`Ouro insuficiente para o catalisador do Cubo (${goldFee.toLocaleString("pt-BR")} PO)!`);
  }

  const candidates = hero.inventory.filter(
    (i) =>
      isGearItem(i) &&
      (i.rarity === sourceRarity || (sourceRarity === "Normal" && i.rarity === "Comum") || (sourceRarity === "Magico" && i.rarity === "Incomum")),
  );
  if (candidates.length < 3) {
    return triggerToast(`Você precisa de 3 equipamentos ${sourceRarity} na mochila!`);
  }

  hero.gold -= goldFee;
  for (let k = 0; k < 3; k++) {
    const idx = hero.inventory.indexOf(candidates[k]);
    if (idx > -1) hero.inventory.splice(idx, 1);
  }

  const created =
    typeof generateProceduralLoot === "function"
      ? generateProceduralLoot((hero.dungeonLevel || 1) + 1, targetRarity)
      : {
          id: "transmute_" + Date.now(),
          name: `Relíquia Transmutada [${targetRarity}]`,
          type: "arma",
          rarity: targetRarity,
          damage: Math.floor((hero.level || 1) * 14 + 45),
          defense: 0,
          power: Math.floor((hero.level || 1) * 14 + 45),
          durability: 70,
          maxDurability: 70,
        };
  hero.inventory.push(created);
  if (window.AudioEngine) window.AudioEngine.play("fusion_burst");
  commitStorage();
  renderAllEngines();
  triggerToast(`✦ Transmutação concluída (-${goldFee.toLocaleString("pt-BR")} PO): ${created.name} (${created.rarity})!`);
};

function transmuteItems() {
  const hero = getActiveHero();
  if (!hero) return;
  for (const r of ["Normal", "Magico", "Raro", "Epico"]) {
    const count = hero.inventory.filter((i) => isGearItem(i) && i.rarity === r).length;
    if (count >= 3) return window.transmuteByRarity(r);
  }
  triggerToast("Você precisa de pelo menos 3 itens da mesma raridade na mochila.");
}

function renderCubeStation() {
  const hero = getActiveHero();
  const mesh = document.getElementById("forge-cube-mesh");
  if (!hero || !mesh) return;
  const tiers = [
    { src: "Normal", srcLabel: "Normal / Comum", dst: "Mágico", dstCol: "#4ade80", gold: CUBE_GOLD_COSTS.Normal },
    { src: "Magico", srcLabel: "Mágico / Incomum", dst: "Raro", dstCol: "#60a5fa", gold: CUBE_GOLD_COSTS.Magico },
    { src: "Raro", srcLabel: "Raro", dst: "Épico", dstCol: "#c084fc", gold: CUBE_GOLD_COSTS.Raro },
    { src: "Epico", srcLabel: "Épico", dst: "Lendário", dstCol: "#fb923c", gold: CUBE_GOLD_COSTS.Epico },
  ];

  mesh.innerHTML = tiers
    .map((t) => {
      const count = (hero.inventory || []).filter(
        (i) =>
          isGearItem(i) &&
          (i.rarity === t.src || (t.src === "Normal" && i.rarity === "Comum") || (t.src === "Magico" && i.rarity === "Incomum")),
      ).length;
      const hasGold = (hero.gold || 0) >= t.gold;
      const ready = count >= 3 && hasGold;
      return `
        <div class="cube-tier-card">
          <div style="font-family:'Cinzel',serif;font-size:0.74rem;font-weight:800;color:#c7bfb2;text-transform:uppercase;">3× ${t.srcLabel}</div>
          <div class="cube-count-big">${count} / 3</div>
          <div style="font-size:0.76rem;color:${t.dstCol};font-weight:800;">→ Gera 1× ${t.dst}</div>
          <div style="font-size:0.74rem;color:${hasGold ? "#fde68a" : "#f87171"};font-weight:700;">Catalisador: ${t.gold.toLocaleString("pt-BR")} PO</div>
          <button class="temper-enchant-btn" ${ready ? "" : "disabled"} onclick="window.transmuteByRarity('${t.src}')">
            ${count < 3 ? "Itens Insuficientes" : !hasGold ? `Faltam ${t.gold.toLocaleString("pt-BR")} PO` : `Fundir (${t.gold.toLocaleString("pt-BR")} PO)`}
          </button>
        </div>
      `;
    })
    .join("");
}

function renderUpgradeInventory() {
  const container = document.getElementById("upgrade-inventory-mesh");
  if (!container) return;
  renderTemperStation();
}

function performItemUpgrade(invIndex) {
  const hero = getActiveHero();
  if (!hero || !hero.inventory || !hero.inventory[invIndex]) return;
  const item = hero.inventory[invIndex];
  window.executeItemTemper(`inv:${item.id || invIndex}`);
}

function renderEnchantInventory() {
  const container = document.getElementById("enchant-inventory-mesh");
  if (!container) return;
}

function executeAdvancedForge() {
  executeBlacksmithForge();
}

function performEnchantment(invIndex) {
  const hero = getActiveHero();
  const item = hero.inventory[invIndex];
  if (!item || item.type.includes("consumivel")) {
    return;
  }

  const costGold = 120;
  const costEpic = 2;
  const costDivine = 1;

  if (
    hero.gold < costGold ||
    (hero.materials.essencia_epica || 0) < costEpic ||
    (hero.materials.lagrima_divina || 0) < costDivine
  ) {
    return triggerToast("Faltam recursos para o ritual de encantamento.");
  }

  if (
    !confirm(
      `Deseja realmente encantar "${item.name}"?\n\nCusto: ${costGold} PO + 2 Essência Épica + 1 Lágrima Divina\nRisco: 15% de destruir o item.`,
    )
  ) {
    return;
  }

  hero.gold -= costGold;
  hero.materials.essencia_epica =
    (hero.materials.essencia_epica || 0) - costEpic;
  hero.materials.lagrima_divina =
    (hero.materials.lagrima_divina || 0) - costDivine;

  const success = Math.random() /* nosonar */ > 0.15; // 85% de sucesso

  if (success) {
    // Adiciona ou melhora enchant preservando valores decimais e atualizando o label
    if (!item.intrinsic || Math.random() /* nosonar */ < 0.6) {
      const mult = 1.15 + Math.random() /* nosonar */ * 0.25;
      item.intrinsic =
        typeof window.pickItemPassives === "function"
          ? window.pickItemPassives(item.type, 1, mult, "balanced")[0]
          : structuredClone(
              ITEM_PASSIVES_POOL[
                Math.floor(Math.random() /* nosonar */ * ITEM_PASSIVES_POOL.length)
              ],
            );
    } else if (typeof window.scaleItemPassive === "function") {
      item.intrinsic = window.scaleItemPassive(item.intrinsic, 1.2);
    }
    item.power = Math.floor(item.power * 1.18);
    triggerToast(
      `✨ Encantamento bem-sucedido! ${item.name} ganhou um poder místico.`,
    );
  } else {
    // Falha crítica
    if (Math.random() /* nosonar */ < 0.6) {
      hero.inventory.splice(invIndex, 1);
      triggerToast(
        "💥 O ritual falhou... O item foi destruído pela energia instável.",
      );
      triggerScreenShake();
    } else {
      item.power = Math.floor(item.power * 0.75);
      triggerToast(
        "⚠️ O encantamento falhou parcialmente. O item foi enfraquecido.",
      );
    }
  }

  commitStorage();
  renderAllEngines();
}

// ====================== SISTEMA DE SOCKETS E RUNAS ======================

const RUNE_POOL = [
  {
    id: "r_crit",
    name: "Runa de Fúria",
    type: "offense",
    effect: { critChance: 0.08, critDamage: 0.25 },
    desc: "+8% Chance Crítica e +25% Dano Crítico",
  },
  {
    id: "r_vamp",
    name: "Runa Vampírica",
    type: "vamp",
    effect: { lifeSteal: 0.10 },
    desc: "+10% Roubo de Vida",
  },
  {
    id: "r_def",
    name: "Runa de Proteção",
    type: "defense",
    effect: { defMult: 0.15, damageReduction: 0.05 },
    desc: "+15% Defesa Total e -5% Dano Físico",
  },
  {
    id: "r_fire",
    name: "Runa de Chamas",
    type: "element",
    effect: { burn: { power: 25, duration: 3 } },
    desc: "22% chance de aplicar Queimadura (25/turno)",
  },
  {
    id: "r_ice",
    name: "Runa Glacial",
    type: "element",
    effect: { freezeChance: 0.20 },
    desc: "+20% chance de Congelar ao atacar",
  },
  {
    id: "r_shock",
    name: "Runa Voltaica",
    type: "element",
    effect: { shockChance: 0.20, atbSpeed: 0.10 },
    desc: "+20% Choque (-20 ATB) e +10% Velocidade ATB",
  },
  {
    id: "r_bleed",
    name: "Runa Sanguinária",
    type: "offense",
    effect: { bleedChance: 0.22, executeDmg: 0.15 },
    desc: "+22% Sangramento e +15% Dano de Execução",
  },
  {
    id: "r_stagger",
    name: "Runa Sísmica",
    type: "offense",
    effect: { staggerBonus: 0.30, ignoreDef: 0.12 },
    desc: "+30% Dano de Postura e +12% Penetração",
  },
  {
    id: "r_wind",
    name: "Runa do Vento",
    type: "utility",
    effect: { evasion: 0.10, atbSpeed: 0.12, staminaRegen: 6 },
    desc: "+10% Evasão, +12% Vel. ATB e +6 Estamina/turno",
  },
  {
    id: "r_wisdom",
    name: "Runa da Sabedoria",
    type: "utility",
    effect: { manaCostReduction: 0.14, manaRegenPct: 0.05, xpBonus: 0.15 },
    desc: "-14% Custo MP, +5% Mana/turno e +15% XP",
  },
];

function addSocketsToItem(item) {
  if (!item.sockets) {
    item.sockets = [];
  }
  const maxSockets =
    item.rarity === "Lendario" ? 3 : item.rarity === "Raro" ? 2 : 1;
  while (item.sockets.length < maxSockets) {
    item.sockets.push(null); // socket vazio
  }
}

function renderSocketInventory() {
  const hero = getActiveHero();
  const container = document.getElementById("socket-inventory-mesh");
  container.innerHTML = "";

  const socketable = hero.inventory.filter(
    (item) => !item.type.includes("consumivel"),
  );

  socketable.forEach((item) => {
    const realIndex = hero.inventory.indexOf(item);
    if (!item.sockets) {
      addSocketsToItem(item);
    }

    let socketsHTML = "";
    item.sockets.forEach((rune) => {
      socketsHTML += `
                <div style="display:inline-block; width:48px; height:48px; border:2px dashed #666; margin:2px; border-radius:6px; background:#111; text-align:center; line-height:44px; font-size:1.4rem;">
                    ${rune ? "⚡" : "◌"}
                </div>`;
    });

    container.innerHTML += `
            <div class="item-card rare-${item.rarity}" style="margin-bottom:12px;">
                <div class="item-title-row">
                    <strong>${item.name}</strong>
                    <span class="item-rarity-tag">${item.rarity}</span>
                </div>
                <div>Sockets: ${socketsHTML}</div>
                ${item.intrinsic ? `<div class="item-passive-box">✨ ${item.intrinsic.label}</div>` : ""}
                
                <button class="btn btn-magic btn-small" style="margin-top:8px;" onclick="openRuneInsertion(${realIndex})">
                    Inserir Runa
                </button>
            </div>
        `;
  });
}

window.openRuneInsertion = function (invIndex) {
  const hero = getActiveHero();
  const item = hero.inventory[invIndex];

  // Busca a primeira runa disponível no inventário
  const runeIndex = hero.inventory.findIndex((i) => i.type === "rune");

  if (runeIndex === -1) {
    return triggerToast(
      "Você não possui nenhuma Runa no inventário. Fabrique uma na Forja!",
    );
  }

  const runeItem = hero.inventory[runeIndex];
  const emptySlot = item.sockets.findIndex((s) => s === null);

  if (emptySlot === -1) {
    return triggerToast("Este equipamento não possui Sockets vazios.");
  }

  if (
    confirm(
      `Deseja inserir a [${runeItem.name}] no equipamento [${item.name}]?`,
    )
  ) {
    // Insere a runa
    item.sockets[emptySlot] = {
      id: runeItem.runeId,
      name: runeItem.name,
      effect: runeItem.runeEffect,
    };

    // Gasta a runa
    hero.inventory.splice(runeIndex, 1);

    if (window.AudioEngine) window.AudioEngine.play("gem_collect");
    triggerToast(
      `⚡ Runa fundida com sucesso! O poder de ${item.name} evoluiu.`,
    );
    commitStorage();
    renderAllEngines();
  }
};

// ====================== FABRICAÇÃO, SOCKETS & ASCENSÃO DE RUNAS (ESTAÇÃO 5) ======================
const RUNE_CRAFT_RECIPES = {
  r_crit: { gold: 650, mats: { ferro: 8, prata: 4 } },
  r_vamp: { gold: 950, mats: { mithril: 6, essencia_maior: 2 } },
  r_def: { gold: 550, mats: { ferro: 10, couro: 5 } },
  r_fire: { gold: 1200, mats: { rubi: 4, essencia_epica: 2 } },
  r_ice: { gold: 1050, mats: { quartzo: 6, escama: 4 } },
  r_shock: { gold: 1100, mats: { quartzo: 6, prata: 6 } },
  r_bleed: { gold: 1000, mats: { rubi: 4, ferro: 8 } },
  r_stagger: { gold: 1150, mats: { mithril: 6, ferro: 8 } },
  r_wind: { gold: 900, mats: { couro: 8, prata: 6 } },
  r_wisdom: { gold: 1250, mats: { quartzo: 8, essencia_maior: 2 } },
};

const SOCKET_PUNCH_COSTS = [1500, 4500, 12000];
const RUNE_EXTRACT_COST = 1200;
const RUNE_ASCEND_COSTS = { 1: 3500, 2: 9500 };

function getMaxSocketsForRarity(rarity) {
  if (rarity === "Lendario" || rarity === "Mitico") return 3;
  if (rarity === "Epico" || rarity === "Raro") return 2;
  return 1;
}

function scaleRuneEffectByTier(baseEffect, tier) {
  const mult = tier >= 3 ? 1.9 : tier === 2 ? 1.45 : 1.0;
  const out = {};
  Object.entries(baseEffect || {}).forEach(([k, v]) => {
    if (k === "burn" && v && typeof v === "object") {
      out.burn = { power: Math.round((Number(v.power) || 25) * mult), duration: Number(v.duration) || 3 };
    } else if (["staminaRegen", "maxStaminaBonus", "burnPower"].includes(k)) {
      out[k] = Math.max(1, Math.round((Number(v) || 0) * mult));
    } else {
      out[k] = Math.round((Number(v) || 0) * mult * 100) / 100;
    }
  });
  return out;
}

function getRuneTierBadge(tier) {
  if (tier >= 3) return { label: "T3 Suprema", color: "#fb923c" };
  if (tier === 2) return { label: "T2 Maior", color: "#c084fc" };
  return { label: "T1 Comum", color: "#60a5fa" };
}

window.selectRuneTarget = function (targetKey) {
  selectedRuneTargetKey = targetKey;
  renderRunesStation();
};

window.punchGearSocket = function (targetKey) {
  const hero = getActiveHero();
  if (!hero) return;
  const entry = collectHeroGearList(hero).find((e) => e.key === targetKey);
  if (!entry) return;
  const item = entry.item;
  if (!Array.isArray(item.sockets)) item.sockets = [];
  const maxS = getMaxSocketsForRarity(item.rarity);
  if (item.sockets.length >= maxS) {
    return triggerToast(`Esta peça (${item.rarity}) já atingiu o limite de ${maxS} socket(s)!`);
  }
  const cost = SOCKET_PUNCH_COSTS[item.sockets.length] || 12000;
  if ((hero.gold || 0) < cost) {
    return triggerToast(`Ouro insuficiente! Perfurar este socket custa ${cost.toLocaleString("pt-BR")} PO.`);
  }
  hero.gold -= cost;
  item.sockets.push(null);
  if (window.AudioEngine) window.AudioEngine.play("forge_anvil");
  triggerScreenShake("light");
  commitStorage();
  renderAllEngines();
  triggerToast(`⚡ Socket #${item.sockets.length} perfurado em ${item.name} (-${cost.toLocaleString("pt-BR")} PO)!`);
};

window.socketRuneIntoGear = function (targetKey, socketIdx, runeInvId) {
  const hero = getActiveHero();
  if (!hero) return;
  const entry = collectHeroGearList(hero).find((e) => e.key === targetKey);
  if (!entry) return;
  const item = entry.item;
  if (!Array.isArray(item.sockets) || item.sockets[socketIdx] !== null) {
    return triggerToast("Este socket não está vazio.");
  }
  const rIdx = (hero.inventory || []).findIndex((i) => i && i.type === "rune" && i.id === runeInvId);
  if (rIdx === -1) return triggerToast("Runa não encontrada na mochila.");
  const runeItem = hero.inventory[rIdx];
  item.sockets[socketIdx] = {
    id: runeItem.runeId,
    name: runeItem.name,
    tier: runeItem.runeTier || 1,
    desc: runeItem.desc,
    effect: structuredClone(runeItem.runeEffect),
  };
  hero.inventory.splice(rIdx, 1);
  if (window.AudioEngine) window.AudioEngine.play("gem_collect");
  commitStorage();
  renderAllEngines();
  triggerToast(`⚡ ${runeItem.name} cravada em ${item.name}!`);
};

window.extractRuneFromGear = function (targetKey, socketIdx) {
  const hero = getActiveHero();
  if (!hero) return;
  const entry = collectHeroGearList(hero).find((e) => e.key === targetKey);
  if (!entry) return;
  const item = entry.item;
  const rune = item && Array.isArray(item.sockets) ? item.sockets[socketIdx] : null;
  if (!rune) return;
  if ((hero.gold || 0) < RUNE_EXTRACT_COST) {
    return triggerToast(`Extrair uma runa intacta custa ${RUNE_EXTRACT_COST.toLocaleString("pt-BR")} PO.`);
  }
  hero.gold -= RUNE_EXTRACT_COST;
  item.sockets[socketIdx] = null;
  const tier = rune.tier || 1;
  hero.inventory.push({
    id: "rune_" + Date.now() + "_" + Math.floor(Math.random() * 999),
    name: rune.name,
    type: "rune",
    rarity: tier >= 3 ? "Lendario" : tier === 2 ? "Epico" : "Magico",
    power: 0,
    desc: rune.desc || "Runa extraída intacta.",
    runeId: rune.id,
    runeTier: tier,
    runeEffect: structuredClone(rune.effect),
  });
  if (window.AudioEngine) window.AudioEngine.play("fusion_burst");
  commitStorage();
  renderAllEngines();
  triggerToast(`✦ ${rune.name} extraída intacta para a mochila (-${RUNE_EXTRACT_COST.toLocaleString("pt-BR")} PO)!`);
};

window.craftRuneById = function (runeId) {
  const hero = getActiveHero();
  if (!hero) return;
  const recipe = RUNE_CRAFT_RECIPES[runeId];
  const runeData = RUNE_POOL.find((r) => r.id === runeId);
  if (!recipe || !runeData) return;

  const canCraft =
    (hero.gold || 0) >= recipe.gold &&
    Object.entries(recipe.mats).every(([mat, qty]) => ((hero.materials && hero.materials[mat]) || 0) >= qty);

  if (!canCraft) {
    return triggerToast("Faltam materiais ou ouro para forjar esta runa.");
  }

  hero.gold -= recipe.gold;
  Object.entries(recipe.mats).forEach(([mat, qty]) => {
    hero.materials[mat] = (hero.materials[mat] || 0) - qty;
  });

  hero.inventory.push({
    id: "rune_" + Date.now() + "_" + Math.floor(Math.random() * 999),
    name: runeData.name,
    type: "rune",
    rarity: "Magico",
    power: 0,
    desc: runeData.desc,
    runeId: runeData.id,
    runeTier: 1,
    runeEffect: structuredClone(runeData.effect),
  });

  if (window.AudioEngine) window.AudioEngine.play("forge_anvil");
  commitStorage();
  renderAllEngines();
  triggerToast(`⚡ ${runeData.name} (T1) forjada (-${recipe.gold.toLocaleString("pt-BR")} PO)!`);
};

window.ascendRuneTier = function (runeId, fromTier) {
  const hero = getActiveHero();
  if (!hero || (fromTier !== 1 && fromTier !== 2)) return;
  const goldFee = RUNE_ASCEND_COSTS[fromTier];
  if ((hero.gold || 0) < goldFee) {
    return triggerToast(`Ascender 3 runas T${fromTier} → T${fromTier + 1} custa ${goldFee.toLocaleString("pt-BR")} PO!`);
  }
  const matches = (hero.inventory || []).filter(
    (i) => i && i.type === "rune" && i.runeId === runeId && (i.runeTier || 1) === fromTier,
  );
  if (matches.length < 3) {
    return triggerToast(`Você precisa de 3× desta mesma runa (T${fromTier}) na mochila!`);
  }
  const baseDef = RUNE_POOL.find((r) => r.id === runeId);
  if (!baseDef) return;

  hero.gold -= goldFee;
  for (let k = 0; k < 3; k++) {
    const idx = hero.inventory.indexOf(matches[k]);
    if (idx > -1) hero.inventory.splice(idx, 1);
  }
  const nextTier = fromTier + 1;
  const tierSuffix = nextTier === 3 ? " Suprema [T3]" : " Maior [T2]";
  const nextEffect = scaleRuneEffectByTier(baseDef.effect, nextTier);
  hero.inventory.push({
    id: "rune_asc_" + Date.now() + "_" + Math.floor(Math.random() * 999),
    name: `${baseDef.name}${tierSuffix}`,
    type: "rune",
    rarity: nextTier === 3 ? "Lendario" : "Epico",
    power: 0,
    desc: `${baseDef.desc} (Poder ${nextTier === 3 ? "+90%" : "+45%"})`,
    runeId: baseDef.id,
    runeTier: nextTier,
    runeEffect: nextEffect,
  });

  if (window.AudioEngine) window.AudioEngine.play("fusion_burst");
  triggerScreenShake("medium");
  commitStorage();
  renderAllEngines();
  triggerToast(`✦ ASCENSÃO RÚNICA! ${baseDef.name}${tierSuffix} forjada (-${goldFee.toLocaleString("pt-BR")} PO)!`);
};

function craftRune() {
  const selEl = document.getElementById("rune-craft-select");
  if (!selEl) return;
  window.craftRuneById(selEl.value);
}

function renderRunesStation() {
  const hero = getActiveHero();
  const gearEl = document.getElementById("runes-gear-mesh");
  const inspEl = document.getElementById("runes-socket-inspector");
  const craftEl = document.getElementById("runes-craft-mesh");
  if (!hero || !gearEl || !inspEl || !craftEl) return;

  const gearList = collectHeroGearList(hero);
  if (!selectedRuneTargetKey || !gearList.some((e) => e.key === selectedRuneTargetKey)) {
    selectedRuneTargetKey = gearList.length > 0 ? gearList[0].key : null;
  }

  gearEl.innerHTML =
    gearList.length > 0
      ? gearList
          .map((entry) => {
            const it = entry.item;
            const col = getRarityColor(it.rarity);
            const isSel = entry.key === selectedRuneTargetKey;
            const maxS = getMaxSocketsForRarity(it.rarity);
            const curSockets = Array.isArray(it.sockets) ? it.sockets : [];
            const pips = Array.from({ length: maxS }, (_, idx) => {
              if (idx >= curSockets.length) return `<span class="rune-pip pip-locked" title="Fechado">○</span>`;
              return curSockets[idx]
                ? `<span class="rune-pip pip-filled" title="${curSockets[idx].name}">⚡</span>`
                : `<span class="rune-pip pip-empty" title="Socket vazio">◌</span>`;
            }).join("");
            return `
              <div class="temper-item-tile ${isSel ? "is-selected" : ""}" style="--item-col:${col};" onclick="window.selectRuneTarget('${entry.key}')">
                <div class="anvil-preview-socket" style="width:48px;height:48px;--preview-col:${col};">
                  ${_buildForgeSocketInnerHtml(it, getForgeSlotIcon(it.type), 22)}
                </div>
                <div style="flex:1;min-width:0;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                    <strong style="color:${col};font-family:'Cinzel',serif;font-size:0.78rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${it.name}</strong>
                    ${entry.source === "equipped" ? '<span class="temper-eq-badge">Equipado</span>' : ""}
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px;">
                    <span style="font-size:0.68rem;color:#a89f91;">${it.rarity}</span>
                    <span class="rune-pips-row">${pips}</span>
                  </div>
                </div>
              </div>
            `;
          })
          .join("")
      : `<div style="grid-column:1/-1;text-align:center;color:#9ca3af;padding:24px;">Nenhum equipamento disponível.</div>`;

  // Inspetor de Sockets da peça selecionada
  const bagRunes = (hero.inventory || []).filter((i) => i && i.type === "rune");
  const sel = gearList.find((e) => e.key === selectedRuneTargetKey);
  if (sel) {
    const it = sel.item;
    const maxS = getMaxSocketsForRarity(it.rarity);
    const curSockets = Array.isArray(it.sockets) ? it.sockets : [];
    const nextPunchCost = SOCKET_PUNCH_COSTS[curSockets.length] || 12000;
    const canPunch = curSockets.length < maxS && (hero.gold || 0) >= nextPunchCost;

    const socketsRows = curSockets
      .map((rune, sIdx) => {
        if (rune) {
          const tb = getRuneTierBadge(rune.tier || 1);
          const canExt = (hero.gold || 0) >= RUNE_EXTRACT_COST;
          return `
            <div class="rune-socket-row is-filled">
              <div>
                <div style="font-weight:700;color:${tb.color};font-size:0.8rem;">⚡ Socket #${sIdx + 1}: ${rune.name}</div>
                <div style="font-size:0.7rem;color:#c7bfb2;">${rune.desc || ""}</div>
              </div>
              <button class="forge-quick-btn" ${canExt ? "" : "disabled"} onclick="window.extractRuneFromGear('${sel.key}', ${sIdx})">
                Extrair (${RUNE_EXTRACT_COST.toLocaleString("pt-BR")} PO)
              </button>
            </div>
          `;
        }
        const runeBtns =
          bagRunes.length > 0
            ? bagRunes
                .slice(0, 6)
                .map(
                  (br) =>
                    `<button class="rune-insert-chip" onclick="window.socketRuneIntoGear('${sel.key}', ${sIdx}, '${br.id}')">+ ${br.name}</button>`,
                )
                .join("")
            : `<span style="font-size:0.7rem;color:#9ca3af;font-style:italic;">Forje uma runa ao lado para cravar aqui.</span>`;
        return `
          <div class="rune-socket-row is-empty">
            <div style="font-weight:700;color:#cbd5e1;font-size:0.78rem;margin-bottom:6px;">◌ Socket #${sIdx + 1} (Vazio)</div>
            <div class="rune-insert-chips">${runeBtns}</div>
          </div>
        `;
      })
      .join("");

    inspEl.innerHTML = `
      <div class="temper-action-block" style="margin-top:8px;">
        <div class="forge-step-label" style="margin:0;">
          <span>Sockets de ${it.name} (${curSockets.length}/${maxS})</span>
          ${
            curSockets.length < maxS
              ? `<button class="bazaar-buy-sm" ${canPunch ? "" : "disabled"} onclick="window.punchGearSocket('${sel.key}')">
                   ⚒ Perfurar Socket (${nextPunchCost.toLocaleString("pt-BR")} PO)
                 </button>`
              : `<span class="forge-step-hint" style="color:#4ade80;">Sockets no Máximo</span>`
          }
        </div>
        ${socketsRows || `<div style="font-size:0.74rem;color:#9ca3af;font-style:italic;">Nenhum socket perfurado ainda. Use o botão acima para abrir o 1º socket (${SOCKET_PUNCH_COSTS[0].toLocaleString("pt-BR")} PO).</div>`}
      </div>
    `;
  } else {
    inspEl.innerHTML = "";
  }

  // Painel direito: Catálogo das 10 Runas + Ascensão (3x T1 -> T2, 3x T2 -> T3)
  const ascendGroups = [];
  RUNE_POOL.forEach((rd) => {
    [1, 2].forEach((tier) => {
      const cnt = bagRunes.filter((r) => r.runeId === rd.id && (r.runeTier || 1) === tier).length;
      if (cnt > 0) {
        ascendGroups.push({ rd, tier, cnt, cost: RUNE_ASCEND_COSTS[tier] });
      }
    });
  });

  const bagSummaryHtml =
    ascendGroups.length > 0
      ? `<div class="temper-action-block block-enchant" style="margin-bottom:14px;">
          <div class="forge-step-label" style="margin:0;color:#fde68a;"><span>✦ Suas Runas & Ascensão (3× Iguais → Tier Superior)</span></div>
          <div class="rune-ascend-list">
            ${ascendGroups
              .map((g) => {
                const ready = g.cnt >= 3 && (hero.gold || 0) >= g.cost;
                return `
                  <div class="rune-ascend-row">
                    <div>
                      <strong style="color:#fef3c7;font-size:0.78rem;">${g.rd.name} [T${g.tier}]</strong>
                      <span style="font-size:0.7rem;color:#a89f91;margin-left:6px;">${g.cnt}/3 na mochila</span>
                    </div>
                    <button class="bazaar-buy-sm" ${ready ? "" : "disabled"} onclick="window.ascendRuneTier('${g.rd.id}', ${g.tier})">
                      Ascender T${g.tier + 1} (${g.cost.toLocaleString("pt-BR")} PO)
                    </button>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>`
      : "";

  const craftCardsHtml = RUNE_POOL.map((rd) => {
    const rec = RUNE_CRAFT_RECIPES[rd.id] || { gold: 800, mats: {} };
    const hasGold = (hero.gold || 0) >= rec.gold;
    const matParts = Object.entries(rec.mats).map(([mId, qty]) => {
      const mDef = ALL_MATERIALS.find((m) => m.id === mId) || { name: mId };
      const have = (hero.materials && hero.materials[mId]) || 0;
      return `<span class="${have >= qty ? "rmat-ok" : "rmat-miss"}">${mDef.name} ${have}/${qty}</span>`;
    });
    const canCraft =
      hasGold && Object.entries(rec.mats).every(([mId, qty]) => ((hero.materials && hero.materials[mId]) || 0) >= qty);
    return `
      <div class="rune-craft-card">
        <div class="rune-craft-info">
          <div style="font-family:'Cinzel',serif;font-weight:800;font-size:0.82rem;color:#fef3c7;">⚡ ${rd.name}</div>
          <div style="font-size:0.72rem;color:#6ee7b7;margin:2px 0;">${rd.desc}</div>
          <div class="rune-craft-mats">${matParts.join(" · ")}</div>
        </div>
        <button class="bazaar-buy-sm" ${canCraft ? "" : "disabled"} onclick="window.craftRuneById('${rd.id}')">
          ${rec.gold.toLocaleString("pt-BR")} PO
        </button>
      </div>
    `;
  }).join("");

  craftEl.innerHTML = `${bagSummaryHtml}<div class="rune-craft-grid">${craftCardsHtml}</div>`;
}

function performRuneInsertion(itemIndex, runeId) {
  const hero = getActiveHero();
  const item = hero.inventory[itemIndex];
  const rune = RUNE_POOL.find((r) => r.id === runeId);
  if (!item || !rune) {
    return;
  }

  // Encontra primeiro socket vazio
  const emptySlot = item.sockets.findIndex((s) => s === null);
  if (emptySlot === -1) {
    return triggerToast("Este item não tem sockets vazios.");
  }

  item.sockets[emptySlot] = rune;

  triggerToast(`⚡ Runa ${rune.name} inserida com sucesso!`);
  commitStorage();
  renderAllEngines();
}

window.toggleHardmode = function () {
  const hero = getActiveHero();
  if (!hero) return;

  // Se estiver desativado e o jogador for ativar, rodamos os avisos do criador
  if (!hero.hardmode) {
    const aviso1 = window.confirm(
      "Opa, pera lá criatura! ksksksk Você tem CERTEZA que quer ativar isso?\n\nEsse é disparado o modo mais difícil do jogo, fiz de propósito pros reclamões que acham que tão fortes. Papo reto, você vai morrer de primeira.\n\nQuer mesmo ligar essa loucura?",
    );
    if (!aviso1) return;

    const aviso2 = window.confirm(
      "Beleza então, você foi avisado ksksksk!\n\nNão tive pena nenhuma de fazer esse modo, botei pra torar mesmo. A partir de agora é você e Deus pra conseguir passar desses andares!\n\nConfirma a sua sentença de morte?",
    );
    if (!aviso2) return;
  }

  hero.hardmode = !hero.hardmode;
  commitStorage();
  if (hero.hardmode) {
    if (window.AudioEngine) window.AudioEngine.play("bell_low");
    triggerScreenShake();
    appendTerminalLog(
      "🔥 [MODO SOULSLIKE ATIVADO] A masmorra escurece... A morte espreita em cada sombra. Monstros agora são 300% mais fortes e concedem 5x mais EXP e Ouro!",
      "status",
    );
  } else {
    appendTerminalLog(
      "🕯️ [MODO SOULSLIKE DESATIVADO] A luz retorna aos corredores. A masmorra voltou ao normal.",
      "reward",
    );
  }

  const btns = [document.getElementById("btn-toggle-hardmode-sidebar")];

  btns.forEach((btn) => {
    if (btn) {
      btn.innerText = hero.hardmode
        ? "🔥 Desativar Modo Soulslike"
        : "🔥 Ativar Modo Soulslike";
      btn.style.borderColor = hero.hardmode ? "#f87171" : "#dc2626";
      btn.style.color = hero.hardmode ? "#f87171" : "#fca5a5";
    }
  });
};

// ====================== REPARO DE ITENS ======================
function renderRepairMesh() {
  const hero = getActiveHero();
  const container = document.getElementById("repair-mesh");
  container.innerHTML = "";

  const brokenItems = hero.inventory.filter(
    (item) =>
      item.durability !== undefined &&
      item.durability < (item.maxDurability || 100),
  );

  if (brokenItems.length === 0) {
    container.innerHTML = `<p style="color:var(--text-muted); text-align:center; padding:20px;">Todos os equipamentos estão em bom estado.</p>`;
    return;
  }

  brokenItems.forEach((item) => {
    const realIndex = hero.inventory.indexOf(item);
    const maxDur = item.maxDurability || 100;
    const cost = Math.floor((maxDur - item.durability) * 1.8);

    container.innerHTML += `
            <div class="item-card rare-${item.rarity}" style="margin-bottom:12px;">
                <strong>${item.name}</strong> — Durab: ${item.durability}/${maxDur}
                <button class="btn btn-success btn-small" style="margin-top:8px; width:100%;" 
                        onclick="repairItem(${realIndex}, ${cost})">
                    Reparar (${cost} 🪙)
                </button>
            </div>
        `;
  });
}

function repairItem(invIndex, cost) {
  const hero = getActiveHero();
  const item = hero.inventory[invIndex];
  if (!item || hero.gold < cost) {
    return triggerToast("Ouro insuficiente para reparo.");
  }

  hero.gold -= cost;
  item.durability = item.maxDurability || 100;
  if (window.AudioEngine) window.AudioEngine.play("sharpen");
  triggerToast(`🔧 ${item.name} foi reparado completamente!`);
  commitStorage();
  renderAllEngines();
}

function repairAllItems() {
  const hero = getActiveHero();
  let totalCost = 0;

  // Lista com todos os itens (inventário + equipamentos equipados)
  const allItems = [...hero.inventory];
  if (hero.equipment) {
    Object.values(hero.equipment).forEach(equippedItem => {
      if (equippedItem) allItems.push(equippedItem);
    });
  }

  allItems.forEach((item) => {
    if (
      item.durability !== undefined &&
      item.durability < (item.maxDurability || 100)
    ) {
      totalCost += Math.floor(
        ((item.maxDurability || 100) - item.durability) * 1.8,
      );
    }
  });

  if (totalCost === 0) {
    return triggerToast("Todos os equipamentos estão em perfeito estado.");
  }
  if (hero.gold < totalCost) {
    return triggerToast(`Ouro insuficiente. Você precisa de ${totalCost} 🪙`);
  }

  if (!confirm(`Reparar TODOS os itens danificados (incluindo equipados) por ${totalCost} 🪙?`)) {
    return;
  }

  hero.gold -= totalCost;
  allItems.forEach((item) => {
    if (item.durability !== undefined) {
      item.durability = item.maxDurability || 100;
    }
  });

  triggerToast("🔧 Todos os equipamentos foram reparados com perfeição!");
  commitStorage();
  renderAllEngines();
}

// 8. MURAL DE CAÇADAS, PROCURADOS & ORDEM DOS CAÇADORES
const HUNTER_ORDER_RANKS = [
  { id: "novato", name: "Novato da Ordem", minRep: 0, mult: 1.0, gearBonusLvl: 0, perk: "Acesso ao Mural de Contratos e Procurados." },
  { id: "rastreador", name: "Rastreador de Sangue", minRep: 100, mult: 1.15, gearBonusLvl: 0, perk: "+15% Ouro e XP em todas as caçadas." },
  { id: "carrasqueiro", name: "Carrasqueiro Real", minRep: 280, mult: 1.25, gearBonusLvl: 1, perk: "+25% Ouro/XP e Equipamentos +1 Nível de Poder." },
  { id: "inquisidor", name: "Inquisidor das Cinzas", minRep: 600, mult: 1.4, gearBonusLvl: 2, perk: "+40% Ouro/XP e Equipamentos +2 Níveis de Poder." },
  { id: "lenda", name: "Lenda do Santuário", minRep: 1200, mult: 1.6, gearBonusLvl: 3, perk: "+60% Ouro/XP, +3 Níveis e Procurados garantem Lendário!" },
];

const BOUNTY_TARGETS_POOL = [
  { name: "Malakor, o Algoz Sangrento", baseHp: 195, baseAtk: 24, baseDef: 9, portrait: "bestiary/dulahn_algoz.webp", biomeHint: "Catacumbas" },
  { name: "Kaelgor, o Crisol Profano", baseHp: 225, baseAtk: 26, baseDef: 13, portrait: "bestiary/cavaleiro_crisol.webp", biomeHint: "Catacumbas" },
  { name: "Vexis, a Morte Pálida", baseHp: 185, baseAtk: 29, baseDef: 8, portrait: "bestiary/morte_menor.webp", biomeHint: "Catacumbas" },
  { name: "Seraphon, o Paladino Caído", baseHp: 240, baseAtk: 25, baseDef: 15, portrait: "bestiary/paladino_corrompido.webp", biomeHint: "Catacumbas" },
  { name: "Ossário Vivo de Morvath", baseHp: 255, baseAtk: 23, baseDef: 12, portrait: "bestiary/amalgama_ossos.webp", biomeHint: "Catacumbas" },
  { name: "Morgana, a Bruxa do Brejo", baseHp: 205, baseAtk: 28, baseDef: 9, portrait: "bestiary/vex_bruxa.webp", biomeHint: "Pântano" },
  { name: "Scylla, Hidra Pestilenta", baseHp: 260, baseAtk: 27, baseDef: 11, portrait: "bestiary/hidra_corrompida.webp", biomeHint: "Pântano" },
  { name: "Ignis, o Arauto da Brasa", baseHp: 230, baseAtk: 30, baseDef: 11, portrait: "bestiary/ignis_arauto_chamas.webp", biomeHint: "Forja" },
  { name: "Zodd, o Executor Imortal", baseHp: 265, baseAtk: 31, baseDef: 14, portrait: "bestiary/zodd_imortal.webp", biomeHint: "Forja" },
  { name: "Valkyr, o Carniceiro Abissal", baseHp: 280, baseAtk: 32, baseDef: 15, portrait: "bestiary/o_acougueiro_carniceiro_abissal.webp", biomeHint: "Abismo" },
];

const BOUNTY_MODIFIERS = [
  { id: "vampiric", name: "Sanguinário", hpMult: 1.35, atkMult: 1.18, desc: "Drena vida com Mordida Vampírica (+35% HP, +18% ATK)" },
  { id: "armored", name: "Encouraçado", hpMult: 1.48, atkMult: 1.12, desc: "Carapaça reforçada e Guarda de Ferro (+48% HP, +12% ATK)" },
  { id: "agile", name: "Relâmpago", hpMult: 1.25, atkMult: 1.3, desc: "Golpes velozes e críticos ferozes (+25% HP, +30% ATK)" },
];

const BOUNTY_TIER_META = {
  ferro: { label: "Selo de Ferro", cls: "tier-ferro" },
  ouro: { label: "Selo de Ouro", cls: "tier-ouro" },
  carmesim: { label: "Selo Carmesim", cls: "tier-carmesim" },
  abissal: { label: "PROCURADO", cls: "tier-abissal" },
};

function getHunterRankInfo(rep = 0) {
  let current = HUNTER_ORDER_RANKS[0];
  let next = HUNTER_ORDER_RANKS[1] || null;
  for (let i = 0; i < HUNTER_ORDER_RANKS.length; i++) {
    if (rep >= HUNTER_ORDER_RANKS[i].minRep) {
      current = HUNTER_ORDER_RANKS[i];
      next = HUNTER_ORDER_RANKS[i + 1] || null;
    }
  }
  const pct = next
    ? Math.min(100, Math.round(((rep - current.minRep) / (next.minRep - current.minRep)) * 100))
    : 100;
  return { current, next, pct };
}

function getBountyRefreshCost(hero) {
  return Math.floor(80 + (hero.level || 1) * 20);
}

function ensureHunterOrderState(hero) {
  if (!hero) return null;
  if (!hero.quests) hero.quests = [];
  if (!hero.hunterOrder) {
    hero.hunterOrder = {
      rep: 0,
      completed: 0,
      board: [],
      freeRefresh: false,
    };
  }
  if (!Array.isArray(hero.hunterOrder.board) || hero.hunterOrder.board.length === 0) {
    hero.hunterOrder.board = buildBountyBoardOffers(hero);
  }
  return hero.hunterOrder;
}

function buildBountyBoardOffers(hero) {
  const rankInfo = getHunterRankInfo(hero.hunterOrder ? hero.hunterOrder.rep : 0);
  const mult = rankInfo.current.mult;
  const lvl = Math.max(1, hero.level || 1);
  const baseId = Date.now();
  const offers = [];

  const pickMat = () => {
    const poolSize = Math.min(12, ALL_MATERIALS.length);
    return ALL_MATERIALS[Math.floor(Math.random() * poolSize)] || ALL_MATERIALS[0];
  };

  // 1. CONTRATO FERRO — Encomenda da Forja ou Expurgo Rápido
  const isForge = Math.random() < 0.55;
  if (isForge) {
    const mat = pickMat();
    const qty = Math.floor(Math.random() * 4) + 3;
    offers.push({
      id: baseId + 1,
      tier: "ferro",
      category: "Encomenda da Forja",
      type: "ForgeOrder",
      icon: "/assets/images/icons/shield.svg",
      title: `Encomenda: ${mat.name}`,
      desc: `O Mestre Ferreiro exige ${qty}x ${mat.name} das Minas para forjar armamentos de elite em sua homenagem.`,
      target: qty,
      matId: mat.id,
      matName: mat.name,
      progress: 0,
      status: "disponivel",
      rewards: {
        gold: Math.floor((lvl * 75 + 180) * mult),
        xp: Math.floor((lvl * 55 + 140) * mult),
        rep: 25,
        gearRarity: "Raro",
        potions: { hp: 1, mp: 1 },
      },
    });
  } else {
    const count = Math.floor(Math.random() * 3) + 3;
    const bonusMat = pickMat();
    offers.push({
      id: baseId + 1,
      tier: "ferro",
      category: "Patrulha do Bioma",
      type: "Kill",
      icon: "/assets/images/icons/attack.svg",
      title: "Limpeza das Profundezas",
      desc: `Purifique ${count} criaturas hostis na Masmorra para manter a rota da Caravana segura.`,
      target: count,
      progress: 0,
      status: "disponivel",
      rewards: {
        gold: Math.floor((lvl * 80 + 190) * mult),
        xp: Math.floor((lvl * 60 + 150) * mult),
        rep: 25,
        potions: { hp: 2, mp: 1 },
        materials: { id: bonusMat.id, name: bonusMat.name, qty: 3 },
      },
    });
  }

  // 2. CONTRATO OURO — Caçada Noturna ou Prova de Sangue
  const isNightContract = Math.random() < 0.5;
  if (isNightContract) {
    const count = Math.floor(Math.random() * 2) + 3;
    offers.push({
      id: baseId + 2,
      tier: "ouro",
      category: "Caçada Noturna",
      type: "NightHunt",
      icon: "/assets/images/icons/status/blind.svg",
      title: "Presas da Meia-Noite",
      desc: `Abata ${count} criaturas enquanto a Noite dominar o Santuário. A escuridão multiplica a ferocidade dos monstros.`,
      target: count,
      progress: 0,
      status: "disponivel",
      rewards: {
        gold: Math.floor((lvl * 125 + 320) * mult),
        xp: Math.floor((lvl * 95 + 240) * mult),
        rep: 45,
        gearRarity: "Raro",
        potions: { hp: 1, mp: 2 },
      },
    });
  } else {
    const trialNoPot = Math.random() < 0.55;
    const count = 3;
    offers.push({
      id: baseId + 2,
      tier: "ouro",
      category: "Prova de Sangue",
      type: "BloodTrial",
      trialRule: trialNoPot ? "no_potion" : "high_hp",
      icon: "/assets/images/icons/status/bleed.svg",
      title: trialNoPot ? "Jejum de Alquimia" : "Postura Intocável",
      desc: trialNoPot
        ? `Vença ${count} combates na Masmorra sem beber nenhuma Poção durante a luta.`
        : `Vença ${count} combates terminando a batalha com mais de 50% da sua Vida máxima.`,
      target: count,
      progress: 0,
      status: "disponivel",
      rewards: {
        gold: Math.floor((lvl * 130 + 340) * mult),
        xp: Math.floor((lvl * 100 + 260) * mult),
        rep: 50,
        gearRarity: "Raro",
        potions: { hp: 2, mp: 1 },
      },
    });
  }

  // 3. CONTRATO CARMESIM — Expurgo de Elites
  const eliteCount = 2;
  const rareMat = pickMat();
  offers.push({
    id: baseId + 3,
    tier: "carmesim",
    category: "Expurgo de Elites",
    type: "ElitePurge",
    icon: "/assets/images/icons/skull.svg",
    title: "Caça aos Campeões Profanos",
    desc: `Localize e destrua ${eliteCount} inimigos Elites, Veteranos, Chefes ou Alvos Procurados nas masmorras.`,
    target: eliteCount,
    progress: 0,
    status: "disponivel",
    rewards: {
      gold: Math.floor((lvl * 180 + 480) * mult),
      xp: Math.floor((lvl * 145 + 380) * mult),
      rep: 75,
      gearRarity: "Epico",
      materials: { id: rareMat.id, name: rareMat.name, qty: 5 },
      potions: { hp: 2, mp: 2 },
    },
  });

  // 4. CONTRATO ABISSAL — PROCURADO (ALVO ÚNICO RASTREÁVEL!)
  const targetTpl =
    BOUNTY_TARGETS_POOL[Math.floor(Math.random() * BOUNTY_TARGETS_POOL.length)];
  const modTpl =
    BOUNTY_MODIFIERS[Math.floor(Math.random() * BOUNTY_MODIFIERS.length)];
  const isLegendRank = rankInfo.current.id === "lenda";
  const isHighRank = rankInfo.current.id === "inquisidor" || isLegendRank;
  const grantSkillPt = Math.random() < 0.65;

  offers.push({
    id: baseId + 4,
    tier: "abissal",
    category: "Procurado • Alvo Único",
    type: "Bounty",
    portrait: targetTpl.portrait,
    icon: "/assets/images/icons/skull.svg",
    title: targetTpl.name,
    desc: `Alvo de altíssima periculosidade avistado nas sombras. Assine o contrato e clique em "Rastrear Alvo" para confrontá-lo diretamente na Arena!`,
    target: 1,
    progress: 0,
    status: "disponivel",
    bountyData: {
      name: targetTpl.name,
      baseHp: targetTpl.baseHp,
      baseAtk: targetTpl.baseAtk,
      baseDef: targetTpl.baseDef,
      portrait: targetTpl.portrait,
      modifier: modTpl,
    },
    rewards: {
      gold: Math.floor((lvl * 260 + 680) * mult),
      xp: Math.floor((lvl * 210 + 540) * mult),
      rep: 120,
      gearRarity: isLegendRank ? "Lendario" : isHighRank && Math.random() < 0.35 ? "Lendario" : "Epico",
      skillPoints: grantSkillPt ? 1 : 0,
      statPoints: grantSkillPt ? 0 : 1,
      potions: { hp: 2, mp: 2 },
    },
  });

  return offers;
}

window.refreshBountyBoard = function () {
  const h = getActiveHero();
  if (!h) return;
  const order = ensureHunterOrderState(h);
  const cost = getBountyRefreshCost(h);

  if (!order.freeRefresh) {
    if ((h.gold || 0) < cost) {
      return triggerToast(`Você precisa de ${cost} PO para renovar os cartazes do Mural!`);
    }
    h.gold -= cost;
  } else {
    order.freeRefresh = false;
  }

  order.board = buildBountyBoardOffers(h);
  if (window.AudioEngine) window.AudioEngine.play("page_turn");
  commitStorage();
  renderAllEngines();
  triggerToast("Novos contratos de caçada foram pregados no Mural!");
};

function generateProceduralQuest() {
  window.refreshBountyBoard();
}

window.acceptBountyContract = function (offerId) {
  const h = getActiveHero();
  if (!h) return;
  const order = ensureHunterOrderState(h);
  const activeCount = h.quests.filter((q) => q.status === "ativo").length;
  if (activeCount >= 3) {
    return triggerToast("Você já possui 3 contratos ativos! Conclua ou abandone um antes de assinar outro.");
  }

  const idx = order.board.findIndex((o) => o.id === offerId);
  if (idx === -1) return;

  const contract = structuredClone(order.board[idx]);
  contract.status = "ativo";
  contract.progress = 0;
  order.board.splice(idx, 1);
  h.quests.unshift(contract);

  if (order.board.length === 0) {
    order.board = buildBountyBoardOffers(h);
  }

  if (window.AudioEngine) window.AudioEngine.play("page_turn");
  commitStorage();
  renderAllEngines();
  triggerToast(`Contrato assinado: ${contract.title}`);
};

window.abandonBountyContract = function (questId) {
  const h = getActiveHero();
  if (!h) return;
  h.quests = (h.quests || []).filter((q) => q.id !== questId);
  if (window.AudioEngine) window.AudioEngine.play("paper_tear");
  commitStorage();
  renderAllEngines();
  triggerToast("Contrato rasgado e abandonado.");
};

window.startBountyHunt = function (questId) {
  const h = getActiveHero();
  if (!h) return;
  if (typeof activeCombatInstance !== "undefined" && activeCombatInstance) {
    if (typeof switchTab === "function") switchTab("tab-dungeon");
    return triggerToast("Finalize o combate atual antes de rastrear um Procurado!");
  }
  const q = (h.quests || []).find((x) => x.id === questId && x.status === "ativo" && x.type === "Bounty");
  if (!q) return triggerToast("Contrato de Procurado não encontrado.");

  if (typeof switchTab === "function") switchTab("tab-dungeon");
  if (typeof window.initBountyCombatInstance === "function") {
    if (window.AudioEngine) window.AudioEngine.play("sword_unsheath");
    window.initBountyCombatInstance(q);
    renderAllEngines();
  }
};

function buildBountyRewardsHtml(q) {
  const r = q.rewards || { gold: q.gold || 0, xp: q.xp || 0, rep: 20 };
  const chips = [];
  if (r.gearRarity) {
    chips.push(`<span class="br-chip chip-gear-${r.gearRarity}">✦ Equip. ${r.gearRarity} Garantido</span>`);
  }
  if (r.skillPoints > 0) {
    chips.push(`<span class="br-chip chip-point">+${r.skillPoints} Ponto de Erudição</span>`);
  }
  if (r.statPoints > 0) {
    chips.push(`<span class="br-chip chip-point">+${r.statPoints} Ponto de Atributo</span>`);
  }
  if (r.potions && (r.potions.hp || r.potions.mp)) {
    const parts = [];
    if (r.potions.hp) parts.push(`${r.potions.hp}x Vida`);
    if (r.potions.mp) parts.push(`${r.potions.mp}x Mana`);
    chips.push(`<span class="br-chip chip-potion">Elixires: ${parts.join(" • ")}</span>`);
  }
  if (r.materials) {
    chips.push(`<span class="br-chip chip-mat">+${r.materials.qty}x ${r.materials.name}</span>`);
  }
  if (r.gold) chips.push(`<span class="br-chip chip-gold">+${r.gold} PO</span>`);
  if (r.xp) chips.push(`<span class="br-chip chip-xp">+${r.xp} XP</span>`);
  if (r.rep) chips.push(`<span class="br-chip chip-rep">+${r.rep} Rep.</span>`);
  return `<div class="bounty-rewards-row">${chips.join("")}</div>`;
}

function getQuestProgressMeta(h, q) {
  if (q.type === "Gather" || q.type === "ForgeOrder") {
    const currentMat = (h.materials && h.materials[q.matId]) || 0;
    const matName = q.matName || (ALL_MATERIALS.find((m) => m.id === q.matId)?.name || q.matId);
    const pct = Math.min(100, Math.floor((currentMat / q.target) * 100));
    return {
      pct,
      text: `${Math.min(currentMat, q.target)}/${q.target} ${matName}`,
      ready: currentMat >= q.target,
    };
  }
  if (q.type === "Bounty") {
    const done = (q.progress || 0) >= 1;
    return {
      pct: done ? 100 : 0,
      text: done ? "Alvo Abatido" : "Alvo à Solta",
      ready: done,
    };
  }
  const prog = q.progress || 0;
  const pct = Math.min(100, Math.floor((prog / q.target) * 100));
  let suffix = "abatidos";
  if (q.type === "NightHunt") suffix = "à Noite";
  else if (q.type === "ElitePurge") suffix = "Elites abatidos";
  else if (q.type === "BloodTrial") suffix = "vitórias táticas";
  return {
    pct,
    text: `${prog}/${q.target} ${suffix}`,
    ready: prog >= q.target,
  };
}

// ====================== SISTEMA DE QUESTS & CAÇADAS ======================
function renderQuestsBoard() {
  const h = getActiveHero();
  if (!h) return;
  const order = ensureHunterOrderState(h);
  const rankInfo = getHunterRankInfo(order.rep || 0);
  const activeCount = h.quests.filter((q) => q.status === "ativo").length;

  // Atualiza botão Renovar Mural
  const refreshBtn = document.getElementById("btn-refresh-bounties");
  if (refreshBtn) {
    const cost = getBountyRefreshCost(h);
    refreshBtn.textContent = order.freeRefresh
      ? "⟳ Renovar Mural (Grátis)"
      : `⟳ Renovar Mural (${cost} PO)`;
  }

  // 1. FAIXA DA ORDEM DOS CAÇADORES
  const orderMesh = document.getElementById("hunter-order-mesh");
  if (orderMesh) {
    const repLabel = rankInfo.next
      ? `${order.rep} / ${rankInfo.next.minRep} Rep. para ${rankInfo.next.name}`
      : `${order.rep} Rep. • Rank Máximo Alcançado`;
    orderMesh.innerHTML = `
      <div class="hunter-order-banner">
        <div class="hunter-crest-group">
          <div class="hunter-crest-medallion">
            <span class="hunter-crest-svg"></span>
          </div>
          <div>
            <div class="hunter-rank-kicker">Ordem dos Caçadores</div>
            <div class="hunter-rank-title">${rankInfo.current.name}</div>
          </div>
        </div>
        <div class="hunter-rep-block">
          <div class="hunter-rep-top">
            <span>Reputação da Ordem</span>
            <span>${repLabel}</span>
          </div>
          <div class="hunter-rep-track">
            <div class="hunter-rep-fill" style="width:${rankInfo.pct}%"></div>
          </div>
          <div class="hunter-perk-text">✦ Bônus Ativo: ${rankInfo.current.perk}</div>
        </div>
        <div class="hunter-counters">
          <div class="hunter-mini-stat">
            <span>Contratos Ativos</span>
            <strong>${activeCount}/3</strong>
          </div>
          <div class="hunter-mini-stat">
            <span>Caçadas Honradas</span>
            <strong>${order.completed || 0}</strong>
          </div>
        </div>
      </div>
    `;
  }

  // 2. CONTRATOS ATIVOS (E CONCLUÍDOS PENDENTES DE LIMPEZA)
  const activeMesh = document.getElementById("quests-active-mesh");
  if (activeMesh) {
    if (h.quests.length === 0) {
      activeMesh.innerHTML = `<div class="active-bounties-empty">Nenhum contrato assinado no momento. Escolha até 3 cartazes no Mural abaixo para iniciar sua caçada!</div>`;
    } else {
      activeMesh.innerHTML = h.quests
        .map((q) => {
          const tier = BOUNTY_TIER_META[q.tier] || BOUNTY_TIER_META.ferro;
          const prog = getQuestProgressMeta(h, q);
          const isCompleted = q.status === "concluido";
          const iconSrc = q.icon || "/assets/images/icons/attack.svg";
          const portraitHtml = q.portrait
            ? `<img src="${q.portrait}" width="62" height="62" alt="${q.title}" onerror="this.style.display='none'">`
            : `<span class="bounty-type-svg" style="--bounty-icon: url('${iconSrc}')"></span>`;

          const modChip =
            q.bountyData && q.bountyData.modifier
              ? `<span class="bounty-modifier-chip">Modificador: ${q.bountyData.modifier.name} — ${q.bountyData.modifier.desc}</span>`
              : "";

          let actionsHtml = "";
          if (isCompleted) {
            actionsHtml = `<div class="bounty-status-done">✓ Espólios Coletados</div>`;
          } else {
            const trackBtn =
              q.type === "Bounty" && !prog.ready
                ? `<button class="bounty-btn bounty-btn-track" onclick="window.startBountyHunt(${q.id})">⚔ Rastrear Alvo</button>`
                : "";
            const claimBtn = prog.ready
              ? `<button class="bounty-btn bounty-btn-claim" onclick="turnInQuest(${q.id})">✦ Coletar Espólios</button>`
              : `<button class="bounty-btn bounty-btn-accept" disabled>Em Andamento</button>`;
            const abandonBtn = !prog.ready
              ? `<button class="bounty-btn bounty-btn-abandon" onclick="window.abandonBountyContract(${q.id})">Abandonar</button>`
              : "";
            actionsHtml = `${trackBtn}${claimBtn}${abandonBtn}`;
          }

          return `
            <div class="active-bounty-card ${tier.cls} ${prog.ready && !isCompleted ? "is-ready" : ""} ${isCompleted ? "is-completed" : ""}">
              <div class="bounty-portrait-box">${portraitHtml}</div>
              <div class="bounty-main-info">
                <div class="bounty-title-row">
                  <span class="bounty-seal-pill">${tier.label}</span>
                  <span class="bounty-title">${q.title}</span>
                  ${prog.ready && !isCompleted ? '<span class="bounty-ready-pill">✓ Pronto</span>' : ""}
                </div>
                <p class="bounty-desc">${q.desc}</p>
                ${modChip}
                <div class="bounty-progress-wrap">
                  <div class="bounty-progress-track">
                    <div class="bounty-progress-fill" style="width:${prog.pct}%"></div>
                  </div>
                  <span class="bounty-progress-text">${prog.text}</span>
                </div>
                ${buildBountyRewardsHtml(q)}
              </div>
              <div class="bounty-active-actions">${actionsHtml}</div>
            </div>
          `;
        })
        .join("");
    }
  }

  // 3. QUADRO DE CARTAZES DISPONÍVEIS (GRADE 2x2)
  const boardMesh = document.getElementById("quests-board-mesh");
  if (boardMesh) {
    const canAcceptMore = activeCount < 3;
    boardMesh.innerHTML = order.board
      .map((q) => {
        const tier = BOUNTY_TIER_META[q.tier] || BOUNTY_TIER_META.ferro;
        const iconSrc = q.icon || "/assets/images/icons/attack.svg";
        const portraitHtml = q.portrait
          ? `<img src="${q.portrait}" width="62" height="62" alt="${q.title}" onerror="this.style.display='none'">`
          : `<span class="bounty-type-svg" style="--bounty-icon: url('${iconSrc}')"></span>`;
        const modChip =
          q.bountyData && q.bountyData.modifier
            ? `<span class="bounty-modifier-chip">✦ ${q.bountyData.modifier.name}: ${q.bountyData.modifier.desc}</span>`
            : "";

        return `
          <div class="bounty-poster-card ${tier.cls}">
            <div class="bounty-poster-head">
              <div class="bounty-portrait-box">${portraitHtml}</div>
              <div class="bounty-poster-meta">
                <div class="bounty-poster-kicker">
                  <span class="bounty-seal-pill">${tier.label}</span>
                  <span class="bounty-category-tag">${q.category || "Caçada"}</span>
                </div>
                <div class="bounty-title">${q.title}</div>
              </div>
            </div>

            <p class="bounty-desc">${q.desc}</p>
            ${modChip}

            <div class="bounty-poster-rewards-box">
              <div class="bounty-rewards-label">Espólios Garantidos</div>
              ${buildBountyRewardsHtml(q)}
            </div>

            <button class="bounty-btn bounty-btn-accept" ${canAcceptMore ? "" : "disabled"} onclick="window.acceptBountyContract(${q.id})">
              ${canAcceptMore ? "Assinar Contrato" : "Limite de 3 Contratos Ativos"}
            </button>
          </div>
        `;
      })
      .join("");
  }
}

function turnInQuest(id) {
  const h = getActiveHero();
  if (!h) return;
  const order = ensureHunterOrderState(h);
  const q = h.quests.find((x) => x.id === id);
  if (!q || q.status === "concluido") {
    return triggerToast("Este contrato já foi honrado.");
  }

  const prog = getQuestProgressMeta(h, q);
  if (!prog.ready) {
    return triggerToast("Este contrato ainda não foi cumprido.");
  }

  if (q.type === "Gather" || q.type === "ForgeOrder") {
    h.materials[q.matId] = Math.max(0, (h.materials[q.matId] || 0) - q.target);
  }

  const r = q.rewards || { gold: q.gold || 0, xp: q.xp || 0, rep: 25 };
  const prevRank = getHunterRankInfo(order.rep || 0).current;

  q.status = "concluido";
  h.gold = (h.gold || 0) + (r.gold || 0);
  if (window.AudioEngine) {
    window.AudioEngine.play("reward");
    window.AudioEngine.play("coins", { volume: 0.72 });
  }
  order.rep = (order.rep || 0) + (r.rep || 25);
  order.completed = (order.completed || 0) + 1;
  order.freeRefresh = true;
  if (window.AchievementsEngine && typeof window.AchievementsEngine.recordStat === "function") {
    window.AchievementsEngine.recordStat("bountiesCompleted", 1);
  }

  const summaryParts = [];
  if (r.gold) summaryParts.push(`+${r.gold} PO`);
  if (r.xp) summaryParts.push(`+${r.xp} XP`);
  if (r.rep) summaryParts.push(`+${r.rep} Rep.`);

  // Equipamento Garantido
  if (r.gearRarity && typeof generateProceduralLoot === "function") {
    const rankInfo = getHunterRankInfo(order.rep);
    const gearLvl = Math.max(1, (h.dungeonLevel || 1) + (rankInfo.current.gearBonusLvl || 0));
    const item = generateProceduralLoot(gearLvl, r.gearRarity);
    if (item) {
      h.inventory.push(item);
      summaryParts.push(`${item.name} (${item.rarity})`);
    }
  }

  // Poções de Suprimento
  if (r.potions) {
    for (let i = 0; i < (r.potions.hp || 0); i++) {
      h.inventory.push({
        id: `bpot_hp_${Date.now()}_${i}`,
        name: "Elixir de Vida",
        type: "consumivel_hp",
        power: 180,
        rarity: "Incomum",
        desc: "Elixir da Ordem dos Caçadores. Restaura vitalidade.",
      });
    }
    for (let i = 0; i < (r.potions.mp || 0); i++) {
      h.inventory.push({
        id: `bpot_mp_${Date.now()}_${i}`,
        name: "Elixir de Mana",
        type: "consumivel_mp",
        power: 140,
        rarity: "Incomum",
        desc: "Elixir arcano da Ordem dos Caçadores. Restaura Mana.",
      });
    }
    const totalPots = (r.potions.hp || 0) + (r.potions.mp || 0);
    if (totalPots > 0) summaryParts.push(`+${totalPots} Elixir(es)`);
  }

  // Materiais Raros
  if (r.materials && r.materials.id) {
    if (!h.materials) h.materials = {};
    h.materials[r.materials.id] = (h.materials[r.materials.id] || 0) + (r.materials.qty || 1);
    summaryParts.push(`+${r.materials.qty}x ${r.materials.name}`);
  }

  // Pontos de Erudição / Atributo
  if (r.skillPoints > 0) {
    h.skillPoints = (h.skillPoints || 0) + r.skillPoints;
    summaryParts.push(`+${r.skillPoints} Ponto de Erudição`);
  }
  if (r.statPoints > 0) {
    h.statPoints = (h.statPoints || 0) + r.statPoints;
    summaryParts.push(`+${r.statPoints} Ponto de Atributo`);
  }

  const newRank = getHunterRankInfo(order.rep).current;
  const leveled = addExperience(r.xp || 0);

  commitStorage();
  renderAllEngines();

  if (newRank.id !== prevRank.id) {
    triggerToast(`✦ PROMOÇÃO NA ORDEM: Agora você é ${newRank.name}!`);
  } else if (leveled) {
    triggerToast(`✦ LEVEL UP + Contrato Honrado: ${summaryParts.join(" | ")}`);
  } else {
    triggerToast(`✦ Espólios coletados: ${summaryParts.join(" | ")}`);
  }
}

window.turnInQuest = turnInQuest;
window.generateProceduralQuest = generateProceduralQuest;

window.clearCompletedQuests = function () {
  const h = getActiveHero();
  if (!h || !h.quests) return;
  const initialCount = h.quests.length;

  h.quests = h.quests.filter((q) => q.status !== "concluido");

  if (h.quests.length < initialCount) {
    commitStorage();
    renderAllEngines();
    triggerToast("Contratos honrados foram queimados e removidos do mural.");
  } else {
    triggerToast("Não há contratos concluídos para limpar no momento.");
  }
};




function renderDungeonTab() {
  const hero = getActiveHero();
  const biome = getCurrentBiome();

  const mainPanel = document.getElementById("dungeon-main-panel");
  if (mainPanel) {
    mainPanel.style.borderColor = biome.color;
    mainPanel.style.boxShadow = `inset 0 0 20px ${biome.color}11`;
  }

  const biomeTitleEl = document.getElementById("dungeon-biome-title");
  if (biomeTitleEl) {
    biomeTitleEl.style.color = biome.color;
    biomeTitleEl.textContent = biome.name;
  }
  const floorTagEl = document.getElementById("dungeon-floor-tag");
  if (floorTagEl) {
    floorTagEl.style.color = biome.color;
    floorTagEl.style.borderColor = biome.color;
    floorTagEl.textContent = `Andar ${hero.dungeonLevel}`;
  }

  // --- CORREÇÃO: INJETANDO A PORCENTAGEM NA BARRA VISUAL ---
  const expl = hero.floorExploration || 0;
  const progressFill = document.getElementById("boss-progress-fill");
  const progressText = document.getElementById("boss-progress-text");
  if (progressFill) {
    progressFill.style.width = `${expl}%`;
    progressFill.style.background = `linear-gradient(90deg, #450a0a, ${biome.color})`;
  }
  if (progressText) {
    progressText.innerText = `${expl}%`;
  }
  // ---------------------------------------------------------

  // --- CONTROLE DE ESCADARIAS ---
  const btnDescend = document.getElementById("btn-descend-floor");
  if (btnDescend) {
    btnDescend.classList.toggle("is-unlocked", !!hero.floorCleared);
    btnDescend.classList.toggle("is-locked", !hero.floorCleared);
    if (hero.floorCleared) {
      btnDescend.innerHTML = "▼ Descer Andar";
    } else {
      btnDescend.innerHTML = "Escadas Trancadas";
    }
  }
  // ---------------------------------------------------------
  const btnCorpse = document.getElementById("btn-recover-corpse");
  if (
    hero.corpse &&
    hero.corpse.active &&
    hero.corpse.level === hero.dungeonLevel
  ) {
    if (btnCorpse) {
      btnCorpse.classList.remove("hidden");
      btnCorpse.innerText = `🩸 Tocar na Mancha de Sangue (+${hero.corpse.gold} PO / +${hero.corpse.xp} XP)`;
    }
  } else {
    if (btnCorpse) {
      btnCorpse.classList.add("hidden");
    }
  }

  // Controle de blocos de UI
  const safeRoomView = document.getElementById("safe-room-view");
  const combatView = document.getElementById("combat-view");
  const crossroadsView = document.getElementById("dungeon-crossroads");

  // 2. Se estiver na Fogueira do Boss
  if (hero.inBossRestArea) {
    combatView.classList.add("hidden");
    safeRoomView.classList.remove("hidden");
    if (crossroadsView) {
      crossroadsView.classList.add("hidden");
    }
    return;
  } else {
    safeRoomView.classList.add("hidden");
    combatView.classList.remove("hidden");
  }

  const combatActionsPanel = document.getElementById("combat-actions-panel");
  const explorePotionsDock = document.getElementById("explore-potions-dock");

  // 3. Se NÃO houver combate ativo (Modo de Exploração do Labirinto)
  if (!activeCombatInstance) {
    document.getElementById(MV_ID_ENEMY_CARD).classList.add("hidden");
    document.getElementById("combat-skills-injection-deck").innerHTML = "";
    if (combatActionsPanel) combatActionsPanel.classList.add("hidden");
    if (explorePotionsDock) {
      explorePotionsDock.classList.remove("hidden");
      const hpCount = countHeroConsumables(hero, (i) => i.type === "consumivel_hp" || i.type === "consumivel");
      const mpCount = countHeroConsumables(hero, (i) => i.type === "consumivel_mp" || i.type === "consumivel");
      const hpBadge = document.getElementById("explore-hp-pot-count");
      const mpBadge = document.getElementById("explore-mp-pot-count");
      if (hpBadge) {
        hpBadge.textContent = hpCount;
        hpBadge.classList.toggle("is-empty", hpCount === 0);
      }
      if (mpBadge) {
        mpBadge.textContent = mpCount;
        mpBadge.classList.toggle("is-empty", mpCount === 0);
      }
    }
    if (crossroadsView) {
      crossroadsView.classList.remove("hidden");
    } // Mostra as direções!
    return;
  }

  // 4. SE ESTIVER EM COMBATE (Esconde as direções e mostra o monstro + barra de combate)
  if (crossroadsView) {
    crossroadsView.classList.add("hidden");
  }
  if (explorePotionsDock) explorePotionsDock.classList.add("hidden");
  if (combatActionsPanel) combatActionsPanel.classList.remove("hidden");
  document.getElementById(MV_ID_ENEMY_CARD).classList.remove("hidden");
  document.getElementById(MV_ID_ENEMY_NAME).innerText =
    activeCombatInstance.name;
  document.getElementById("enemy-display-hp-text").innerText =
    `${window.t ? window.t("combat.hpVital") : "HP Vital Inimigo:"} ${activeCombatInstance.hp}/${activeCombatInstance.maxHp}`;
  document.getElementById("enemy-display-hp-fill").style.width =
    `${Math.max(0, (activeCombatInstance.hp / activeCombatInstance.maxHp) * 100)}%`;

  // ================= NOVO: RENDER POSTURA =================
  const staggerFill = document.getElementById("enemy-display-stagger-fill");
  if (staggerFill && activeCombatInstance.posture !== undefined) {
    let postPercent = Math.max(
      0,
      (activeCombatInstance.posture / activeCombatInstance.maxPosture) * 100,
    );
    // Se o monstro teve postura quebrada, a barra fica vazia
    if (activeCombatInstance.staggerBroken) {
      postPercent = 0;
    }
    staggerFill.style.width = `${postPercent}%`;
  }
  // =======================================================
  document.getElementById("enemy-stats-meta").innerText =
    `${window.t ? window.t("combat.danoBruto") : "Dano de Impacto Bruto Base:"} ${activeCombatInstance.atk}`;

  // Render Status Effect Tray Enemy (Medalhões SVG Dark-Fantasy)
  const tray = document.getElementById("enemy-status-tray");
  if (tray) {
    tray.innerHTML = (activeCombatInstance.statuses || [])
      .map((st) => buildStatusMedallionHtml(st, false))
      .join("");
  }

  // Render Status Effect Tray Hero (Medalhões SVG Dark-Fantasy)
  const heroTray = document.getElementById("hero-status-tray");
  if (heroTray) {
    heroTray.innerHTML = (heroCombatState.statuses || [])
      .map((st) => buildStatusMedallionHtml(st, false))
      .join("");
  }
  if (typeof renderHeroStatusBadges === "function") {
    renderHeroStatusBadges();
  }

  const enemyImg = document.getElementById(MV_ID_ENEMY_IMG);
  if (enemyImg) {
    if (activeCombatInstance.staggerBroken) {
      enemyImg.classList.add("stagger-broken-img");
    } else {
      enemyImg.classList.remove("stagger-broken-img");
    }
  }

  // Renderiza Botões de Habilidades do Grimório no Combate Dinamicamente
  const basicDeck = document.getElementById("combat-basic-actions-deck");
  if (basicDeck) basicDeck.style.display = "none"; // Hide old hardcoded layout

  const isRearguard = heroCombatState.position === "retaguarda";
  const stanceIcon = isRearguard
    ? "/assets/images/icons/stance_rearguard.svg"
    : "/assets/images/icons/stance_vanguard.svg";
  const stanceShort = isRearguard ? "RET" : "VAN";
  const stanceTitle = isRearguard
    ? "Postura: Retaguarda — Clique ou [V] para ir à Vanguarda"
    : "Postura: Vanguarda — Clique ou [V] para recuar à Retaguarda";
  const stanceClass = isRearguard ? "stance-retaguarda" : "stance-vanguarda";

  const combatHpPots = countHeroConsumables(hero, (i) => i.type === "consumivel_hp" || i.type === "consumivel");
  const combatMpPots = countHeroConsumables(hero, (i) => i.type === "consumivel_mp");
  const liveCalcForDock = typeof computeLiveStats === "function" ? computeLiveStats() : { maxStamina: 100 };
  const isLowStamina = (hero.stamina || 0) <= Math.max(25, Math.floor((liveCalcForDock.maxStamina || 100) * 0.25));
  const breathGainPreview = Math.max(35, Math.floor((liveCalcForDock.maxStamina || 100) * 0.35));

  const baseActionsHtml = `
    <div class="combat-dock-group combat-dock-base">
      <button class="btn-icon-combat type-fisico" onclick="processCombatRound('ataque')" title="Ataque Físico [1] (+${isRearguard ? 10 : 6} ⚡ Fôlego)"><span class="hotkey-badge">1</span><span class="combat-svg-icon" style="--btn-icon: url('/assets/images/icons/attack.svg');"></span></button>
      <button class="btn-icon-combat type-cura" onclick="drinkPotionFromCombat('hp')" title="Elixir de Vida [2] (${combatHpPots} na mochila)"><span class="hotkey-badge">2</span><span class="combat-svg-icon" style="--btn-icon: url('/assets/images/icons/health.svg');"></span><span class="combat-pot-qty${combatHpPots === 0 ? " is-empty" : ""}">${combatHpPots}</span></button>
      <button class="btn-icon-combat type-arcano" onclick="drinkPotionFromCombat('mp')" title="Elixir de Mana [3] (${combatMpPots} na mochila)"><span class="hotkey-badge">3</span><span class="combat-svg-icon" style="--btn-icon: url('/assets/images/icons/mana.svg');"></span><span class="combat-pot-qty${combatMpPots === 0 ? " is-empty" : ""}">${combatMpPots}</span></button>
      <button class="btn-icon-combat type-suporte" onclick="retreatFromFight()" title="Retirada Estratégica [4]"><span class="hotkey-badge">4</span><span class="combat-svg-icon" style="--btn-icon: url('/assets/images/icons/flee.svg');"></span></button>
      <button id="btn-combat-guard" class="btn-icon-combat type-guarda${isLowStamina ? " is-low-stamina" : ""}" onclick="recoverCombatBreath()" title="Recuperar Fôlego & Guarda [R] (+${breathGainPreview} ⚡ Estamina · -40% dano no próximo golpe)"><span class="hotkey-badge">R</span><span class="combat-svg-icon" style="--btn-icon: url('/assets/images/icons/shield.svg');"></span></button>
      <button id="btn-combat-stance" class="btn-icon-combat type-postura ${stanceClass}" onclick="toggleCombatPosition()" title="${stanceTitle}"><span class="stance-mini-label">${stanceShort}</span><span class="hotkey-badge">V</span><span class="combat-svg-icon" style="--btn-icon: url('${stanceIcon}');"></span></button>
    </div>
  `;

  const combatSkillHotkeys = ["5", "6", "7", "8", "9", "0", "-"];
  let skillsHtml = "";
  let skillIndex = 0;
  if (hero.equippedSkills && hero.equippedSkills.length > 0) {
    hero.equippedSkills.forEach((skillId) => {
      const sk = MASTER_SKILLS_DATA[hero.class].find(s => s.id === skillId);
      if (!sk) return;
      const r = hero.skills[sk.id] || 0;
      if (r > 0) {
        if (skillIndex >= 7) return;
        const hotkey = combatSkillHotkeys[skillIndex];
        const cdRem =
          typeof heroCombatState !== "undefined" &&
          heroCombatState &&
          heroCombatState.skillCooldowns
            ? heroCombatState.skillCooldowns[sk.id] || 0
            : 0;
        const baseCd =
          typeof window.getSkillBaseCooldown === "function"
            ? window.getSkillBaseCooldown(sk)
            : 1;
        const cdCls = cdRem > 0 ? " on-cooldown" : "";
        const cdOverlay =
          cdRem > 0 ? `<span class="skill-cd-overlay">${cdRem}T</span>` : "";
        const cdTitle =
          cdRem > 0
            ? `${sk.name} — Em recarga (${cdRem}T restantes)`
            : `${sk.name} (Rank ${r} • CD ${baseCd}T) [${hotkey}]`;
        const bgImg = sk.icon
          ? `style="background-image: url('${sk.icon}'); background-size: cover; background-position: center;"`
          : "";
        skillsHtml += `<button class="btn-icon-combat type-skill${cdCls}" ${cdRem > 0 ? "disabled" : ""} ${bgImg} onclick="castCombatSkill('${sk.id}')" onmouseenter="showSkillTooltip(MASTER_SKILLS_DATA['${hero.class}'].find(s=>s.id==='${sk.id}'), event, ${r})" onmouseleave="hideSkillTooltip()" title="${cdTitle}"><span class="hotkey-badge">${hotkey}</span>${sk.icon ? "" : '<span class="combat-svg-icon" style="--btn-icon: url(\'/assets/images/icons/status/curse.svg\'); --btn-icon-color:#c084fc; --btn-icon-glow:rgba(168,85,247,0.7);"></span>'}${cdOverlay}</button>`;
        skillIndex++;
      }
    });
  }

  for (let i = skillIndex; i < 7; i++) {
    const hotkey = combatSkillHotkeys[i];
    skillsHtml += `<div class="btn-icon-combat empty-skill-slot" title="Slot de Habilidade [${hotkey}] vazio — equipe habilidades no Grimório"><span class="empty-slot-rune">✦</span><span class="hotkey-badge">${hotkey}</span></div>`;
  }

  const skDeck = document.getElementById("combat-skills-injection-deck");
  skDeck.className = "combat-grid-container";
  skDeck.innerHTML = `
    ${baseActionsHtml}
    <div class="combat-dock-divider" aria-hidden="true"></div>
    <div class="combat-dock-group combat-dock-skills">
      ${skillsHtml}
    </div>
  `;
}

window.recoverCombatBreath = function () {
  if (!activeCombatInstance || isActionOnCooldown || (heroCombatState.atb || 0) < 100) return;
  const hero = getActiveHero();
  if (!hero) return;
  const calc = computeLiveStats();

  heroCombatState.turnReady = false;
  const maxSt = Math.max(100, calc.maxStamina || 100);
  const stGain = Math.max(35, Math.floor(maxSt * 0.35));
  const prevSt = Math.floor(hero.stamina || 0);
  hero.stamina = Math.min(maxSt, prevSt + stGain);
  const actualGain = Math.max(0, Math.floor(hero.stamina - prevSt));

  heroCombatState.closedGuard = true;
  if (typeof tickHeroSkillCooldowns === "function") tickHeroSkillCooldowns();

  if (window.AudioEngine) {
    window.AudioEngine.play("equip_armor");
    window.AudioEngine.play("potion_cork", { volume: 0.72 });
  }
  if (window.JuiceEngine) {
    const hc = window.JuiceEngine.getAnchorCenter("hero");
    window.JuiceEngine.spawnImpactRing(hc.x, hc.y, "#34d399", 125, 420);
    window.JuiceEngine.spawnSparks(hc.x, hc.y, { count: 12, color: "#6ee7b7", spread: 80, gravity: -20, size: 4.5 });
  }
  generateFloatingText(`+${actualGain > 0 ? actualGain : stGain} ⚡ GUARDA`, "heal", "hero", false);
  appendTerminalLog(
    `🛡️💨 FÔLEGO & GUARDA! Você recuperou +${actualGain > 0 ? actualGain : stGain} Estamina e ergueu Guarda Fechada (-40% dano no próximo ataque)!`,
    "reward",
  );

  heroCombatState.atb = 0;
  resumeCombatTicker();
  commitStorage();
  renderAllEngines();
};

window.toggleCombatPosition = function() {
  if (!activeCombatInstance || isActionOnCooldown || (heroCombatState.atb || 0) < 100) return;
  const hero = getActiveHero();
  if (hero && (hero.stamina || 0) < 8) {
    return triggerToast("Estamina insuficiente para mudar de postura (Requer 8 ⚡).");
  }
  if (hero) hero.stamina = Math.max(0, (hero.stamina || 0) - 8);

  heroCombatState.position = heroCombatState.position === "retaguarda" ? "vanguarda" : "retaguarda";
  const posName = heroCombatState.position === "retaguarda" ? "Retaguarda (Longe)" : "Vanguarda (Corpo a Corpo)";
  
  appendTerminalLog(`🛡️ Você se moveu para a ${posName}. Seu turno foi gasto!`, "status");
  triggerToast(`Movido para ${posName}`);
  
  // Update visual
  const avatarImg = document.getElementById("player-avatar-combat-img");
  if (avatarImg) {
      avatarImg.style.transform = heroCombatState.position === "retaguarda" ? "scale(0.8) translateX(-20px)" : "scale(1) translateX(0)";
  }
  const stanceBtn = document.getElementById("btn-combat-stance");
  if (stanceBtn) {
      const isRear = heroCombatState.position === "retaguarda";
      stanceBtn.classList.toggle("stance-retaguarda", isRear);
      stanceBtn.classList.toggle("stance-vanguarda", !isRear);
      stanceBtn.title = isRear
        ? "Postura: Retaguarda — Clique ou [V] para ir à Vanguarda"
        : "Postura: Vanguarda — Clique ou [V] para recuar à Retaguarda";
      const lbl = stanceBtn.querySelector(".stance-mini-label");
      if (lbl) lbl.textContent = isRear ? "RET" : "VAN";
      const iconEl = stanceBtn.querySelector(".combat-svg-icon");
      if (iconEl) {
        iconEl.style.setProperty(
          "--btn-icon",
          `url('${isRear ? "/assets/images/icons/stance_rearguard.svg" : "/assets/images/icons/stance_vanguard.svg"}')`
        );
      }
  }

  // Passa o turno
  heroCombatState.atb = 0;
  resumeCombatTicker();
}

function moveDungeonFloor(dir) {
  const hero = getActiveHero();
  if (dir !== 1) {
    return;
  }
  if (activeCombatInstance) {
    return triggerToast(
      "Você está em combate! Derrote o inimigo antes de descer.",
    );
  }
  if (!hero.floorCleared) {
    return triggerToast(
      "A escadaria está trancada. Você deve explorar este andar completamente (100%) e vencer o Guardião.",
    );
  }
  if (hero.stamina < 5) {
    if (hero.floorCleared) {
      appendTerminalLog("Você força seus limites ao extremo para descer as escadarias, esgotando suas últimas forças.", "warning");
      hero.stamina = 0;
    } else {
      return triggerToast("O cansaço quebra as suas pernas. Durma na fogueira.");
    }
  } else {
    hero.stamina -= 5;
  }

  hero.dungeonLevel++;
  hero.campBonfireLockedUntilNextFloor = false;
  if (!hero.maxDungeonLevel) {
    hero.maxDungeonLevel = hero.dungeonLevel;
  }
  if (hero.dungeonLevel > hero.maxDungeonLevel) {
    hero.maxDungeonLevel = hero.dungeonLevel;
  }

  // Trava as escadarias para o próximo nível
  hero.floorCleared = false;
  hero.floorExploration = 0;

  // Não invoca combate direto, apenas desce e espera o jogador explorar
  activeCombatInstance = null;
  document.getElementById(MV_ID_ENEMY_CARD).classList.add("hidden");
  if (window.AudioEngine) window.AudioEngine.play("iron_gate");
  appendTerminalLog(
    "Você desce as escadarias sombrias. O ar fica mais pesado. Explore o andar para avançar.",
    "system",
  );

  commitStorage();
  renderAllEngines();
}

function exploreCurrentFloor() {
  const hero = getActiveHero();
  
  if (hero.floorCleared) {
    return triggerToast("A área está limpa. Você precisa descer para o próximo nível!");
  }

  if (activeCombatInstance) {
    return triggerToast("Você está em combate! Derrote o inimigo primeiro.");
  }
  if (hero.stamina < 5) {
    return triggerToast(
      "Exaustão extrema barra seu avanço. Durma na fogueira.",
    );
  }
  hero.stamina -= 5;

  hero.floorExploration = 0;
  hero.floorCleared = false;

  appendTerminalLog(
    "🔄 Você decide retornar aos recantos ocultos do andar atual. Novos perigos surgirão.",
    "system",
  );

  activeCombatInstance = null;
  document.getElementById(MV_ID_ENEMY_CARD).classList.add("hidden");

  commitStorage();
  renderAllEngines();
}

// O Motor das Encruzilhadas do Andar
window.chooseDungeonPath = function (direction) {
  const hero = getActiveHero();
  
  if (hero.floorCleared) {
    return triggerToast("A área está limpa e as escadarias estão abertas. Você deve avançar para o próximo andar!");
  }

  // RESTRIÇÃO: Bloqueia exploração durante combate ativo
  if (activeCombatInstance) {
    return triggerToast(
      "⚔️ Há um inimigo na sua frente! Lute ou fuja antes de explorar.",
    );
  }
  if (hero.stamina < 2) {
    return triggerToast(
      "Cansaço físico absoluto. Você não tem estamina para explorar. Descanse.",
    );
  }

  hero.stamina -= 2;
  const roll = Math.random(); /* nosonar */
  if (window.AudioEngine) window.AudioEngine.play("footstep");

  appendTerminalLog(
    `Você avança cautelosamente pela <strong>${direction}</strong>...`,
    "system",
  );

  if (direction === "esquerda") {
    if (roll < 0.4) {
      const gold =
        Math.floor(Math.random() /* nosonar */ * 100) + hero.dungeonLevel * 10;
      hero.gold += gold;
      if (window.AudioEngine) window.AudioEngine.play("coins");
      appendTerminalLog(
        `🎁 Você topa com os restos de um aventureiro desavisado. Encontrou +${gold} PO.`,
        "reward",
      );
    } else if (roll < 0.7) {
      const trapDmg = Math.floor(hero.attributes.constituicao * 2) + 10;
      hero.currentHp = Math.max(1, hero.currentHp - trapDmg);
      if (window.AudioEngine) window.AudioEngine.play("bleed_bite");
      appendTerminalLog(
        `⚠️ ARMADILHA! O teto cede despejando estacas de osso. -${trapDmg} de HP.`,
        "combat",
      );
      triggerScreenShake();
    } else {
      initCombatInstance(false);
    }
  } else if (direction === "reto") {
    if (roll < 0.8) {
      initCombatInstance(false);
    } else {
      const matId = ["ferro", "cobre", "carvao"][
        Math.floor(Math.random() /* nosonar */ * 3)
      ];
      hero.materials[matId] = (hero.materials[matId] || 0) + 2;
      if (window.AudioEngine) window.AudioEngine.play("mine_ore");
      appendTerminalLog(
        `⛏️ Você raspa a parede incrustada no caminho reto. Coletou +2 ${matId.toUpperCase()}.`,
        "reward",
      );
      initCombatInstance(false);
    }
  } else if (direction === "direita") {
    if (roll < 0.6) {
      initCombatInstance(false);
      if (activeCombatInstance) {
        activeCombatInstance.name = "Veterano: " + activeCombatInstance.name;
        activeCombatInstance.maxHp = Math.floor(
          activeCombatInstance.maxHp * 1.5,
        );
        activeCombatInstance.hp = activeCombatInstance.maxHp;
        activeCombatInstance.atk = Math.floor(activeCombatInstance.atk * 1.35);
        appendTerminalLog(
          "🔥 PERIGO! A escuridão revela uma abominação veterana incrivelmente forte!",
          "combat",
        );
      }
    } else if (roll < 0.9) {
      const heal = Math.floor(hero.attributes.constituicao * 6);
      hero.currentHp = Math.min(
        hero.currentHp + heal,
        computeLiveStats().maxHp,
      );
      if (window.AudioEngine) window.AudioEngine.play("heal_skill");
      appendTerminalLog(
        `✨ Um brilho reconfortante vaza de uma fenda. Estar ali cicatrizou o corpo (+${heal} HP).`,
        "reward",
      );
    } else {
      hero.materials["essencia_menor"] =
        (hero.materials["essencia_menor"] || 0) + 1;
      if (window.AudioEngine) window.AudioEngine.play("gem_collect");
      appendTerminalLog(
        `🌟 AURA PURA! Você extrai 1x Essência Menor do centro do corredor.`,
        "reward",
      );
    }
  }

  // Adiciona 20% de progresso a cada escolha
  if (!hero.floorCleared) {
    hero.floorExploration = (hero.floorExploration || 0) + 15;
  } else {
    appendTerminalLog(
      "🚪 As escadarias já estão abertas. Você pode descer, ou continuar farmando as sobras.",
      "system",
    );
  }

  // Se atingir 100% e não tiver limpado
  if (hero.floorExploration >= 100 && !hero.floorCleared) {
    hero.floorExploration = 100;
    const isBossFloor = hero.dungeonLevel % 5 === 0;

    if (isBossFloor) {
      appendTerminalLog(
        "💀 A aura do andar mudou... Você sente uma presença colossal à frente! O Lorde do Bioma o aguarda.",
        "status",
      );
      initCombatInstance(true);
    } else {
      appendTerminalLog(
        "🚪 Você encontrou as escadarias para o próximo andar! Porém, um Elite guarda o caminho.",
        "status",
      );
      initCombatInstance(false);
      if (activeCombatInstance) {
        activeCombatInstance.name =
          "Guardião Escarlate: " + activeCombatInstance.name;
        activeCombatInstance.maxHp = Math.floor(
          activeCombatInstance.maxHp * 2.0,
        );
        activeCombatInstance.hp = activeCombatInstance.maxHp;
        activeCombatInstance.atk = Math.floor(activeCombatInstance.atk * 1.5);
        activeCombatInstance.isElite = true;
      }
    }
    hero.isFightingGuardian = true;
  }

  commitStorage();
  renderAllEngines();
};

function getCurrentBiome() {
  const hero = getActiveHero();
  const level = hero.dungeonLevel || 1; // Default to 1 if undefined or 0
  let biomeIndex = Math.floor((Math.max(1, level) - 1) / 5);

  if (biomeIndex < 0) biomeIndex = 0;
  if (biomeIndex >= BIOMES.length) {
    biomeIndex = BIOMES.length - 1;
  }

  return BIOMES[biomeIndex] || { name: "Bioma Desconhecido", color: "#444" };
}

// Mecânica de Recuperar o Corpo
window.checkCorpseRecovery = function () {
  const hero = getActiveHero();

  if (
    hero.corpse &&
    hero.corpse.active &&
    hero.corpse.level === hero.dungeonLevel
  ) {
    hero.gold += hero.corpse.gold;
    addExperience(hero.corpse.xp); // Reaproveita a função da engine que checa level up

    appendTerminalLog(
      `🩸 Você estende a mão e absorve os ecos do seu passado sangrento. <strong>Recuperou ${hero.corpse.gold} PO e ${hero.corpse.xp} XP!</strong>`,
      "reward",
    );
    triggerToast(`Almas Recuperadas: +${hero.corpse.gold} PO`);

    // Zera o corpo
    hero.corpse.active = false;
    hero.corpse.gold = 0;
    hero.corpse.xp = 0;

    commitStorage();
    renderAllEngines();
  }
};

// ====================== MECÂNICA DO PANTEÃO (DELEGADA AO PantheonEngine.js) ======================
window.renderPantheonTab = function () {
  if (window.PantheonEngine && typeof window.PantheonEngine.refresh === "function") {
    window.PantheonEngine.refresh();
  }
};

window.sacrificeToGod = function (godId) {
  if (window.PantheonEngine && typeof window.PantheonEngine.sacrificeToGod === "function") {
    window.PantheonEngine.sacrificeToGod(godId);
  }
};

// ====================== MOTOR DO BESTIÁRIO MACABRO ======================
function getBestiaryKillCount(monsterName) {
  const hero = getActiveHero();
  if (!hero || !hero.bestiary) {
    return 0;
  }
  const cleanName = monsterName.replace(/^☠️\s*/, "");
  return (
    hero.bestiary[monsterName] ||
    hero.bestiary[`☠️ ${cleanName}`] ||
    hero.bestiary[cleanName] ||
    0
  );
}

function _initBestiaryMonsters() {
  const allMonsters = [];
  BIOMES.forEach((biome) => {
    biome.monsters.forEach((monster) => {
      allMonsters.push({
        biome: biome.name,
        name: monster.name,
        hp: monster.hp,
        atk: monster.atk,
        desc: monster.specialDesc || `Uma criatura perigosa das ${biome.name}.`,
        isElite: monster.isElite || false,
        isBoss: false,
      });
    });
    if (biome.boss) {
      allMonsters.push({
        biome: biome.name,
        name: biome.boss.name,
        hp: biome.boss.hp,
        atk: biome.boss.atk,
        desc: biome.boss.specialDesc || `O chefe lendário das ${biome.name}.`,
        isElite: false,
        isBoss: true,
      });
    }
  });
  return allMonsters;
}

function _buildBestiaryHtml(allMonsters) {
  let html = "";
  allMonsters.forEach((m) => {
    const kills = getBestiaryKillCount(m.name);
    const nameLabel = kills >= 10 ? m.name : "???";
    const hpLabel = kills >= 10 ? m.hp || "Escalável" : "???";
    const atkLabel = kills >= 10 ? m.atk || "Escalável" : "???";
    const description =
      kills >= 10
        ? m.desc
        : "🔒 Sob a névoa do desconhecido. Ceife pelo menos 10 desta criatura para extrair fragmentos de sua fisionomia.";

    let track1 = `<span style="color:#64748b">❌ Bloqueado (10 abates)</span>`;
    let track2 = `<span style="color:#64748b">❌ Bloqueado (50 abates)</span>`;
    let track3 = `<span style="color:#64748b">❌ Bloqueado (100 abates)</span>`;

    if (kills >= 10) {
      track1 = `<span style="color:var(--stamina-green)">👁️ ATIVO: Anatomia e HP Base revelados</span>`;
    }
    if (kills >= 50) {
      track2 = `<span style="color:var(--stamina-green)">⚔️ ATIVO: Ignora 10% de Defesa física do alvo</span>`;
    }
    if (kills >= 100) {
      track3 = `<span style="color:var(--gold-glowing)">🪙 ATIVO: +20% de Ouro e Chance de Drops</span>`;
    }

    const progress = Math.min((kills / 100) * 100, 100);
    const cardBorder =
      kills >= 100
        ? "1px solid var(--gold-dim)"
        : kills >= 50
          ? "1px solid #7f1d1d"
          : "1px solid #270707";

    html += `
            <div class="panel" style="background: rgba(12,4,4,0.95); border: ${cardBorder}; padding: 20px; position: relative; border-radius: 6px; margin-bottom: 16px;">
                <div style="position: absolute; top: 12px; right: 15px; font-size: 0.75rem; background: #2a0808; padding: 2px 8px; border-radius: 4px; color: #f87171; font-weight: bold; border: 1px solid #4c0505;">
                    ${kills} Abates
                </div>
                <h3 style="color: ${kills >= 10 ? "#ef4444" : "#4b5563"}; font-family: 'Cinzel', serif; font-size: 1.25rem; margin-bottom: 6px; text-transform: uppercase;">${nameLabel}</h3>
                <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 15px;">
                    Bioma: <span style="color:#93c5fd">${m.biome}</span> | Tipo: <span style="color:#fbbf24">${m.isBoss ? "Chefe" : m.isElite ? "Elite" : "Inimigo"}</span>
                </div>
                <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 15px;">
                    HP Estimado: <span style="color:#f87171">${hpLabel}</span> | Ataque Base: <span style="color:#f59e0b">${atkLabel}</span>
                </div>
                <p style="font-size: 0.85rem; color: #cbd5e1; font-style: italic; min-height: 50px; background: rgba(0,0,0,0.5); padding: 10px; border-radius: 4px; border-left: 3px solid #b91c1c; margin-bottom: 15px; line-height: 1.4;">
                    "${description}"
                </p>
                <div style="font-size: 0.8rem; display: flex; flex-direction: column; gap: 6px; background: rgba(20,10,10,0.4); padding: 10px; border-radius: 4px;">
                    <div style="font-weight: bold; font-size: 0.7rem; color: #9ca3af; text-transform: uppercase; margin-bottom: 2px;">Marcos de Caça:</div>
                    <div>${track1}</div>
                    <div>${track2}</div>
                    <div>${track3}</div>
                </div>
                <div style="background: #1a0505; height: 6px; border-radius: 10px; margin-top: 15px; overflow: hidden; border: 1px solid #3b0707;">
                    <div style="background: linear-gradient(90deg, #7f1d1d 0%, #ef4444 100%); width: ${progress}%; height: 100%;"></div>
                </div>
                ${kills >= 10 ? `<button class="btn" style="width:100%; margin-top: 15px; background: transparent; border: 1px solid #4b5563; font-size: 0.8rem; color: #9ca3af;" onclick="window.location.href='Lore.html'">Ler Tratado Bestial no Tomo de Lore</button>` : ""}
            </div>
        `;
  });
  return html;
}

window.renderBestiaryTab = function () {
  const hero = getActiveHero();
  const mesh = document.getElementById("bestiary-mesh");
  if (!mesh || !hero) {
    return;
  }
  mesh.innerHTML = "";

  const allMonsters = _initBestiaryMonsters();

  if (allMonsters.length === 0) {
    mesh.innerHTML = `<p style="color:var(--text-muted); text-align:center; width:100%;">Nenhum monstro catalogado ainda.</p>`;
    return;
  }

  mesh.innerHTML =
    `<div style="margin-bottom: 18px; color: #f8fafc; font-size: 0.95rem;">Bestiário atualizado para os biomas atuais do jogo. Abates em todos os continentes do Santuário são registrados.</div>` +
    _buildBestiaryHtml(allMonsters);
};

// LÓGICA DE TURNOS E PROCESSAMENTO DE STATUS APLICADOS PELAS HABILIDADES
function processStatusArray(arr, targetName) {
  let dmgAccumulated = 0;
  let skipTurn = false;
  let isBlind = false;
  for (let i = arr.length - 1; i >= 0; i--) {
    const st = arr[i];
    if (st.type === "burn") {
      dmgAccumulated += st.power;
      appendTerminalLog(
        `🔥 A queimadura no ${targetName} aplica ${st.power} de DANO GRAVE INEVITÁVEL!`,
        "status",
      );
    }
    if (st.type === "poison") {
      dmgAccumulated += st.power;
      st.power = Math.floor(st.power * 1.5);
      appendTerminalLog(
        `🤢 O veneno se agrava e degrada o ${targetName} causando ${st.power} de dano!`,
        "status",
      );
    }
    if (st.type === "stun" || st.type === "freeze") {
      skipTurn = true;
      appendTerminalLog(
        `❄️ PARALISIA ATIVA: ${targetName} encontra-se CONGELADO ou ATORDOADO perdendo a rodada toda!`,
        "status",
      );
    }
    if (st.type === "blind") {
      isBlind = true;
      appendTerminalLog(
        `👁️ A visão de ${targetName} está cegada pelas magias... precisão severamente afetada.`,
        "status",
      );
    }

    st.duration--;
    if (st.duration <= 0) {
      arr.splice(i, 1);
    }
  }
  return { dmg: dmgAccumulated, skip: skipTurn, blind: isBlind };
}

function processHeroStatusArray(arr) {
  let dmgAccumulated = 0;
  let skipTurn = false;
  let isBlind = false;
  const calc = typeof computeLiveStats === "function" ? computeLiveStats() : null;
  const dotResist = Math.min(0.75, (calc && calc.passives && calc.passives.dotResist) || 0);

  for (let i = arr.length - 1; i >= 0; i--) {
    const st = arr[i];
    if (st.type === "poison") {
      const mitigated = Math.max(1, Math.round(st.power * (1 - dotResist)));
      dmgAccumulated += mitigated;
      appendTerminalLog(`🤢 O veneno em seu sangue causa ${mitigated} de dano!`, "danger");
    }
    if (st.type === "bleed") {
      const mitigated = Math.max(1, Math.round(st.power * (1 - dotResist)));
      dmgAccumulated += mitigated;
      appendTerminalLog(`🩸 Você está sangrando! ${mitigated} de dano!`, "danger");
    }
    if (st.type === "burn") {
      dmgAccumulated += st.power;
      appendTerminalLog(`🔥 Seu corpo arde em chamas! ${st.power} de dano!`, "danger");
    }
    if (st.type === "blind") {
      isBlind = true;
      appendTerminalLog(`👁️ Sua visão está turva. Você pode errar seu próximo ataque.`, "danger");
    }
    if (st.type === "stun") {
      skipTurn = true;
      appendTerminalLog(`⚡ Você está paralisado e perdeu o turno!`, "danger");
    }
    st.duration--;
    if (st.duration <= 0) {
      arr.splice(i, 1);
    }
  }
  return { dmg: dmgAccumulated, skip: skipTurn, blind: isBlind };
}

function applyStatusToHero(effectObj) {
  if (!effectObj) return;
  const hero = getActiveHero();
  if (!hero) return;
  
  const calc = computeLiveStats();
  if (calc.passives.statusResist > 0 && Math.random() < calc.passives.statusResist) {
      appendTerminalLog(`✨ Você RESISTIU a um efeito de [${effectObj.type.toUpperCase()}]!`, "reward");
      return;
  }

  heroCombatState.statuses = heroCombatState.statuses || [];
  // Evitar duplicar o mesmo status se já existir, ou pode só renovar a duração. 
  // Para MVP, vamos só empilhar (ou renovar)
  const existing = heroCombatState.statuses.find(s => s.type === effectObj.type);
  if (existing) {
     existing.duration = Math.max(existing.duration, effectObj.duration);
     if (effectObj.power) existing.power = Math.max(existing.power, effectObj.power);
  } else {
     heroCombatState.statuses.push({
       type: effectObj.type,
       duration: effectObj.duration,
       power: effectObj.power || 0
     });
  }
  appendTerminalLog(`☠️ Você foi afligido por [${effectObj.type.toUpperCase()}]!`, "danger");
  renderHeroStatusBadges();
}

function renderHeroStatusBadges() {
  const avatarImg = document.getElementById("player-avatar-combat-img");
  const statuses = heroCombatState.statuses || [];

  // Mantém a bandeja principal de status do herói sincronizada
  const heroTray = document.getElementById("hero-status-tray");
  if (heroTray) {
    heroTray.innerHTML = statuses
      .map((st) => buildStatusMedallionHtml(st, false))
      .join("");
  }

  if (!avatarImg) return;
  let container = document.getElementById("hero-status-badges");
  if (!container) {
    container = document.createElement("div");
    container.id = "hero-status-badges";
    container.className = "enemy-status-badges";
    container.style.position = "absolute";
    container.style.top = "6px";
    container.style.right = "6px";
    container.style.display = "flex";
    container.style.gap = "5px";

    if (avatarImg.parentElement) {
      avatarImg.parentElement.style.position = "relative";
      avatarImg.parentElement.appendChild(container);
    }
  }
  container.innerHTML = statuses
    .map((st) => buildStatusMedallionHtml(st, true))
    .join("");
}

function applyStatusToEnemy(effectObj, skillDamage) {
  if (!effectObj) return;

  if (typeof HeroTraits !== "undefined") {
    const hero = getActiveHero();
    if (hero) effectObj = HeroTraits.getApplyStatusMod(hero, effectObj);
  }

  const enemy = activeCombatInstance;
  if (!enemy || !enemy.statuses) return;

  const hasStatus = (type) => enemy.statuses.some(s => s.type === type);
  const removeStatus = (type) => {
     enemy.statuses = enemy.statuses.filter(s => s.type !== type);
  };

  // --- REAÇÕES QUÍMICAS (COMBOS) ---
  // 1. Veneno + Fogo = Explosão Tóxica
  if ((effectObj.type === "burn" && hasStatus("poison")) || (effectObj.type === "poison" && hasStatus("burn"))) {
     removeStatus("poison");
     removeStatus("burn");
     const comboDmg = Math.floor(skillDamage * 2.5) + 50;
     enemy.hp -= comboDmg;
     enemy.currentHp = enemy.hp;
     generateFloatingText(comboDmg, "damage", "enemy");
     triggerScreenShake();
     appendTerminalLog(`💥 REAÇÃO QUÍMICA! Fogo e Veneno causaram uma EXPLOSÃO TÓXICA de ${comboDmg} de dano!`, "reward");
     return;
  }

  // 2. Sangramento + Gelo = Necrose
  if ((effectObj.type === "freeze" && hasStatus("bleed")) || (effectObj.type === "bleed" && hasStatus("freeze"))) {
     removeStatus("bleed");
     removeStatus("freeze");
     enemy.statuses.push({ type: "necrosis", duration: 3, power: 0 }); 
     appendTerminalLog(`🥶🩸 REAÇÃO QUÍMICA! O Sangue congelou, causando NECROSE PROFUNDA! A defesa do inimigo derreteu.`, "reward");
     return;
  }
  // --------------------------------

  if (effectObj.type === "burn") {
    enemy.statuses.push({ type: "burn", duration: effectObj.duration, power: Math.floor(skillDamage * effectObj.ratio) });
  } else if (effectObj.type === "poison") {
    enemy.statuses.push({ type: "poison", duration: effectObj.duration, power: effectObj.power });
  } else if (effectObj.type === "bleed") {
    enemy.statuses.push({ type: "bleed", duration: effectObj.duration, power: Math.floor(skillDamage * (effectObj.ratio || 0.2)) });
  } else if (["stun", "freeze", "blind", "armor_break"].includes(effectObj.type) &&(Math.random() < (effectObj.chance || 1.0))) {
    enemy.statuses.push({ type: effectObj.type, duration: effectObj.duration || 1 })
  }
}

// =========================================================================
//  SISTEMA DE TURNOS ATIVOS & QTE (CLAIR OBSCUR STYLE)
// =========================================================================
window.combatTickerInterval = null;
window.isCombatPaused = false;
window.qteSuccess = false;



function startEnemyTurnTelegraph() {
  const hero = getActiveHero();
  const calc = computeLiveStats();
  if (!activeCombatInstance || !hero) return;

  // Congela a decisão da IA ANTES do QTE: buffs/curas/defesas NÃO são canceláveis por Espaço!
  activeCombatInstance.currentHp = activeCombatInstance.hp;
  const plannedAction =
    typeof executeMonsterAI === "function"
      ? executeMonsterAI(activeCombatInstance, hero, calc)
      : null;
  activeCombatInstance._pendingTurnAction = plannedAction;

  const card = document.getElementById(MV_ID_ENEMY_CARD);
  const isNonAttack =
    plannedAction &&
    (plannedAction.isAttack === false ||
      ["heal", "defend", "buff"].includes(plannedAction.type) ||
      (Number(plannedAction.dmg) || 0) <= 0);
  if (isNonAttack) {
    setTimeout(() => {
      resolveEnemyAttack("none");
    }, 260);
    return;
  }

  if (card) card.classList.add("enemy-telegraphing");
  if (window.AudioEngine) window.AudioEngine.play("qte_warning");
  const skillTitle = (plannedAction && plannedAction.skillName) || "Ataque";
  appendTerminalLog(
    `⚠️ ${activeCombatInstance.name} prepara [${skillTitle}]! Pressione ESPAÇO ou clique na barra (Parry +15 ⚡ / Esquiva -6 ⚡)!`,
    "combat",
  );

  // Duração rápida e tensa pelo arquétipo do inimigo (estilo Sekiro / Lies of P)
  const aff = Array.isArray(activeCombatInstance.affixes) ? activeCombatInstance.affixes : [];
  const durationMs = aff.includes("agile") ? 580 : aff.includes("armored") ? 860 : 740;

  let overlay = document.getElementById("qte-overlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "qte-overlay";
    const combatView = document.getElementById("combat-view") || document.body;
    combatView.style.position = combatView.style.position || "relative";
    combatView.appendChild(overlay);
  }
  overlay.className = "qte-overlay";

  overlay.innerHTML = `
    <div class="qte-prompt-tag">⚠️ ${skillTitle} — APERTE ESPAÇO OU CLIQUE!</div>
    <div class="qte-bar-container" id="qte-trigger-btn" role="button" tabindex="0">
      <div class="qte-bar-dodge-zone" title="Esquiva (-55% dano)"></div>
      <div class="qte-bar-perfect-zone" title="Parry Perfeito (-85% dano + ATB + Postura)"></div>
      <div class="qte-bar-fill" id="qte-circle"></div>
      <div class="qte-bar-text">ESPAÇO · PARRY (+15 ⚡) / ESQUIVA (-6 ⚡)</div>
    </div>
  `;

  overlay.classList.remove("hidden");
  const barFill = overlay.querySelector(".qte-bar-fill") || document.getElementById("qte-circle");
  if (barFill) {
    barFill.style.animation = "none";
    void barFill.offsetWidth;
    barFill.style.animation = `fillQteBar ${durationMs}ms linear forwards`;
  }

  qteSuccess = false;
  let qteResolved = false;
  const qteStartTime = Date.now();

  const finalizeQte = (outcome) => {
    if (qteResolved) return;
    qteResolved = true;
    qteSuccess = outcome === "perfect" || outcome === "dodge";
    document.removeEventListener("keydown", dodgeListener);

    if (barFill) {
      const frozenPct = Math.min(100, Math.max(0, ((Date.now() - qteStartTime) / durationMs) * 100));
      barFill.style.animation = "none";
      barFill.style.width = `${frozenPct.toFixed(1)}%`;
    }

    showQteResult(outcome);

    setTimeout(() => {
      if (card) card.classList.remove("enemy-telegraphing");
      if (overlay) overlay.classList.add("hidden");
      resolveEnemyAttack(outcome);
    }, 360);
  };

  const triggerParryAttempt = () => {
    if (qteResolved || !overlay || overlay.classList.contains("hidden")) return;
    if ((hero.stamina || 0) < 6) {
      finalizeQte("no_stamina");
      return;
    }
    const pct = (Date.now() - qteStartTime) / durationMs;
    if (pct >= 0.64 && pct <= 0.74) {
      // Parry Perfeito: 0 custo + bônus de +15 Estamina pela precisão!
      const maxSt = Math.max(100, calc.maxStamina || 100);
      hero.stamina = Math.min(maxSt, (hero.stamina || 0) + 15);
      finalizeQte("perfect");
    } else if (pct >= 0.54 && pct <= 0.82) {
      hero.stamina = Math.max(0, (hero.stamina || 0) - 6);
      finalizeQte("dodge");
    } else {
      hero.stamina = Math.max(0, (hero.stamina || 0) - 10);
      finalizeQte("fail");
    }
  };

  const qteBtn = document.getElementById("qte-trigger-btn");
  if (qteBtn) {
    qteBtn.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      triggerParryAttempt();
    });
  }

  const dodgeListener = (e) => {
    if (e.code === "Space" && overlay && !overlay.classList.contains("hidden")) {
      e.preventDefault();
      triggerParryAttempt();
    }
  };
  document.addEventListener("keydown", dodgeListener);

  setTimeout(() => {
    if (!qteResolved) finalizeQte("fail");
  }, durationMs);
}

function showQteResult(outcome) {
  const overlay = document.getElementById("qte-overlay");
  if (!overlay) return;
  const text = document.createElement("div");
  if (outcome === "perfect") {
    text.className = "qte-success-text";
    text.innerText = "PARRY PERFEITO! (-85% · +15 ⚡)";
  } else if (outcome === "dodge") {
    text.className = "qte-success-text";
    text.innerText = "ESQUIVA! (-55% · -6 ⚡)";
  } else if (outcome === "no_stamina") {
    text.className = "qte-fail-text";
    text.innerText = "SEM ESTAMINA!";
    if (window.AudioEngine) window.AudioEngine.play("ui_error");
  } else {
    text.className = "qte-fail-text";
    text.innerText = "FALHA";
    if (window.AudioEngine) window.AudioEngine.play("ui_error");
  }
  overlay.appendChild(text);
  setTimeout(() => text.remove(), 950);
}

// ============================================================================
// SISTEMA DE IA DE MONSTROS (Monster Brain Engine 2.0)
// ============================================================================
function getActionPool(enemy, baseDmg) {
  return {
    basic: { type: "attack", dmg: baseDmg, log: `O ${enemy.name} desfere um golpe rápido! (Ataque Básico)` },
    heavy: { type: "heavy_attack", dmg: Math.floor(baseDmg * 1.5), log: `O ${enemy.name} canaliza sua fúria num Ataque Pesado brutal!` },
    defend: { type: "defend", dmg: 0, log: `O ${enemy.name} assume uma Postura Defensiva!` },
    debuff: { type: "debuff", dmg: Math.floor(baseDmg * 0.5), log: `O ${enemy.name} lança uma praga! (Ataque Mágico)` },
    heal: { type: "heal", dmg: 0, log: `O ${enemy.name} regenera suas feridas! (Cura)` }
  };
}

function selectActionWeighted(weights, actionPool) {
  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
  let random = Math.random() * totalWeight;
  let chosenAction = "basic";
  for (let key in weights) {
    if (random < weights[key]) {
      chosenAction = key;
      break;
    }
    random -= weights[key];
  }
  return actionPool[chosenAction];
}

function calculateCommonAction(enemy, hero, calc, hpPercent, heroHpPercent, baseDmg) {
  const actionPool = getActionPool(enemy, baseDmg);
  let weights = { basic: 60, heavy: 10, defend: 10, debuff: 10, heal: 10 };

  // Consciência Situacional Básica
  if (hpPercent >= 1.0) weights.heal = 0;
  if (enemy.aiDefendTurn) weights.defend = 0; // Evitar defender duas vezes seguidas
  if (heroHpPercent < 0.25) {
    weights.heavy += 40; // Tenta finalizar se o herói estiver morrendo
    weights.heal = 0;
    weights.defend = 0;
  }

  return selectActionWeighted(weights, actionPool);
}

function calculateEliteAction(enemy, hero, calc, hpPercent, heroHpPercent, baseDmg) {
  let actionPool = getActionPool(enemy, baseDmg);
  const ai = enemy.aiType || "balanced";
  let weights = { basic: 40, heavy: 20, defend: 10, debuff: 10, heal: 10 };

  // Personalidades Distintas
  if (ai === "aggressive") {
    weights = { basic: 30, heavy: 50, defend: 0, debuff: 20, heal: 0 };
    if (heroHpPercent < 0.3) weights.heavy += 60; // Bloodlust
  } else if (ai === "defensive") {
    weights = { basic: 40, heavy: 10, defend: 30, debuff: 0, heal: 20 };
    if (hpPercent < 0.4) { weights.defend += 50; weights.heal += 50; }
  } else if (ai === "caster") {
    weights = { basic: 20, heavy: 10, defend: 10, debuff: 60, heal: 20 };
  }

  // Verificações Lógicas (Utility)
  if (hpPercent >= 1.0) weights.heal = 0;
  if (enemy.aiDefendTurn) weights.defend = 0;
  
  const isHeroPoisoned = heroCombatState.statuses && heroCombatState.statuses.some(s => s.type === "poison");
  if (isHeroPoisoned) weights.debuff = 0; // Não gasta turno debuffando quem já tá sofrendo

  // Injetar Habilidades Únicas do Elite (do Banco de Dados)
  if (window.MONSTER_MOVESETS && window.MONSTER_MOVESETS[enemy.baseName]) {
    const uniqueSkills = window.MONSTER_MOVESETS[enemy.baseName];
    uniqueSkills.forEach(skill => {
      const onCooldown = enemy.cooldowns[skill.id] && enemy.cooldowns[skill.id] > 0;
      if (!onCooldown) {
        actionPool[skill.id] = { type: skill.type || "heavy_attack", dmg: Math.floor(baseDmg * skill.dmgMultiplier), log: skill.log, skillId: skill.id, effect: skill.effect };
        weights[skill.id] = skill.weight + (heroHpPercent < 0.4 ? 20 : 0); // Fica mais provável se o herói tá fraco
      }
    });
  }

  const chosen = selectActionWeighted(weights, actionPool);
  if (chosen.skillId && window.MONSTER_MOVESETS[enemy.baseName]) {
    const sk = window.MONSTER_MOVESETS[enemy.baseName].find(s => s.id === chosen.skillId);
    if (sk) enemy.cooldowns[chosen.skillId] = sk.cooldown; // Inicia cooldown
  }

  // Adiciona a reflexão ao log
  appendTerminalLog(`🧠 *O Elite ${enemy.name} avalia suas condições antes de agir...*`, "status");

  return chosen;
}

function calculateBossAction(enemy, hero, calc, hpPercent, heroHpPercent, baseDmg) {
  let actionPool = getActionPool(enemy, baseDmg);
  let weights = { basic: 20, heavy: 30, defend: 10, debuff: 20, heal: 10 };

  if (hpPercent >= 1.0) weights.heal = 0;
  if (enemy.aiDefendTurn) weights.defend = 0;

  // Aprendizado e Fase
  if (!enemy.isEnraged && hpPercent <= 0.5) {
    enemy.isEnraged = true;
    appendTerminalLog(`💀 FÚRIA DO CHEFE! ${enemy.name} perdeu o controle! Seus atributos de ataque aumentaram em 50%!`, "danger");
    enemy.atk = Math.floor(enemy.atk * 1.5);
    baseDmg = Math.floor(enemy.atk * (0.9 + Math.random() * 0.2));
    
    // Purificar debuffs no chefe ao entrar em Enrage
    if (activeCombatInstance.statuses) {
      activeCombatInstance.statuses = activeCombatInstance.statuses.filter(s => s.type !== "poison" && s.type !== "burn");
      appendTerminalLog(`🔥 A fúria purificou as aflições de ${enemy.name}!`, "danger");
    }
  }

  if (enemy.isEnraged) {
    weights.heavy += 50;
    weights.basic -= 10;
    weights.heal = 0;
    weights.defend = 0; // Chefes em fúria não defendem
  }

  // Punição de Aprendizado: Se o herói tiver menos de 30% de HP, Boss aniquila
  if (heroHpPercent <= 0.3) {
    weights.heavy += 100;
  }

  // Injetar Habilidades Únicas do Boss (do Banco de Dados)
  if (window.MONSTER_MOVESETS && window.MONSTER_MOVESETS[enemy.baseName]) {
    const uniqueSkills = window.MONSTER_MOVESETS[enemy.baseName];
    uniqueSkills.forEach(skill => {
      const onCooldown = enemy.cooldowns[skill.id] && enemy.cooldowns[skill.id] > 0;
      if (!onCooldown) {
        actionPool[skill.id] = { type: skill.type || "heavy_attack", dmg: Math.floor(baseDmg * skill.dmgMultiplier), log: skill.log, skillId: skill.id, effect: skill.effect };
        // Skills de Boss têm peso gigante se não estiverem em cooldown
        weights[skill.id] = skill.weight * (enemy.isEnraged ? 2 : 1);
      }
    });
  }

  const chosen = selectActionWeighted(weights, actionPool);
  if (chosen.skillId && window.MONSTER_MOVESETS[enemy.baseName]) {
    const sk = window.MONSTER_MOVESETS[enemy.baseName].find(s => s.id === chosen.skillId);
    if (sk) enemy.cooldowns[chosen.skillId] = sk.cooldown;
  }

  if (chosen.skillId) {
    appendTerminalLog(`⚠️ *O Chefe ${enemy.name} está preparando uma habilidade massiva!*`, "danger");
  }

  return chosen;
}

function executeMonsterAI(enemy, hero, calc) {
  // Inicializa memória da IA
  if (!enemy.cooldowns) enemy.cooldowns = {};
  if (!enemy.turnCounter) enemy.turnCounter = 0;
  enemy.turnCounter++;

  // Diminui cooldowns a cada turno
  for (let skId in enemy.cooldowns) {
    if (enemy.cooldowns[skId] > 0) {
      enemy.cooldowns[skId]--;
    }
  }

  const hpPercent = (enemy.currentHp ?? enemy.hp) / Math.max(1, enemy.maxHp);
  const heroHpPercent = hero.currentHp / Math.max(1, calc.maxHp);
  let baseDmg = enemy.atk;
  baseDmg = Math.floor(baseDmg * (0.9 + Math.random() * 0.2)); // Variação de dano 90% a 110%

  // Prioriza o motor de Utility AI 2.0 + Ollama (que já retorna isAttack, skillName e guardrails)
  if (typeof window.executeUtilityAI === "function") {
    return window.executeUtilityAI(enemy, hero, calc, baseDmg);
  }

  // Fallback hierárquico legado com flag isAttack normalizada
  let chosen;
  if (enemy.isBoss) {
    chosen = calculateBossAction(enemy, hero, calc, hpPercent, heroHpPercent, baseDmg);
  } else if (enemy.isElite) {
    chosen = calculateEliteAction(enemy, hero, calc, hpPercent, heroHpPercent, baseDmg);
  } else {
    chosen = calculateCommonAction(enemy, hero, calc, hpPercent, heroHpPercent, baseDmg);
  }
  if (chosen && chosen.isAttack === undefined) {
    chosen.isAttack = !["heal", "defend", "buff"].includes(chosen.type) && (Number(chosen.dmg) || 0) > 0;
  }
  return chosen;
}

// =========================================================================
//  COMBATE ROTINAS E MOTOR DE DANO (VERSÃO CORRIGIDA E COMPLETA)
// =========================================================================
let isActionOnCooldown = false;



function checkBossPhaseTransition(enemy) {
  if (enemy.isBoss && enemy.phase2 && !enemy.inPhase2) {
    const liveHp = enemy.hp !== undefined ? enemy.hp : enemy.currentHp;
    const hpPercent = liveHp / Math.max(1, enemy.maxHp || 1);

    if (hpPercent <= enemy.phase2.threshold) {
      enemy.inPhase2 = true;

      // CORREÇÃO: Aplica o escalonamento Híbrido do Andar na Fase 2!
      const hero = getActiveHero();
      const scale =
        1 + hero.dungeonLevel * 0.1 + (Math.pow(1.04, hero.dungeonLevel) - 1);

      enemy.name = `☠️ ${enemy.phase2.name}`;
      enemy.atk = Math.floor(enemy.phase2.atk * scale);
      enemy.def = Math.floor((enemy.phase2.def || enemy.def || 0) * scale);

      const healedHp = Math.min(enemy.maxHp, liveHp + (enemy.phase2.healOnTransform || 0));
      enemy.hp = healedHp;
      enemy.currentHp = healedHp;

      const enemyBoard = document.getElementById(MV_ID_ENEMY_CARD);
      if (enemyBoard) {
        enemyBoard.classList.add("boss-phase-2-active");
      }

      const nameDisplay = document.getElementById(MV_ID_ENEMY_NAME);
      if (nameDisplay) {
        nameDisplay.innerText = enemy.name;
        nameDisplay.classList.add("boss-phase-2-text");
      }

      // Troca imediata da arte do Boss para a Fase 2 Desperta!
      if (typeof window.applyEnemyDisplayImage === "function") {
        window.applyEnemyDisplayImage(enemy.phase2.name);
      }

      if (window.JuiceEngine) {
        const ec = window.JuiceEngine.getAnchorCenter("enemy");
        window.JuiceEngine.spawnImpactRing(ec.x, ec.y, "#f97316", 180, 560);
        window.JuiceEngine.spawnSparks(ec.x, ec.y, { count: 22, color: "#fb923c", spread: 130, gravity: -20, size: 5.5 });
      }

      if (window.AudioEngine) {
        window.AudioEngine.play("boss_roar");
        window.AudioEngine.play("dark_sting");
      }

      document.body.classList.add(MV_CLASS_APPLY_SHAKE);
      setTimeout(() => {
        document.body.classList.remove(MV_CLASS_APPLY_SHAKE);
      }, 500);

      appendTerminalLog(`🔥🔥 FASE 2: ${enemy.phase2.message} 🔥🔥`, "status");
    }
  }
}

function _applySkillEffects(
  hero,
  calc,
  skillObj,
  heroCombatState,
  activeCombatInstance,
) {
  let rawDmg = calc.attack;
  let isHealSkill = false;
  if (rawDmg < 5) {
    rawDmg = 5 + Math.floor(hero.level * 1.2);
  }

  if (skillObj) {
    const rank = Math.max(1, (hero.skills && hero.skills[skillObj.id]) || 1);
    const buffMult = getSkillRankMultiplier(rank, "buff");
    rawDmg = computeSkillBaseRawPower(hero, calc, skillObj, rank);

    if (skillObj.effect) {
      if (skillObj.effect.type === "buff_def") {
        const scaledDef = Math.round((Number(skillObj.effect.value) || 20) * buffMult);
        heroCombatState.defBuff += scaledDef;
        if (rank >= 5 && String(skillObj.passives || "").toLowerCase().includes("espinho")) {
          heroCombatState.statuses = heroCombatState.statuses || [];
          const exRef = heroCombatState.statuses.find((s) => s.type === "reflect");
          if (exRef) {
            exRef.duration = Math.max(exRef.duration, 3);
            exRef.ratio = Math.max(exRef.ratio || 0, 0.35);
            exRef.power = Math.round(exRef.ratio * 100);
          } else {
            heroCombatState.statuses.push({ type: "reflect", duration: 3, power: 35, ratio: 0.35 });
          }
          if (typeof renderHeroStatusBadges === "function") renderHeroStatusBadges();
          if (window.JuiceEngine) window.JuiceEngine.playThornsAuraFX("hero");
          appendTerminalLog("🌹 BARREIRA DE ESPINHOS (Rank 5)! 35% do dano recebido será refletido por 3 turnos!", "reward");
        }
        if ((Number(skillObj.ratio) || 0) === 0) {
          appendTerminalLog(`🛡️ [${skillObj.name}] (Rank ${rank}) ergueu +${scaledDef} Defesa!`, "reward");
          isHealSkill = true;
        }
      }
      if (skillObj.effect.type === "reflectDmg") {
        const reflectRatio = getSkillReflectRatio(skillObj, rank);
        const reflectDuration = Math.max(1, Number(skillObj.effect.duration) || 3);
        heroCombatState.statuses = heroCombatState.statuses || [];
        const existingRef = heroCombatState.statuses.find((s) => s.type === "reflect");
        if (existingRef) {
          existingRef.duration = Math.max(existingRef.duration, reflectDuration);
          existingRef.ratio = Math.max(existingRef.ratio || 0, reflectRatio);
          existingRef.power = Math.round(existingRef.ratio * 100);
        } else {
          heroCombatState.statuses.push({
            type: "reflect",
            duration: reflectDuration,
            power: Math.round(reflectRatio * 100),
            ratio: reflectRatio,
          });
        }
        if (typeof renderHeroStatusBadges === "function") renderHeroStatusBadges();
        if (window.JuiceEngine) window.JuiceEngine.playThornsAuraFX("hero");
        appendTerminalLog(
          `🌹✨ [${skillObj.name}] (Rank ${rank}) ativada! Por ${reflectDuration} turnos, ${Math.round(reflectRatio * 100)}% do dano recebido será devolvido ao agressor!`,
          "reward",
        );
        isHealSkill = true;
      }
      if (skillObj.effect.type === "buff_atk") {
        const baseAtkPct = normalizeAtkBuffBasePercent(skillObj.effect.value);
        const atkBonus = Math.round(baseAtkPct * buffMult);
        heroCombatState.atkBuff = (heroCombatState.atkBuff || 0) + atkBonus;
        appendTerminalLog(`⚔️✨ [${skillObj.name}] (Rank ${rank}) elevou seu poder ofensivo em +${atkBonus}%!`, "reward");
        if ((Number(skillObj.ratio) || 0) === 0) isHealSkill = true;
      }
      if (skillObj.effect.type === "regen") {
        const regPct = (Number(skillObj.effect.value) || 0.12) * getSkillRankMultiplier(rank, "heal");
        const regHeal = Math.max(12, Math.floor(calc.maxHp * regPct));
        hero.currentHp = Math.min(calc.maxHp, hero.currentHp + regHeal);
        generateFloatingText(regHeal, "heal", "hero");
        if (window.JuiceEngine && typeof window.JuiceEngine.playSkillHealFX === "function") {
          window.JuiceEngine.playSkillHealFX("hero");
        }
        appendTerminalLog(`✨ [${skillObj.name}] (Rank ${rank}) regenerou ${regHeal} HP!`, "reward");
        if ((Number(skillObj.ratio) || 0) === 0) isHealSkill = true;
      }
      if (skillObj.effect.type === "dodge") {
        heroCombatState.dodge = 1;
      }
      if (skillObj.effect.type === "blood_to_mana") {
        hero.currentHp = Math.max(1, hero.currentHp - 25);
        hero.currentMana = Math.min(
          calc.maxMp,
          hero.currentMana + skillObj.effect.value,
        );
        isHealSkill = true;
      }
      if (skillObj.effect.type === "summonMinion") {
        let maxMinions = 3;
        heroCombatState.activeMinions = heroCombatState.activeMinions || [];
        
         let numToSummon = skillObj.effect.value;
         for (let i = 0; i < numToSummon; i++) {
            if (heroCombatState.activeMinions.length >= maxMinions) {
              const rndIdx = Math.floor(Math.random() * heroCombatState.activeMinions.length);
              const bonus = rank >= 5 ? 35 : 25;
              heroCombatState.activeMinions[rndIdx].hp += bonus;
              heroCombatState.activeMinions[rndIdx].maxHp += bonus;
              appendTerminalLog(`💀 Os ossos de ${heroCombatState.activeMinions[rndIdx].name} foram reforçados (+${bonus} HP)!`, "reward");
            } else {
              const types = [];
              const book = hero.necromancyBook || {};
              
              if (book.guerreiro !== 2) {
                const g = { id: "guerreiro", name: "Guerreiro Esqueleto", icon: "⚔️", hp: 50, dmgMult: 1.0 };
                if (book.guerreiro === 1) { g.name = "Guerreiro (Ofensivo)"; g.hp = 30; g.dmgMult = 1.5; }
                types.push(g);
              }
              if (book.mago !== 2) {
                const m = { id: "mago", name: "Mago Esqueleto", icon: "🔮", hp: 25, dmgMult: 2.0 };
                if (book.mago === 1) { m.name = "Mago (Sifão)"; m.dmgMult = 1.5; m.siphon = true; }
                types.push(m);
              }
              if (book.guardiao !== 2) {
                const g2 = { id: "guardiao", name: "Guardião de Ossos", icon: "🛡️", hp: 100, dmgMult: 0.5 };
                if (book.guardiao === 1) { g2.name = "Guardião (Colosso)"; g2.hp = 150; }
                types.push(g2);
              }
              
              if (types.length === 0) {
                 types.push({ id: "guerreiro", name: "Esqueleto Frágil", icon: "💀", hp: 10, dmgMult: 0.5 });
              }
              
              let t = Object.assign({}, types[Math.floor(Math.random() * types.length)]);
              if (rank >= 5) {
                 t.hp += 25; // Ossos de Aço
              }
              t.maxHp = t.hp;
              heroCombatState.activeMinions.push(t);
              appendTerminalLog(`💀 A morte ergueu um ${t.name}! [${t.icon}${t.hp}]`, "reward");
            }
         }
        isHealSkill = true; 
      }
      if (skillObj.effect.type === "sacrificeMinion") {
        heroCombatState.activeMinions = heroCombatState.activeMinions || [];
        if (heroCombatState.activeMinions.length > 0) {
          heroCombatState.activeMinions.sort((a, b) => a.hp - b.hp);
          const sac = heroCombatState.activeMinions.shift();
          
          hero.currentMana = Math.min(calc.maxMp, hero.currentMana + 30);
          const healValue = Math.floor(calc.maxHp * 0.2);
          hero.currentHp = Math.min(calc.maxHp, hero.currentHp + healValue);
          appendTerminalLog(`🦴 Sacrifício Macabro! O ${sac.name} (${sac.icon}) foi estilhaçado para curar ${healValue} HP e 30 Mana!`, "reward");
          if (rank >= 5) {
             rawDmg = calc.attack * 2;
          } else {
             isHealSkill = true;
          }
        } else {
          appendTerminalLog(`❌ Nenhum lacaio ativo para sacrificar!`, "status");
          isHealSkill = true;
        }
      }
      if (skillObj.effect.type === "summonMinion") {
        let maxMinions = 3;
        heroCombatState.activeMinions = heroCombatState.activeMinions || [];
        
         let numToSummon = skillObj.effect.value;
         for (let i = 0; i < numToSummon; i++) {
            if (heroCombatState.activeMinions.length >= maxMinions) {
              const rndIdx = Math.floor(Math.random() * heroCombatState.activeMinions.length);
              const bonus = rank >= 5 ? 35 : 25;
              heroCombatState.activeMinions[rndIdx].hp += bonus;
              heroCombatState.activeMinions[rndIdx].maxHp += bonus;
              appendTerminalLog(`💀 Os ossos de ${heroCombatState.activeMinions[rndIdx].name} foram reforçados (+${bonus} HP)!`, "reward");
            } else {
              const types = [];
              const book = hero.necromancyBook || {};
              
              if (book.guerreiro !== 2) {
                const g = { id: "guerreiro", name: "Guerreiro Esqueleto", icon: "⚔️", hp: 50, dmgMult: 1.0 };
                if (book.guerreiro === 1) { g.name = "Guerreiro (Ofensivo)"; g.hp = 30; g.dmgMult = 1.5; }
                types.push(g);
              }
              if (book.mago !== 2) {
                const m = { id: "mago", name: "Mago Esqueleto", icon: "🔮", hp: 25, dmgMult: 2.0 };
                if (book.mago === 1) { m.name = "Mago (Sifão)"; m.dmgMult = 1.5; m.siphon = true; }
                types.push(m);
              }
              if (book.guardiao !== 2) {
                const g2 = { id: "guardiao", name: "Guardião de Ossos", icon: "🛡️", hp: 100, dmgMult: 0.5 };
                if (book.guardiao === 1) { g2.name = "Guardião (Colosso)"; g2.hp = 150; }
                types.push(g2);
              }
              
              if (types.length === 0) {
                 types.push({ id: "guerreiro", name: "Esqueleto Frágil", icon: "💀", hp: 10, dmgMult: 0.5 });
              }
              
              let t = Object.assign({}, types[Math.floor(Math.random() * types.length)]);
              if (rank >= 5) {
                 t.hp += 25; // Ossos de Aço
              }
              t.maxHp = t.hp;
              heroCombatState.activeMinions.push(t);
              appendTerminalLog(`💀 A morte ergueu um ${t.name}! [${t.icon}${t.hp}]`, "reward");
            }
         }
        isHealSkill = true; 
      }
      if (skillObj.effect.type === "sacrificeMinion") {
        heroCombatState.activeMinions = heroCombatState.activeMinions || [];
        if (heroCombatState.activeMinions.length > 0) {
          heroCombatState.activeMinions.sort((a, b) => a.hp - b.hp);
          const sac = heroCombatState.activeMinions.shift();
          
          hero.currentMana = Math.min(calc.maxMp, hero.currentMana + 30);
          const healValue = Math.floor(calc.maxHp * 0.2);
          hero.currentHp = Math.min(calc.maxHp, hero.currentHp + healValue);
          appendTerminalLog(`🦴 Sacrifício Macabro! O ${sac.name} (${sac.icon}) foi estilhaçado para curar ${healValue} HP e 30 Mana!`, "reward");
          if (rank >= 5) {
             rawDmg = calc.attack * 2;
          } else {
             isHealSkill = true;
          }
        } else {
          appendTerminalLog(`❌ Nenhum lacaio ativo para sacrificar!`, "status");
          isHealSkill = true;
        }
      }
      if (
        skillObj.effect.type === "heal" ||
        skillObj.effect.type === "heal_self"
      ) {
        let hV = computeSkillHealPower(hero, calc, skillObj, rank);
        
        if (typeof HeroTraits !== "undefined") {
          hV = HeroTraits.getHealMod(hero, hV);
          hV = HeroTraits.getHealReceivedMod(hero, hV); // herói se curando
        }
        
        hV = Math.floor(hV);
        hero.currentHp = Math.min(calc.maxHp, hero.currentHp + hV);
        generateFloatingText(Math.floor(hV), "heal", "hero");
        if (window.JuiceEngine && typeof window.JuiceEngine.playSkillHealFX === "function") {
          window.JuiceEngine.playSkillHealFX("hero");
        }
        appendTerminalLog(
          `✨ [${skillObj.name}] (Rank ${rank}) transmutou feridas restaurando ${Math.floor(hV)} HP!`,
          "reward",
        );
        isHealSkill = true;
      }
      if (
        skillObj.effect.type === "execute" &&
        activeCombatInstance.hp / activeCombatInstance.maxHp <=
          skillObj.effect.threshold
      ) {
        rawDmg = activeCombatInstance.maxHp * 10;
        appendTerminalLog(
          "☠️ FADALIDADE DO EXECUTOR: Abate rápido! O monstro sofreu sangria irreversível.",
          "reward",
        );
      }
    }
    // Efeito Secundário de Fusão Arcana (self-buffs / curas / espinhos herdados)
    if (skillObj.secondaryEffect && skillObj.secondaryEffect.type) {
      const sec = skillObj.secondaryEffect;
      if (sec.type === "buff_def") {
        heroCombatState.defBuff = (heroCombatState.defBuff || 0) + Math.round((Number(sec.value) || 20) * buffMult);
      } else if (sec.type === "buff_atk") {
        const secAtkPct = normalizeAtkBuffBasePercent(sec.value || 18);
        heroCombatState.atkBuff = (heroCombatState.atkBuff || 0) + Math.round(secAtkPct * buffMult);
      } else if (sec.type === "reflectDmg") {
        const secRatio = Number(sec.value) || 0.35;
        const secDur = Number(sec.duration) || 2;
        heroCombatState.statuses = heroCombatState.statuses || [];
        const ex = heroCombatState.statuses.find((s) => s.type === "reflect");
        if (ex) {
          ex.duration = Math.max(ex.duration, secDur);
          ex.ratio = Math.max(ex.ratio || 0, secRatio);
          ex.power = Math.round(ex.ratio * 100);
        } else {
          heroCombatState.statuses.push({ type: "reflect", duration: secDur, power: Math.round(secRatio * 100), ratio: secRatio });
        }
        if (typeof renderHeroStatusBadges === "function") renderHeroStatusBadges();
        if (window.JuiceEngine) window.JuiceEngine.playThornsAuraFX("hero");
      } else if (sec.type === "heal" || sec.type === "regen") {
        const secHeal = Math.max(12, Math.floor(calc.maxHp * (Number(sec.value) || 0.12)));
        hero.currentHp = Math.min(calc.maxHp, hero.currentHp + secHeal);
        generateFloatingText(secHeal, "heal", "hero");
        if (window.JuiceEngine && typeof window.JuiceEngine.playSkillHealFX === "function") {
          window.JuiceEngine.playSkillHealFX("hero");
        }
      }
    }

    if (!isHealSkill) {
      if (skillObj.isFusion && skillObj.incantation) {
        appendTerminalLog(`✦ [${skillObj.name}] "${skillObj.incantation}"`, "reward");
      } else {
        appendTerminalLog(`🔮 O Herói conjurou: ${skillObj.name}...`);
      }
    }
  }
  return { rawDmg, isHealSkill };
}





// Usar consumíveis fora do combate (inventário)







// ================= SAFE ROOM =================
window.restInSafeRoom = function () {
  const h = getActiveHero();
  const c = computeLiveStats();
  h.currentHp = c.maxHp;
  h.currentMana = c.maxMp;
  h.stamina = c.maxStamina;

  // NOVO: Salva este andar como a última fogueira acesa! Se morrer, volta pra cá.
  h.lastBonfireLevel = h.dungeonLevel;

  appendTerminalLog(
    "✨ A Fogueira Encantada do Santuário suturou o tecido necrótico, limpando as impurezas.",
    "reward",
  );

  // EMBOSCADA NA FOGUEIRA (8%)
  if (Math.random() /* nosonar */ < 0.08) {
    if (window.AudioEngine) window.AudioEngine.play("horror_sting");
    appendTerminalLog(
      "🔪 O PESADELO DESPERTA! Um Caçador das Sombras emboscou você enquanto dormia!",
      "combat",
    );
    triggerScreenShake();
    h.inBossRestArea = false;
    initCombatInstance(false);
    activeCombatInstance.name = "Caçador das Sombras [Assassino]";
    activeCombatInstance.atk = Math.floor(activeCombatInstance.atk * 1.5);
    triggerToast("🔥 EMBOSCADA! Defenda-se imediatamente!");
  } else {
    if (window.AudioEngine) {
      window.AudioEngine.play("fire_cast");
      window.AudioEngine.play("heal_skill");
    }
    triggerToast("Cura Espiritual Absoluta Processada.");
  }

  commitStorage();
  renderAllEngines();
};

window.talkToMemoryGuardian = function () {
  const h = getActiveHero();
  if (!h.loreChapters) {
    h.loreChapters = {};
  }

  let completed = 0;
  Object.values(h.loreChapters).forEach((ch) => {
    if (ch.completed) {
      completed++;
    }
  });

  if (completed === 0) {
    appendTerminalLog(
      "🗣️ O Guardião das Memórias: 'Sua mente ainda está vazia. O abismo devora os ignorantes. Encontre as páginas perdidas.'",
      "normal",
    );
  } else if (completed < 4) {
    appendTerminalLog(
      `🗣️ O Guardião das Memórias: 'Vejo que você já domou ${completed} capítulo(s) do caos. A verdade fragmenta a alma, mas o aço forjado na dor não quebra.'`,
      "reward",
    );
  } else {
    appendTerminalLog(
      "🗣️ O Guardião das Memórias: 'Você leu todos os capítulos do Santuário. A profecia final aguarda a sua leitura na Cronologia. O sacrifício será recompensado.'",
      "reward",
    );
  }
  if (window.AudioEngine) window.AudioEngine.play("mystery_chime");
  triggerToast("O Guardião observa seus passos.");
  commitStorage();
  renderAllEngines();
};

window.leaveSafeRoom = function () {
  const h = getActiveHero();
  h.inBossRestArea = false;
  h.dungeonLevel++;
  h.campBonfireLockedUntilNextFloor = false;
  if (!h.maxDungeonLevel) {
    h.maxDungeonLevel = h.dungeonLevel;
  }
  if (h.dungeonLevel > h.maxDungeonLevel) {
    h.maxDungeonLevel = h.dungeonLevel;
  }

  h.floorExploration = 0;
  h.floorCleared = false;
  h.floorProgress = 0;

  if (window.AudioEngine) window.AudioEngine.play("iron_gate");
  appendTerminalLog(
    "A pesada porta de ferro negro caiu bloqueando o retorno. Fumaça paira e você entra na zona perigosa escura do próximo andar profundo das criptas.",
    "system",
  );
  commitStorage();
  renderAllEngines();
};

window.fastTravelTo = function (targetLevel) {
  const h = getActiveHero();
  if (!h.maxDungeonLevel) {
    h.maxDungeonLevel = h.dungeonLevel;
  }
  if (targetLevel > h.maxDungeonLevel) {
    if (window.AudioEngine) window.AudioEngine.play("ui_error");
    return triggerToast(
      "Bioma bloqueado! Avance mais andares para liberar esta viagem.",
    );
  }
  h.dungeonLevel = targetLevel;
  if (window.AudioEngine) window.AudioEngine.play("door_open");
  appendTerminalLog(
    "✨ As névoas se dissiparam e a caravana das sombras te deixou em um novo bioma conhecido.",
    "system",
  );
  closeFastTravelModal();
  commitStorage();
  renderAllEngines();
};

window.openFastTravelModal = function () {
  const h = getActiveHero();
  if (!h) {
    return;
  }
  const maxLevel = h.maxDungeonLevel || h.dungeonLevel;

  const listContainer = document.getElementById("fast-travel-list");
  listContainer.innerHTML = "";

  BIOMES.forEach((biome, index) => {
    const targetLevel = index * 5 + 1;
    const isUnlocked = maxLevel >= targetLevel;

    const btn = document.createElement("button");
    btn.className = isUnlocked ? "btn btn-secondary" : "btn";
    btn.style.textAlign = "left";
    btn.style.padding = "12px";
    btn.style.fontSize = "1rem";
    btn.style.display = "flex";
    btn.style.justifyContent = "space-between";

    if (isUnlocked) {
      btn.innerHTML = `<span style="color:${biome.color};">${biome.name} (Nível ${targetLevel})</span> <span style="color:#10b981;">✔ Desbloqueado</span>`;
      btn.onclick = () => fastTravelTo(targetLevel);
    } else {
      btn.style.opacity = "0.5";
      btn.style.cursor = "not-allowed";
      btn.innerHTML = `<span style="color:#6b7280;">Desconhecido (Nível ${targetLevel})</span> <span style="color:#ef4444;">🔒 Bloqueado</span>`;
    }
    listContainer.appendChild(btn);
  });

  if (window.AudioEngine) window.AudioEngine.play("ui_modal");
  document.getElementById(MV_ID_FAST_TRAVEL).style.display = "flex";
};

window.closeFastTravelModal = function () {
  document.getElementById(MV_ID_FAST_TRAVEL).style.display = "none";
};

// getCurrentBiome definido anteriormente — duplicata removida

// BOOT THE ENGINE CORE
if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", () => {
    initializeEngine();
  });
} else {
  initializeEngine();
}

window.allocateAttributePoint = function (attr) {
  const hero = getActiveHero();
  if (!hero) {
    return;
  }

  if (hero.statPoints > 0) {
    hero.attributes[attr]++;
    hero.statPoints--;
    if (window.AudioEngine) window.AudioEngine.play("reward");
    commitStorage();
    renderAllEngines();
    triggerToast(
      `✨ O atributo <strong style="text-transform:uppercase;">${attr}</strong> foi aprimorado!`,
    );
  } else {
    if (window.AudioEngine) window.AudioEngine.play("ui_error");
    triggerToast("Você não possui Pontos Livres de atributo.");
  }
};

// ====================== MERCADO GLOBAL ======================
var globalMarketItems = [];

function generateGlobalMarket() {
  globalMarketItems = [];
  const hero = getActiveHero();
  const floor = Math.max(1, hero ? hero.dungeonLevel : 1);
  const slotKeys = Object.keys(FORGE_SLOT_META);
  const adjectives = ["de Ébano", "Celestial", "Abissal", "Primal", "Arcano", "Sanguíneo", "Eterno", "Voraz"];

  const itemCount = 6;
  for (let i = 0; i < itemCount; i++) {
    let rarity =
      typeof window.rollRarityForFloor === "function"
        ? window.rollRarityForFloor(floor, i === 0, false)
        : "Comum";
    if (rarity === "Mitico") rarity = "Lendario";

    const cType = slotKeys[Math.floor(Math.random() * slotKeys.length)];
    const meta = FORGE_SLOT_META[cType];
    const noun = meta.nouns[Math.floor(Math.random() * meta.nouns.length)];
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];

    const multMap = { Normal: 1.0, Comum: 1.0, Incomum: 1.2, Magico: 1.2, Raro: 1.45, Epico: 1.75, Lendario: 2.2 };
    const variance = 0.9 + Math.random() * 0.2;
    const basePower = Math.floor(floor * 4.5 + 8);
    const power = Math.max(5, Math.floor(basePower * (multMap[rarity] || 1) * variance));

    let damage = 0;
    let defense = 0;
    let hpBonus = 0;
    let mpBonus = 0;
    if (cType === "arma") damage = power;
    else if (cType === "anel") {
      damage = Math.max(3, Math.floor(power * 0.22));
    } else if (cType === "colar") {
      defense = Math.max(3, Math.floor(power * 0.22));
      hpBonus = Math.max(8, Math.floor(power * 0.85));
      mpBonus = Math.max(5, Math.floor(power * 0.45));
    } else {
      defense = Math.floor(power * 1.12);
    }

    let intrinsic = null;
    let bonusPassives = undefined;
    const marketCountMap = { Normal: 0, Comum: 0, Magico: 1, Incomum: 1, Raro: 2, Epico: 3, Lendario: 4 };
    const mCount = marketCountMap[rarity] || 0;
    if (mCount > 0 && typeof window.pickItemPassives === "function") {
      const rolled = window.pickItemPassives(cType, mCount, Math.max(0.95, (multMap[rarity] || 1) * 0.72), "balanced");
      if (rolled.length > 0) {
        intrinsic = rolled[0];
        if (rolled.length > 1) bonusPassives = rolled.slice(1);
      }
    } else if (rarity !== "Normal" && typeof ITEM_PASSIVES_POOL !== "undefined" && ITEM_PASSIVES_POOL.length > 0) {
      intrinsic = structuredClone(
        ITEM_PASSIVES_POOL[Math.floor(Math.random() * ITEM_PASSIVES_POOL.length)],
      );
    }

    const tierFee = { Normal: 40, Magico: 85, Raro: 150, Epico: 260, Lendario: 460 };
    const price = Math.floor(power * 3.8 + (tierFee[rarity] || 40));

    globalMarketItems.push({
      id: "market_" + Date.now() + "_" + i,
      name: `${noun} ${adj}`,
      type: cType,
      rarity,
      damage,
      defense,
      hpBonus: hpBonus || undefined,
      mpBonus: mpBonus || undefined,
      power,
      price,
      intrinsic,
      bonusPassives,
      desc: `Relíquia contrabandeada do Andar ${floor}.`,
    });
  }
}

function getEquippedComparisonDelta(hero, marketItem) {
  const eq = (hero && hero.equipment) || {};
  const cmpKey = _getCompareSlotKey(hero, marketItem.type);
  const current = eq[cmpKey];
  const newVal = _getItemScore(marketItem);
  if (!current) return { cls: "delta-up", text: `✦ Slot Vazio (+${newVal})` };
  const curVal = _getItemScore(current);
  const diff = newVal - curVal;
  if (diff > 0) return { cls: "delta-up", text: `▲ +${diff} vs Equipado` };
  if (diff < 0) return { cls: "delta-down", text: `▼ ${diff} vs Equipado` };
  return { cls: "delta-eq", text: `= Igual ao Equipado` };
}

function renderGlobalMarket() {
  const hero = getActiveHero();
  const container = document.getElementById("global-market-grid");
  if (!container || !hero) return;

  if (globalMarketItems.length === 0) {
    generateGlobalMarket();
  }

  // Atualiza contadores e preços dinâmicos de poções na barra de suprimentos
  const hpQty = countHeroConsumables(hero, (i) => i.type === "consumivel_hp" || i.type === "consumivel");
  const mpQty = countHeroConsumables(hero, (i) => i.type === "consumivel_mp");
  const hpLbl = document.getElementById("bazaar-hp-stock");
  const mpLbl = document.getElementById("bazaar-mp-stock");
  if (hpLbl) hpLbl.textContent = `Na mochila: ${hpQty}`;
  if (mpLbl) mpLbl.textContent = `Na mochila: ${mpQty}`;

  const supplyPricing = getBazaarSupplyPricing(hero);
  const hpBtn = document.getElementById("bazaar-buy-hp-btn");
  const mpBtn = document.getElementById("bazaar-buy-mp-btn");
  const packBtn = document.getElementById("bazaar-buy-pack-btn");
  const packSub = document.getElementById("bazaar-pack-sub");
  if (hpBtn) hpBtn.textContent = `${supplyPricing.hpPrice} PO`;
  if (mpBtn) mpBtn.textContent = `${supplyPricing.mpPrice} PO`;
  if (packBtn && packSub) {
    const pq = supplyPricing.packQuota;
    if (pq.locked) {
      packSub.textContent = `Reabastece em ${pq.cyclesRemaining} ciclo(s) Dia/Noite`;
      packBtn.textContent = `Recarga (${pq.cyclesRemaining}c)`;
      packBtn.disabled = true;
    } else {
      packSub.textContent = `Cota: ${pq.remaining}/${pq.maxPurchases} (sobe +50%/compra · 3 ciclos)`;
      packBtn.textContent = `${pq.price} PO`;
      packBtn.disabled = (hero.gold || 0) < pq.price;
    }
  }

  container.innerHTML = globalMarketItems
    .map((item) => {
      const col = getRarityColor(item.rarity);
      const delta = getEquippedComparisonDelta(hero, item);
      const statLine =
        item.damage > 0 && item.defense > 0
          ? `Dano +${item.damage} • Def +${item.defense}`
          : item.damage > 0
            ? `Dano: +${item.damage}`
            : `Defesa: +${item.defense}`;
      const canBuy = (hero.gold || 0) >= item.price;

      return `
        <div class="bazaar-item-card" style="--item-col:${col};">
          <div style="display:flex;align-items:center;gap:12px;">
            <div class="anvil-preview-socket" style="width:56px;height:56px;--preview-col:${col};">
              ${_buildForgeSocketInnerHtml(item, getForgeSlotIcon(item.type), 26)}
            </div>
            <div style="flex:1;min-width:0;">
              <strong style="color:${col};font-family:'Cinzel',serif;font-size:0.88rem;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.name}</strong>
              <span style="font-size:0.68rem;color:#a89f91;text-transform:uppercase;">${FORGE_SLOT_META[item.type]?.label || item.type} • ${item.rarity}</span>
            </div>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <strong style="font-family:'Cinzel',serif;font-size:0.84rem;color:#fef3c7;">${statLine}</strong>
            <span class="bazaar-delta-pill ${delta.cls}">${delta.text}</span>
          </div>

          ${item.intrinsic ? `<div style="font-size:0.74rem;color:#6ee7b7;">✦ ${item.intrinsic.label}</div>` : `<div style="font-size:0.72rem;color:#78716c;font-style:italic;">Sem passiva mística</div>`}
          ${Array.isArray(item.bonusPassives) && item.bonusPassives.length > 0 ? item.bonusPassives.map((bp) => `<div style="font-size:0.7rem;color:#d8b4fe;">✦ ${bp.label}</div>`).join("") : ""}

          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:8px;border-top:1px solid rgba(180,120,45,0.2);">
            <strong style="font-family:'Cinzel',serif;font-size:1rem;color:#fde68a;">${item.price.toLocaleString("pt-BR")} PO</strong>
            <button class="bazaar-buy-sm" ${canBuy ? "" : "disabled"} onclick="buyMarketItem('${item.id}')">Comprar</button>
          </div>
        </div>
      `;
    })
    .join("");

  const refreshBtn = document.getElementById("bazaar-refresh-btn");
  if (refreshBtn) {
    const rCost = getBazaarRefreshCost(hero);
    refreshBtn.textContent = `⟳ Renovar Ofertas (${rCost.toLocaleString("pt-BR")} PO)`;
    refreshBtn.disabled = (hero.gold || 0) < rCost;
  }

  renderSmugglerGambling(hero);
  renderBlackMarketTreasures(hero);
}

function getBazaarRefreshCost(hero) {
  const curCycle = typeof getHeroDayCycleCount === "function" ? getHeroDayCycleCount(hero) : 0;
  if (!hero._bazaarRefreshState || hero._bazaarRefreshState.cycle !== curCycle) {
    return 500;
  }
  const n = Math.max(0, Number(hero._bazaarRefreshState.count) || 0);
  return Math.min(8000, Math.round((500 * Math.pow(2.1, n)) / 50) * 50);
}

// ====================== ROLETA DO CONTRABANDISTA (ESTILO GHEED / KADALA) ======================
function getSmugglerGambleCost(hero, slotKey) {
  const floor = Math.max(1, Number(hero && hero.dungeonLevel) || 1);
  const base = 1100 + floor * 180;
  const mult = slotKey === "anel" || slotKey === "colar" ? 1.3 : slotKey === "arma" ? 1.15 : 1.0;
  return Math.round((base * mult) / 50) * 50;
}

window.gambleMysteryGear = function (slotKey) {
  const hero = getActiveHero();
  if (!hero || !FORGE_SLOT_META[slotKey]) return;
  const cost = getSmugglerGambleCost(hero, slotKey);
  if ((hero.gold || 0) < cost) {
    return triggerToast(`Ouro insuficiente! Esta aposta custa ${cost.toLocaleString("pt-BR")} PO.`);
  }
  hero.gold -= cost;

  const roll = Math.random() * 100;
  const rarity =
    roll < 0.8 ? "Mitico" : roll < 5.3 ? "Lendario" : roll < 20.3 ? "Epico" : roll < 60.3 ? "Raro" : "Magico";

  const floor = Math.max(1, Number(hero.dungeonLevel) || 1);
  const meta = FORGE_SLOT_META[slotKey];
  const adjectives = ["do Contrabandista", "Oculto(a)", "Proibido(a)", "Abissal", "Celestial", "Sanguinário(a)", "do Eclipse"];
  const noun = meta.nouns[Math.floor(Math.random() * meta.nouns.length)];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];

  const multMap = { Magico: 1.25, Raro: 1.5, Epico: 1.85, Lendario: 2.3, Mitico: 2.95 };
  const pCountMap = { Magico: 1, Raro: 2, Epico: 3, Lendario: 4, Mitico: 4 };
  const basePower = Math.floor(floor * 4.8 + 10);
  const finalPower = Math.max(8, Math.floor(basePower * (multMap[rarity] || 1.25) * (0.94 + Math.random() * 0.16)));

  const item = {
    id: "gamble_" + Date.now() + "_" + Math.floor(Math.random() * 999),
    name: `${noun} ${adj}`,
    type: slotKey,
    rarity,
    power: finalPower,
    damage: slotKey === "arma" ? finalPower : slotKey === "anel" ? Math.max(4, Math.floor(finalPower * 0.22)) : 0,
    defense:
      slotKey === "arma" || slotKey === "anel"
        ? 0
        : slotKey === "colar"
          ? Math.max(4, Math.floor(finalPower * 0.22))
          : Math.floor(finalPower * 1.12),
    hpBonus: slotKey === "colar" ? Math.max(10, Math.floor(finalPower * 0.85)) : undefined,
    mpBonus: slotKey === "colar" ? Math.max(6, Math.floor(finalPower * 0.45)) : undefined,
    durability: 75 + floor * 2,
    maxDurability: 75 + floor * 2,
    temperLevel: 0,
    desc: `Relíquia misteriosa obtida na Roleta do Contrabandista (Andar ${floor}).`,
  };
  if (typeof window.resolveEquipmentArtIcon === "function") {
    const ic = window.resolveEquipmentArtIcon(item);
    if (ic) item.icon = ic;
  }
  if (typeof window.pickItemPassives === "function") {
    const rolledPass = window.pickItemPassives(slotKey, pCountMap[rarity] || 1, Math.max(0.95, (multMap[rarity] || 1.2) * 0.72), "balanced");
    if (rolledPass.length > 0) {
      item.intrinsic = rolledPass[0];
      if (rolledPass.length > 1) item.bonusPassives = rolledPass.slice(1);
    }
  }

  hero.inventory.push(item);
  lastGambledItemId = item.id;
  const isJackpot = rarity === "Lendario" || rarity === "Mitico" || rarity === "Epico";
  if (window.AudioEngine) {
    window.AudioEngine.play("coins");
    if (isJackpot) window.AudioEngine.play("gem_collect", { volume: 0.85 });
  }
  triggerScreenShake(isJackpot ? "medium" : "micro");
  commitStorage();
  renderAllEngines();
  triggerToast(`🎲 Roleta revelou [${rarity}]: <strong>${item.name}</strong>!`);
};

window.equipLastGambledItem = function () {
  const hero = getActiveHero();
  if (!hero || !lastGambledItemId) return;
  const idx = hero.inventory.findIndex((i) => i.id === lastGambledItemId);
  if (idx === -1) return triggerToast("Peça já equipada ou movida.");
  equipItemFromInventory(idx);
  lastGambledItemId = null;
  renderForgeAndMarket();
};

function renderSmugglerGambling(hero) {
  const mesh = document.getElementById("bazaar-gamble-mesh");
  if (!mesh || !hero) return;
  const slotBtns = Object.entries(FORGE_SLOT_META)
    .map(([key, meta]) => {
      const cost = getSmugglerGambleCost(hero, key);
      const ok = (hero.gold || 0) >= cost;
      return `
        <button class="gamble-slot-btn" ${ok ? "" : "disabled"} onclick="window.gambleMysteryGear('${key}')">
          <span class="anvil-slot-svg" style="--slot-svg: url('${meta.icon}')"></span>
          <span class="gamble-slot-name">${meta.label} Misterioso</span>
          <strong class="gamble-slot-price">${cost.toLocaleString("pt-BR")} PO</strong>
        </button>
      `;
    })
    .join("");

  const lastIt = lastGambledItemId ? (hero.inventory || []).find((i) => i.id === lastGambledItemId) : null;
  const lastHtml = lastIt
    ? `<div class="anvil-last-forged" style="margin-top:12px;">
        <div>
          <div style="font-size:0.64rem;text-transform:uppercase;color:#fde68a;letter-spacing:0.8px;">Último Prêmio da Roleta • ${lastIt.rarity}</div>
          <strong style="color:${getRarityColor(lastIt.rarity)};font-family:'Cinzel',serif;font-size:0.88rem;">${lastIt.name}</strong>
          <div style="font-size:0.72rem;color:#c7bfb2;">${lastIt.damage > 0 ? `Dano +${lastIt.damage}` : `Defesa +${lastIt.defense}`} ${lastIt.intrinsic ? `· ✦ ${lastIt.intrinsic.label}` : ""}</div>
        </div>
        <button class="bazaar-buy-sm" onclick="window.equipLastGambledItem()">Equipar Agora</button>
      </div>`
    : "";

  mesh.innerHTML = `
    <div style="font-size:0.72rem;color:#a89f91;margin-bottom:10px;">
      Chances: <span style="color:#4ade80;">Mágico 40%</span> · <span style="color:#60a5fa;">Raro 40%</span> · <span style="color:#c084fc;">Épico 15%</span> · <span style="color:#fb923c;">Lendário 4,5%</span> · <span style="color:#f43f5e;">Mítico 0,8%</span>
    </div>
    <div class="gamble-slots-grid">${slotBtns}</div>
    ${lastHtml}
  `;
}

// ====================== TESOUROS DO MERCADO NEGRO (ALTO VALOR ENDGAME) ======================
const BLACK_MARKET_CATALOG = [
  {
    id: "bm_relic_azrael",
    kind: "relic",
    name: "Ampulheta de Azrael",
    price: 14000,
    tag: "RELÍQUIA PERMANENTE",
    color: "#38bdf8",
    desc: "+15% Velocidade ATB e +25 Estamina Máxima permanentes enquanto no Baú.",
    relicBonus: { passives: { atbSpeed: 0.15, maxStaminaBonus: 25 } },
  },
  {
    id: "bm_relic_chalice",
    kind: "relic",
    name: "Cálice do Alquimista Louco",
    price: 18000,
    tag: "RELÍQUIA PERMANENTE",
    color: "#4ade80",
    desc: "+1 Carga de Poção por combate (3/3) e +15% eficácia em Curas & Poções.",
    relicBonus: { extraPotionSlots: 1, passives: { healBonus: 0.15 } },
  },
  {
    id: "bm_relic_hammer",
    kind: "relic",
    name: "Martelo Quebra-Tronos",
    price: 24000,
    tag: "RELÍQUIA PERMANENTE",
    color: "#fb923c",
    desc: "+25% Dano de Postura e +12% Dano contra Elites e Chefes permanentes.",
    relicBonus: { passives: { staggerBonus: 0.25, bossDmg: 0.12 } },
  },
  {
    id: "bm_relic_crown",
    kind: "relic",
    name: "Coroa do Primeiro Nephalem",
    price: 35000,
    tag: "RELÍQUIA SUPREMA",
    color: "#f43f5e",
    desc: "+10% HP Máx, +10% ATK, +10% DEF e +8% Chance Crítica permanentes.",
    relicBonus: { passives: { hpMult: 0.1, atkMult: 0.1, defMult: 0.1, critChance: 0.08 } },
  },
  {
    id: "bm_temper_seal",
    kind: "seal",
    name: "Selo de Têmpera Mestre",
    price: 6000,
    tag: "CONSUMÍVEL DE FORJA",
    color: "#fde68a",
    desc: "Usado na estação de Têmpera para saltar +2 níveis de uma só vez.",
  },
  {
    id: "bm_respec_scroll",
    kind: "respec",
    name: "Pergaminho do Esquecimento",
    price: 4500,
    tag: "SERVIÇO DE RESPEC",
    color: "#c084fc",
    desc: "Zera seus pontos distribuídos acima do base (10) e devolve tudo como Pontos Livres.",
  },
  {
    id: "bm_skill_tome",
    kind: "tome",
    name: "Tomo do Conhecimento Proibido",
    price: 8000,
    maxBuys: 4,
    priceSteps: [8000, 16000, 28000, 45000],
    tag: "PROGRESSÃO RARA",
    color: "#fbbf24",
    desc: "Concede +1 Ponto de Habilidade imediato (limite de 4 tomos por herói).",
  },
];

window.buyBlackMarketItem = function (itemId) {
  const hero = getActiveHero();
  if (!hero) return;
  const def = BLACK_MARKET_CATALOG.find((x) => x.id === itemId);
  if (!def) return;

  if (def.kind === "relic") {
    const owned = (hero.inventory || []).some((i) => i && i.id === def.id);
    if (owned) return triggerToast("Você já possui esta Relíquia Permanente no seu Baú!");
    if ((hero.gold || 0) < def.price) return triggerToast(`Ouro insuficiente (${def.price.toLocaleString("pt-BR")} PO)!`);
    hero.gold -= def.price;
    hero.inventory.push({
      id: def.id,
      name: def.name,
      type: "relic",
      rarity: "Mitico",
      desc: def.desc,
      relicBonus: structuredClone(def.relicBonus),
    });
    if (window.AudioEngine) window.AudioEngine.play("gem_collect");
    triggerScreenShake("medium");
    commitStorage();
    renderAllEngines();
    return triggerToast(`👑 Relíquia Permanente adquirida: <strong>${def.name}</strong> (ativa no Baú)!`);
  }

  if (def.kind === "seal") {
    if ((hero.gold || 0) < def.price) return triggerToast(`Ouro insuficiente (${def.price.toLocaleString("pt-BR")} PO)!`);
    hero.gold -= def.price;
    addConsumableToInventory(
      hero,
      {
        id: "temper_seal_stack",
        name: "Selo de Têmpera Mestre",
        type: "temper_seal",
        rarity: "Lendario",
        desc: def.desc,
      },
      1,
    );
    if (window.AudioEngine) window.AudioEngine.play("coins");
    commitStorage();
    renderAllEngines();
    return triggerToast(`✦ Selo de Têmpera Mestre adicionado à mochila! Use na aba Têmpera & Ocultista.`);
  }

  if (def.kind === "respec") {
    if ((hero.gold || 0) < def.price) return triggerToast(`Ouro insuficiente (${def.price.toLocaleString("pt-BR")} PO)!`);
    const attrs = hero.attributes || {};
    let refunded = 0;
    ["forca", "constituicao", "agilidade", "inteligencia", "sabedoria"].forEach((k) => {
      const cur = Number(attrs[k]) || 10;
      if (cur > 10) {
        refunded += cur - 10;
      }
    });
    if (refunded <= 0) return triggerToast("Seus atributos já estão no valor base (10). Nada a redefinir.");
    if (!confirm(`Redefinir atributos por ${def.price.toLocaleString("pt-BR")} PO?\n\nVocê receberá ${refunded} Pontos Livres de volta para redistribuir.`)) {
      return;
    }
    hero.gold -= def.price;
    ["forca", "constituicao", "agilidade", "inteligencia", "sabedoria"].forEach((k) => {
      if ((Number(attrs[k]) || 10) > 10) attrs[k] = 10;
    });
    hero.statPoints = (hero.statPoints || 0) + refunded;
    if (window.AudioEngine) window.AudioEngine.play("fusion_burst");
    commitStorage();
    renderAllEngines();
    return triggerToast(`✦ Atributos redefinidos! +${refunded} Pontos Livres devolvidos na ficha do Herói.`);
  }

  if (def.kind === "tome") {
    const bought = Number(hero.blackMarketTomesBought) || 0;
    if (bought >= (def.maxBuys || 4)) return triggerToast("Você já absorveu todos os 4 Tomos Proibidos!");
    const price = (def.priceSteps && def.priceSteps[bought]) || 45000;
    if ((hero.gold || 0) < price) return triggerToast(`Ouro insuficiente (${price.toLocaleString("pt-BR")} PO)!`);
    hero.gold -= price;
    hero.blackMarketTomesBought = bought + 1;
    hero.skillPoints = (hero.skillPoints || 0) + 1;
    if (window.AudioEngine) window.AudioEngine.play("reward");
    triggerScreenShake("light");
    commitStorage();
    renderAllEngines();
    return triggerToast(`📘 Tomo absorvido! +1 Ponto de Habilidade concedido (${hero.blackMarketTomesBought}/${def.maxBuys}).`);
  }
};

function renderBlackMarketTreasures(hero) {
  const mesh = document.getElementById("bazaar-blackmarket-mesh");
  if (!mesh || !hero) return;
  mesh.innerHTML = BLACK_MARKET_CATALOG.map((def) => {
    let price = def.price;
    let statusNote = "";
    let soldOut = false;

    if (def.kind === "relic") {
      soldOut = (hero.inventory || []).some((i) => i && i.id === def.id);
      statusNote = soldOut ? "✓ Ativa no seu Baú" : "Única · Permanente";
    } else if (def.kind === "tome") {
      const bought = Number(hero.blackMarketTomesBought) || 0;
      soldOut = bought >= def.maxBuys;
      price = soldOut ? def.priceSteps[def.maxBuys - 1] : def.priceSteps[bought];
      statusNote = soldOut ? `Esgotado (${bought}/${def.maxBuys})` : `Comprados: ${bought}/${def.maxBuys}`;
    } else if (def.kind === "seal") {
      const qty = (hero.inventory || [])
        .filter((i) => i && i.type === "temper_seal")
        .reduce((a, x) => a + Math.max(1, Number(x.qty) || 1), 0);
      statusNote = `Na mochila: ${qty}`;
    } else {
      statusNote = "Uso imediato";
    }

    const canBuy = !soldOut && (hero.gold || 0) >= price;
    return `
      <div class="bazaar-luxury-item" style="--lux-col:${def.color};">
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
            <span class="lux-tag">${def.tag}</span>
            <span style="font-size:0.68rem;color:#a89f91;">${statusNote}</span>
          </div>
          <strong style="color:${def.color};font-family:'Cinzel',serif;font-size:0.9rem;display:block;margin-bottom:4px;">${def.name}</strong>
          <div style="font-size:0.74rem;color:#d6d0c4;line-height:1.4;">${def.desc}</div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:10px;margin-top:10px;border-top:1px solid rgba(251,191,36,0.18);">
          <strong style="font-family:'Cinzel',serif;font-size:0.98rem;color:#fde68a;">${soldOut ? "ADQUIRIDO" : `${price.toLocaleString("pt-BR")} PO`}</strong>
          <button class="bazaar-buy-sm" ${canBuy ? "" : "disabled"} onclick="window.buyBlackMarketItem('${def.id}')">
            ${soldOut ? "Concluído" : "Adquirir"}
          </button>
        </div>
      </div>
    `;
  }).join("");
}

window.buyMarketItem = function (itemId) {
  const hero = getActiveHero();
  const idx = globalMarketItems.findIndex((i) => i.id === itemId);
  if (idx === -1 || !hero) return;
  const item = globalMarketItems[idx];

  if (hero.gold < item.price) {
    return triggerToast("Você não tem ouro suficiente para comprar esta relíquia.");
  }

  hero.gold -= item.price;
  hero.inventory.push({
    id: item.id,
    name: item.name,
    type: item.type,
    rarity: item.rarity,
    damage: item.damage || 0,
    defense: item.defense || 0,
    hpBonus: item.hpBonus || undefined,
    mpBonus: item.mpBonus || undefined,
    power: item.power || item.damage || item.defense || 15,
    temperLevel: 0,
    intrinsic: item.intrinsic,
    bonusPassives: item.bonusPassives,
    icon: item.icon,
    desc: item.desc || "Item adquirido no Bazar das Sombras.",
    durability: 55 + Math.floor((hero.level || 1) * 2),
    maxDurability: 55 + Math.floor((hero.level || 1) * 2),
  });
  globalMarketItems.splice(idx, 1);

  if (window.AudioEngine) window.AudioEngine.play("coins");
  triggerToast(`Compra realizada: ${item.name} adicionado ao Arsenal!`);
  commitStorage();
  renderAllEngines();
};

window.refreshGlobalMarket = function () {
  const hero = getActiveHero();
  if (!hero) return;
  const cost = getBazaarRefreshCost(hero);
  if ((hero.gold || 0) < cost) {
    return triggerToast(`Você precisa de ${cost.toLocaleString("pt-BR")} PO para renovar as ofertas do Bazar!`);
  }
  const curCycle = typeof getHeroDayCycleCount === "function" ? getHeroDayCycleCount(hero) : 0;
  if (!hero._bazaarRefreshState || hero._bazaarRefreshState.cycle !== curCycle) {
    hero._bazaarRefreshState = { cycle: curCycle, count: 0 };
  }
  hero.gold -= cost;
  hero._bazaarRefreshState.count++;
  generateGlobalMarket();
  if (window.AudioEngine) window.AudioEngine.play("coins");
  commitStorage();
  renderAllEngines();
  triggerToast(`O Bazar das Sombras revelou 6 novas relíquias (-${cost.toLocaleString("pt-BR")} PO)!`);
};

// Atualizar renderForgeAndMarket (Orquestrador unificado da Oficina)
function renderForgeAndMarket() {
  const hero = getActiveHero();
  if (!hero) return;

  const goldEl = document.getElementById("forge-gold-display");
  if (goldEl) goldEl.textContent = `${Math.floor(hero.gold || 0).toLocaleString("pt-BR")} PO`;

  const trashBtn = document.getElementById("btn-forge-sell-trash");
  if (trashBtn) {
    const trash = getHeroTrashItems(hero);
    trashBtn.textContent =
      trash.length > 0 ? `Vender Sucata (${trash.length} • +${trash.length * 25} PO)` : "Sem Sucata";
  }

  renderAnvilStation();
  renderTemperStation();
  renderRunesStation();
  renderGlobalMarket();
  renderCubeStation();
  if (typeof renderSocketInventory === "function") {
    try { renderSocketInventory(); } catch (e) { /* opcional */ }
  }
  if (typeof renderRepairMesh === "function") {
    try { renderRepairMesh(); } catch (e) { /* opcional */ }
  }
}

// =========================================================================
//  SISTEMA DE EVENTOS NARRATIVOS NA MASMORRA
// =========================================================================
const DUNGEON_EVENTS = [
  // === EVENTOS UNIVERSAIS (qualquer bioma) ===
  {
    icon: "🕯️",
    title: "Altar Esquecido",
    desc: "Uma fogueira crepita num recanto escondido. Um altar de pedra emana calor reconfortante. Runas antigas brilham.",
    choices: [
      {
        text: "🙏 Rezar no altar",
        action: (h) => {
          const heal = Math.floor(h.attributes.sabedoria * 4);
          h.currentHp = Math.min(h.currentHp + heal, computeLiveStats().maxHp);
          return `Uma luz dourada te envolveu. +${heal} HP restaurados.`;
        },
        color: "#a7f3d0",
      },
      {
        text: "💰 Saquear as oferendas",
        action: (h) => {
          const g = 30 + Math.floor(Math.random() /* nosonar */ * 80);
          h.gold += g;
          return `Você encontrou ${g} PO entre as oferendas. Os deuses não parecem satisfeitos...`;
        },
        color: "#fbbf24",
      },
      {
        text: "👁️ Examinar as runas",
        action: (h) => {
          h.xp += 25;
          return `As runas revelam segredos antigos. +25 XP de conhecimento arcano.`;
        },
        color: "#93c5fd",
      },
    ],
  },
  {
    icon: "🧙",
    title: "Mercador Errante",
    desc: 'Um velho encapuzado aparece das sombras. "Tenho raridades, Nephalem... por um preço." Sua mochila transborda.',
    choices: [
      {
        text: "💊 Comprar Elixir de Vida (30 PO)",
        action: (h) => {
          if (h.gold < 30) {
            return "Não tem ouro suficiente!";
          }
          h.gold -= 30;
          h.inventory.push({
            id: "pot_event",
            name: "Elixir de Vida",
            type: "consumivel_hp",
            power: 200,
            rarity: "Magico",
            desc: "Elixir comprado de um errante.",
          });
          return `Um frasco brilhante foi adicionado ao seu inventário.`;
        },
        color: "#a7f3d0",
      },
      {
        text: "🔮 Comprar Essência Menor (50 PO)",
        action: (h) => {
          if (h.gold < 50) {
            return "Não tem ouro suficiente!";
          }
          h.gold -= 50;
          h.materials.essencia_menor = (h.materials.essencia_menor || 0) + 2;
          return `+2 Essência Menor adicionadas à arca.`;
        },
        color: "#c084fc",
      },
      {
        text: "🚶 Ignorar e seguir",
        action: () =>
          `O mercador desaparece nas sombras como se nunca estivesse ali.`,
        color: "#6b7280",
      },
    ],
  },
  {
    icon: "⚠️",
    title: "Armadilha Arcana",
    desc: "O chão brilha com glifos. Antes que você possa reagir, uma armadilha mágica se ativa! Teste de agilidade!",
    choices: [
      {
        text: "🏃 Tentar esquivar (AGI)",
        action: (h) => {
          const roll =
            Math.floor(Math.random() /* nosonar */ * 20) +
            1 +
            Math.floor(h.attributes.agilidade / 3);
          if (roll >= 14) {
            return `Reflexos felinos! Você desvia no último instante. Ileso.`;
          }
          const dmg = 15 + Math.floor(Math.random() /* nosonar */ * 20);
          h.currentHp = Math.max(1, h.currentHp - dmg);
          return `Muito lento! Os glifos explodem. -${dmg} HP.`;
        },
        color: "#fcd34d",
      },
      {
        text: "🛡️ Resistir com força (CON)",
        action: (h) => {
          const roll =
            Math.floor(Math.random() /* nosonar */ * 20) +
            1 +
            Math.floor(h.attributes.constituicao / 3);
          if (roll >= 12) {
            return `Seu corpo aguentou o impacto! Apenas arranhões.`;
          }
          const dmg = 20 + Math.floor(Math.random() /* nosonar */ * 15);
          h.currentHp = Math.max(1, h.currentHp - dmg);
          return `A energia atravessa sua defesa. -${dmg} HP.`;
        },
        color: "#fca5a5",
      },
    ],
  },
  {
    icon: "📜",
    title: "Inscrição na Parede",
    desc: '"Aquele que avança sem olhar para trás encontrará o que buscava... ou a morte." As palavras pulsam.',
    choices: [
      {
        text: "📖 Estudar a inscrição",
        action: (h) => {
          h.xp += 40;
          return `Conhecimento ancestral flui para você. +40 XP.`;
        },
        color: "#93c5fd",
      },
      {
        text: "✋ Tocar nas palavras",
        action: (h) => {
          const r = Math.random(); /* nosonar */
          if (r < 0.5) {
            const g = 60 + Math.floor(Math.random() /* nosonar */ * 60);
            h.gold += g;
            return `As runas revelam um compartimento secreto! +${g} PO!`;
          } else {
            const d = 10 + Math.floor(Math.random() /* nosonar */ * 15);
            h.currentHp = Math.max(1, h.currentHp - d);
            return `Uma descarga arcana queima seus dedos! -${d} HP.`;
          }
        },
        color: "#fbbf24",
      },
    ],
  },
  {
    icon: "💀",
    title: "Cadáver de Aventureiro",
    desc: "Um corpo coberto de teias repousa contra a parede. Ainda segura uma bolsa e um diário manchado de sangue.",
    choices: [
      {
        text: "🎒 Revistar a bolsa",
        action: (h) => {
          const g = 20 + Math.floor(Math.random() /* nosonar */ * 50);
          h.gold += g;
          const m = ["ferro", "cobre", "carvao", "couro"][
            Math.floor(Math.random() /* nosonar */ * 4)
          ];
          h.materials[m] = (h.materials[m] || 0) + 3;
          return `Encontrou ${g} PO e +3 ${m.toUpperCase()}.`;
        },
        color: "#fbbf24",
      },
      {
        text: "📔 Ler o diário",
        action: (h) => {
          h.xp += 30;
          return `"Dia 47... as sombras ficam mais densas..." O conhecimento do falecido agora é seu. +30 XP.`;
        },
        color: "#93c5fd",
      },
      {
        text: "🙏 Dar descanso ao corpo",
        action: (h) => {
          const heal = Math.floor(h.attributes.sabedoria * 2);
          h.currentHp = Math.min(h.currentHp + heal, computeLiveStats().maxHp);
          return `Uma paz inexplicável envolve você. Karma bom restaura +${heal} HP.`;
        },
        color: "#a7f3d0",
      },
    ],
  },
  {
    icon: "🔮",
    title: "Cristal Pulsante",
    desc: "Uma formação cristalina emite pulsos de luz roxa. Parece reagir à sua presença. O ar vibra.",
    choices: [
      {
        text: "⚡ Absorver a energia",
        action: (h) => {
          const r = Math.random(); /* nosonar */
          if (r < 0.6) {
            h.currentMana = Math.min(
              h.currentMana + 50,
              computeLiveStats().maxMp,
            );
            return `Energia pura! +50 Mana restaurada.`;
          } else {
            const d = 15;
            h.currentHp = Math.max(1, h.currentHp - d);
            return `A energia era instável! Sobrecarga arcana: -${d} HP.`;
          }
        },
        color: "#c084fc",
      },
      {
        text: "⛏️ Extrair o cristal",
        action: (h) => {
          h.materials.quartzo = (h.materials.quartzo || 0) + 2;
          return `O cristal se fragmenta em pedaços utilizáveis. +2 Quartzo Arcano.`;
        },
        color: "#fbcfe8",
      },
    ],
  },
  {
    icon: "🐀",
    title: "Ninho de Criaturas",
    desc: "Você ouve guinchos e arranhões vindos de um buraco na parede. Algo brilha lá dentro entre os ossos roídos.",
    choices: [
      {
        text: "🤚 Enfiar a mão",
        action: (h) => {
          const r = Math.random(); /* nosonar */
          if (r < 0.5) {
            const g = 40 + Math.floor(Math.random() /* nosonar */ * 40);
            h.gold += g;
            return `Entre os ossos, moedas esquecidas! +${g} PO!`;
          } else {
            const d = 10 + Math.floor(Math.random() /* nosonar */ * 10);
            h.currentHp = Math.max(1, h.currentHp - d);
            return `UGH! Uma criatura mordeu sua mão! -${d} HP.`;
          }
        },
        color: "#fbbf24",
      },
      {
        text: "🔥 Queimar o ninho",
        action: (h) => {
          h.xp += 15;
          return `O fogo elimina a ameaça. Cinzas e um cheiro terrível. +15 XP.`;
        },
        color: "#ef4444",
      },
      {
        text: "🚶 Passar ao largo",
        action: () => `Às vezes a sabedoria está em deixar quieto.`,
        color: "#6b7280",
      },
    ],
  },
  {
    icon: "🗿",
    title: "Estátua Guardiã",
    desc: "Uma estátua imponente de guerreiro antigo bloqueia parcialmente o corredor. Seus olhos de rubi parecem te seguir.",
    choices: [
      {
        text: "⚔️ Desafiar a estátua",
        action: (h) => {
          const roll = Math.floor(Math.random() /* nosonar */ * 20) + 1;
          if (roll >= 15) {
            h.xp += 60;
            return `Crítico! A estátua se curva. Ela reconhece sua força. +60 XP!`;
          }
          const d = 25;
          h.currentHp = Math.max(1, h.currentHp - d);
          return `A estátua golpeia! Rolagem ${roll}. -${d} HP!`;
        },
        color: "#ef4444",
      },
      {
        text: "💎 Arrancar os olhos de rubi",
        action: (h) => {
          h.materials.rubi = (h.materials.rubi || 0) + 1;
          return `Um rubi! +1 Rubi de Sangue. A estátua parece... triste.`;
        },
        color: "#f87171",
      },
      {
        text: "🙇 Reverenciar",
        action: (h) => {
          h.stamina = Math.min(h.stamina + 20, computeLiveStats().maxStamina);
          return `A estátua brilha brevemente. Você se sente revigorado. +20 Estamina.`;
        },
        color: "#a7f3d0",
      },
    ],
  },
  {
    icon: "🌊",
    title: "Fonte Misteriosa",
    desc: "Uma fonte de água cristalina brota do chão de pedra. A água tem um brilho incomum. Beber ou não beber?",
    choices: [
      {
        text: "🥤 Beber da fonte",
        action: (h) => {
          const r = Math.random(); /* nosonar */
          if (r < 0.65) {
            const calc = computeLiveStats();
            h.currentHp = calc.maxHp;
            h.currentMana = calc.maxMp;
            return `A água divina restaura tudo! HP e Mana totalmente restaurados!`;
          }
          return `A água tem gosto de ferrugem. Nada aconteceu.`;
        },
        color: "#60a5fa",
      },
      {
        text: "🫗 Encher um frasco",
        action: (h) => {
          h.inventory.push({
            id: "pot_fonte",
            name: "Água Mística",
            type: "consumivel_hp",
            power: 250,
            rarity: "Raro",
            desc: "Água coletada de uma fonte misteriosa.",
          });
          return `Você encheu um frasco. Item adicionado ao inventário!`;
        },
        color: "#93c5fd",
      },
    ],
  },
  {
    icon: "👻",
    title: "Espectro Sussurrante",
    desc: '"Nephalem..." Um espírito translúcido flutua à sua frente. Não parece hostil... ainda.',
    choices: [
      {
        text: "🗣️ Conversar",
        action: (h) => {
          h.xp += 50;
          return `O espectro conta histórias do passado. Sabedoria ancestral absorvida. +50 XP.`;
        },
        color: "#93c5fd",
      },
      {
        text: "⚔️ Atacar preventivamente",
        action: (h) => {
          const g = 30 + Math.floor(Math.random() /* nosonar */ * 40);
          h.gold += g;
          return `O espectro se dissolve, deixando para trás ectoplasma cristalizado. +${g} PO.`;
        },
        color: "#ef4444",
      },
      {
        text: "🙏 Oferecer respeito",
        action: (h) => {
          h.materials.essencia_menor = (h.materials.essencia_menor || 0) + 1;
          return `O espectro sorri e se dissipa. Uma essência flutuou até sua mão. +1 Essência Menor.`;
        },
        color: "#ddd6fe",
      },
    ],
  },
];

let narrativeEventActive = false;
if (typeof window !== "undefined") window.narrativeEventActive = false;

function triggerNarrativeEvent() {
  // Nunca abre evento narrativo se já houver um aberto ou se houver combate ativo
  if (narrativeEventActive || activeCombatInstance || window.activeCombatInstance) {
    return;
  }
  const event =
    DUNGEON_EVENTS[
      Math.floor(Math.random() /* nosonar */ * DUNGEON_EVENTS.length)
    ];
  narrativeEventActive = true;
  if (typeof window !== "undefined") window.narrativeEventActive = true;

  const modal = document.getElementById("narrative-event-modal");
  document.getElementById("event-icon").textContent = event.icon;
  document.getElementById("event-title").textContent = event.title;
  document.getElementById("event-desc").textContent = event.desc;
  document.getElementById("event-result").style.display = "none";
  document.getElementById("event-close-btn").style.display = "none";

  const choicesDiv = document.getElementById("event-choices");
  choicesDiv.innerHTML = "";
  choicesDiv.style.display = "flex";

  event.choices.forEach((choice, _i) => {
    const btn = document.createElement("button");
    btn.style.cssText = `padding:14px 20px; font-size:0.95rem; background:rgba(0,0,0,0.5); border:1px solid ${choice.color}; color:${choice.color}; border-radius:6px; cursor:pointer; font-family:'Cinzel',serif; transition:all 0.3s; text-align:left;`;
    btn.textContent = choice.text;
    btn.onmouseover = () => {
      btn.style.background = choice.color + "20";
      btn.style.transform = "scale(1.02)";
    };
    btn.onmouseout = () => {
      btn.style.background = "rgba(0,0,0,0.5)";
      btn.style.transform = "scale(1)";
    };
    btn.onclick = () => resolveNarrativeEvent(choice);
    choicesDiv.appendChild(btn);
  });

  if (window.AudioEngine) window.AudioEngine.play("mystery_chime");
  modal.style.display = "flex";
}

function resolveNarrativeEvent(choice) {
  const hero = getActiveHero();
  const resultText = choice.action(hero);
  if (window.AudioEngine) window.AudioEngine.play("reward");

  document.getElementById("event-choices").style.display = "none";
  const resultDiv = document.getElementById("event-result");
  resultDiv.style.display = "block";
  resultDiv.style.background = "rgba(0,0,0,0.4)";
  resultDiv.style.border = `1px solid ${choice.color}`;
  resultDiv.style.color = choice.color;
  resultDiv.innerHTML = `✦ ${resultText}`;
  document.getElementById("event-close-btn").style.display = "block";

  commitStorage();
  renderAllEngines();
}

window.closeNarrativeEvent = function () {
  document.getElementById("narrative-event-modal").style.display = "none";
  narrativeEventActive = false;
  if (typeof window !== "undefined") window.narrativeEventActive = false;
};

// Integrar eventos na exploração - patch das funções existentes
const _originalChoosePath = window.chooseDungeonPath;
window.chooseDungeonPath = function (direction) {
  if (narrativeEventActive) {
    return;
  }
  _originalChoosePath(direction);
  // Só dispara evento narrativo se a sala escolhida NÃO iniciou combate
  if (
    !activeCombatInstance &&
    !window.activeCombatInstance &&
    !narrativeEventActive &&
    Math.random() /* nosonar */ < 0.3
  ) {
    setTimeout(() => {
      if (!activeCombatInstance && !window.activeCombatInstance && !narrativeEventActive) {
        triggerNarrativeEvent();
      }
    }, 600);
  }
};

const _originalExplore = exploreCurrentFloor;
window.exploreCurrentFloor = function () {
  if (narrativeEventActive) {
    return;
  }
  _originalExplore();
  // 20% de chance ao explorar apenas quando não há combate ativo
  if (
    !activeCombatInstance &&
    !window.activeCombatInstance &&
    !narrativeEventActive &&
    Math.random() /* nosonar */ < 0.2
  ) {
    setTimeout(() => {
      if (!activeCombatInstance && !window.activeCombatInstance && !narrativeEventActive) {
        triggerNarrativeEvent();
      }
    }, 600);
  }
};
// Sobrescreve a referência global
// eslint-disable-next-line no-func-assign
exploreCurrentFloor = window.exploreCurrentFloor;

// =========================================================================
//  PONTE DE COMPATIBILIDADE DE ÁUDIO — Delegada ao /src/engine/AudioEngine.js
// =========================================================================
const GameAudio = {
  get volume() {
    return window.AudioEngine ? window.AudioEngine.volume : 0.42;
  },
  set volume(val) {
    if (window.AudioEngine) window.AudioEngine.setSfxVolume(val);
  },
  get muted() {
    return window.AudioEngine ? window.AudioEngine.muted : false;
  },
  set muted(val) {
    if (window.AudioEngine) window.AudioEngine.muted = Boolean(val);
  },
  init() {
    if (window.MusicManager && typeof window.MusicManager.init === "function") {
      window.MusicManager.init();
    }
  },
  play(type) {
    if (window.AudioEngine && typeof window.AudioEngine.play === "function") {
      window.AudioEngine.play(type);
    }
  },
};
window.GameAudio = GameAudio;

window.toggleGameAudio = function () {
  if (window.MusicManager) window.MusicManager.toggleMute();
  const btn = document.getElementById("game-audio-toggle");
  if (btn) btn.textContent = GameAudio.muted ? "🔇 Mudo" : "🔊 Áudio";
};
window.setGameVolume = function (val) {
  if (window.AudioEngine) window.AudioEngine.setSfxVolume(val);
  if (window.MusicManager) window.MusicManager.setVolume(val);
};

// Patch death para tocar som
const _origDeath = window.handleHeroDeath;

// =========================================================================
//  SISTEMA DE CONQUISTAS / ACHIEVEMENTS (DELEGADO AO AchievementsEngine.js)
// =========================================================================
function initHeroStats(hero) {
  if (!hero) return;
  if (!hero.stats) hero.stats = {};
  const zeroKeys = ["kills", "bossKills", "deaths", "retreats", "mines", "forges", "alchemies", "bountiesCompleted"];
  zeroKeys.forEach((k) => {
    if (!hero.stats[k]) hero.stats[k] = 0;
  });
  if (!Array.isArray(hero.stats.uniqueBosses)) hero.stats.uniqueBosses = [];
  if (!Array.isArray(hero.achievements)) hero.achievements = [];
  if (!Array.isArray(hero.claimedAchievements)) hero.claimedAchievements = [];
  if (!hero.necromancyBook) hero.necromancyBook = { guerreiro: 0, mago: 0, guardiao: 0 };
}

function checkAchievements() {
  if (window.AchievementsEngine && typeof window.AchievementsEngine.checkAll === "function") {
    return window.AchievementsEngine.checkAll();
  }
}

function showAchievementPopup(ach) {
  if (window.AchievementsEngine && typeof window.AchievementsEngine.showUnlockPopup === "function") {
    return window.AchievementsEngine.showUnlockPopup(ach);
  }
}

function renderAchievementsTab() {
  if (window.AchievementsEngine && typeof window.AchievementsEngine.refresh === "function") {
    return window.AchievementsEngine.refresh();
  }
}

// Patch renderAllEngines para incluir conquistas
const _origRenderAll = renderAllEngines;
// eslint-disable-next-line no-func-assign
renderAllEngines = function () {
  _origRenderAll();
  // Verificar conquistas a cada renderização
  const tabConq = document.getElementById(MV_TAB_CONQUISTAS);
  if (tabConq && !tabConq.classList.contains("hidden")) {
    renderAchievementsTab();
  }
  checkAchievements();
};

// Patch navigate para renderizar conquistas ao abrir a aba
const _origNavigate = navigate;
navigate = function (tab) {
  // Safeguard: se o overlay de morte ainda estiver ativo, fecha-o ao navegar
  const deathOv = document.getElementById("death-overlay");
  if (deathOv && deathOv.classList.contains("active")) {
    deathOv.classList.remove("active");
    deathOv.style.animation = "none";
    deathOv.style.opacity = "0";
    void deathOv.offsetWidth;
    deathOv.style.animation = "";
    deathOv.style.opacity = "";
    if (typeof clearDamageVignette === "function") clearDamageVignette();
  }
  _origNavigate(tab);
  if (tab === MV_TAB_CONQUISTAS) {
    renderAchievementsTab();
  }
};

// Incrementar contadores de stats nos momentos certos:
// Kill tracking - sobrescrever o processamento pós-combate
const _origInitCombat = window.initCombatInstance;

// Track deaths
const _origDeath2 = window.handleHeroDeath;
window.handleHeroDeath = function () {
  const hero = getActiveHero();
  initHeroStats(hero);
  hero.stats.deaths++;
  if (typeof window.writeAutoDiary === "function") {
    const killer =
      typeof activeCombatInstance !== "undefined" && activeCombatInstance
        ? activeCombatInstance.baseName || activeCombatInstance.name
        : "as trevas do abismo";
    window.writeAutoDiary({
      eventType: "death",
      enemyName: killer,
      dungeonLevel: hero.dungeonLevel || 1,
      baseText: `Tombei diante de ${killer} no Andar ${hero.dungeonLevel || 1}. A morte me arrastou de volta às cinzas, mas o juramento ainda arde — voltarei mais frio e mais letal.`,
    });
  }
  GameAudio.play("death");
  _origDeath2();
};

// =========================================================================
//  HOTKEYS DE TECLADO CENTRALIZADOS EM src/engine/InputEngine.js
// =========================================================================

// =========================================================================
//  SISTEMA DE COMBO
// =========================================================================
// comboCounter e runStats (Variáveis Globais) gerenciados pelo CombatEngine.js


function updateComboUI() {
  const el = document.getElementById("combo-counter");
  const numEl = document.getElementById("combo-number");
  const multEl = document.getElementById("combo-mult");
  if (!el || !numEl || !multEl) {
    return;
  }

  const dungeonTab = document.getElementById("tab-dungeon");
  const inDungeonTab = Boolean(dungeonTab && !dungeonTab.classList.contains("hidden"));
  if (comboCounter < 2 || !activeCombatInstance || !inDungeonTab) {
    el.classList.remove("visible");
    return;
  }

  numEl.textContent = comboCounter;
  const mult = getComboMultiplier();
  multEl.textContent = `x${mult.toFixed(1)}`;

  el.classList.add("visible");
  el.classList.remove("bump");
  void el.offsetWidth;
  el.classList.add("bump");

  // Fúria visual quando combo >= 12
  if (comboCounter >= 12) {
    numEl.classList.add("combo-fury");
  } else {
    numEl.classList.remove("combo-fury");
  }
}

// =========================================================================
//  SISTEMA DE VIGNETTE DE DANO
// =========================================================================
let vignetteTimeout = null;

function triggerDamageVignette(currentHp, maxHp) {
  const vig = document.getElementById("damage-vignette");
  if (!vig) {
    return;
  }

  const hpPercent = currentHp / maxHp;

  // Flash de dano
  vig.classList.remove(MV_CLASS_FLASH, MV_CLASS_CRITICAL_HP);
  void vig.offsetWidth;
  vig.classList.add(MV_CLASS_FLASH);

  // Shake no avatar do jogador
  const avatarImg = document.getElementById("player-avatar-combat-img");
  if (avatarImg) {
    avatarImg.classList.remove(MV_CLASS_AVATAR_HIT);
    void avatarImg.offsetWidth;
    avatarImg.classList.add(MV_CLASS_AVATAR_HIT);
    setTimeout(() => avatarImg.classList.remove(MV_CLASS_AVATAR_HIT), 400);
  }

  clearTimeout(vignetteTimeout);
  vignetteTimeout = setTimeout(() => {
    vig.classList.remove(MV_CLASS_FLASH);
    // Se HP < 20%, mantém a vignette pulsando
    if (hpPercent < 0.2) {
      vig.classList.add(MV_CLASS_CRITICAL_HP);
      if (window.AudioEngine) window.AudioEngine.play("low_hp_breath");
    }
  }, 400);
}

function clearDamageVignette() {
  const vig = document.getElementById("damage-vignette");
  if (vig) {
    vig.classList.remove(MV_CLASS_FLASH, MV_CLASS_CRITICAL_HP);
  }
}

// =========================================================================
//  CICLO DIA/NOITE & ACAMPAMENTO DADOS
// =========================================================================
function updateTimeUI() {
  const hero = getActiveHero();
  if (!hero) {
    return;
  }
  if (!hero.gameTime) {
    hero.gameTime = { turnos: 0, isNight: false };
  }

  const badge = document.getElementById("hud-time-badge");
  if (badge) {
    if (hero.gameTime.isNight) {
      badge.innerHTML = "🌙 Noite";
      badge.style.color = "#a78bfa";
      badge.style.borderColor = "#a78bfa";
      badge.style.background = "rgba(167,139,250,0.1)";
    } else {
      badge.innerHTML = "☀️ Dia";
      badge.style.color = "#fbbf24";
      badge.style.borderColor = "#fbbf24";
      badge.style.background = "rgba(251,191,36,0.1)";
    }
  }
}

function advanceTime(turns) {
  const hero = getActiveHero();
  if (!hero) {
    return;
  }
  if (!hero.gameTime) {
    hero.gameTime = { turnos: 0, isNight: false };
  }

  hero.gameTime.turnos += turns;
  const wasNight = hero.gameTime.isNight;
  hero.gameTime.isNight = hero.gameTime.turnos % 30 >= 15;

  if (hero.gameTime.isNight !== wasNight) {
    if (window.AudioEngine) window.AudioEngine.play("bell_low", { volume: 0.68 });
    const panel = document.getElementById("dungeon-main-panel");
    if (hero.gameTime.isNight) {
      triggerToast("🌙 A Escuridão Caiu. Os monstros ficaram mais agressivos.");
      if (panel) {
        panel.style.background = "linear-gradient(180deg, #05051a, #0a0203)";
      }
    } else {
      triggerToast(
        "☀️ Uma fresta de Sol ilumina a masmorra. O ambiente se acalma.",
      );
      if (panel) {
        panel.style.background = "linear-gradient(180deg, #1f1a1a, #0a0203)";
      }
    }
  }
  updateTimeUI();
}

// Interceptar chamadas para avançar o tempo
const origProcessCombat = window.processCombatRound;
window.processCombatRound = function (actionType) {
  advanceTime(1);
  origProcessCombat(actionType);
};
const origExplore = window.exploreCurrentFloor;
window.exploreCurrentFloor = function () {
  advanceTime(3);
  origExplore();
};
const origMoveDungeon = window.moveDungeonFloor;
window.moveDungeonFloor = function (dir) {
  advanceTime(5);
  origMoveDungeon(dir);
};
const origInitCombat = window.initCombatInstance;
window.initCombatInstance = function (isBoss) {
  origInitCombat(isBoss);
  const hero = getActiveHero();
  if (activeCombatInstance && hero && hero.gameTime && hero.gameTime.isNight) {
    activeCombatInstance.atk = Math.floor(activeCombatInstance.atk * 1.2);
    activeCombatInstance.nightBoost = true;
    appendTerminalLog(
      `🌙 A Noite fortalece o ${activeCombatInstance.name}! (+20% ATK)`,
      "status",
    );
  }
};

// Modificar renderAllEngines para atualizar tempo
const origRenderAll = window.renderAllEngines;
window.renderAllEngines = function () {
  origRenderAll();
  updateTimeUI();
};

// Mini Game de Dados
window.playDiceGame = function () {
  const hero = getActiveHero();
  const betInput = document.getElementById("dice-bet-input");
  const resultDiv = document.getElementById("dice-game-result");
  const bet = parseInt(betInput.value);

  if (isNaN(bet) || bet <= 0) {
    resultDiv.innerHTML = `<span style="color:#ef4444;">Aposta inválida!</span>`;
    return;
  }
  if (hero.gold < bet) {
    resultDiv.innerHTML = `<span style="color:#ef4444;">Você não tem PO suficiente!</span>`;
    return;
  }

  hero.gold -= bet;
  resultDiv.innerHTML = `<span style="color:#9ca3af;">Girando os dados... 🎲</span>`;

  setTimeout(() => {
    const heroRoll = Math.floor(Math.random() /* nosonar */ * 20) + 1;
    const npcRoll = Math.floor(Math.random() /* nosonar */ * 20) + 1;
    const win = heroRoll > npcRoll;

    if (win) {
      hero.gold += bet * 2;
      resultDiv.innerHTML = `<span style="color:#10b981;">Você rolou ${heroRoll} vs ${npcRoll}. Você GANHOU ${bet * 2} PO! 🎉</span>`;
      appendTerminalLog(
        `🎲 APOSTA: Ganhou ${bet * 2} PO do Mendigo.`,
        "reward",
      );
    } else {
      resultDiv.innerHTML = `<span style="color:#ef4444;">Você rolou ${heroRoll} vs ${npcRoll}. Você PERDEU ${bet} PO! 💀</span>`;
      appendTerminalLog(
        `🎲 APOSTA: Perdeu ${bet} PO para o Mendigo.`,
        "combat",
      );
    }
    commitStorage();
    renderAllEngines();
  }, 600);
};

// ==========================================
//         MODO DEUS (GOD MODE)
// ==========================================
window.addEventListener("keydown", function (e) {
  if (e.ctrlKey && e.altKey && e.key.toLowerCase() === "g") {
    e.preventDefault();
    const hero = getActiveHero();
    if (!hero) {
      return alert(
        "Você precisa estar com um personagem carregado para usar os comandos divinos.",
      );
    }

    const password = prompt("Console Divino. Insira a palavra de poder:");
    if (password !== "IgorGod") {
      if (password !== null) {
        alert("Acesso negado. Os deuses rejeitam sua oferta.");
      }
      return;
    }

    if (hero.isGodMode) {
      // DESATIVAR GOD MODE E RESTAURAR
      if (hero.godModeBackup) {
        const backup = JSON.parse(hero.godModeBackup);
        Object.assign(hero, backup);
        delete hero.godModeBackup;
        hero.isGodMode = false;

        // Remover selo visual
        const seal = document.getElementById(MV_ID_GOD_SEAL);
        if (seal) {
          seal.remove();
        }

        commitStorage();
        renderAllEngines();
        alert("Os poderes divinos se esvaem. Você volta a ser um mero mortal.");
      } else {
        alert("Erro crítico: Nenhum backup divino encontrado.");
      }
    } else {
      // ATIVAR GOD MODE E BACKUP
      const backupStr = JSON.stringify(hero);
      hero.godModeBackup = backupStr;
      hero.isGodMode = true;

      // BOOST ABSURDO
      hero.level = 999;
      hero.gold += 1000000;
      hero.skillPoints += 999;
      hero.statPoints += 999;
      hero.baseAttributes = {
        str: 5000,
        agi: 5000,
        int: 5000,
        vit: 5000,
        luk: 5000,
      };
      hero.materials = {
        essencia_menor: 999,
        essencia_maior: 999,
        essencia_epica: 999,
        lagrima_divina: 999,
        ferro: 999,
        couro: 999,
        tecido: 999,
        madeira: 999,
        runa: 999,
        gema: 999,
      };

      commitStorage();
      renderAllEngines();

      // Curar 100% dos novos stats
      const calc = computeLiveStats();
      hero.currentHp = calc.maxHp;
      hero.currentMana = calc.maxMp;
      commitStorage();
      renderAllEngines();

      checkAndRenderGodModeSeal(hero);
      alert(
        "Acesso Divino Concedido. Você transcendeu a mortalidade. Bom teste!",
      );
    }
  }
});

function checkAndRenderGodModeSeal(hero) {
  let seal = document.getElementById(MV_ID_GOD_SEAL);
  if (!hero || !hero.isGodMode) {
    if (seal) {
      seal.remove();
    }
    return;
  }
  if (!seal) {
    seal = document.createElement("div");
    seal.id = MV_ID_GOD_SEAL;
    seal.style.position = "fixed";
    seal.style.top = "10px";
    seal.style.left = "50%";
    seal.style.transform = "translateX(-50%)";
    seal.style.background = "rgba(220, 38, 38, 0.9)";
    seal.style.color = "#fff";
    seal.style.fontWeight = "bold";
    seal.style.padding = "8px 24px";
    seal.style.borderRadius = "0 0 16px 16px";
    seal.style.boxShadow = "0 0 20px rgba(220, 38, 38, 0.8)";
    seal.style.zIndex = "99999";
    seal.style.animation = "pulse 1.5s infinite alternate";
    seal.style.pointerEvents = "none";
    seal.style.textShadow = "0 0 5px #000";
    seal.innerHTML = "⚠️ GOD MODE ACTIVE ⚠️";
    document.body.appendChild(seal);

    // Add keyframes for pulsing if not exists
    if (!document.getElementById("god-pulse-style")) {
      const style = document.createElement("style");
      style.id = "god-pulse-style";
      style.innerHTML = `
                        @keyframes pulse {
                            from { opacity: 0.7; transform: translateX(-50%) scale(1); }
                            to { opacity: 1; transform: translateX(-50%) scale(1.05); }
                        }
                    `;
      document.head.appendChild(style);
    }
  }
}

// --- VITE MODULE EXPORTS ---
if (typeof window !== "undefined") window.createFreshHero = createFreshHero;
if (typeof window !== "undefined") window.getActiveHero = getActiveHero;
if (typeof window !== "undefined") window.commitStorage = commitStorage;
if (typeof window !== "undefined") window.initializeEngine = initializeEngine;
if (typeof window !== "undefined") window._calcEquipStats = _calcEquipStats;
if (typeof window !== "undefined")
  window._calcCompanionStats = _calcCompanionStats;
if (typeof window !== "undefined")
  window._calcPantheonStats = _calcPantheonStats;
if (typeof window !== "undefined") window._calcRelicStats = _calcRelicStats;
if (typeof window !== "undefined") window.computeLiveStats = computeLiveStats;
if (typeof window !== "undefined")
  window.getBestiaryCombatBonus = getBestiaryCombatBonus;
if (typeof window !== "undefined") window.applyDamageToHero = applyDamageToHero;
if (typeof window !== "undefined") window.triggerToast = triggerToast;
if (typeof window !== "undefined") window.showItemTooltip = showItemTooltip;
if (typeof window !== "undefined") window.hideItemTooltip = hideItemTooltip;
if (typeof window !== "undefined") window.positionTooltip = positionTooltip;
if (typeof window !== "undefined") window.hideAllTooltips = hideAllTooltips;
if (typeof window !== "undefined")
  window.getEffectDescription = getEffectDescription;
if (typeof window !== "undefined") window.showSkillTooltip = showSkillTooltip;
if (typeof window !== "undefined") window.hideSkillTooltip = hideSkillTooltip;
if (typeof window !== "undefined") window.showStatusTooltip = showStatusTooltip;
if (typeof window !== "undefined") window.hideStatusTooltip = hideStatusTooltip;
if (typeof window !== "undefined")
  window.showCompanionTooltip = showCompanionTooltip;
if (typeof window !== "undefined")
  window.hideCompanionTooltip = hideCompanionTooltip;
if (typeof window !== "undefined")
  window.showMaterialTooltip = showMaterialTooltip;
if (typeof window !== "undefined")
  window.hideMaterialTooltip = hideMaterialTooltip;
if (typeof window !== "undefined") window.showButtonTooltip = showButtonTooltip;
if (typeof window !== "undefined") window.hideButtonTooltip = hideButtonTooltip;
if (typeof window !== "undefined")
  window.triggerScreenShake = triggerScreenShake;
if (typeof window !== "undefined")
  window.generateFloatingText = generateFloatingText;
if (typeof window !== "undefined") window.appendTerminalLog = appendTerminalLog;
if (typeof window !== "undefined") window._doNavigate = _doNavigate;
if (typeof window !== "undefined") window.renderAllEngines = renderAllEngines;
if (typeof window !== "undefined") window.renderSavesTab = renderSavesTab;
if (typeof window !== "undefined") window.openCreationPanel = openCreationPanel;
if (typeof window !== "undefined")
  window.confirmCharacterCreation = confirmCharacterCreation;
if (typeof window !== "undefined")
  window._buildPassivesHtml = _buildPassivesHtml;
if (typeof window !== "undefined")
  window._buildAttributesHtml = _buildAttributesHtml;
if (typeof window !== "undefined")
  window._buildPaperdollHtml = _buildPaperdollHtml;
if (typeof window !== "undefined")
  window._buildInventoryDeckHtml = _buildInventoryDeckHtml;
if (typeof window !== "undefined") window.renderFichaTab = renderFichaTab;
if (typeof window !== "undefined")
  window.openLoreWithFragment = openLoreWithFragment;
if (typeof window !== "undefined")
  window.equipItemToSpecificSlot = equipItemToSpecificSlot;
if (typeof window !== "undefined")
  window.equipItemFromInventory = equipItemFromInventory;
if (typeof window !== "undefined") window.unequipItem = unequipItem;
if (typeof window !== "undefined")
  window.triggerInventorySort = triggerInventorySort;
if (typeof window !== "undefined") window.renderGrimorioTab = renderGrimorioTab;
if (typeof window !== "undefined")
  window.updateFusionDropdowns = updateFusionDropdowns;
if (typeof window !== "undefined") window.upgradeSkillRank = upgradeSkillRank;
if (typeof window !== "undefined")
  window.renderCompanionsTab = renderCompanionsTab;
if (typeof window !== "undefined") window.interactCompanion = interactCompanion;
if (typeof window !== "undefined") window.toggleCompanion = toggleCompanion;
if (typeof window !== "undefined") window.renderMinaTab = renderMinaTab;

if (typeof window !== "undefined")
  window.performConditioning = performConditioning;
if (typeof window !== "undefined") window.restCharacterFull = restCharacterFull;
if (typeof window !== "undefined") window.buyShopItem = buyShopItem;
if (typeof window !== "undefined") window.sellTrashLoot = sellTrashLoot;
if (typeof window !== "undefined")
  window.executeBlacksmithForge = executeBlacksmithForge;
if (typeof window !== "undefined")
  window.executeAdvancedForge = executeAdvancedForge;
if (typeof window !== "undefined")
  window.renderUpgradeInventory = renderUpgradeInventory;
if (typeof window !== "undefined")
  window.performItemUpgrade = performItemUpgrade;
if (typeof window !== "undefined") window.transmuteItems = transmuteItems;
if (typeof window !== "undefined")
  window.renderEnchantInventory = renderEnchantInventory;
if (typeof window !== "undefined")
  window.performEnchantment = performEnchantment;
if (typeof window !== "undefined") window.addSocketsToItem = addSocketsToItem;
if (typeof window !== "undefined")
  window.renderSocketInventory = renderSocketInventory;
if (typeof window !== "undefined") window.craftRune = craftRune;
if (typeof window !== "undefined")
  window.performRuneInsertion = performRuneInsertion;
if (typeof window !== "undefined") window.renderRepairMesh = renderRepairMesh;
if (typeof window !== "undefined") window.repairItem = repairItem;
if (typeof window !== "undefined") window.repairAllItems = repairAllItems;
if (typeof window !== "undefined")
  window.generateProceduralQuest = generateProceduralQuest;
if (typeof window !== "undefined") window.renderQuestsBoard = renderQuestsBoard;
if (typeof window !== "undefined") window.turnInQuest = turnInQuest;
if (typeof window !== "undefined")
  window.initCombatInstance = initCombatInstance;
if (typeof window !== "undefined") window.renderDungeonTab = renderDungeonTab;
if (typeof window !== "undefined") window.moveDungeonFloor = moveDungeonFloor;
if (typeof window !== "undefined")
  window.exploreCurrentFloor = exploreCurrentFloor;
if (typeof window !== "undefined") window.getCurrentBiome = getCurrentBiome;
if (typeof window !== "undefined")
  window.getBestiaryKillCount = getBestiaryKillCount;
if (typeof window !== "undefined")
  window._initBestiaryMonsters = _initBestiaryMonsters;
if (typeof window !== "undefined")
  window._buildBestiaryHtml = _buildBestiaryHtml;
if (typeof window !== "undefined")
  window.processStatusArray = processStatusArray;
if (typeof window !== "undefined")
  window.applyStatusToEnemy = applyStatusToEnemy;
if (typeof window !== "undefined")
  window.checkBossPhaseTransition = checkBossPhaseTransition;
if (typeof window !== "undefined")
  window._applySkillEffects = _applySkillEffects;
if (typeof window !== "undefined") window._calcHeroFinalDmg = _calcHeroFinalDmg;
if (typeof window !== "undefined")
  window.internalHeroActionExecution = internalHeroActionExecution;
if (typeof window !== "undefined") window.addExperience = addExperience;
if (typeof window !== "undefined")
  window.checkAndRenderGodModeSeal = checkAndRenderGodModeSeal;
if (typeof window !== "undefined")
  window._generateLoreFragments = _generateLoreFragments;
if (typeof window !== "undefined")
  window._generateBossRelics = _generateBossRelics;
if (typeof window !== "undefined") window.finalizeCombatWin = finalizeCombatWin;
if (typeof window !== "undefined")
  window.generateGlobalMarket = generateGlobalMarket;
if (typeof window !== "undefined")
  window.renderGlobalMarket = renderGlobalMarket;
if (typeof window !== "undefined")
  window.renderForgeAndMarket = renderForgeAndMarket;
if (typeof window !== "undefined")
  window.triggerNarrativeEvent = triggerNarrativeEvent;
if (typeof window !== "undefined")
  window.resolveNarrativeEvent = resolveNarrativeEvent;
if (typeof window !== "undefined") window.initHeroStats = initHeroStats;
if (typeof window !== "undefined") window.checkAchievements = checkAchievements;
if (typeof window !== "undefined")
  window.showAchievementPopup = showAchievementPopup;
if (typeof window !== "undefined")
  window.renderAchievementsTab = renderAchievementsTab;
if (typeof window !== "undefined")
  window.getComboMultiplier = getComboMultiplier;
if (typeof window !== "undefined") window.updateComboUI = updateComboUI;
if (typeof window !== "undefined")
  window.triggerDamageVignette = triggerDamageVignette;
if (typeof window !== "undefined")
  window.clearDamageVignette = clearDamageVignette;
if (typeof window !== "undefined") window.updateTimeUI = updateTimeUI;
if (typeof window !== "undefined") window.advanceTime = advanceTime;
if (typeof window !== "undefined")
  window.checkAndRenderGodModeSeal = checkAndRenderGodModeSeal;

window.emergencyRest = function () {
  const hero = getActiveHero();
  if (!hero) return;
  const calc = computeLiveStats();

  hero.currentHp = calc.maxHp;
  hero.currentMana = calc.maxMp;
  hero.stamina = calc.maxStamina;
  hero.sanity = hero.maxSanity || 100;

  if (hero.dungeonLevel > 1) {
    if (hero.floorExploration > 0) {
      hero.dungeonLevel--;
      triggerToast("Você descansou, mas a punição o fez recuar um andar.");
    } else {
      appendTerminalLog(
        "✨ A masmorra considera seu esforço por atravessar mais um inferno. Você descansa sem ser arrastado de volta ao andar anterior.",
        "reward"
      );
      triggerToast("Você descansou em segurança. Nenhum andar foi perdido.");
    }
  }
  hero.floorProgress = 0;
  hero.floorExploration = 0;
  hero.floorCleared = false;
  hero.isFightingGuardian = false;
  activeCombatInstance = null;

  commitStorage();
  renderAllEngines();
  // Os toasts já foram disparados de forma contextual acima.
};

// ================= TOGGLE SIDEBAR =================
window.toggleSidebar = function() {
  const sidebar = document.getElementById('game-navigation');
  if (sidebar) {
    sidebar.classList.toggle('collapsed');
  }
};

// =========================================================================
//  LIVRO DOS MORTOS (NECROMANTE)
// =========================================================================

window.openNecromancyBook = function() {
  const modal = document.getElementById("necromancy-book-modal");
  if (modal) {
    if (window.AudioEngine) window.AudioEngine.play("book_open");
    modal.style.display = "flex";
    renderNecromancyBook();
  }
};

window.renderNecromancyBook = function() {
  const hero = getActiveHero();
  if (!hero || hero.class !== "Necromante") return;
  if (!hero.necromancyBook) hero.necromancyBook = { guerreiro: 0, mago: 0, guardiao: 0 };
  
  const content = document.getElementById("necromancy-book-content");
  if (!content) return;

  const book = hero.necromancyBook;

  const buildSection = (type, title, icon, options) => {
    let html = `<div style="background: rgba(0,0,0,0.5); border: 1px solid #333; padding: 15px; border-radius: 8px;">`;
    html += `<h3 style="color: #e9d5ff; border-bottom: 1px solid #c084fc; padding-bottom: 5px; margin-bottom: 10px;">${icon} ${title}</h3>`;
    html += `<div style="display: flex; flex-direction: column; gap: 10px;">`;
    
    options.forEach((opt, idx) => {
       const isSelected = book[type] === idx;
       const btnColor = isSelected ? "#c084fc" : "#444";
       const textColor = isSelected ? "#fff" : "#aaa";
       html += `
         <div style="display: flex; gap: 15px; justify-content: space-between; align-items: center; border: 1px solid ${btnColor}; padding: 12px; border-radius: 4px; background: ${isSelected ? 'rgba(192, 132, 252, 0.1)' : 'transparent'};">
           <div style="color: ${textColor}; flex: 1; padding-right: 10px;">
              <strong style="display: block; margin-bottom: 4px;">${opt.name}</strong>
              <span style="font-size: 0.85rem; line-height: 1.4; display: block;">${opt.desc}</span>
           </div>
           <button class="btn" style="min-width: 120px; border-color: ${btnColor}; color: ${isSelected ? '#c084fc' : '#aaa'};" onclick="setNecromancySpecialization('${type}', ${idx})">
             ${isSelected ? "Ativo" : "Selecionar"}
           </button>
         </div>
       `;
    });
    
    html += `</div></div>`;
    return html;
  };

  const guerreiroOpts = [
    { name: "Legião Esqueleto (Padrão)", desc: "50 HP | Dano Físico Moderado" },
    { name: "Ofensiva (Especialização)", desc: "30 HP | Dano aumentado em 50%" },
    { name: "Sacrifício Solitário", desc: "Não invoca Guerreiros. +15 de Dano Bruto permanentemente." }
  ];

  const magoOpts = [
    { name: "Mestres do Arcano (Padrão)", desc: "25 HP | Dano Mágico Alto" },
    { name: "Sifão Vital (Especialização)", desc: "Dano reduzido, mas parte do dano cura o Necromante." },
    { name: "Sacrifício Solitário", desc: "Não invoca Magos. +30 de Mana Máxima permanentemente." }
  ];

  const guardiaoOpts = [
    { name: "Muralha de Ossos (Padrão)", desc: "100 HP | Dano Baixo" },
    { name: "Colosso (Especialização)", desc: "150 HP | Dano Baixo" },
    { name: "Sacrifício Solitário", desc: "Não invoca Guardiões. +20 de Defesa permanentemente." }
  ];

  content.innerHTML = 
    buildSection("guerreiro", "Guerreiros Esqueletos", "⚔️", guerreiroOpts) +
    buildSection("mago", "Magos Esqueletos", "🔮", magoOpts) +
    buildSection("guardiao", "Guardiões de Ossos", "🛡️", guardiaoOpts);
};

window.setNecromancySpecialization = function(type, idx) {
  const hero = getActiveHero();
  if (!hero || hero.class !== "Necromante") return;
  if (!hero.necromancyBook) hero.necromancyBook = { guerreiro: 0, mago: 0, guardiao: 0 };
  
  hero.necromancyBook[type] = idx;
  commitStorage();
  
  window.renderNecromancyBook();
  
  const calc = computeLiveStats();
  renderFichaTab(calc);
  
  triggerToast("Grimório atualizado!");
};

// =========================================================================
//  LIVRO DOS MORTOS (NECROMANTE)
// =========================================================================

window.openNecromancyBook = function() {
  const modal = document.getElementById("necromancy-book-modal");
  if (modal) {
    if (window.AudioEngine) window.AudioEngine.play("book_open");
    modal.style.display = "flex";
    renderNecromancyBook();
  }
};

// =========================================================================
//  A VOZ DO NEPHALEM (CRIADOR)
// =========================================================================
const VOICES_OF_NEPHALEM = {
  hero_death: [
      "Achei que você duraria mais... Que decepção.",
      "Seus ossos vão decorar a entrada do meu labirinto.",
      "Tanta arrogância, tão pouca habilidade."
  ],
  boss_kill: [
      "Como você...? sorte de principiante, esse era so aquecimento... O próximo não será tão piedoso.",
      "Você matou meu bicho de estimação... Vai pagar caro por isso.",
      "Interessante... Talvez você não seja um inseto completo, mas ainda esta bem longe."
  ],
  miss_attack: [
      "Até um cego acertaria esse golpe, Nephalem falso.",
      "Você está balançando uma arma ou espantando moscas? Isso esta desafiando meu dominio? não me faça rir"
  ],
  coward_flee: [
      "Fuja, ratinho! As sombras sempre alcançam os covardes, elas amam o medo, é o petisco favorito delas...",
      "Que patético. Nem ouse olhar para trás..."
  ],
  low_hp_heal: [
      "Bebendo poções como um mendigo sedento... Adorável.",
      "Adiar o inevitável só torna a sua queda mais doce...",
      "Você deve ser o favorito do mercador, não é? Rios de ouro ele ganha de você..."
  ],
  player_skill_used: [
      "Olha só o que temos aqui...brincando de ser heroi? Aprendeu com o Kirito?",
      "Tão cheio de si, me lembra ate um certo meio demonio de jaqueta vermelha...",
      "Espera...de onde criou essa habilidade? não vai dizer que roubou isso de um lorde premisso?"
  ]
};

// ================= COMPRAR ILUMINAÇÃO (SKILL POINT) =================
window.buySkillPoint = function() {
  const hero = getActiveHero();
  if (hero.gold < 2000) {
    return triggerToast("O Sábio Eremita te ignora. Você precisa de 2000 PO.");
  }
  hero.gold -= 2000;
  hero.skillPoints = (hero.skillPoints || 0) + 1;
  if (window.AudioEngine) window.AudioEngine.play("memory_seal");
  if(window.appendTerminalLog) window.appendTerminalLog("✨ O Sábio Eremita toca sua testa. Você transcende e recebe +1 Ponto de Habilidade!", "reward");
  if(window.triggerScreenShake) window.triggerScreenShake();
  commitStorage();
  renderAllEngines();
};

// ================= MERCADO NEGRO (Gacha e Mapa Secreto) =================
window.buySecretMap = function() {
  const hero = getActiveHero();
  if (hero.gold < 15000) {
    return triggerToast("O Cartógrafo zomba da sua pobreza. Volte com 15000 PO.");
  }
  hero.gold -= 15000;
  hero.hasSecretMap = true;
  if (window.AudioEngine) window.AudioEngine.play("map_open");
  if(window.appendTerminalLog) window.appendTerminalLog("🗺️ O Cartógrafo entrega um pergaminho manchado de sangue. A Masmorra Secreta foi localizada!", "reward");
  triggerToast("Mapa Secreto Adquirido! (Permanente)");
  if (window.sendDesktopNotification) window.sendDesktopNotification("Sanctuary - Mercado Negro", "O Cartógrafo lhe entregou o Mapa Secreto!");
  commitStorage();
  renderAllEngines();
};

window.buyGachaBox = function(type) {
  const hero = getActiveHero();
  const cost = type === 'abyssal' ? 2500 : 500;
  
  if (hero.gold < cost) {
    return triggerToast(`Ouro insuficiente para comprar o Baú ${type === 'abyssal' ? 'Abissal' : 'Rústico'}.`);
  }
  
  hero.gold -= cost;
  
  const roll = Math.random();
  let rarity = "Normal";
  if (type === 'abyssal') {
    rarity = roll < 0.2 ? "Lendario" : (roll < 0.6 ? "Raro" : "Magico");
  } else {
    rarity = roll < 0.1 ? "Raro" : (roll < 0.3 ? "Magico" : "Normal");
  }
  
  const types = ["arma", "capacete", "armadura", "luvas", "botas", "escudo", "anel"];
  const cType = types[Math.floor(Math.random() * types.length)];
  const power = Math.floor(20 + Math.random() * 30 * (rarity === "Lendario" ? 3 : (rarity === "Raro" ? 2 : 1)));
  
  let damage = 0, defense = 0;
  if (["arma", "escudo"].includes(cType)) { damage = power; } else { defense = Math.floor(power * 1.12); }
  
  const item = {
    id: "gacha_" + Date.now(),
    name: `Relíquia do Baú [${rarity}]`,
    type: cType,
    rarity: rarity,
    damage: damage,
    defense: defense,
    power: power,
    durability: 100,
    maxDurability: 100,
    desc: `Um item selado retirado do Baú ${type === 'abyssal' ? 'Abissal' : 'Rústico'}.`
  };
  
  if(!hero.inventory) hero.inventory = [];
  hero.inventory.push(item);
  if (window.AudioEngine) window.AudioEngine.play("chest_open");
  
  triggerToast(`🎁 Você abriu o baú e encontrou: ${item.name}!`);
  if (window.sendDesktopNotification) window.sendDesktopNotification("Sanctuary - Relíquia", `Você encontrou: ${item.name} no Baú ${type === 'abyssal' ? 'Abissal' : 'Rústico'}.`);
  if(window.triggerScreenShake) window.triggerScreenShake();
  commitStorage();
  renderAllEngines();
};

window.eventsVoice = function(event, entityName) {
  const phrases = VOICES_OF_NEPHALEM[event];
  if (!phrases || phrases.length === 0) return;

  const randomQuote = phrases[Math.floor(Math.random() * phrases.length)];
  if (window.AudioEngine) window.AudioEngine.play("dark_sting", { volume: 0.72 });

  // Remove animação anterior se houver
  let existing = document.getElementById("nephalem-voice-dom");
  if (existing) {
    existing.remove();
  }

  // Cria o overlay de texto tremendo vermelho no meio da tela
  const overlay = document.createElement("div");
  overlay.id = "nephalem-voice-dom";
  overlay.className = "nephalem-voice-overlay";
  overlay.innerText = randomQuote;
  document.body.appendChild(overlay);

  // Treme a tela pra dar impacto
  if (window.triggerScreenShake) window.triggerScreenShake();
  
  // Manda pro log também pra registrar
  if (window.appendTerminalLog) {
      window.appendTerminalLog(`👁️ A Voz do Nephalem: "${randomQuote}"`, "nephalem-voice");
  }

  // Remove depois da animação
  setTimeout(() => {
    if (overlay && overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }
  }, 4500);
};

// =========================================================================
//  NOTIFICAÇÕES DE DESKTOP (WINDOWS NATIVO - Vanilla JS)
// =========================================================================
window.sendDesktopNotification = function(title, body) {
  if (!("Notification" in window)) return;
  
  if (Notification.permission === "granted") {
    new Notification(title, { body: body, icon: '/app-icon.jpg' });
  } else if (Notification.permission !== "denied") {
    Notification.requestPermission().then(permission => {
      if (permission === "granted") {
        new Notification(title, { body: body, icon: '/app-icon.jpg' });
      }
    });
  }
};

// TavernEngine movido para src/TavernEngine.js

