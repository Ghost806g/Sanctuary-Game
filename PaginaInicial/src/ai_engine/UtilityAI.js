// ==========================================================================
// UTILITY AI 2.0 + CÉREBRO TÁTICO HÍBRIDO OLLAMA (ZERO LAG + GUARDRAILS)
// ==========================================================================

(function () {
  function evaluateCandidates(enemy, hero, calc, baseDmg) {
    if (!enemy.cooldowns) enemy.cooldowns = {};
    if (!Array.isArray(enemy.aiHistory)) enemy.aiHistory = [];

    const snap = window.AIEvaluators.buildBattlefieldSnapshot(enemy, hero, calc, baseDmg);
    const context = { enemy, hero, calc, baseDmg, snap };
    const kit =
      typeof window.getMonsterActionKit === "function"
        ? window.getMonsterActionKit(enemy)
        : window.AIBossKits.genericCommon;

    const candidates = [];
    kit.forEach((actionId) => {
      const actionDef = window.AIActions[actionId];
      if (!actionDef) return;
      const rawScore = Number(actionDef.scoreFunction(context));
      // GUARDRAIL: score <= 0 ou NaN é RIGOROSAMENTE descartado (zero aleatoriedade em ação proibida!)
      if (!Number.isFinite(rawScore) || rawScore <= 0) return;

      candidates.push({
        id: actionDef.id,
        name: actionDef.name,
        summary: actionDef.summary || actionDef.name,
        score: rawScore,
        def: actionDef,
      });
    });

    candidates.sort((a, b) => b.score - a.score);
    return { context, snap, candidates };
  }

  function renderIntentUI(enemy, snap, chosenId) {
    const badge = typeof document !== "undefined" ? document.getElementById("enemy-intent-badge") : null;
    if (!badge || !enemy) return;
    if (!chosenId) {
      badge.className = "enemy-intent-badge hidden";
      badge.textContent = "";
      return;
    }

    const intentMap = {
      basicAttack: { cls: "intent-attack", txt: `⚔ Intenção: Golpe Direto (~${snap.estBasicDmg})` },
      heavyAttack: { cls: "intent-attack", txt: `💥 Intenção: Golpe Esmagador (~${snap.estHeavyDmg})` },
      executeStrike: { cls: "intent-curse", txt: `☠ Intenção: Ceifa Letal (~${snap.estExecuteDmg})` },
      siphonStrike: { cls: "intent-curse", txt: `🩸 Intenção: Dreno Vital (~${snap.estBasicDmg})` },
      curseStrike: { cls: "intent-curse", txt: `☠ Intenção: Toque Profano (~${snap.estMagicPierceDmg} • Perfura)` },
      enrage: { cls: "intent-buff", txt: `🔥 Intenção: Fúria Sombria (+45% Próx. Golpe)` },
      defend: { cls: "intent-defend", txt: `🛡 Intenção: Postura Defensiva (-70% Dano)` },
      healSelf: { cls: "intent-heal", txt: `✚ Intenção: Regeneração Sombria (+${Math.floor(snap.enemyMaxHp * 0.18)} HP)` },
    };

    const meta = intentMap[chosenId] || { cls: "intent-attack", txt: `⚔ Intenção: Ataque (~${snap.estBasicDmg})` };
    badge.className = `enemy-intent-badge ${meta.cls}`;
    badge.textContent = meta.txt;
  }

  window.updateEnemyIntentBadge = function (enemy, hero, calc, baseDmg) {
    if (!enemy || !hero) return;
    const { snap, candidates } = evaluateCandidates(enemy, hero, calc, baseDmg);
    const plannedId =
      enemy._ollamaPlan && candidates.some((c) => c.id === enemy._ollamaPlan.actionId)
        ? enemy._ollamaPlan.actionId
        : candidates[0]
          ? candidates[0].id
          : "basicAttack";
    renderIntentUI(enemy, snap, plannedId);
  };

  // Pré-planeja a jogada com o Ollama Local em background enquanto a barra ATB/telégrafo roda
  window.prepareUtilityAIDecision = function (enemy, hero, calc, baseDmg) {
    if (!enemy || !hero) return;
    const turnKey = (enemy.turnCounter || 0) + 1;

    const { snap, candidates } = evaluateCandidates(enemy, hero, calc, baseDmg);
    const topId = candidates[0] ? candidates[0].id : "basicAttack";
    renderIntentUI(enemy, snap, topId);

    if (typeof window.fetchCombatTacticalDecision !== "function") return;
    if (enemy._ollamaPlanTurn === turnKey) return;
    enemy._ollamaPlanTurn = turnKey;
    enemy._ollamaPlan = null;

    if (candidates.length <= 1) return;

    const compactCandidates = candidates.slice(0, 5).map((c) => ({
      id: c.id,
      name: c.name,
      summary: c.summary,
      score: c.score,
    }));

    window
      .fetchCombatTacticalDecision(snap, compactCandidates)
      .then((plan) => {
        if (plan && enemy._ollamaPlanTurn === turnKey) {
          enemy._ollamaPlan = {
            turn: turnKey,
            actionId: plan.actionId,
            taunt: plan.taunt || "",
            model: plan.model || "ollama",
          };
          renderIntentUI(enemy, snap, plan.actionId);
        }
      })
      .catch(() => {
        // Fallback silencioso para Utility AI 2.0
      });
  };

  window.executeUtilityAI = function (enemy, hero, calc, baseDmg) {
    const { context, snap, candidates } = evaluateCandidates(enemy, hero, calc, baseDmg);

    let chosen = null;
    let aiSource = "utility";
    let aiTaunt = "";

    // 1. Verifica se o Ollama Local preparou uma jogada válida para este turno
    const plan = enemy._ollamaPlan;
    enemy._ollamaPlan = null;

    if (plan && plan.actionId) {
      const matched = candidates.find((c) => c.id === plan.actionId);
      // Guardrail final: se existe chance letal de score >= 0.98 e o plano não for letal, prioriza o abate!
      const top = candidates[0];
      const forceLethal = top && top.score >= 0.98 && matched && matched.score < 0.85;
      if (matched && !forceLethal) {
        chosen = matched.def;
        aiSource = "ollama";
        aiTaunt = plan.taunt || "";
      }
    }

    // 2. Fallback instantâneo (0ms) para Utility AI 2.0 Matemática com micro-variação só entre boas ações
    if (!chosen && candidates.length > 0) {
      let bestScore = -1;
      candidates.forEach((c) => {
        const fuzzy = c.score + Math.random() * 0.06;
        if (fuzzy > bestScore) {
          bestScore = fuzzy;
          chosen = c.def;
        }
      });
    }

    if (!chosen) {
      chosen = window.AIActions.basicAttack;
    }

    // 3. Executa a ação escolhida
    const actionResult = chosen.execute(context);

    // Consome Fúria Sombria após realizar qualquer ataque
    if (actionResult.isAttack && enemy.aiEnrageMult && enemy.aiEnrageMult > 1) {
      enemy.aiEnrageMult = 1;
    }

    // Registra histórico tático (últimas 6 ações)
    enemy.aiHistory = Array.isArray(enemy.aiHistory) ? enemy.aiHistory : [];
    enemy.aiHistory.push(chosen.id);
    if (enemy.aiHistory.length > 6) enemy.aiHistory.shift();

    if (actionResult.customEffect && typeof actionResult.customEffect === "function") {
      actionResult.customEffect();
    }

    const prefix = aiSource === "ollama" ? "[Ollama] " : "";
    const tauntSuffix = aiTaunt ? ` — "${aiTaunt}"` : "";
    const baseActionLog = actionResult.log || `${snap.enemyName} usou ${chosen.name}!`;

    return {
      type: actionResult.type || (actionResult.isAttack ? "attack" : "buff"),
      dmg: actionResult.dmg || 0,
      healAmount: actionResult.healAmount || 0,
      skillName: actionResult.skillName || chosen.name,
      skillType: actionResult.skillType || "Físico",
      isAttack: Boolean(actionResult.isAttack),
      effect: actionResult.effect || null,
      ignoreDefPct: actionResult.ignoreDefPct || 0,
      aiSource,
      taunt: aiTaunt,
      log: `${prefix}${baseActionLog}${tauntSuffix}`,
    };
  };

  window._evaluateUtilityCandidates = evaluateCandidates;
})();
