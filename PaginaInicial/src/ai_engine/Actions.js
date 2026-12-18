// ==========================================================================
// UTILITY AI 2.0 — AÇÕES TÁTICAS, GUARDRAILS RÍGIDOS E ARQUÉTIPOS
// ==========================================================================

window.AIActions = {
  basicAttack: {
    id: "basicAttack",
    name: "Golpe Direto",
    summary: "Ataque padrão confiável sem recarga.",
    scoreFunction: function (context) {
      const s = context.snap;
      let score = window.AIEvaluators.baseAggression(context);
      score += window.AIEvaluators.killOpportunity(context, s.estBasicDmg) * 0.55;
      if (s.enrageMult > 1.05) score += 0.22; // Aproveita Fúria ativa
      return Math.min(1.0, score);
    },
    execute: function (context) {
      const s = context.snap;
      const dmg = Math.floor(context.baseDmg * s.enrageMult);
      return {
        type: "attack",
        dmg,
        skillName: "Golpe Direto",
        skillType: s.enemyTags.magicDmg ? "Sombrio" : "Físico",
        isAttack: true,
        log: `${s.enemyName} avançou com um Golpe Direto!`,
      };
    },
  },

  heavyAttack: {
    id: "heavyAttack",
    name: "Golpe Esmagador",
    summary: "145% de dano físico; pune guarda quebrada ou exaustão.",
    scoreFunction: function (context) {
      const s = context.snap;
      if (window.AIEvaluators.isCooldownReady(context, "heavyAttack") === 0) return 0;
      if (s.heroImmune) return 0; // Nunca desperdiça CD pesado em imunidade!

      let score = 0.46 + window.AIEvaluators.heroVulnerable(context) * 0.42;
      score += window.AIEvaluators.killOpportunity(context, s.estHeavyDmg) * 0.35;
      if (s.enrageMult > 1.05) score += 0.28;
      if (s.heroStance === "retaguarda") score -= 0.14;
      return Math.min(1.0, Math.max(0.05, score) * window.AIEvaluators.antiRepeatFactor(context, "heavyAttack"));
    },
    execute: function (context) {
      const s = context.snap;
      context.enemy.cooldowns.heavyAttack = 3;
      const dmg = Math.floor(context.baseDmg * 1.45 * s.enrageMult);
      return {
        type: "attack",
        dmg,
        skillName: "Golpe Esmagador",
        skillType: "Físico",
        isAttack: true,
        log: `${s.enemyName} desferiu um Golpe Esmagador brutal!`,
      };
    },
  },

  executeStrike: {
    id: "executeStrike",
    name: "Ceifa Letal",
    summary: "185% de dano de execução; devastador contra heróis feridos (<40% HP).",
    scoreFunction: function (context) {
      const s = context.snap;
      if (window.AIEvaluators.isCooldownReady(context, "executeStrike") === 0) return 0;
      if (s.heroImmune) return 0;
      // Só vale gastar a Ceifa se o herói estiver abaixo de 45% HP ou atordoado/sem guarda
      if (s.heroHpPct > 0.45 && !s.heroStaggerBroken && !s.canKillWithExecute) return 0;

      let score = 0.72;
      if (s.canKillWithExecute) score = 1.0;
      else if (s.heroStaggerBroken) score = 0.94;
      else if (s.heroHpPct <= 0.3) score = 0.9;
      return score * window.AIEvaluators.antiRepeatFactor(context, "executeStrike");
    },
    execute: function (context) {
      const s = context.snap;
      context.enemy.cooldowns.executeStrike = 4;
      const dmg = Math.floor(context.baseDmg * 1.85 * s.enrageMult);
      return {
        type: "attack",
        dmg,
        skillName: "Ceifa Letal",
        skillType: "Sombrio",
        isAttack: true,
        ignoreDefPct: 0.25,
        log: `${s.enemyName} ergueu a lâmina para uma CEIFA LETAL implacável!`,
      };
    },
  },

  siphonStrike: {
    id: "siphonStrike",
    name: "Dreno Vital",
    summary: "115% de dano sombrio que drena 45% do dano causado como cura.",
    scoreFunction: function (context) {
      const s = context.snap;
      if (window.AIEvaluators.isCooldownReady(context, "siphonStrike") === 0) return 0;
      if (s.heroImmune) return 0;

      // Excelente quando o inimigo perdeu algum HP (< 88%), ou ofensivo sólido sempre
      let score = s.enemyHpPct < 0.88 ? 0.56 + (1 - s.enemyHpPct) * 0.3 : 0.42;
      if (s.heroIsTanky) score += 0.08;
      return Math.min(0.84, score) * window.AIEvaluators.antiRepeatFactor(context, "siphonStrike");
    },
    execute: function (context) {
      const s = context.snap;
      context.enemy.cooldowns.siphonStrike = 3;
      const dmg = Math.floor(context.baseDmg * 1.15 * s.enrageMult);
      return {
        type: "attack",
        dmg,
        skillName: "Dreno Vital",
        skillType: "Sombrio",
        isAttack: true,
        effect: "vampiric",
        ignoreDefPct: 0.2,
        log: `${s.enemyName} canalizou um Dreno Vital, rasgando sua essência!`,
      };
    },
  },

  curseStrike: {
    id: "curseStrike",
    name: "Toque Profano",
    summary: "105% de dano sombrio que ignora 55% da armadura e aplica veneno/maldição.",
    scoreFunction: function (context) {
      const s = context.snap;
      if (window.AIEvaluators.isCooldownReady(context, "curseStrike") === 0) return 0;
      if (s.heroImmune) return 0;

      const debuffScore = window.AIEvaluators.debuffValue(context);
      let score = 0.3 + debuffScore * 0.44;
      if (s.heroIsTanky) score += 0.12; // Perfeito para furar Paladinos/Guerreiros blindados
      return Math.min(0.82, score) * window.AIEvaluators.antiRepeatFactor(context, "curseStrike");
    },
    execute: function (context) {
      const s = context.snap;
      context.enemy.cooldowns.curseStrike = 3;
      const dmg = Math.floor(context.baseDmg * 1.05 * s.enrageMult);
      const debuffType = s.enemyTags.poisonHit ? "poison" : "bleed";
      return {
        type: "attack",
        dmg,
        skillName: "Toque Profano",
        skillType: "Sombrio",
        isAttack: true,
        effect: debuffType,
        ignoreDefPct: 0.55,
        log: `${s.enemyName} atravessou sua armadura com um Toque Profano!`,
      };
    },
  },

  enrage: {
    id: "enrage",
    name: "Fúria Sombria",
    summary: "Concentra poder (+45% dano no próximo golpe e +20% de postura).",
    scoreFunction: function (context) {
      if (window.AIEvaluators.isCooldownReady(context, "enrage") === 0) return 0;
      const val = window.AIEvaluators.enrageValue(context);
      if (val <= 0) return 0;
      return Math.min(0.96, val) * window.AIEvaluators.antiRepeatFactor(context, "enrage");
    },
    execute: function (context) {
      const s = context.snap;
      context.enemy.cooldowns.enrage = 4;
      return {
        type: "buff",
        dmg: 0,
        skillName: "Fúria Sombria",
        skillType: "Buff",
        isAttack: false,
        log: `${s.enemyName} concentrou Fúria Sombria! O próximo golpe causará +45% de dano!`,
        customEffect: function () {
          context.enemy.aiEnrageMult = 1.45;
          if (context.enemy.maxPosture) {
            context.enemy.posture = Math.min(
              context.enemy.maxPosture,
              (context.enemy.posture || 0) + Math.floor(context.enemy.maxPosture * 0.2),
            );
          }
          if (typeof generateFloatingText !== "undefined") {
            generateFloatingText("FÚRIA +45%", "status", "enemy");
          }
        },
      };
    },
  },

  healSelf: {
    id: "healSelf",
    name: "Regeneração Sombria",
    summary: "Recupera 18% do HP Máximo (só permitida abaixo de 75% HP).",
    scoreFunction: function (context) {
      const s = context.snap;
      if (window.AIEvaluators.isCooldownReady(context, "healSelf") === 0) return 0;
      // GUARDRAIL ABSOLUTO: NUNCA curar com vida cheia ou quase cheia!
      if (s.enemyHpPct >= 0.75) return 0;
      if (s.canKillWithBasic || s.canKillWithHeavy) return 0;

      const needHeal = window.AIEvaluators.needHealing(context);
      if (needHeal <= 0) return 0;
      const score = s.enemyHpPct < 0.45 ? Math.min(0.98, needHeal * 1.32) : needHeal * 0.55;
      return score * window.AIEvaluators.antiRepeatFactor(context, "healSelf");
    },
    execute: function (context) {
      const s = context.snap;
      context.enemy.cooldowns.healSelf = 4;
      const healAmount = Math.max(10, Math.floor(s.enemyMaxHp * 0.18));
      return {
        type: "heal",
        dmg: 0,
        healAmount,
        skillName: "Regeneração Sombria",
        skillType: "Cura",
        isAttack: false,
        log: `${s.enemyName} drenou as sombras e regenerou +${healAmount} HP!`,
      };
    },
  },

  defend: {
    id: "defend",
    name: "Postura Defensiva",
    summary: "Ergue guarda (-70% dano no próximo ataque recebido).",
    scoreFunction: function (context) {
      const s = context.snap;
      if (window.AIEvaluators.isCooldownReady(context, "defend") === 0) return 0;
      if (s.lastAction === "defend") return 0; // Nunca defende 2 turnos seguidos!
      if (s.canKillWithBasic || s.canKillWithHeavy) return 0;

      // Só defende se herói está imune, ou postura crítica, ou HP baixo sem cura disponível
      if (s.heroImmune) return 0.78;
      if (s.enemyHpPct >= 0.82 && s.enemyPosturePct > 0.35) return 0;

      let score = 0;
      if (s.enemyPosturePct <= 0.35) score = Math.max(score, 0.58);
      if (s.enemyHpPct < 0.5 && window.AIEvaluators.isCooldownReady(context, "healSelf") === 0) {
        score = Math.max(score, 0.72);
      } else if (s.inDangerOfDying) {
        score = Math.max(score, 0.62);
      }
      return score;
    },
    execute: function (context) {
      const s = context.snap;
      context.enemy.cooldowns.defend = 3;
      return {
        type: "defend",
        dmg: 0,
        skillName: "Postura Defensiva",
        skillType: "Defesa",
        isAttack: false,
        log: `${s.enemyName} ergueu sua Postura Defensiva! O próximo ataque sofrerá redução severa.`,
      };
    },
  },
};

// ==========================================================================
// SELETOR INTELIGENTE DE KIT POR ARQUÉTIPO DO MONSTRO
// ==========================================================================
window.AIBossKits = {
  genericBoss: ["basicAttack", "heavyAttack", "executeStrike", "siphonStrike", "curseStrike", "enrage", "healSelf", "defend"],
  genericReaper: ["basicAttack", "heavyAttack", "executeStrike", "siphonStrike", "curseStrike", "enrage"],
  genericElite: ["basicAttack", "heavyAttack", "executeStrike", "curseStrike", "enrage", "defend"],
  genericCommon: ["basicAttack", "heavyAttack", "curseStrike", "defend"],
};

window.getMonsterActionKit = function (enemy) {
  if (!enemy) return window.AIBossKits.genericCommon;
  const name = String(enemy.baseName || enemy.name || "").toLowerCase();
  const tags = enemy.tags || {};
  const affixes = Array.isArray(enemy.affixes) ? enemy.affixes : [];

  if (enemy.isBoss) return window.AIBossKits.genericBoss;

  const isReaperOrVamp =
    name.includes("ceifador") ||
    name.includes("morte") ||
    name.includes("vamp") ||
    name.includes("lich") ||
    name.includes("necromante") ||
    Boolean(tags.lifeSteal) ||
    affixes.includes("vampiric");

  if (isReaperOrVamp) return window.AIBossKits.genericReaper;
  if (enemy.isElite) return window.AIBossKits.genericElite;

  const kit = ["basicAttack", "defend"];
  if (tags.poisonHit || tags.magicDmg) kit.push("curseStrike");
  if ((enemy.atk || 0) >= 20 || affixes.includes("berserker")) kit.push("heavyAttack");
  return kit;
};
