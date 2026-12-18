// =========================================================================
//  FUSION ENGINE 2.0 — ALTAR DE FUSÃO ARCANA (SINERGIAS + OLLAMA + GUARDRAILS)
// =========================================================================

(function () {
  let slot1Id = null;
  let slot2Id = null;
  let isChanneling = false;
  let lastRevealedFusionId = null;
  let reforgingId = null;

  const EFFECT_LABELS = {
    burn: "Queimadura",
    poison: "Veneno",
    bleed: "Sangramento",
    stun: "Atordoamento",
    freeze: "Congelamento",
    blind: "Cegueira",
    armor_break: "Quebra de Armadura",
    ignoreDef: "Penetração de Armadura",
    lifeSteal: "Roubo de Vida",
    buff_def: "Bônus de Defesa",
    buff_atk: "Bônus de Ataque",
    heal: "Cura Vital",
    regen: "Regeneração",
    reflectDmg: "Reflexão de Dano",
  };

  const EFFECT_ALIASES = {
    lifesteal: "lifeSteal",
    armorBreak: "armor_break",
    ignoredef: "ignoreDef",
    reflect: "reflectDmg",
    reflectdmg: "reflectDmg",
  };

  const STAT_DISPLAY_NAMES = {
    forca: "Força",
    constituicao: "Constituição",
    agilidade: "Agilidade",
    inteligencia: "Inteligência",
    sabedoria: "Sabedoria",
  };

  const RESONANCE_MATRIX = [
    {
      match: (e1, e2) => hasPair(e1, e2, "burn", "poison"),
      name: "Combustão Tóxica",
      bonusEffect: { type: "burn", chance: 0.65, duration: 3 },
      flavorPrefix: "Fulgor Pútrido",
    },
    {
      match: (e1, e2) =>
        hasPair(e1, e2, "freeze", "stun") || hasPair(e1, e2, "freeze", "ignoreDef"),
      name: "Estilhaço Glacial",
      bonusEffect: { type: "armor_break", chance: 0.7, duration: 2 },
      flavorPrefix: "Ruptura Ártica",
    },
    {
      match: (e1, e2) => hasPair(e1, e2, "bleed", "lifeSteal"),
      name: "Ceifa Carmesim",
      bonusEffect: { type: "lifeSteal", value: 0.25 },
      flavorPrefix: "Sede de Sangue",
    },
    {
      match: (e1, e2) =>
        hasPair(e1, e2, "heal", "buff_def") || hasPair(e1, e2, "heal", "reflectDmg"),
      name: "Égide Consagrada",
      bonusEffect: { type: "reflectDmg", value: 0.4, duration: 2 },
      flavorPrefix: "Bastião Sagrado",
    },
    {
      match: (e1, e2) => hasPair(e1, e2, "buff_def", "reflectDmg"),
      name: "Muralha de Espinhos",
      bonusEffect: { type: "buff_def", value: 28, duration: 3 },
      flavorPrefix: "Baluarte Punitivo",
    },
    {
      match: (e1, e2) =>
        hasPair(e1, e2, "stun", "ignoreDef") || hasPair(e1, e2, "stun", "bleed"),
      name: "Ruptura Brutal",
      bonusEffect: { type: "ignoreDef", value: 0.35 },
      flavorPrefix: "Martelo Abissal",
    },
    {
      match: (e1, e2) => hasPair(e1, e2, "poison", "bleed"),
      name: "Necrose Venenosa",
      bonusEffect: { type: "poison", chance: 0.65, duration: 3 },
      flavorPrefix: "Peçonha Mortal",
    },
    {
      match: (e1, e2) =>
        hasPair(e1, e2, "blind", "burn") || hasPair(e1, e2, "blind", "stun"),
      name: "Eclipse Cegante",
      bonusEffect: { type: "blind", chance: 0.6, duration: 2 },
      flavorPrefix: "Véu do Eclipse",
    },
  ];

  function hasPair(a, b, x, y) {
    return (a === x && b === y) || (a === y && b === x);
  }

  function clampNum(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function notifyUser(msg) {
    if (typeof triggerToast === "function") triggerToast(msg);
  }

  function persistChanges() {
    if (typeof commitStorage === "function") commitStorage();
  }

  function getClassKey(hero) {
    if (!hero || !hero.class) return "Guerreiro";
    if (typeof getGrimoireClassKey === "function") return getGrimoireClassKey(hero.class);
    return hero.class === "Bárbaro" ? "Barbaro" : hero.class;
  }

  function getClassSkills(hero) {
    const classKey = getClassKey(hero);
    if (typeof MASTER_SKILLS_DATA === "undefined") return [];
    return MASTER_SKILLS_DATA[classKey] || [];
  }

  function getHeroSafe() {
    if (typeof getActiveHero === "function") return getActiveHero();
    if (typeof appState !== "undefined" && appState && appState.activeSlotIndex !== null) {
      return appState.slots[appState.activeSlotIndex] || null;
    }
    return null;
  }

  function isSkillAlreadyFusion(skill) {
    if (!skill) return false;
    return Boolean(skill.isFusion || String(skill.id || "").startsWith("f_"));
  }

  function getNormalizedRecipeKey(id1, id2) {
    const sorted = [String(id1), String(id2)].sort();
    return sorted[0] + "+" + sorted[1];
  }

  function findCanonicalRecipe(classKey, id1, id2) {
    if (
      typeof MASTER_FUSION_RECIPES === "undefined" ||
      typeof MASTER_FUSION_DATA === "undefined"
    ) {
      return null;
    }
    const canonicalId =
      MASTER_FUSION_RECIPES[id1 + "+" + id2] ||
      MASTER_FUSION_RECIPES[id2 + "+" + id1];
    if (!canonicalId) return null;
    const list = MASTER_FUSION_DATA[classKey] || [];
    const found = list.find((s) => s.id === canonicalId);
    return found ? { canonicalId, data: found } : null;
  }

  // Construtores sanitizados por tipo de efeito (guardrails matemáticos)
  function buildDotEffect(type, src) {
    return {
      type,
      chance: clampNum(Number(src.chance) || 0.55, 0.35, 0.75),
      duration: clampNum(Math.round(Number(src.duration) || 3), 2, 3),
    };
  }

  function buildControlEffect(type, src) {
    return {
      type,
      chance: clampNum(Number(src.chance) || 0.45, 0.25, 0.65),
      duration: clampNum(Math.round(Number(src.duration) || 2), 1, 2),
    };
  }

  const EFFECT_BUILDERS = {
    burn: (src) => buildDotEffect("burn", src),
    poison: (src) => buildDotEffect("poison", src),
    bleed: (src) => buildDotEffect("bleed", src),
    stun: (src) => buildControlEffect("stun", src),
    freeze: (src) => buildControlEffect("freeze", src),
    blind: (src) => buildControlEffect("blind", src),
    armor_break: (src) => buildControlEffect("armor_break", src),
    ignoreDef: (src) => ({
      type: "ignoreDef",
      value: clampNum(Number(src.value) || 0.35, 0.2, 0.5),
    }),
    lifeSteal: (src) => ({
      type: "lifeSteal",
      value: clampNum(Number(src.value) || 0.22, 0.12, 0.35),
    }),
    buff_def: (src) => ({
      type: "buff_def",
      value: clampNum(Math.round(Number(src.value) || 26), 15, 45),
      duration: clampNum(Math.round(Number(src.duration) || 3), 2, 3),
    }),
    buff_atk: (src) => ({
      type: "buff_atk",
      value: clampNum(Math.round(Number(src.value) || 22), 12, 35),
      duration: clampNum(Math.round(Number(src.duration) || 3), 2, 3),
    }),
    reflectDmg: (src) => ({
      type: "reflectDmg",
      value: clampNum(Number(src.value) || 0.45, 0.25, 0.65),
      duration: clampNum(Math.round(Number(src.duration) || 3), 2, 3),
    }),
    heal: (src) => ({
      type: "heal",
      ratio: clampNum(Number(src.ratio) || 1.8, 1.2, 3.2),
    }),
    regen: (src) => ({
      type: "regen",
      value: clampNum(Number(src.value) || 0.1, 0.06, 0.16),
      duration: 3,
    }),
  };

  function buildSanitizedEffect(rawType, fallbackSourceEffect = null) {
    const raw = String(rawType || "").trim();
    const type = EFFECT_ALIASES[raw] || raw;
    const builder = EFFECT_BUILDERS[type];

    if (!builder) {
      if (fallbackSourceEffect && fallbackSourceEffect.type) {
        return JSON.parse(JSON.stringify(fallbackSourceEffect));
      }
      return null;
    }

    const src =
      fallbackSourceEffect && fallbackSourceEffect.type === type
        ? fallbackSourceEffect
        : {};
    return builder(src);
  }

  function formatEffectLabel(eff) {
    if (!eff || !eff.type) return "Impacto Direto";
    const name = EFFECT_LABELS[eff.type] || eff.type;
    if (eff.chance) {
      const pct = Math.round(eff.chance * 100);
      const dur = eff.duration || 2;
      return `${name} (${pct}% · ${dur}t)`;
    }
    const pctTypes = ["ignoreDef", "lifeSteal", "reflectDmg", "regen"];
    if (pctTypes.includes(eff.type)) {
      const pct = Math.round((eff.value || 0.25) * 100);
      const durPart = eff.duration ? " · " + eff.duration + "t" : "";
      return `${name} (${pct}%${durPart})`;
    }
    if (eff.type === "buff_def" || eff.type === "buff_atk") {
      return `${name} (+${eff.value || 20} · ${eff.duration || 3}t)`;
    }
    if (eff.type === "heal") {
      return `${name} (×${eff.ratio || 1.8})`;
    }
    return name;
  }

  // =========================================================================
  //  MOTOR DE ANÁLISE DE SINERGIA & MATEMÁTICA DETERMINÍSTICA
  // =========================================================================
  function resolveFusionTier(s1, s2, canonical, resMatch) {
    if (canonical) {
      return {
        tier: "canonical",
        tierLabel: "✦ Receita Canônica da Classe",
        tierColor: "#fbbf24",
        powerBonus: 0.15,
      };
    }
    const isCrossElement =
      Boolean(s1.type && s2.type) &&
      String(s1.type).toLowerCase() !== String(s2.type).toLowerCase();
    if (resMatch || isCrossElement) {
      return {
        tier: "resonance",
        tierLabel: resMatch ? `✦ Ressonância: ${resMatch.name}` : "✦ Ressonância Elemental",
        tierColor: "#c084fc",
        powerBonus: 0.08,
      };
    }
    return {
      tier: "experimental",
      tierLabel: "Alquimia Experimental (Ollama)",
      tierColor: "#38bdf8",
      powerBonus: 0,
    };
  }

  function resolveFusionEffects(s1, s2, canonical, resMatch) {
    const canonEff = canonical && canonical.data ? canonical.data.effect : null;
    let primaryEffect = null;
    if (canonEff) {
      primaryEffect = buildSanitizedEffect(canonEff.type, canonEff);
    } else if (s1.effect) {
      primaryEffect = buildSanitizedEffect(s1.effect.type, s1.effect);
    } else if (s2.effect) {
      primaryEffect = buildSanitizedEffect(s2.effect.type, s2.effect);
    }

    let secondaryEffect = null;
    if (resMatch && resMatch.bonusEffect) {
      secondaryEffect = buildSanitizedEffect(resMatch.bonusEffect.type, resMatch.bonusEffect);
    } else if (s1.effect && s2.effect && s1.effect.type !== s2.effect.type) {
      secondaryEffect = buildSanitizedEffect(s2.effect.type, s2.effect);
    } else if (canonical && s2.effect) {
      secondaryEffect = buildSanitizedEffect(s2.effect.type, s2.effect);
    }

    if (primaryEffect && secondaryEffect && primaryEffect.type === secondaryEffect.type) {
      secondaryEffect = null;
    }
    return { primaryEffect, secondaryEffect };
  }

  function computeFusionRatio(r1Val, r2Val, canonData, powerBonus, isSupreme) {
    if (canonData && typeof canonData.ratio === "number") {
      const mult = isSupreme ? 1.1 : 1.0;
      return parseFloat(Math.min(3.6, canonData.ratio * mult).toFixed(2));
    }
    if (r1Val === 0 && r2Val === 0) return 0;
    return parseFloat(
      clampNum((r1Val + r2Val) * 0.62 * (1 + powerBonus), 1.15, 3.5).toFixed(2),
    );
  }

  function computeFusionCooldown(mathRatio, mathCost, effects) {
    const heavyTypes = ["stun", "freeze", "heal", "reflectDmg"];
    const hasHeavyPrimary = Boolean(
      effects.primaryEffect && heavyTypes.includes(effects.primaryEffect.type),
    );
    const hasDualHighCost = Boolean(
      effects.primaryEffect && effects.secondaryEffect && mathCost >= 36,
    );
    if (mathRatio >= 3.0 || hasDualHighCost) return 4;
    if (mathRatio >= 2.4 || hasHeavyPrimary) return 3;
    return 2;
  }

  function computeFusionMetrics(s1, s2, canonical, powerBonus, isSupreme, effects) {
    const r1Val = Number(s1.ratio) || 0;
    const r2Val = Number(s2.ratio) || 0;
    const bothSupport = r1Val === 0 && r2Val === 0;
    const canonData = canonical ? canonical.data : null;

    const mathRatio = computeFusionRatio(r1Val, r2Val, canonData, powerBonus, isSupreme);
    const hasCanonCost = Boolean(canonData && typeof canonData.cost === "number");
    const rawCost = hasCanonCost
      ? canonData.cost
      : Math.round(((Number(s1.cost) || 15) + (Number(s2.cost) || 15)) * 0.72);
    const mathCost = clampNum(rawCost, 14, 60);
    const cooldown = computeFusionCooldown(mathRatio, mathCost, effects);

    const dominantStat = r1Val >= r2Val ? s1.stats : s2.stats;
    const mainStat = (canonData && canonData.stats) || dominantStat || "forca";
    const fallbackType = bothSupport ? "Suporte" : s1.type || s2.type || "Físico";
    const skillType = (canonData && canonData.type) || fallbackType;

    return { mathRatio, mathCost, cooldown, mainStat, skillType };
  }

  function computeFusionCost(hero, isCanonical) {
    const forgedCount = getForgedFusionsList(hero).length;
    const essenceStock = Number((hero.materials && hero.materials.essencia_menor) || 0);
    const usesEssence = essenceStock >= 2;
    const baseWithEss = isCanonical ? 850 + forgedCount * 350 : 1050 + forgedCount * 400;
    const baseGoldOnly = isCanonical ? 1500 + forgedCount * 450 : 1750 + forgedCount * 500;
    const goldCost = usesEssence ? baseWithEss : baseGoldOnly;
    const essenceCost = usesEssence ? 2 : 0;
    const canAfford = (Number(hero.gold) || 0) >= goldCost;
    return { goldCost, essenceCost, canAfford };
  }

  function validateFusionInputs(hero, s1, s2, id1, id2) {
    if (!s1 || !s2) return "Habilidade base não encontrada.";
    if (id1 === id2) return "Escolha duas habilidades diferentes para fundir.";
    if (isSkillAlreadyFusion(s1) || isSkillAlreadyFusion(s2)) {
      return "Não é possível fundir uma habilidade que já é uma fusão.";
    }
    const r1 = (hero.skills && hero.skills[id1]) || 0;
    const r2 = (hero.skills && hero.skills[id2]) || 0;
    if (r1 <= 0 || r2 <= 0) {
      return "Ambas as habilidades precisam estar aprendidas (Rank 1+).";
    }
    return null;
  }

  function checkAlreadyForged(hero, fusionId) {
    const hasRank = Boolean(hero.skills && hero.skills[fusionId] > 0);
    const hasCustom = Boolean(hero.customFusions && hero.customFusions[fusionId]);
    return hasRank || hasCustom;
  }

  function findResonanceMatch(s1, s2) {
    const e1Type = s1.effect ? s1.effect.type : "";
    const e2Type = s2.effect ? s2.effect.type : "";
    return RESONANCE_MATRIX.find((r) => r.match(e1Type, e2Type)) || null;
  }

  function analyzeFusionPair(hero, id1, id2) {
    if (!hero || !id1 || !id2) return null;
    const classKey = getClassKey(hero);
    const classSkills = getClassSkills(hero);
    const s1 = classSkills.find((s) => s.id === id1);
    const s2 = classSkills.find((s) => s.id === id2);

    const errReason = validateFusionInputs(hero, s1, s2, id1, id2);
    if (errReason) return { valid: false, reason: errReason };

    const r1 = hero.skills[id1] || 1;
    const r2 = hero.skills[id2] || 1;
    const recipeKey = getNormalizedRecipeKey(id1, id2);
    const canonical = findCanonicalRecipe(classKey, id1, id2);
    const fusionId = canonical ? canonical.canonicalId : "f_ai_" + recipeKey.replace("+", "_");
    const alreadyForged = checkAlreadyForged(hero, fusionId);

    const resMatch = findResonanceMatch(s1, s2);
    const tierInfo = resolveFusionTier(s1, s2, canonical, resMatch);
    const isSupreme = r1 >= 3 && r2 >= 3;
    const totalPowerBonus = tierInfo.powerBonus + (isSupreme ? 0.1 : 0);

    const effects = resolveFusionEffects(s1, s2, canonical, resMatch);
    const metrics = computeFusionMetrics(s1, s2, canonical, totalPowerBonus, isSupreme, effects);
    const costInfo = computeFusionCost(hero, Boolean(canonical));

    return {
      valid: true,
      alreadyForged,
      fusionId,
      recipeKey,
      s1,
      s2,
      r1,
      r2,
      ...tierInfo,
      isSupreme,
      canonical,
      resMatch,
      ...metrics,
      ...effects,
      ...costInfo,
    };
  }

  function buildProceduralFlavor(analysis) {
    const { s1, s2, canonical, resMatch, primaryEffect, secondaryEffect } = analysis;
    if (canonical && canonical.data) {
      return {
        name: canonical.data.name,
        title: "Receita Canônica do Grimório",
        desc: canonical.data.desc,
        incantation: `As essências de ${s1.name} e ${s2.name} convergem em ${canonical.data.name}!`,
        passives:
          canonical.data.passives ||
          "Rank 5: Amplifica o poder e os efeitos desta arte lendária.",
        source: "canonical",
      };
    }

    const darkTitles = [
      "Arte Proibida do Crisol",
      "Selo do Eclipse",
      "Liturgia das Cinzas",
      "Técnica do Abismo",
      "Pacto de Sangue e Éter",
    ];
    const hash = (s1.id + s2.id)
      .split("")
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const title = resMatch ? resMatch.name : darkTitles[hash % darkTitles.length];

    const firstWord = (s1.name || "Golpe").split(" ")[0];
    const secondParts = (s2.name || "Sombrio").split(" ");
    const tailWord = secondParts[secondParts.length - 1] || "Arcano";

    let name = `${firstWord} ${tailWord} Abissal`;
    if (resMatch) {
      name = `${resMatch.flavorPrefix}: ${tailWord}`;
    } else if (firstWord.toLowerCase() === tailWord.toLowerCase()) {
      name = `${firstWord} do Eclipse`;
    }

    const effTxt = [primaryEffect, secondaryEffect]
      .filter(Boolean)
      .map(formatEffectLabel)
      .join(" e ");
    const effSuffix = effTxt ? ", desencadeando " + effTxt : "";

    return {
      name,
      title,
      desc: `Funde a cadência de ${s1.name} com o poder de ${s2.name} em um único golpe concentrado${effSuffix}.`,
      incantation: `${name}! As duas técnicas fundem-se em uma só lâmina de poder!`,
      passives: `Rank 5: +35% de poder bruto e sinergia máxima herdada de ${s1.name} e ${s2.name}.`,
      source: "procedural",
    };
  }

  function injectFusionIntoMasterList(hero, fusionObj) {
    const list = getClassSkills(hero);
    if (!Array.isArray(list)) return;
    const idx = list.findIndex((s) => s.id === fusionObj.id);
    if (idx === -1) {
      list.push(fusionObj);
    } else {
      list[idx] = fusionObj;
    }
  }

  function hydrateLegacyFusion(hero, fusionObj) {
    if (!hero || !fusionObj) return fusionObj;
    const classSkills = getClassSkills(hero);
    fusionObj.isFusion = true;
    if (!fusionObj.icon) {
      const parentId = Array.isArray(fusionObj.parents) ? fusionObj.parents[0] : null;
      const parentSkill = parentId
        ? classSkills.find((s) => s.id === parentId)
        : classSkills.find((s) => s.icon && !isSkillAlreadyFusion(s));
      fusionObj.icon = (parentSkill && parentSkill.icon) || "/assets/images/icons/mana.svg";
    }
    if (fusionObj.effect && fusionObj.effect.type) {
      fusionObj.effect = buildSanitizedEffect(fusionObj.effect.type, fusionObj.effect);
    }
    if (fusionObj.secondaryEffect && fusionObj.secondaryEffect.type) {
      fusionObj.secondaryEffect = buildSanitizedEffect(
        fusionObj.secondaryEffect.type,
        fusionObj.secondaryEffect,
      );
    }
    return fusionObj;
  }

  async function fetchOllamaFlavorSafe(heroClass, analysis) {
    if (typeof window.fetchDynamicFusion !== "function") return null;
    const effectSummary =
      [analysis.primaryEffect, analysis.secondaryEffect]
        .filter(Boolean)
        .map(formatEffectLabel)
        .join(" + ") || "Dano amplificado direto";
    try {
      return await window.fetchDynamicFusion(analysis.s1, analysis.s2, heroClass, {
        tierLabel: analysis.tierLabel,
        effectSummary,
        canonicalName: analysis.canonical ? analysis.canonical.data.name : "",
      });
    } catch (err) {
      console.warn("[FusionEngine] Ollama indisponível, usando forja procedural:", err);
      return null;
    }
  }

  function mergeAiSuggestedEffect(primary, secondary, suggestedType) {
    if (!suggestedType) return { primary, secondary };
    const sanitized = buildSanitizedEffect(suggestedType);
    if (!sanitized) return { primary, secondary };
    if (!primary) return { primary: sanitized, secondary };
    if (!secondary && sanitized.type !== primary.type) {
      return { primary, secondary: sanitized };
    }
    return { primary, secondary };
  }

  function deductFusionCost(hero, analysis) {
    hero.gold = Math.max(0, (Number(hero.gold) || 0) - analysis.goldCost);
    if (analysis.essenceCost > 0 && hero.materials) {
      hero.materials.essencia_menor = Math.max(
        0,
        (Number(hero.materials.essencia_menor) || 0) - analysis.essenceCost,
      );
    }
  }

  function createFusionSkillObject(analysis, aiFlavor, fallback) {
    const usedOllama = Boolean(aiFlavor && aiFlavor.name && aiFlavor.desc);
    const mergedEffs = usedOllama
      ? mergeAiSuggestedEffect(
          analysis.primaryEffect,
          analysis.secondaryEffect,
          aiFlavor.suggestedEffect,
        )
      : { primary: analysis.primaryEffect, secondary: analysis.secondaryEffect };

    return {
      usedOllama,
      skill: {
        id: analysis.fusionId,
        name: usedOllama ? aiFlavor.name : fallback.name,
        title: (usedOllama && aiFlavor.title) || fallback.title,
        icon: analysis.s1.icon || analysis.s2.icon || "/assets/images/icons/mana.svg",
        cost: analysis.mathCost,
        ratio: analysis.mathRatio,
        cooldown: analysis.cooldown,
        stats: analysis.mainStat,
        type: analysis.skillType,
        effect: mergedEffs.primary,
        secondaryEffect: mergedEffs.secondary,
        desc: usedOllama ? aiFlavor.desc : fallback.desc,
        incantation: (usedOllama && aiFlavor.incantation) || fallback.incantation,
        passives: (usedOllama && aiFlavor.passives) || fallback.passives,
        isFusion: true,
        parents: [analysis.s1.id, analysis.s2.id],
        parentNames: [analysis.s1.name, analysis.s2.name],
        synergyTier: analysis.tier,
        synergyLabel: analysis.tierLabel,
        isSupreme: analysis.isSupreme,
        source: usedOllama ? "ollama" : fallback.source,
      },
    };
  }

  async function attemptFusion(skillId1, skillId2) {
    const hero = getHeroSafe();
    if (!hero || !hero.skills) {
      return { success: false, message: "Nenhum herói ativo carregado." };
    }

    const analysis = analyzeFusionPair(hero, skillId1, skillId2);
    if (!analysis || !analysis.valid) {
      return {
        success: false,
        message: (analysis && analysis.reason) || "Combinação inválida.",
      };
    }
    if (analysis.alreadyForged) {
      return { success: false, message: "Você já despertou esta fusão no seu Códice." };
    }
    if (!analysis.canAfford) {
      return {
        success: false,
        message: `Ouro insuficiente para o ritual (${analysis.goldCost} PO necessários).`,
      };
    }

    const aiFlavor = await fetchOllamaFlavorSafe(hero.class, analysis);
    const fallback = buildProceduralFlavor(analysis);
    const built = createFusionSkillObject(analysis, aiFlavor, fallback);

    deductFusionCost(hero, analysis);

    if (!hero.customFusions) hero.customFusions = {};
    hero.customFusions[analysis.fusionId] = built.skill;
    hero.skills[analysis.fusionId] = 1;
    injectFusionIntoMasterList(hero, built.skill);

    lastRevealedFusionId = analysis.fusionId;

    if (typeof window.writeAutoDiary === "function") {
      window.writeAutoDiary({
        eventType: "milestone",
        title: `Fusão Desperta: ${built.skill.name}`,
        baseText: `No Altar de Fusão Arcana, uni ${analysis.s1.name} e ${analysis.s2.name} para forjar a arte proibida "${built.skill.name}".`,
      });
    }

    persistChanges();

    return {
      success: true,
      message: `Fusão Desperta: ${built.skill.name}!`,
      skill: built.skill,
      usedOllama: built.usedOllama,
    };
  }

  function loadUnlockedFusions(hero) {
    if (!hero || !hero.class || !hero.skills) return;
    const classKey = getClassKey(hero);
    const fusionDataList =
      typeof MASTER_FUSION_DATA !== "undefined" ? MASTER_FUSION_DATA[classKey] : null;

    if (!hero.customFusions) hero.customFusions = {};

    Object.keys(hero.skills).forEach((skillId) => {
      if ((hero.skills[skillId] || 0) <= 0) return;

      if (hero.customFusions[skillId]) {
        injectFusionIntoMasterList(hero, hydrateLegacyFusion(hero, hero.customFusions[skillId]));
        return;
      }

      if (skillId.startsWith("f_") && fusionDataList) {
        const staticDef = fusionDataList.find((s) => s.id === skillId);
        if (staticDef) {
          const cloned = hydrateLegacyFusion(hero, {
            ...JSON.parse(JSON.stringify(staticDef)),
            isFusion: true,
            synergyTier: "canonical",
            synergyLabel: "✦ Receita Canônica da Classe",
            source: "canonical",
          });
          hero.customFusions[skillId] = cloned;
          injectFusionIntoMasterList(hero, cloned);
        }
      }
    });
  }

  // =========================================================================
  //  UI INTERATIVA DO ALTAR DE FUSÃO ARCANA 2.0 (SUBCOMPONENTES LIMPOS)
  // =========================================================================
  function getForgedFusionsList(hero) {
    if (!hero) return [];
    const map = hero.customFusions || {};
    return Object.values(map).filter((f) => f && hero.skills && hero.skills[f.id] > 0);
  }

  function buildEssenceCardHtml(hero, classKey, sk) {
    const rank = hero.skills[sk.id] || 1;
    const isS1 = sk.id === slot1Id;
    const isS2 = sk.id === slot2Id;
    const otherId = isS1 ? null : slot1Id || slot2Id;
    const isCanonHint = Boolean(
      otherId && otherId !== sk.id && findCanonicalRecipe(classKey, otherId, sk.id),
    );

    const cls = [
      "fusion2-essence-card",
      isS1 ? "is-slot-1" : "",
      isS2 ? "is-slot-2" : "",
      !isS1 && !isS2 && isCanonHint ? "is-canonical-hint" : "",
    ]
      .filter(Boolean)
      .join(" ");

    let marker = "";
    if (isS1) marker = '<span class="fusion2-slot-marker">I</span>';
    else if (isS2) marker = '<span class="fusion2-slot-marker">II</span>';

    const iconHtml = sk.icon
      ? `<img src="${sk.icon}" alt="${escapeHtml(sk.name)}" onerror="this.style.display='none'">`
      : "✦";
    const canonSuffix =
      isCanonHint && !isS1 && !isS2
        ? ' · <span class="fusion2-canon-dot">✦ Receita</span>'
        : "";

    return `
      <button type="button" class="${cls}" onclick="window.FusionEngine.selectSkill('${sk.id}')">
        <div class="fusion2-essence-icon">${iconHtml}${marker}</div>
        <div class="fusion2-essence-info">
          <span class="fusion2-essence-name">${escapeHtml(sk.name)}</span>
          <span class="fusion2-essence-meta">Rank ${rank} · ${escapeHtml(sk.type || "Técnica")}${canonSuffix}</span>
        </div>
      </button>`;
  }

  function buildSlotBoxHtml(hero, skill, slotNum) {
    const twoCls = slotNum === 2 ? "slot-two" : "";
    const tag = slotNum === 1 ? "Essência Primária I" : "Essência Secundária II";
    if (!skill) {
      return `
        <div class="fusion2-slot-box ${twoCls}">
          <span class="fusion2-slot-tag">${tag}</span>
          <span class="fusion2-slot-empty">Clique em uma habilidade à esquerda</span>
        </div>`;
    }
    const rank = hero.skills[skill.id] || 1;
    const imgHtml = skill.icon
      ? `<img src="${skill.icon}" alt="${escapeHtml(skill.name)}" onerror="this.style.display='none'">`
      : "";
    return `
      <div class="fusion2-slot-box ${twoCls} is-filled">
        <button type="button" class="fusion2-slot-clear" onclick="window.FusionEngine.clearSlot(${slotNum})" title="Limpar slot">✕</button>
        <span class="fusion2-slot-tag">${tag}</span>
        <div class="fusion2-slot-picked">
          ${imgHtml}
          <div style="min-width:0;">
            <strong class="fusion2-essence-name">${escapeHtml(skill.name)}</strong>
            <span class="fusion2-essence-meta">Rank ${rank} · ${skill.cost || 0} MP · ×${skill.ratio || 0}</span>
          </div>
        </div>
      </div>`;
  }

  function buildPreviewAndCtaState(preview) {
    if (!preview) {
      return {
        previewHtml: `
          <div class="fusion2-preview-box">
            <div class="fusion2-preview-effects" style="text-align:center;color:#9e91b0;">
              Selecione <strong>duas habilidades base</strong> para calcular sinergia, custo de mana, cooldown e efeitos combinados antes de canalizar.
            </div>
          </div>`,
        ctaDisabled: true,
        ctaLabel: "Canalizar Fusão",
        costHtml: "Custo do Ritual: <strong>850–1.050 PO + 2 Essências</strong> (escala por fusão)",
        costShort: false,
      };
    }

    if (!preview.valid) {
      return {
        previewHtml: `
          <div class="fusion2-preview-box">
            <div class="fusion2-preview-effects" style="color:#fca5a5;">${escapeHtml(preview.reason)}</div>
          </div>`,
        ctaDisabled: true,
        ctaLabel: "Combinação Inválida",
        costHtml: "Custo do Ritual: <strong>—</strong>",
        costShort: false,
      };
    }

    const effParts = [preview.primaryEffect, preview.secondaryEffect]
      .filter(Boolean)
      .map(formatEffectLabel);
    const effLine =
      effParts.length > 0
        ? effParts.join(" + ")
        : "Dano amplificado direto (Ollama pode despertar efeito bônus)";
    const masteryTag = preview.isSupreme
      ? '<span class="fusion2-tier-pill" style="--tier-col:#fde047;">★ Maestria Suprema (+10%)</span>'
      : "";
    const canonLine = preview.canonical
      ? `<br><strong>Identidade Canônica:</strong> ${escapeHtml(preview.canonical.data.name)}`
      : "";
    const powerTxt = preview.mathRatio > 0 ? "×" + preview.mathRatio : "Suporte";
    const statLabel = STAT_DISPLAY_NAMES[preview.mainStat] || preview.mainStat;

    const previewHtml = `
      <div class="fusion2-preview-box">
        <div class="fusion2-synergy-banner">
          <span class="fusion2-tier-pill" style="--tier-col:${preview.tierColor};">${escapeHtml(preview.tierLabel)}</span>
          ${masteryTag}
        </div>
        <div class="fusion2-preview-metrics">
          <div class="fusion2-metric"><span>Poder</span><strong>${powerTxt}</strong></div>
          <div class="fusion2-metric"><span>Custo</span><strong>${preview.mathCost} MP</strong></div>
          <div class="fusion2-metric"><span>Recarga</span><strong>${preview.cooldown} Turnos</strong></div>
          <div class="fusion2-metric"><span>Atributo</span><strong>${escapeHtml(statLabel)}</strong></div>
        </div>
        <div class="fusion2-preview-effects">
          <strong>Efeitos Garantidos:</strong> ${escapeHtml(effLine)}${canonLine}
        </div>
      </div>`;

    const costHtml =
      preview.essenceCost > 0
        ? `Custo do Ritual: <strong>${preview.goldCost} PO</strong> + <strong>${preview.essenceCost} Essências Menores</strong>`
        : `Custo do Ritual (sem Essências): <strong>${preview.goldCost} PO</strong>`;

    let ctaLabel = "Canalizar Fusão Arcana";
    let ctaDisabled = false;
    if (preview.alreadyForged) {
      ctaLabel = "Fusão Já Desperta";
      ctaDisabled = true;
    } else if (isChanneling) {
      ctaLabel = "Canalizando via Ollama...";
      ctaDisabled = true;
    } else if (!preview.canAfford) {
      ctaLabel = "Ouro Insuficiente";
      ctaDisabled = true;
    }

    return {
      previewHtml,
      ctaDisabled,
      ctaLabel,
      costHtml,
      costShort: !preview.canAfford,
    };
  }

  function buildRevealCardHtml(hero) {
    const revealed =
      lastRevealedFusionId && hero.customFusions
        ? hero.customFusions[lastRevealedFusionId]
        : null;
    if (!revealed || !hero.skills || hero.skills[revealed.id] <= 0) return "";

    const isEq = Array.isArray(hero.equippedSkills) && hero.equippedSkills.includes(revealed.id);
    let badgeCol = "#38bdf8";
    let badgeTxt = "Forja Arcana";
    if (revealed.source === "ollama") {
      badgeCol = "#c084fc";
      badgeTxt = "Forjado por Ollama";
    } else if (revealed.source === "canonical") {
      badgeCol = "#fbbf24";
      badgeTxt = "Receita Canônica";
    }

    const quoteHtml = revealed.incantation
      ? `<p class="fusion2-reveal-quote">"${escapeHtml(revealed.incantation)}"</p>`
      : "";
    const equipTxt = isEq ? "Equipada no Combate" : "Equipar no Combate";

    return `
      <div class="fusion2-reveal-card">
        <div class="fusion2-reveal-top">
          <div>
            <h4 class="fusion2-reveal-name">${escapeHtml(revealed.name)}</h4>
            <span class="fusion2-codex-sub">${escapeHtml(revealed.title || "Arte Fundida")} · ${revealed.cost} MP · ${revealed.cooldown || 3}T</span>
          </div>
          <span class="fusion2-tier-pill" style="--tier-col:${badgeCol};">${badgeTxt}</span>
        </div>
        ${quoteHtml}
        <p class="fusion2-reveal-desc">${escapeHtml(revealed.desc)}</p>
        <div class="fusion2-codex-actions">
          <button type="button" class="fusion2-sm-btn btn-equip" onclick="window.FusionEngine.equipFusion('${revealed.id}')">${equipTxt}</button>
        </div>
      </div>`;
  }

  function buildCodexCardHtml(hero, fusion) {
    const isEq = Array.isArray(hero.equippedSkills) && hero.equippedSkills.includes(fusion.id);
    const rank = (hero.skills && hero.skills[fusion.id]) || 1;
    const effs = [fusion.effect, fusion.secondaryEffect]
      .filter(Boolean)
      .map(formatEffectLabel)
      .join(" + ");

    let srcTag = "Arcana";
    if (fusion.source === "ollama") srcTag = "Ollama";
    else if (fusion.source === "canonical") srcTag = "Canônica";

    const isReforging = reforgingId === fusion.id;
    const eqCls = isEq ? " is-equipped" : "";
    const effLine = effs
      ? `<div class="fusion2-codex-sub" style="color:#fde68a;">✦ ${escapeHtml(effs)}</div>`
      : "";
    const equipLabel = isEq ? "Desequipar" : "Equipar";
    const reforgeLabel = isReforging ? "Invocando Ollama..." : "Aprimorar Lore (Ollama)";
    const disAttr = isReforging ? "disabled" : "";
    const iconSrc = fusion.icon || "/assets/images/icons/mana.svg";

    return `
      <article class="fusion2-codex-card${eqCls}">
        <div class="fusion2-codex-head">
          <img src="${iconSrc}" alt="${escapeHtml(fusion.name)}" onerror="this.style.display='none'">
          <div style="min-width:0;flex:1;">
            <h5 class="fusion2-codex-title">${escapeHtml(fusion.name)}</h5>
            <div class="fusion2-codex-sub">Rank ${rank} · ${fusion.cost} MP · ${fusion.cooldown || 3}T · ${srcTag}</div>
          </div>
        </div>
        <p class="fusion2-codex-desc">${escapeHtml(fusion.desc)}</p>
        ${effLine}
        <div class="fusion2-codex-actions">
          <button type="button" class="fusion2-sm-btn btn-equip" onclick="window.FusionEngine.equipFusion('${fusion.id}')">${equipLabel}</button>
          <button type="button" class="fusion2-sm-btn btn-ollama" ${disAttr} onclick="window.FusionEngine.reforgeFlavorWithOllama('${fusion.id}')">${reforgeLabel}</button>
          <button type="button" class="fusion2-sm-btn btn-forget" onclick="window.FusionEngine.forgetFusion('${fusion.id}')" title="Desfazer fusão e recuperar 350 PO">Desfazer</button>
        </div>
      </article>`;
  }

  function syncSelectedSlots(baseUnlocked) {
    if (slot1Id && !baseUnlocked.some((s) => s.id === slot1Id)) slot1Id = null;
    if (slot2Id && !baseUnlocked.some((s) => s.id === slot2Id)) slot2Id = null;
    const s1 = baseUnlocked.find((s) => s.id === slot1Id) || null;
    const s2 = baseUnlocked.find((s) => s.id === slot2Id) || null;
    return { s1, s2 };
  }

  function buildEssenceGridHtml(hero, classKey, baseUnlocked) {
    if (baseUnlocked.length < 2) {
      return '<div class="fusion2-empty-codex" style="grid-column:1 / -1;">Aprenda pelo menos 2 habilidades base no Grimório acima para iniciar fusões arcanas.</div>';
    }
    return baseUnlocked.map((sk) => buildEssenceCardHtml(hero, classKey, sk)).join("");
  }

  function buildCodexListHtml(hero, forgedList) {
    if (forgedList.length === 0) {
      return '<div class="fusion2-empty-codex">Nenhuma arte fundida ainda. Combine duas habilidades acima para gravar sua primeira fusão no Códice.</div>';
    }
    return (
      '<div class="fusion2-codex-grid">' +
      forgedList.map((f) => buildCodexCardHtml(hero, f)).join("") +
      "</div>"
    );
  }

  function renderAltar() {
    const root = document.getElementById("fusion-altar-root");
    if (!root) return;

    const hero = getHeroSafe();
    if (!hero) {
      root.innerHTML =
        '<div class="fusion2-shell"><p style="color:#9e91b0;margin:0;">Carregue um personagem para despertar o Altar de Fusão Arcana.</p></div>';
      return;
    }

    const classKey = getClassKey(hero);
    const baseUnlocked = getClassSkills(hero).filter(
      (s) => !isSkillAlreadyFusion(s) && hero.skills && (hero.skills[s.id] || 0) > 0,
    );

    const { s1, s2 } = syncSelectedSlots(baseUnlocked);
    const preview = s1 && s2 ? analyzeFusionPair(hero, s1.id, s2.id) : null;
    const forgedList = getForgedFusionsList(hero);
    const essenceCount = Number((hero.materials && hero.materials.essencia_menor) || 0);
    const goldCount = Math.floor(Number(hero.gold) || 0);

    const essenceCardsHtml = buildEssenceGridHtml(hero, classKey, baseUnlocked);
    const slot1Html = buildSlotBoxHtml(hero, s1, 1);
    const slot2Html = buildSlotBoxHtml(hero, s2, 2);
    const coreColor = preview && preview.valid ? preview.tierColor : "#a855f7";
    const uiState = buildPreviewAndCtaState(preview);
    const revealHtml = buildRevealCardHtml(hero);
    const codexHtml = buildCodexListHtml(hero, forgedList);

    const channelCls = isChanneling ? " is-channeling" : "";
    const shortCls = uiState.costShort ? " is-short" : "";
    const btnDis = uiState.ctaDisabled ? "disabled" : "";

    root.innerHTML = `
      <div class="fusion2-shell">
        <div class="fusion2-header">
          <div class="fusion2-title-group">
            <div class="fusion2-sigil">
              <span class="fusion2-svg" style="--f-icon: url('/assets/images/icons/mana.svg')"></span>
            </div>
            <div>
              <h3 class="fusion2-title">Altar de Fusão Arcana</h3>
              <p class="fusion2-subtitle">Combine duas técnicas aprendidas para despertar artes híbridas com sinergias reais e suporte criativo do Ollama. Suas habilidades base permanecem intactas.</p>
            </div>
          </div>

          <div class="fusion2-resources">
            <span class="fusion2-res-pill">Ouro: <strong>${goldCount} PO</strong></span>
            <span class="fusion2-res-pill">Essência Menor: <strong>${essenceCount}</strong></span>
            <span class="fusion2-res-pill">Fusões: <strong>${forgedList.length}</strong></span>
            <span class="fusion2-res-pill pill-ollama">Ollama Criativo</span>
          </div>
        </div>

        <div class="fusion2-workspace">
          <div>
            <div class="fusion2-panel-label">
              <span>Essências Aprendidas (${baseUnlocked.length})</span>
              <span style="color:#fbbf24;font-size:0.64rem;">✦ = Receita Canônica</span>
            </div>
            <div class="fusion2-essence-grid">${essenceCardsHtml}</div>
          </div>

          <div class="fusion2-crucible${channelCls}">
            <div class="fusion2-panel-label">
              <span>Círculo de Transmutação</span>
              <span style="font-size:0.64rem;color:#b7aac8;">Habilidades base Rank 3+ ativam Maestria Suprema</span>
            </div>

            <div class="fusion2-ritual-row">
              ${slot1Html}
              <div class="fusion2-core-orb" style="--core-col:${coreColor};">✦</div>
              ${slot2Html}
            </div>

            ${uiState.previewHtml}

            <div class="fusion2-cta-row">
              <div class="fusion2-cost-summary${shortCls}">${uiState.costHtml}</div>
              <button type="button" class="fusion2-channel-btn" ${btnDis} onclick="window.FusionEngine.channelFusion()">${uiState.ctaLabel}</button>
            </div>

            ${revealHtml}
          </div>
        </div>

        <div class="fusion2-codex">
          <div class="fusion2-panel-label">
            <span>Códice de Fusões Despertas (${forgedList.length})</span>
          </div>
          ${codexHtml}
        </div>
      </div>`;
  }

  function selectSkill(skillId) {
    if (isChanneling) return;
    if (slot1Id === skillId) {
      slot1Id = null;
    } else if (slot2Id === skillId) {
      slot2Id = null;
    } else if (!slot1Id) {
      slot1Id = skillId;
    } else {
      slot2Id = skillId;
    }
    if (window.AudioEngine) window.AudioEngine.play("gem_collect", { volume: 0.72 });
    renderAltar();
  }

  function clearSlot(slotNum) {
    if (isChanneling) return;
    if (slotNum === 1) slot1Id = null;
    if (slotNum === 2) slot2Id = null;
    renderAltar();
  }

  function triggerChannelBurstVfx() {
    if (!window.JuiceEngine) return;
    const orb = document.querySelector(".fusion2-core-orb");
    const c = orb
      ? window.JuiceEngine.getAnchorCenter(orb)
      : window.JuiceEngine.getLastPointer();
    window.JuiceEngine.spawnImpactRing(c.x, c.y, "#fde047", 150, 480);
    window.JuiceEngine.spawnImpactRing(c.x, c.y, "#c084fc", 210, 560);
    window.JuiceEngine.spawnSparks(c.x, c.y, {
      count: 20,
      color: "#d8b4fe",
      spread: 130,
      gravity: -20,
      size: 5.5,
    });
    window.JuiceEngine.shake("medium");
  }

  async function channelFusion() {
    if (isChanneling || !slot1Id || !slot2Id) return;
    isChanneling = true;
    renderAltar();

    try {
      const result = await attemptFusion(slot1Id, slot2Id);
      if (result.success) {
        if (window.AudioEngine) window.AudioEngine.play("fusion_burst");
        triggerChannelBurstVfx();
        const suffix = result.usedOllama ? " (Forjada via Ollama)" : "";
        notifyUser(result.message + suffix);
        slot1Id = null;
        slot2Id = null;
        if (typeof renderAllEngines === "function") renderAllEngines();
        else if (typeof renderGrimorioTab === "function") renderGrimorioTab();
      } else {
        notifyUser(result.message);
      }
    } finally {
      isChanneling = false;
      renderAltar();
    }
  }

  function equipFusion(fusionId) {
    if (typeof toggleSkillEquip === "function") {
      toggleSkillEquip(fusionId);
    }
    renderAltar();
  }

  function resolveParentSkillsForReforge(hero, fusion) {
    const list = getClassSkills(hero);
    const p1 =
      (fusion.parents && list.find((s) => s.id === fusion.parents[0])) || {
        name: fusion.name,
        desc: fusion.desc,
        type: fusion.type,
      };
    const p2 =
      (fusion.parents && list.find((s) => s.id === fusion.parents[1])) || {
        name: fusion.title || "Essência Arcana",
        desc: fusion.passives || "",
        type: fusion.type,
      };
    return { p1, p2 };
  }

  function applyReforgedFlavor(hero, fusion, aiFlavor) {
    fusion.name = aiFlavor.name;
    if (aiFlavor.title) fusion.title = aiFlavor.title;
    fusion.desc = aiFlavor.desc;
    if (aiFlavor.incantation) fusion.incantation = aiFlavor.incantation;
    if (aiFlavor.passives) fusion.passives = aiFlavor.passives;
    fusion.source = "ollama";
    injectFusionIntoMasterList(hero, fusion);
    persistChanges();
    notifyUser(`Ollama reescreveu a arte: ${fusion.name}!`);
  }

  async function reforgeFlavorWithOllama(fusionId) {
    if (reforgingId) return;
    const hero = getHeroSafe();
    const fusion = hero && hero.customFusions ? hero.customFusions[fusionId] : null;
    if (!fusion) return;
    if (typeof window.fetchDynamicFusion !== "function") {
      notifyUser("Serviço Ollama indisponível.");
      return;
    }

    const { p1, p2 } = resolveParentSkillsForReforge(hero, fusion);
    const effSummary = [fusion.effect, fusion.secondaryEffect]
      .filter(Boolean)
      .map(formatEffectLabel)
      .join(" + ");

    reforgingId = fusionId;
    renderAltar();
    try {
      const aiFlavor = await window.fetchDynamicFusion(p1, p2, hero.class, {
        tierLabel: fusion.synergyLabel || "Fusão Arcana",
        effectSummary: effSummary,
      });
      if (aiFlavor && aiFlavor.name && aiFlavor.desc) {
        applyReforgedFlavor(hero, fusion, aiFlavor);
      } else {
        notifyUser("Ollama não respondeu no momento — verifique se está rodando localmente.");
      }
    } finally {
      reforgingId = null;
      if (typeof renderGrimorioTab === "function") renderGrimorioTab();
      renderAltar();
    }
  }

  function forgetFusion(fusionId) {
    const hero = getHeroSafe();
    const fusion = hero && hero.customFusions ? hero.customFusions[fusionId] : null;
    if (!fusion) return;
    const fName = fusion.name;

    if (Array.isArray(hero.equippedSkills)) {
      hero.equippedSkills = hero.equippedSkills.filter((id) => id !== fusionId);
    }
    delete hero.customFusions[fusionId];
    if (hero.skills) delete hero.skills[fusionId];

    const classKey = getClassKey(hero);
    if (typeof MASTER_SKILLS_DATA !== "undefined" && MASTER_SKILLS_DATA[classKey]) {
      MASTER_SKILLS_DATA[classKey] = MASTER_SKILLS_DATA[classKey].filter(
        (s) => s.id !== fusionId,
      );
    }

    hero.gold = (Number(hero.gold) || 0) + 350;
    if (window.AudioEngine) window.AudioEngine.play("temper_fail");
    if (lastRevealedFusionId === fusionId) lastRevealedFusionId = null;
    persistChanges();
    if (typeof renderAllEngines === "function") renderAllEngines();
    renderAltar();
    notifyUser(`Fusão "${fName}" dissipada (+350 PO recuperados).`);
  }

  window.FusionEngine = {
    analyzeFusionPair,
    attemptFusion,
    loadUnlockedFusions,
    renderAltar,
    selectSkill,
    clearSlot,
    channelFusion,
    equipFusion,
    reforgeFlavorWithOllama,
    forgetFusion,
    buildSanitizedEffect,
  };

  window.attemptFusion = attemptFusion;
  window.loadUnlockedFusions = loadUnlockedFusions;
})();
