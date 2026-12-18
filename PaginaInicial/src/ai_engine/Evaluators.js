// ==========================================================================
// UTILITY AI 2.0 — LEITURA DE CAMPO & EVALUATORS (CONSIDERAÇÕES TÁTICAS)
// ==========================================================================
// Evaluators retornam 0.0 (proibido/sem interesse) a 1.0 (prioridade máxima).

window.AIEvaluators = {
  getEnemyHp: function (enemy) {
    if (!enemy) return 0;
    if (typeof enemy.hp === "number" && !Number.isNaN(enemy.hp)) return enemy.hp;
    if (typeof enemy.currentHp === "number" && !Number.isNaN(enemy.currentHp)) return enemy.currentHp;
    return enemy.maxHp || 1;
  },

  // Constrói o dossiê completo do campo de batalha (usado pela Utility AI e pelo Ollama)
  buildBattlefieldSnapshot: function (enemy, hero, calc, baseDmg) {
    const enemyHp = Math.max(0, this.getEnemyHp(enemy));
    const enemyMaxHp = Math.max(1, enemy.maxHp || enemyHp || 1);
    const enemyHpPct = Math.min(1, enemyHp / enemyMaxHp);

    const heroHp = Math.max(0, hero.currentHp || 0);
    const heroMaxHp = Math.max(1, (calc && calc.maxHp) || hero.maxHp || 100);
    const heroHpPct = Math.min(1, heroHp / heroMaxHp);

    const heroMaxStamina = Math.max(1, (calc && calc.maxStamina) || 100);
    const heroStaminaPct = Math.min(1, Math.max(0, (hero.stamina || 0) / heroMaxStamina));

    const cs = typeof heroCombatState !== "undefined" && heroCombatState ? heroCombatState : {};
    const heroStance = cs.position || "vanguarda";
    const heroStaggerBroken = Boolean(cs.staggerBroken);
    const heroImmune = Boolean(cs.immuneToDamage);
    const heroMinions = Array.isArray(cs.activeMinions) ? cs.activeMinions.length : 0;
    const heroStatuses = Array.isArray(cs.statuses) ? cs.statuses.map((s) => s.type) : [];
    const enemyStatuses = Array.isArray(enemy.statuses) ? enemy.statuses.map((s) => s.type) : [];

    const totalHeroDef = Math.max(0, ((calc && calc.defense) || 0) + (cs.defBuff || 0));
    const armorMitigation = 100 / (100 + totalHeroDef);
    const enrageMult = enemy.aiEnrageMult && enemy.aiEnrageMult > 1 ? enemy.aiEnrageMult : 1;
    const staggerMult = heroStaggerBroken ? 2 : 1;

    const estBasicDmg = heroImmune ? 0 : Math.max(1, Math.floor(baseDmg * enrageMult * armorMitigation * staggerMult));
    const estHeavyDmg = heroImmune ? 0 : Math.max(1, Math.floor(baseDmg * 1.45 * enrageMult * armorMitigation * staggerMult));
    const estExecuteDmg = heroImmune ? 0 : Math.max(1, Math.floor(baseDmg * 1.85 * enrageMult * armorMitigation * staggerMult));
    const estMagicPierceDmg = heroImmune
      ? 0
      : Math.max(1, Math.floor(baseDmg * 1.05 * enrageMult * (100 / (100 + totalHeroDef * 0.45)) * staggerMult));

    const enemyPosturePct =
      enemy.maxPosture && enemy.maxPosture > 0
        ? Math.min(1, Math.max(0, (enemy.posture || 0) / enemy.maxPosture))
        : 1;

    const history = Array.isArray(enemy.aiHistory) ? enemy.aiHistory : [];
    const lastAction = history.length > 0 ? history[history.length - 1] : null;
    const heroEstAttack = (calc && calc.attack) || 20;

    return {
      turn: enemy.turnCounter || 1,
      enemyName: enemy.baseName || enemy.name || "Inimigo",
      enemyHp,
      enemyMaxHp,
      enemyHpPct,
      missingHp: Math.max(0, enemyMaxHp - enemyHp),
      enemyPosturePct,
      isBoss: Boolean(enemy.isBoss),
      isElite: Boolean(enemy.isElite),
      isPhase2: Boolean(enemy.phase2Triggered),
      enrageMult,
      enemyAffixes: Array.isArray(enemy.affixes) ? enemy.affixes : [],
      enemyTags: enemy.tags || {},
      enemyStatuses,
      lastAction,
      recentActions: history.slice(-3),
      inDangerOfDying: enemyHp <= heroEstAttack * 1.6,

      heroName: hero.name || "Herói",
      heroClass: hero.class || "Guerreiro",
      heroHp,
      heroMaxHp,
      heroHpPct,
      heroStaminaPct,
      heroStance,
      heroStaggerBroken,
      heroImmune,
      heroMinions,
      heroStatuses,
      totalHeroDef,
      heroIsTanky: totalHeroDef >= 85 || hero.class === "Paladino" || hero.class === "Guerreiro",

      estBasicDmg,
      estHeavyDmg,
      estExecuteDmg,
      estMagicPierceDmg,
      canKillWithBasic: !heroImmune && heroHp <= estBasicDmg,
      canKillWithHeavy: !heroImmune && heroHp <= estHeavyDmg,
      canKillWithExecute: !heroImmune && heroHp <= estExecuteDmg,
    };
  },

  // Cura: RIGOROSAMENTE PROIBIDA (0.0) acima de 75% de HP!
  needHealing: function (context) {
    const s = context.snap;
    if (!s || s.enemyHpPct >= 0.75) return 0.0;
    if (s.canKillWithBasic || s.canKillWithHeavy) return 0.0; // Nunca cure se pode matar o herói agora!
    // Curva quadrática suave: 70% HP => 0.14 | 50% HP => 0.56 | 25% HP => 0.92
    const deficit = (0.75 - s.enemyHpPct) / 0.75;
    return Math.min(1.0, Math.max(0.0, Math.pow(deficit, 0.85)));
  },

  // Oportunidade de abate real (considerando defesa do herói e postura)
  killOpportunity: function (context, estimatedDmg) {
    const s = context.snap;
    if (!s || s.heroImmune) return 0.0;
    if (s.heroHp <= estimatedDmg) return 1.0;
    if (s.heroHp <= estimatedDmg * 1.35) return 0.55;
    return 0.08;
  },

  // Cooldown pronto
  isCooldownReady: function (context, skillId) {
    if (context.enemy.cooldowns && context.enemy.cooldowns[skillId] > 0) {
      return 0.0;
    }
    return 1.0;
  },

  // Vulnerabilidade real do herói (guarda quebrada, exausto ou na vanguarda)
  heroVulnerable: function (context) {
    const s = context.snap;
    if (!s || s.heroImmune) return 0.0;
    if (s.heroStaggerBroken) return 1.0;
    if (s.heroStaminaPct <= 0.05) return 0.82;
    if (s.heroStance === "vanguarda" && s.heroHpPct < 0.55) return 0.58;
    return 0.18;
  },

  // Avalia valor de aplicar maldição/veneno (alto se herói é tanque e ainda não está amaldiçoado)
  debuffValue: function (context) {
    const s = context.snap;
    if (!s || s.heroImmune) return 0.0;
    const alreadyDot = s.heroStatuses.some((t) => t === "poison" || t === "bleed" || t === "weakness");
    if (alreadyDot) return 0.12;
    let val = 0.45;
    if (s.heroIsTanky) val += 0.32;
    if (s.heroHpPct > 0.5) val += 0.14;
    return Math.min(1.0, val);
  },

  // Avalia valor de Fúria / Preparo (ótimo quando herói está imune ou na retaguarda)
  enrageValue: function (context) {
    const s = context.snap;
    if (!s || s.enrageMult > 1.05) return 0.0; // Já está enfurecido!
    if (s.canKillWithBasic || s.canKillWithHeavy) return 0.0;
    if (s.heroImmune) return 0.95; // Contra-ataque genial contra Imunidade do Bárbaro!
    if (s.heroStance === "retaguarda" && s.enemyHpPct > 0.5) return 0.68;
    if (s.turn <= 2 && s.enemyHpPct > 0.75) return 0.42;
    return 0.18;
  },

  // Penalidade para evitar repetir a mesma habilidade tática seguida
  antiRepeatFactor: function (context, actionId) {
    const s = context.snap;
    if (!s || actionId === "basicAttack") return 1.0;
    if (s.lastAction === actionId) return 0.25;
    return 1.0;
  },

  baseAggression: function (context) {
    const s = context.snap;
    if (s && s.heroImmune) return 0.05; // Não desperdice ataque na imunidade se puder se preparar!
    return 0.44;
  },
};
