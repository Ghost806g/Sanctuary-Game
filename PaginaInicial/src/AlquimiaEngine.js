window.AlquimiaEngine = (function () {
  // ---------------------------------------------------------
  // CATÁLOGO DE INGREDIENTES ALQUÍMICOS (EXIBIÇÃO & MERCADO)
  // ---------------------------------------------------------
  const BASIC_HERB_IDS = [
    "erva_sangue",
    "flor_lotus",
    "raiz_forte",
    "gosma_toxica",
    "cogumelo_umbrifugo",
  ];

  const ESSENCE_IDS = ["essencia_menor", "essencia_maior", "essencia_epica"];

  const HERB_METADATA = {
    erva_sangue: { tag: "Vitalidade · Sangue", price: 32 },
    flor_lotus: { tag: "Arcano · Pureza", price: 35 },
    raiz_forte: { tag: "Vigor · Fortitude", price: 32 },
    gosma_toxica: { tag: "Peçonha · Corrosão", price: 38 },
    cogumelo_umbrifugo: { tag: "Sombra · Mente", price: 42 },
    essencia_menor: { tag: "Catalisador Menor", price: 0 },
    essencia_maior: { tag: "Catalisador Maior", price: 0 },
    essencia_epica: { tag: "Catalisador Épico", price: 0 },
  };

  // ---------------------------------------------------------
  // RECEITAS E POÇÕES REAIS (INTEGRADAS AO INVENTÁRIO E COMBATE)
  // ---------------------------------------------------------
  const DEFAULT_KNOWN_RECIPES = [
    "pocao_cura_menor",
    "elixir_mana_cristal",
    "tonico_vigor",
  ];

  const RECEITAS = [
    {
      id: "pocao_cura_menor",
      ingredientes: ["erva_sangue", "erva_sangue"],
      hint: "Duas doses do mesmo broto carmesim restauram ferimentos comuns.",
      potion: {
        name: "Poção de Cura Menor",
        type: "consumivel_hp",
        rarity: "Incomum",
        power: 140,
        color: "#ef4444",
        svg: "/assets/images/icons/health.svg",
        desc: "Restaura 140 de Vida imediatamente. Usável no combate ou exploração.",
      },
    },
    {
      id: "elixir_vida_puro",
      ingredientes: ["erva_sangue", "flor_lotus"],
      hint: "Una o sangue vivo à pureza da flor aquática para amplificar a cura.",
      potion: {
        name: "Elixir de Vida Puro",
        type: "consumivel_hp",
        rarity: "Raro",
        power: 280,
        color: "#f43f5e",
        svg: "/assets/images/icons/health.svg",
        desc: "Restaura 280 de Vida com pureza alquímica superior.",
      },
    },
    {
      id: "elixir_mana_cristal",
      ingredientes: ["flor_lotus", "flor_lotus"],
      hint: "Pétalas gêmeas de Lótus condensam pura energia arcana.",
      potion: {
        name: "Elixir de Mana Cristalina",
        type: "consumivel_mp",
        rarity: "Incomum",
        power: 160,
        color: "#38bdf8",
        svg: "/assets/images/icons/mana.svg",
        desc: "Restaura 160 de Mana imediatamente.",
      },
    },
    {
      id: "tonico_vigor",
      ingredientes: ["raiz_forte", "flor_lotus"],
      hint: "Raiz firme banhada em néctar de lótus devolve o fôlego das expedições.",
      potion: {
        name: "Tônico de Vigor Abissal",
        type: "consumivel_stamina",
        rarity: "Incomum",
        power: 65,
        color: "#f59e0b",
        svg: "/assets/images/icons/status/regen.svg",
        desc: "Restaura 65 de Estamina para explorar masmorras e escavar a mina.",
      },
    },
    {
      id: "pocao_fortitude",
      ingredientes: ["raiz_forte", "raiz_forte"],
      hint: "Raízes duplamente prensadas endurecem a pele como granito.",
      potion: {
        name: "Poção da Fortitude Pétrea",
        type: "consumivel_buff",
        rarity: "Raro",
        power: 22,
        color: "#eab308",
        svg: "/assets/images/icons/status/buff_def.svg",
        desc: "Concede +22% de Defesa pelos próximos 3 combates.",
        buffData: {
          stat: "defMult",
          value: 0.22,
          combatsLeft: 3,
          shortLabel: "+22% DEF",
        },
      },
    },
    {
      id: "veneno_carrasco",
      ingredientes: ["gosma_toxica", "cogumelo_umbrifugo"],
      hint: "Peçonha viscosa fermentada com esporos das trevas aguça golpes letais.",
      potion: {
        name: "Veneno do Carrasco",
        type: "consumivel_buff",
        rarity: "Raro",
        power: 18,
        color: "#22c55e",
        svg: "/assets/images/icons/status/poison.svg",
        desc: "Concede +15% Crítico e +25% Chance de Veneno por 3 combates.",
        buffData: {
          stat: "poisonCrit",
          value: 0.15,
          poisonValue: 0.25,
          combatsLeft: 3,
          shortLabel: "+15% CRIT · VENENO",
        },
      },
    },
    {
      id: "tonico_clareza",
      ingredientes: ["flor_lotus", "cogumelo_umbrifugo"],
      hint: "Equilibre a luz da lótus com o fungo umbrífugo para acalmar o espírito.",
      potion: {
        name: "Tônico da Clareza Mental",
        type: "consumivel_sanity",
        rarity: "Raro",
        power: 120,
        sanityPower: 40,
        color: "#c084fc",
        svg: "/assets/images/icons/mana.svg",
        desc: "Restaura 120 de Mana e +40 de Sanidade mental.",
      },
    },
    {
      id: "elixir_furia_carmesim",
      ingredientes: ["erva_sangue", "raiz_forte", "essencia_menor"],
      hint: "Sangue, raiz e um catalisador menor despertam a fúria ancestral.",
      potion: {
        name: "Elixir da Fúria Carmesim",
        type: "consumivel_buff",
        rarity: "Épico",
        power: 20,
        color: "#fb923c",
        svg: "/assets/images/icons/status/buff_atk.svg",
        desc: "Concede +20% de Ataque pelos próximos 3 combates.",
        buffData: {
          stat: "atkMult",
          value: 0.2,
          combatsLeft: 3,
          shortLabel: "+20% ATK",
        },
      },
    },
    {
      id: "elixir_sangue_ancestral",
      ingredientes: ["erva_sangue", "erva_sangue", "essencia_maior"],
      hint: "Dupla dose carmesim catalisada por Essência Maior recria a vitalidade plena.",
      potion: {
        name: "Elixir de Sangue Ancestral",
        type: "consumivel_hp",
        rarity: "Épico",
        power: 9999,
        fullHeal: true,
        color: "#e11d48",
        svg: "/assets/images/icons/status/lifesteal.svg",
        desc: "Restaura 100% da sua Vida Máxima instantaneamente.",
      },
    },
    {
      id: "panaceia_santuario",
      ingredientes: ["erva_sangue", "flor_lotus", "essencia_epica"],
      hint: "A obra-prima proibida: sangue, lótus e Essência Épica em união perfeita.",
      potion: {
        name: "Panaceia do Santuário",
        type: "consumivel_panacea",
        rarity: "Lendário",
        power: 9999,
        fullHeal: true,
        color: "#fbbf24",
        svg: "/assets/images/icons/status/regen.svg",
        desc: "Restaura 100% HP, Mana e Estamina + concede +15% ATK e DEF por 3 combates.",
        buffData: {
          stat: "allMult",
          value: 0.15,
          combatsLeft: 3,
          shortLabel: "+15% ATK/DEF",
        },
      },
    },
  ];

  const VOLATILE_POTION = {
    name: "Destilado Volátil",
    type: "consumivel_hp",
    rarity: "Normal",
    power: 55,
    color: "#f59e0b",
    svg: "/assets/images/icons/status/burn.svg",
    desc: "Uma mistura experimental instável. Restaura 55 de Vida com gosto duvidoso.",
  };

  let ingredientesDb = {};
  let frascoAtual = [];
  let lastCraftedIndex = -1;
  let dndBound = false;

  // ---------------------------------------------------------
  // HELPERS DE ESTADO & HEROI
  // ---------------------------------------------------------
  function getHeroSafe() {
    if (typeof getActiveHero === "function") return getActiveHero();
    if (window.hero) return window.hero;
    return null;
  }

  function ensureHeroAlchemyState(hero) {
    if (!hero) return;
    if (!hero.materials || typeof hero.materials !== "object") {
      hero.materials = {};
    }
    if (!Array.isArray(hero.discoveredRecipes)) {
      hero.discoveredRecipes = [...DEFAULT_KNOWN_RECIPES];
    } else {
      DEFAULT_KNOWN_RECIPES.forEach((rid) => {
        if (!hero.discoveredRecipes.includes(rid)) {
          hero.discoveredRecipes.push(rid);
        }
      });
    }
  }

  function syncDatabase() {
    if (typeof ALL_MATERIALS === "undefined") return;
    const validIds = [...BASIC_HERB_IDS, ...ESSENCE_IDS];
    ALL_MATERIALS.forEach((mat) => {
      if (validIds.includes(mat.id)) {
        ingredientesDb[mat.id] = mat;
      }
    });
  }

  function getStock(hero, matId) {
    if (!hero || !hero.materials) return 0;
    return Math.max(0, Number(hero.materials[matId] || 0));
  }

  function countInCauldron(matId) {
    return frascoAtual.filter((id) => id === matId).length;
  }

  function getRemainingStock(hero, matId) {
    return Math.max(0, getStock(hero, matId) - countInCauldron(matId));
  }

  function normalizeComboKey(ids) {
    return [...ids].sort((a, b) => a.localeCompare(b)).join(",");
  }

  function findMatchingRecipe(ids) {
    if (!ids || ids.length < 2) return null;
    const key = normalizeComboKey(ids);
    return (
      RECEITAS.find((r) => normalizeComboKey(r.ingredientes) === key) || null
    );
  }

  function hexToGlow(hex) {
    const map = {
      "#ef4444": "rgba(239, 68, 68, 0.26)",
      "#22c55e": "rgba(34, 197, 94, 0.25)",
      "#38bdf8": "rgba(56, 189, 248, 0.26)",
      "#d97706": "rgba(217, 119, 6, 0.26)",
      "#a855f7": "rgba(168, 85, 247, 0.28)",
      "#ddd6fe": "rgba(196, 181, 253, 0.25)",
      "#c084fc": "rgba(192, 132, 252, 0.28)",
    };
    return map[hex] || "rgba(16, 185, 129, 0.22)";
  }

  function notify(msg) {
    if (typeof triggerToast === "function") {
      triggerToast(msg);
    }
  }

  function persistAndRefresh() {
    if (typeof commitStorage === "function") commitStorage();
    if (typeof renderAllEngines === "function") {
      renderAllEngines();
    } else {
      refresh();
    }
  }

  // ---------------------------------------------------------
  // RENDER: HEADER PILLS
  // ---------------------------------------------------------
  function renderHeaderPills(hero) {
    const goldEl = document.getElementById("alchemy-gold-val");
    if (goldEl) {
      goldEl.textContent = `${(hero ? hero.gold || 0 : 0).toLocaleString("pt-BR")} PO`;
    }

    const codexEl = document.getElementById("alchemy-codex-progress");
    if (codexEl) {
      const count = hero && hero.discoveredRecipes ? hero.discoveredRecipes.length : 0;
      codexEl.textContent = `${count}/${RECEITAS.length}`;
    }

    const elixirPill = document.getElementById("alchemy-active-elixir-pill");
    if (elixirPill) {
      const elx = hero && hero.activeElixir;
      if (elx && elx.combatsLeft > 0) {
        elixirPill.style.display = "inline-flex";
        elixirPill.innerHTML = `<span class="alchemy-svg-icon" style="width:15px;height:15px;--alc-icon:url('${elx.svg || "/assets/images/icons/status/regen.svg"}');color:${elx.color || "#c084fc"};"></span> <span>${elx.name}</span> <strong>${elx.shortLabel} (${elx.combatsLeft}c)</strong>`;
      } else {
        elixirPill.style.display = "none";
      }
    }
  }

  // ---------------------------------------------------------
  // RENDER: DESPENSA DE INGREDIENTES (ESQUERDA)
  // ---------------------------------------------------------
  function buildIngredientRow(hero, id) {
    const ing = ingredientesDb[id];
    if (!ing) return null;

    const meta = HERB_METADATA[id] || { tag: "Reagente", price: 0 };
    const total = getStock(hero, id);
    const remaining = getRemainingStock(hero, id);
    const row = document.createElement("div");

    row.className = `alchemy-ing-row${remaining <= 0 ? " is-empty" : ""}`;
    row.style.setProperty("--ing-color", ing.color || "#34d399");
    row.draggable = remaining > 0;
    row.title =
      remaining > 0
        ? `Clique ou arraste para adicionar ${ing.name} ao caldeirão`
        : `Sem ${ing.name} disponível`;

    const buyBtnHtml =
      meta.price > 0
        ? `<button type="button" class="alchemy-buy-mini" data-buy-herb="${id}" title="Comprar 1× ${ing.name} por ${meta.price} PO">+1 (${meta.price} PO)</button>`
        : "";

    row.innerHTML = `
      <div class="alchemy-ing-socket">
        <img src="${ing.icon}" alt="${ing.name}" />
      </div>
      <div class="alchemy-ing-meta">
        <span class="alchemy-ing-name">${ing.name}</span>
        <span class="alchemy-ing-tag">${meta.tag}</span>
      </div>
      <div class="alchemy-ing-right">
        <span class="alchemy-stock-badge${remaining <= 0 ? " zero" : ""}">×${remaining}${remaining !== total ? ` / ${total}` : ""}</span>
        ${buyBtnHtml}
      </div>
    `;

    row.addEventListener("click", (e) => {
      const buyBtn = e.target.closest("[data-buy-herb]");
      if (buyBtn) {
        e.stopPropagation();
        buyHerb(id);
        return;
      }
      addIngredient(id);
    });

    row.addEventListener("dragstart", (e) => {
      if (remaining <= 0) {
        e.preventDefault();
        return;
      }
      e.dataTransfer.setData("id", id);
      e.dataTransfer.setData("type", "ingrediente");
    });

    return row;
  }

  function renderIngredientList(hero) {
    const container = document.getElementById("alchemy-ingredients-list");
    if (!container) return;

    syncDatabase();
    container.innerHTML = "";

    BASIC_HERB_IDS.forEach((id) => {
      const row = buildIngredientRow(hero, id);
      if (row) container.appendChild(row);
    });

    const divider = document.createElement("div");
    divider.className = "alchemy-pantry-divider";
    divider.textContent = "Essências Catalisadoras";
    container.appendChild(divider);

    ESSENCE_IDS.forEach((id) => {
      const row = buildIngredientRow(hero, id);
      if (row) container.appendChild(row);
    });
  }

  // ---------------------------------------------------------
  // RENDER: CALDEIRÃO VIVO & PREVIEW (CENTRO)
  // ---------------------------------------------------------
  function renderCauldron(hero) {
    const stage = document.getElementById("alchemy-cauldron-area");
    const slots = document.querySelectorAll("#tab-alquimia .cauldron-slot");
    const labels = document.querySelectorAll("#tab-alquimia .cauldron-slot-label");

    let dominantColor = "#10b981";
    for (let i = 0; i < 3; i++) {
      const slotEl = slots[i];
      const lblEl = labels[i];
      if (!slotEl) continue;

      if (i < frascoAtual.length) {
        const ing = ingredientesDb[frascoAtual[i]];
        const col = (ing && ing.color) || "#34d399";
        dominantColor = col;
        slotEl.classList.add("is-filled");
        slotEl.style.setProperty("--slot-color", col);
        slotEl.title = `Clique para remover ${ing ? ing.name : "reagente"}`;
        slotEl.innerHTML = ing
          ? `<img src="${ing.icon}" alt="${ing.name}" />`
          : "";
        if (lblEl) lblEl.textContent = ing ? ing.name : "";
      } else {
        slotEl.classList.remove("is-filled");
        slotEl.style.removeProperty("--slot-color");
        slotEl.title = "Slot vazio do caldeirão";
        slotEl.innerHTML = `<span class="cauldron-slot-empty-rune">${i + 1}</span>`;
        if (lblEl) lblEl.textContent = "Vazio";
      }
    }

    if (stage) {
      stage.style.setProperty("--cauldron-glow", hexToGlow(dominantColor));
      stage.style.setProperty(
        "--cauldron-border",
        frascoAtual.length > 0 ? dominantColor : "rgba(52, 211, 153, 0.34)",
      );
    }

    renderPreviewBanner(hero);
  }

  function renderPreviewBanner(hero) {
    const previewEl = document.getElementById("alchemy-preview-bar");
    const brewBtn = document.getElementById("alchemy-brew-btn");
    if (!previewEl) return;

    previewEl.className = "alchemy-preview-bar";

    if (frascoAtual.length < 2) {
      previewEl.innerHTML = `
        <div>
          <div class="alchemy-preview-title">Caldeirão em Repouso (${frascoAtual.length}/3)</div>
          <div class="alchemy-preview-sub">Adicione pelo menos 2 reagentes para iniciar a destilação.</div>
        </div>
        <span class="alchemy-preview-badge" style="color:#94a3b8;background:rgba(148,163,184,0.12);">Aguardando</span>
      `;
      if (brewBtn) brewBtn.disabled = true;
      return;
    }

    if (brewBtn) brewBtn.disabled = false;

    const match = findMatchingRecipe(frascoAtual);
    const isKnown =
      match &&
      hero &&
      hero.discoveredRecipes &&
      hero.discoveredRecipes.includes(match.id);

    if (match && isKnown) {
      previewEl.classList.add("preview-known");
      previewEl.innerHTML = `
        <div>
          <div class="alchemy-preview-title" style="color:${match.potion.color};">${match.potion.name}</div>
          <div class="alchemy-preview-sub">${match.potion.desc}</div>
        </div>
        <span class="alchemy-preview-badge" style="color:#6ee7b7;background:rgba(16,185,129,0.18);border:1px solid rgba(52,211,153,0.4);">Fórmula Conhecida</span>
      `;
    } else if (match) {
      previewEl.classList.add("preview-mystery");
      previewEl.innerHTML = `
        <div>
          <div class="alchemy-preview-title" style="color:#e9d5ff;">Reação Harmônica Detectada!</div>
          <div class="alchemy-preview-sub">Os vapores estabilizam em brilho intenso — destile para revelar uma nova fórmula!</div>
        </div>
        <span class="alchemy-preview-badge" style="color:#e9d5ff;background:rgba(168,85,247,0.24);border:1px solid rgba(192,132,252,0.45);">Fórmula Inédita</span>
      `;
    } else {
      previewEl.classList.add("preview-volatile");
      previewEl.innerHTML = `
        <div>
          <div class="alchemy-preview-title" style="color:#fcd34d;">Reação Volátil</div>
          <div class="alchemy-preview-sub">Combinação desconhecida — gerará um Destilado Volátil (+55 HP).</div>
        </div>
        <span class="alchemy-preview-badge" style="color:#fcd34d;background:rgba(245,158,11,0.16);border:1px solid rgba(245,158,11,0.4);">Instável</span>
      `;
    }
  }

  // ---------------------------------------------------------
  // RENDER: CÓDICE DE FÓRMULAS (DIREITA)
  // ---------------------------------------------------------
  function hasStockForRecipe(hero, recipe) {
    const needed = {};
    recipe.ingredientes.forEach((id) => {
      needed[id] = (needed[id] || 0) + 1;
    });
    return Object.entries(needed).every(
      ([id, qty]) => getStock(hero, id) >= qty,
    );
  }

  function renderCodex(hero) {
    const container = document.getElementById("alchemy-codex-list");
    if (!container) return;

    container.innerHTML = "";
    const discovered = (hero && hero.discoveredRecipes) || [];

    RECEITAS.forEach((rec) => {
      const unlocked = discovered.includes(rec.id);
      const card = document.createElement("div");

      if (!unlocked) {
        card.className = "alchemy-recipe-card is-locked";
        card.innerHTML = `
          <div class="alchemy-recipe-head">
            <span class="alchemy-recipe-name" style="color:#94a3b8;">Fórmula Selada (${rec.ingredientes.length} reagentes)</span>
            <span class="alchemy-recipe-rarity">${rec.potion.rarity}</span>
          </div>
          <div class="alchemy-locked-hint">"${rec.hint}"</div>
        `;
        container.appendChild(card);
        return;
      }

      const canLoad = hasStockForRecipe(hero, rec);
      card.className = "alchemy-recipe-card";
      card.style.setProperty("--rec-color", rec.potion.color);

      const counts = {};
      rec.ingredientes.forEach((id) => {
        counts[id] = (counts[id] || 0) + 1;
      });

      const chipsHtml = Object.entries(counts)
        .map(([id, qty]) => {
          const mat = ingredientesDb[id];
          const ok = getStock(hero, id) >= qty;
          const iconHtml = mat ? `<img src="${mat.icon}" alt="${mat.name}" />` : "";
          const label = mat ? mat.name.split(" ")[0] : id;
          return `<span class="alchemy-recipe-ing-chip${ok ? "" : " missing"}">${iconHtml}${qty}× ${label}</span>`;
        })
        .join("");

      card.innerHTML = `
        <div class="alchemy-recipe-head">
          <span class="alchemy-recipe-name">${rec.potion.name}</span>
          <span class="alchemy-recipe-rarity">${rec.potion.rarity}</span>
        </div>
        <div class="alchemy-recipe-effect">${rec.potion.desc}</div>
        <div class="alchemy-recipe-foot">
          <div class="alchemy-recipe-ings">${chipsHtml}</div>
          <button type="button" class="alchemy-load-btn" data-load-recipe="${rec.id}" ${canLoad ? "" : "disabled"}>Carregar</button>
        </div>
      `;

      const loadBtn = card.querySelector("[data-load-recipe]");
      if (loadBtn) {
        loadBtn.addEventListener("click", () => loadRecipeIntoCauldron(rec.id));
      }

      container.appendChild(card);
    });
  }

  // ---------------------------------------------------------
  // AÇÕES DO JOGADOR
  // ---------------------------------------------------------
  function addIngredient(id) {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureHeroAlchemyState(hero);
    syncDatabase();

    if (!ingredientesDb[id]) return;
    if (frascoAtual.length >= 3) {
      notify("O caldeirão já está cheio (máximo 3 reagentes).");
      return;
    }
    if (getRemainingStock(hero, id) <= 0) {
      notify(`Você não possui ${ingredientesDb[id].name} em estoque.`);
      return;
    }

    frascoAtual.push(id);
    if (window.AudioEngine) window.AudioEngine.play("cauldron_splash");
    renderIngredientList(hero);
    renderCauldron(hero);
  }

  function removeSlot(index) {
    const hero = getHeroSafe();
    if (index < 0 || index >= frascoAtual.length) return;
    frascoAtual.splice(index, 1);
    if (window.AudioEngine) window.AudioEngine.play("potion_cork");
    renderIngredientList(hero);
    renderCauldron(hero);
  }

  function loadRecipeIntoCauldron(recipeId) {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureHeroAlchemyState(hero);

    const rec = RECEITAS.find((r) => r.id === recipeId);
    if (!rec) return;
    if (!hasStockForRecipe(hero, rec)) {
      notify("Reagentes insuficientes para carregar esta fórmula.");
      return;
    }

    frascoAtual = [...rec.ingredientes];
    if (window.AudioEngine) window.AudioEngine.play("cauldron_splash");
    renderIngredientList(hero);
    renderCauldron(hero);
  }

  function buyHerb(id) {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureHeroAlchemyState(hero);
    syncDatabase();

    const meta = HERB_METADATA[id];
    const ing = ingredientesDb[id];
    if (!meta || meta.price <= 0 || !ing) return;

    if ((hero.gold || 0) < meta.price) {
      notify(`Ouro insuficiente! São necessários ${meta.price} PO.`);
      return;
    }

    hero.gold -= meta.price;
    hero.materials[id] = (hero.materials[id] || 0) + 1;
    if (window.AudioEngine) window.AudioEngine.play("coins");
    notify(`Comprado: +1 ${ing.name} (-${meta.price} PO).`);
    persistAndRefresh();
  }

  function forageHerbs() {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureHeroAlchemyState(hero);
    syncDatabase();

    const cost = 15;
    if ((hero.stamina || 0) < cost) {
      notify(`Estamina insuficiente! Necessário ${cost} de Estamina para forragear.`);
      return;
    }

    hero.stamina -= cost;
    const totalFound = 2 + Math.floor(Math.random() * 3); // 2 a 4 ervas
    const gained = {};
    for (let i = 0; i < totalFound; i++) {
      const pick =
        BASIC_HERB_IDS[Math.floor(Math.random() * BASIC_HERB_IDS.length)];
      hero.materials[pick] = (hero.materials[pick] || 0) + 1;
      gained[pick] = (gained[pick] || 0) + 1;
    }

    const summary = Object.entries(gained)
      .map(([id, qty]) => `+${qty} ${ingredientesDb[id] ? ingredientesDb[id].name : id}`)
      .join(", ");
    if (window.AudioEngine) window.AudioEngine.play("bag_rustle");
    notify(`Coleta concluída: ${summary}!`);
    persistAndRefresh();
  }

  function buildInventoryPotionItem(def) {
    const item = {
      name: def.name,
      type: def.type,
      rarity: def.rarity,
      power: def.power,
      desc: def.desc,
      icon: def.svg,
      color: def.color,
    };
    if (def.fullHeal) item.fullHeal = true;
    if (def.sanityPower) item.sanityPower = def.sanityPower;
    if (def.buffData) item.buffData = { ...def.buffData };
    return item;
  }

  function renderResultShowcase(def, isNewDiscovery, invIndex) {
    const box = document.getElementById("alchemy-result-display");
    if (!box) return;

    const kicker = isNewDiscovery
      ? "NOVA FÓRMULA DESCOBERTA · ADICIONADO AO BAÚ"
      : `${def.rarity.toUpperCase()} · ADICIONADO AO INVENTÁRIO`;

    const drinkBtnHtml =
      invIndex >= 0
        ? `<button type="button" class="alchemy-result-drink-btn" onclick="window.AlquimiaEngine.beberUltima()">Beber Agora</button>`
        : "";

    box.innerHTML = `
      <div class="alchemy-result-showcase" style="--res-color:${def.color};">
        <div class="alchemy-result-emblem">
          <span class="alchemy-svg-icon" style="width:30px;height:30px;--alc-icon:url('${def.svg}');"></span>
        </div>
        <div class="alchemy-result-info">
          <div class="alchemy-result-kicker">${kicker}</div>
          <div class="alchemy-result-name">${def.name}</div>
          <div class="alchemy-result-desc">${def.desc}</div>
        </div>
        ${drinkBtnHtml}
      </div>
    `;
  }

  function misturar() {
    const hero = getHeroSafe();
    if (!hero) return;
    ensureHeroAlchemyState(hero);
    syncDatabase();

    if (frascoAtual.length < 2) {
      notify("Adicione pelo menos 2 reagentes ao caldeirão!");
      return;
    }

    // Valida estoque real antes de consumir
    const needed = {};
    frascoAtual.forEach((id) => {
      needed[id] = (needed[id] || 0) + 1;
    });
    for (const [id, qty] of Object.entries(needed)) {
      if (getStock(hero, id) < qty) {
        notify("Estoque insuficiente de reagentes para concluir a destilação.");
        frascoAtual = [];
        refresh();
        return;
      }
    }

    // Consome materiais reais
    Object.entries(needed).forEach(([id, qty]) => {
      hero.materials[id] = Math.max(0, getStock(hero, id) - qty);
    });

    const match = findMatchingRecipe(frascoAtual);
    let isNewDiscovery = false;
    const potionDef = match ? match.potion : VOLATILE_POTION;

    if (match && !hero.discoveredRecipes.includes(match.id)) {
      hero.discoveredRecipes.push(match.id);
      isNewDiscovery = true;
    }

    const craftedItem = buildInventoryPotionItem(potionDef);
    hero.inventory = hero.inventory || [];
    if (typeof window.addConsumableToInventory === "function") {
      lastCraftedIndex = window.addConsumableToInventory(hero, craftedItem, 1);
    } else {
      hero.inventory.push(craftedItem);
      lastCraftedIndex = hero.inventory.length - 1;
    }
    if (window.AchievementsEngine && typeof window.AchievementsEngine.recordStat === "function") {
      window.AchievementsEngine.recordStat("alchemies", 1);
    }

    // Pulso visual no caldeirão + partículas alquímicas
    if (window.AudioEngine) {
      window.AudioEngine.play("cauldron_brew");
      if (isNewDiscovery) window.AudioEngine.play("reward");
      else if (!match) window.AudioEngine.play("temper_fail", { volume: 0.7 });
    }
    const stage = document.getElementById("alchemy-cauldron-area");
    if (stage) {
      stage.classList.remove("is-brewing");
      void stage.offsetWidth;
      stage.classList.add("is-brewing");
      if (window.JuiceEngine) {
        const c = window.JuiceEngine.getAnchorCenter(stage);
        window.JuiceEngine.spawnSparks(c.x, c.y, {
          count: isNewDiscovery ? 16 : 10,
          color: isNewDiscovery ? "#fbbf24" : "#34d399",
          spread: 85,
          gravity: -35,
          size: 5,
        });
        window.JuiceEngine.spawnImpactRing(c.x, c.y, isNewDiscovery ? "#fbbf24" : "#34d399", 95, 380);
        window.JuiceEngine.shake(isNewDiscovery ? "light" : "micro");
      }
    }

    frascoAtual = [];
    renderResultShowcase(potionDef, isNewDiscovery, lastCraftedIndex);

    notify(
      isNewDiscovery
        ? `Nova fórmula desbloqueada: ${potionDef.name}!`
        : `Destilado: ${potionDef.name} adicionado ao inventário.`,
    );

    persistAndRefresh();
  }

  function beberUltima() {
    const hero = getHeroSafe();
    if (!hero || !hero.inventory) return;
    if (lastCraftedIndex < 0 || lastCraftedIndex >= hero.inventory.length) {
      notify("Esta poção já foi consumida ou movida.");
      return;
    }
    const idx = lastCraftedIndex;
    lastCraftedIndex = -1;
    if (typeof window.useConsumable === "function") {
      window.useConsumable(idx);
    }
    const box = document.getElementById("alchemy-result-display");
    if (box) {
      box.innerHTML = `<span class="alchemy-result-idle">Elixir consumido! Caldeirão pronto para nova destilação.</span>`;
    }
  }

  function limparFrasco() {
    const hero = getHeroSafe();
    frascoAtual = [];
    if (window.AudioEngine) window.AudioEngine.play("potion_cork");
    if (hero) {
      renderIngredientList(hero);
      renderCauldron(hero);
    }
    const box = document.getElementById("alchemy-result-display");
    if (box) {
      box.innerHTML = `<span class="alchemy-result-idle">Caldeirão limpo e pronto para nova fórmula.</span>`;
    }
  }

  // ---------------------------------------------------------
  // BIND DE DRAG & DROP E CLIQUE NOS SLOTS
  // ---------------------------------------------------------
  function bindInteractiveEvents() {
    if (dndBound) return;
    const cauldronArea = document.getElementById("alchemy-cauldron-area");
    if (!cauldronArea) return;

    cauldronArea.addEventListener("dragover", (e) => {
      e.preventDefault();
      cauldronArea.classList.add("drag-hover");
    });

    cauldronArea.addEventListener("dragleave", () => {
      cauldronArea.classList.remove("drag-hover");
    });

    cauldronArea.addEventListener("drop", (e) => {
      e.preventDefault();
      cauldronArea.classList.remove("drag-hover");
      const id = e.dataTransfer.getData("id");
      if (id) addIngredient(id);
    });

    const slots = document.querySelectorAll("#tab-alquimia .cauldron-slot");
    slots.forEach((slotEl, idx) => {
      slotEl.addEventListener("click", () => removeSlot(idx));
    });

    dndBound = true;
  }

  function refresh() {
    const hero = getHeroSafe();
    syncDatabase();
    bindInteractiveEvents();

    if (hero) {
      ensureHeroAlchemyState(hero);
      // Limpa itens no caldeirão se o estoque real diminuiu fora da aba
      const usedCount = {};
      frascoAtual = frascoAtual.filter((id) => {
        usedCount[id] = (usedCount[id] || 0) + 1;
        return getStock(hero, id) >= usedCount[id];
      });
    }

    renderHeaderPills(hero);
    renderIngredientList(hero);
    renderCauldron(hero);
    renderCodex(hero);
  }

  function init() {
    refresh();
  }

  setTimeout(init, 500);

  return {
    init,
    refresh,
    misturar,
    limparFrasco,
    forageHerbs,
    buyHerb,
    beberUltima,
    removeSlot,
    addIngredient,
  };
})();
