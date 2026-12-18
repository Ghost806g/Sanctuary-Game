/**
 * JuiceEngine.js — Motor de Game Feel, Física de Câmera & VFX 60fps
 * - Camera Shake por física amortecida em rAF no palco (#viewports-wrapper),
 *   NUNCA aplicando transform em document.body (evita quebrar position:fixed e scrollbars).
 * - Presets calibrados: micro | light | medium | heavy
 * - VFX GPU-accelerated: faíscas, anéis de choque, arcos de corte SVG por elemento,
 *   auras de cura, recuo/avanço sem conflito de classes e celebração de Level Up.
 */

(function () {
  const SHAKE_PRESETS = {
    micro:  { amp: 2.6,  duration: 145, rot: 0,    freq: 42 },
    light:  { amp: 4.8,  duration: 210, rot: 0.08, freq: 38 },
    medium: { amp: 8.5,  duration: 290, rot: 0.22, freq: 34 },
    heavy:  { amp: 13.5, duration: 380, rot: 0.42, freq: 30 },
    severe: { amp: 13.5, duration: 380, rot: 0.42, freq: 30 },
  };

  const SLASH_PALETTES = {
    physical: { stroke: "#fef3c7", glow: "#f59e0b", core: "#ffffff", spark: "#fbbf24" },
    crit:     { stroke: "#fde047", glow: "#ef4444", core: "#ffffff", spark: "#fde047" },
    fire:     { stroke: "#fb923c", glow: "#dc2626", core: "#fef08a", spark: "#f97316" },
    ice:      { stroke: "#7dd3fc", glow: "#0284c7", core: "#f0f9ff", spark: "#38bdf8" },
    poison:   { stroke: "#86efac", glow: "#16a34a", core: "#dcfce7", spark: "#4ade80" },
    shadow:   { stroke: "#d8b4fe", glow: "#7e22ce", core: "#faf5ff", spark: "#c084fc" },
    holy:     { stroke: "#fef08a", glow: "#eab308", core: "#ffffff", spark: "#fde047" },
    arcane:   { stroke: "#93c5fd", glow: "#6366f1", core: "#eef2ff", spark: "#818cf8" },
    arrow:    { stroke: "#fde68a", glow: "#22c55e", core: "#ffffff", spark: "#86efac" },
  };

  let shakeRafId = null;
  let shakeTargetEl = null;
  let shakeState = { amp: 0, duration: 0, rot: 0, freq: 36, startTime: 0, phaseX: 0, phaseY: 0 };
  let lastPointer = { x: null, y: null };
  const pulseTimers = new WeakMap();
  let hitStopTimer = null;

  function prefersReducedMotion() {
    try {
      return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (_) {
      return false;
    }
  }

  function resolveShakeTarget() {
    // Palco central das abas: nunca toca em document.body nem nos elementos position:fixed!
    return (
      document.getElementById("viewports-wrapper") ||
      document.querySelector(".viewport-content:not(.hidden)") ||
      document.querySelector("main")
    );
  }

  function resetShakeTarget() {
    if (shakeTargetEl) {
      shakeTargetEl.style.transform = "";
      shakeTargetEl.style.willChange = "";
    }
    shakeTargetEl = null;
  }

  function stepShake(now) {
    if (!shakeTargetEl || !document.contains(shakeTargetEl)) {
      shakeRafId = null;
      resetShakeTarget();
      return;
    }

    const elapsed = now - shakeState.startTime;
    if (elapsed >= shakeState.duration) {
      shakeRafId = null;
      resetShakeTarget();
      return;
    }

    const progress = elapsed / shakeState.duration;
    // Curva exponencial amortecida: impacto instantâneo e retorno suave a zero
    const decay = Math.pow(1 - progress, 2.2);
    const t = (elapsed / 1000) * shakeState.freq;

    const x = Math.sin(t + shakeState.phaseX) * shakeState.amp * decay;
    const y = Math.cos(t * 1.37 + shakeState.phaseY) * (shakeState.amp * 0.72) * decay;
    const r = Math.sin(t * 0.85) * shakeState.rot * decay;

    shakeTargetEl.style.transform =
      r !== 0
        ? `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${r.toFixed(3)}deg)`
        : `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;

    shakeRafId = requestAnimationFrame(stepShake);
  }

  function getVfxLayer() {
    let layer = document.getElementById("juice-vfx-layer");
    if (!layer) {
      layer = document.createElement("div");
      layer.id = "juice-vfx-layer";
      layer.className = "juice-vfx-layer";
      document.body.appendChild(layer);
    }
    return layer;
  }

  function getElementCenter(el) {
    if (!el || typeof el.getBoundingClientRect !== "function") return null;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return null;
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      rect,
    };
  }

  window.JuiceEngine = {
    init() {
      if (!document.getElementById("juice-pointer-bound")) {
        const marker = document.createElement("meta");
        marker.id = "juice-pointer-bound";
        document.head.appendChild(marker);
        window.addEventListener(
          "pointerdown",
          (ev) => {
            lastPointer.x = ev.clientX;
            lastPointer.y = ev.clientY;
          },
          { passive: true },
        );
      }

      if (!document.getElementById("juice-styles")) {
        const style = document.createElement("style");
        style.id = "juice-styles";
        style.textContent = `
          .juice-vfx-layer {
            position: fixed;
            inset: 0;
            pointer-events: none;
            overflow: hidden;
            z-index: 99990;
          }

          .juice-hitstop-flash {
            position: fixed;
            inset: 0;
            opacity: 0;
            pointer-events: none;
            z-index: 99985;
            transition: opacity 0.14s ease-out;
          }

          /* Faíscas / Partículas GPU */
          .juice-spark {
            position: fixed;
            left: 0;
            top: 0;
            border-radius: 999px;
            pointer-events: none;
            will-change: transform, opacity;
            animation: juiceSparkFly var(--sp-dur, 480ms) cubic-bezier(0.16, 0.84, 0.32, 1) forwards;
          }
          @keyframes juiceSparkFly {
            0% {
              transform: translate3d(var(--sp-x0), var(--sp-y0), 0) scale(1.15);
              opacity: 1;
            }
            70% {
              opacity: 0.9;
            }
            100% {
              transform: translate3d(var(--sp-x1), var(--sp-y1), 0) scale(0.15);
              opacity: 0;
            }
          }

          /* Partículas Ascendentes (Cura / Mana / Level Up) */
          .juice-aura-mote {
            position: fixed;
            left: 0;
            top: 0;
            border-radius: 50%;
            pointer-events: none;
            will-change: transform, opacity;
            animation: juiceMoteRise var(--mote-dur, 720ms) ease-out forwards;
          }
          @keyframes juiceMoteRise {
            0% {
              transform: translate3d(var(--m-x0), var(--m-y0), 0) scale(0.4);
              opacity: 0;
            }
            20% {
              opacity: 0.95;
            }
            100% {
              transform: translate3d(var(--m-x1), var(--m-y1), 0) scale(1.15);
              opacity: 0;
            }
          }

          /* Anel de Choque Concêntrico */
          .juice-impact-ring {
            position: fixed;
            border-radius: 50%;
            pointer-events: none;
            border: 2.5px solid var(--ring-col, #fbbf24);
            box-shadow: 0 0 18px var(--ring-col, #fbbf24), inset 0 0 12px var(--ring-col, #fbbf24);
            transform: translate(-50%, -50%) scale(0.15);
            will-change: transform, opacity;
            animation: juiceRingExpand var(--ring-dur, 420ms) cubic-bezier(0.12, 0.88, 0.25, 1) forwards;
          }
          @keyframes juiceRingExpand {
            0% {
              transform: translate(-50%, -50%) scale(0.18);
              opacity: 0.95;
            }
            100% {
              transform: translate(-50%, -50%) scale(1.55);
              opacity: 0;
            }
          }

          /* Arco de Corte / Conjuração SVG */
          .juice-slash-fx {
            position: fixed;
            width: 240px;
            height: 240px;
            pointer-events: none;
            transform-origin: center center;
            will-change: transform, opacity;
            animation: juiceSlashArc 340ms cubic-bezier(0.16, 0.92, 0.28, 1) forwards;
          }
          .juice-slash-fx.is-crit {
            width: 290px;
            height: 290px;
            animation-duration: 410ms;
          }
          .juice-slash-fx.is-arrow {
            animation: juiceArrowPierce 290ms cubic-bezier(0.12, 0.9, 0.22, 1) forwards;
          }
          .juice-slash-fx.is-arcane {
            animation: juiceArcaneBurst 400ms cubic-bezier(0.16, 0.88, 0.26, 1) forwards;
          }
          @keyframes juiceSlashArc {
            0% {
              transform: translate(-50%, -50%) rotate(var(--sl-rot, -18deg)) scale(0.45);
              opacity: 0;
            }
            22% {
              transform: translate(-50%, -50%) rotate(calc(var(--sl-rot, -18deg) + 12deg)) scale(1.08);
              opacity: 1;
            }
            100% {
              transform: translate(-50%, -50%) rotate(calc(var(--sl-rot, -18deg) + 28deg)) scale(1.22);
              opacity: 0;
            }
          }
          @keyframes juiceArrowPierce {
            0% {
              transform: translate(calc(-50% - 140px), -50%) scale(0.75);
              opacity: 0;
            }
            30% {
              transform: translate(-50%, -50%) scale(1.06);
              opacity: 1;
            }
            100% {
              transform: translate(calc(-50% + 28px), -50%) scale(0.95);
              opacity: 0;
            }
          }
          @keyframes juiceArcaneBurst {
            0% {
              transform: translate(-50%, -50%) scale(0.25) rotate(-25deg);
              opacity: 0;
            }
            30% {
              transform: translate(-50%, -50%) scale(1.1) rotate(12deg);
              opacity: 1;
            }
            100% {
              transform: translate(-50%, -50%) scale(1.38) rotate(42deg);
              opacity: 0;
            }
          }

          /* Recuo e Avanço dos Combatentes (GPU suave, sem conflito de classes) */
          .enemy-recoil {
            animation: juiceEnemyRecoil 320ms cubic-bezier(0.22, 0.9, 0.32, 1) both !important;
          }
          .enemy-recoil-heavy {
            animation: juiceEnemyRecoilHeavy 400ms cubic-bezier(0.18, 0.92, 0.28, 1) both !important;
          }
          @keyframes juiceEnemyRecoil {
            0%   { transform: translate3d(0, 0, 0) scale(1); filter: brightness(1); }
            18%  { transform: translate3d(14px, -4px, 0) scale(0.96) rotate(2.2deg); filter: brightness(1.65) contrast(1.12); }
            48%  { transform: translate3d(-5px, 1px, 0) scale(1.01) rotate(-0.8deg); filter: brightness(1.15); }
            100% { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); filter: brightness(1); }
          }
          @keyframes juiceEnemyRecoilHeavy {
            0%   { transform: translate3d(0, 0, 0) scale(1); filter: brightness(1); }
            16%  { transform: translate3d(22px, -8px, 0) scale(0.93) rotate(4deg); filter: brightness(2.0) saturate(1.35); }
            42%  { transform: translate3d(-9px, 3px, 0) scale(1.02) rotate(-1.6deg); filter: brightness(1.25); }
            72%  { transform: translate3d(4px, -1px, 0) scale(0.99); filter: brightness(1.05); }
            100% { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); filter: brightness(1); }
          }

          .enemy-lunge {
            animation: juiceEnemyLunge 300ms cubic-bezier(0.22, 1, 0.36, 1) both !important;
          }
          @keyframes juiceEnemyLunge {
            0%   { transform: translate3d(0, 0, 0) scale(1); }
            30%  { transform: translate3d(-26px, 4px, 0) scale(1.06) rotate(-2deg); }
            100% { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
          }

          .hero-lunge {
            animation: juiceHeroLunge 260ms cubic-bezier(0.22, 1, 0.36, 1) both !important;
          }
          @keyframes juiceHeroLunge {
            0%   { transform: translate3d(0, 0, 0) scale(1); }
            30%  { transform: translate3d(22px, -3px, 0) scale(1.04) rotate(1.5deg); }
            100% { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
          }

          .hero-recoil {
            animation: juiceHeroRecoil 320ms cubic-bezier(0.22, 0.9, 0.32, 1) both !important;
          }
          @keyframes juiceHeroRecoil {
            0%   { transform: translate3d(0, 0, 0); filter: brightness(1); }
            20%  { transform: translate3d(-14px, 3px, 0) rotate(-2deg); filter: brightness(1.45) saturate(1.4); }
            55%  { transform: translate3d(5px, -1px, 0) rotate(0.7deg); }
            100% { transform: translate3d(0, 0, 0) rotate(0deg); filter: brightness(1); }
          }

          .d20-roll-pop {
            animation: juiceD20Pop 360ms cubic-bezier(0.22, 1.35, 0.36, 1) both !important;
          }
          @keyframes juiceD20Pop {
            0%   { transform: scale(0.84) rotate(-14deg); }
            45%  { transform: scale(1.16) rotate(8deg); }
            100% { transform: scale(1) rotate(0deg); }
          }

          .slot-equip-flash {
            animation: juiceSlotEquip 420ms ease-out both !important;
          }
          @keyframes juiceSlotEquip {
            0%   { box-shadow: 0 0 0 0 rgba(251, 191, 36, 0.75); transform: scale(1.04); }
            50%  { box-shadow: 0 0 22px 4px rgba(251, 191, 36, 0.45); transform: scale(1.01); }
            100% { box-shadow: 0 0 0 0 rgba(251, 191, 36, 0); transform: scale(1); }
          }

          /* === 1. POÇÃO DE CURA (HP): BOLHAS ALQUÍMICAS ESMERALDA-RUBI === */
          .juice-potion-bubble {
            position: fixed;
            left: 0;
            top: 0;
            border-radius: 50%;
            pointer-events: none;
            background: radial-gradient(circle at 30% 30%, #ffffff 0%, #86efac 32%, #16a34a 85%, rgba(22, 163, 74, 0) 100%);
            border: 1px solid rgba(187, 247, 208, 0.85);
            box-shadow: 0 0 12px rgba(34, 197, 94, 0.75);
            will-change: transform, opacity;
            animation: juiceBubbleRise var(--b-dur, 780ms) cubic-bezier(0.22, 0.78, 0.36, 1) forwards;
          }
          @keyframes juiceBubbleRise {
            0%   { transform: translate3d(var(--bx0), var(--by0), 0) scale(0.35); opacity: 0; }
            18%  { transform: translate3d(var(--bxm), var(--bym), 0) scale(1.08); opacity: 0.95; }
            80%  { opacity: 0.85; }
            100% { transform: translate3d(var(--bx1), var(--by1), 0) scale(0.6); opacity: 0; }
          }
          .hero-potion-hp-glow {
            animation: juiceHeroPotHp 620ms ease-out both !important;
          }
          @keyframes juiceHeroPotHp {
            0%   { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); filter: brightness(1); }
            30%  { box-shadow: 0 0 32px 6px rgba(34, 197, 94, 0.7), inset 0 0 22px rgba(74, 222, 128, 0.45); filter: brightness(1.18); }
            100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); filter: brightness(1); }
          }

          /* === 2. HABILIDADE DE CURA: PILAR DE LUZ SAGRADA + HALO RÚNICO === */
          .juice-holy-pillar {
            position: fixed;
            width: 150px;
            height: 320px;
            pointer-events: none;
            transform: translate(-50%, -62%);
            background: linear-gradient(180deg, rgba(254, 240, 138, 0) 0%, rgba(254, 240, 138, 0.48) 28%, rgba(251, 191, 36, 0.72) 72%, rgba(255, 255, 255, 0) 100%);
            filter: blur(2px);
            will-change: transform, opacity;
            animation: juiceHolyPillar 760ms cubic-bezier(0.16, 0.88, 0.3, 1) forwards;
          }
          @keyframes juiceHolyPillar {
            0%   { transform: translate(-50%, -78%) scaleX(0.25) scaleY(0.6); opacity: 0; }
            24%  { transform: translate(-50%, -62%) scaleX(1.08) scaleY(1); opacity: 0.95; }
            70%  { transform: translate(-50%, -60%) scaleX(0.92) scaleY(1.03); opacity: 0.65; }
            100% { transform: translate(-50%, -58%) scaleX(1.35) scaleY(1.05); opacity: 0; }
          }
          .juice-holy-halo {
            position: fixed;
            width: 210px;
            height: 210px;
            pointer-events: none;
            will-change: transform, opacity;
            animation: juiceHolyHalo 820ms cubic-bezier(0.18, 0.85, 0.32, 1) forwards;
          }
          @keyframes juiceHolyHalo {
            0%   { transform: translate(-50%, -50%) scale(0.35) rotate(-35deg); opacity: 0; }
            28%  { transform: translate(-50%, -50%) scale(1.04) rotate(22deg); opacity: 1; }
            100% { transform: translate(-50%, -50%) scale(1.26) rotate(95deg); opacity: 0; }
          }
          .hero-skill-heal-glow {
            animation: juiceHeroSkillHeal 780ms ease-out both !important;
          }
          @keyframes juiceHeroSkillHeal {
            0%   { box-shadow: 0 0 0 0 rgba(251, 191, 36, 0); filter: brightness(1); }
            28%  { box-shadow: 0 0 38px 8px rgba(254, 240, 138, 0.85), inset 0 0 26px rgba(255, 255, 255, 0.55); filter: brightness(1.32); }
            100% { box-shadow: 0 0 0 0 rgba(251, 191, 36, 0); filter: brightness(1); }
          }

          /* === 3. POÇÃO DE MANA (MP): VÓRTICE ARCANO SAFIRA + CRISTAIS === */
          .juice-mana-vortex {
            position: fixed;
            width: 195px;
            height: 195px;
            pointer-events: none;
            will-change: transform, opacity;
            animation: juiceManaVortex 720ms cubic-bezier(0.16, 0.88, 0.32, 1) forwards;
          }
          @keyframes juiceManaVortex {
            0%   { transform: translate(-50%, -50%) scale(1.32) rotate(-75deg); opacity: 0; }
            30%  { transform: translate(-50%, -50%) scale(0.96) rotate(25deg); opacity: 1; }
            100% { transform: translate(-50%, -50%) scale(0.42) rotate(150deg); opacity: 0; }
          }
          .juice-mana-crystal {
            position: fixed;
            left: 0;
            top: 0;
            width: 8px;
            height: 8px;
            background: linear-gradient(135deg, #e0f2fe 0%, #38bdf8 45%, #4f46e5 100%);
            box-shadow: 0 0 12px rgba(56, 189, 248, 0.9);
            clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
            pointer-events: none;
            will-change: transform, opacity;
            animation: juiceManaCrystalRise var(--mc-dur, 700ms) ease-out forwards;
          }
          @keyframes juiceManaCrystalRise {
            0%   { transform: translate3d(var(--mx0), var(--my0), 0) scale(0.3) rotate(0deg); opacity: 0; }
            25%  { opacity: 1; }
            100% { transform: translate3d(var(--mx1), var(--my1), 0) scale(1.2) rotate(135deg); opacity: 0; }
          }
          .hero-potion-mp-glow {
            animation: juiceHeroPotMp 640ms ease-out both !important;
          }
          @keyframes juiceHeroPotMp {
            0%   { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0); filter: brightness(1); }
            30%  { box-shadow: 0 0 34px 7px rgba(56, 189, 248, 0.8), inset 0 0 24px rgba(129, 140, 248, 0.5); filter: brightness(1.22); }
            100% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0); filter: brightness(1); }
          }

          /* === 4. DANO CRÍTICO CINEMATOGRÁFICO (CORTE CRUZADO + ESTRELA + ZOOM) === */
          .juice-crit-burst {
            position: fixed;
            width: 320px;
            height: 320px;
            pointer-events: none;
            will-change: transform, opacity;
            animation: juiceCritBurst 480ms cubic-bezier(0.12, 0.92, 0.24, 1) forwards;
          }
          @keyframes juiceCritBurst {
            0%   { transform: translate(-50%, -50%) scale(0.28) rotate(-22deg); opacity: 0; }
            22%  { transform: translate(-50%, -50%) scale(1.16) rotate(4deg); opacity: 1; }
            62%  { transform: translate(-50%, -50%) scale(1.24) rotate(8deg); opacity: 0.92; }
            100% { transform: translate(-50%, -50%) scale(1.42) rotate(14deg); opacity: 0; }
          }

          /* === 5. AURA DE ESPINHOS & REFLEXÃO DE DANO === */
          .juice-thorns-ring {
            position: fixed;
            width: 220px;
            height: 220px;
            pointer-events: none;
            will-change: transform, opacity;
            animation: juiceThornsBloom 640ms cubic-bezier(0.16, 0.9, 0.28, 1) forwards;
          }
          @keyframes juiceThornsBloom {
            0%   { transform: translate(-50%, -50%) scale(0.4) rotate(-25deg); opacity: 0; }
            32%  { transform: translate(-50%, -50%) scale(1.08) rotate(8deg); opacity: 1; }
            100% { transform: translate(-50%, -50%) scale(1.28) rotate(22deg); opacity: 0; }
          }
          .juice-thorn-shard {
            position: fixed;
            left: 0;
            top: 0;
            width: 14px;
            height: 5px;
            background: linear-gradient(90deg, #ef4444 0%, #fbbf24 65%, #ffffff 100%);
            box-shadow: 0 0 10px rgba(251, 191, 36, 0.9);
            clip-path: polygon(0% 50%, 35% 0%, 100% 50%, 35% 100%);
            pointer-events: none;
            will-change: transform, opacity;
            animation: juiceShardShoot 360ms cubic-bezier(0.16, 0.9, 0.25, 1) forwards;
          }
          @keyframes juiceShardShoot {
            0%   { transform: translate3d(var(--sx0), var(--sy0), 0) rotate(var(--srot)) scale(0.7); opacity: 1; }
            100% { transform: translate3d(var(--sx1), var(--sy1), 0) rotate(var(--srot)) scale(1.15); opacity: 0; }
          }
        `;
        document.head.appendChild(style);
      }

      if (!document.getElementById("juice-hitstop-flash")) {
        const flashDiv = document.createElement("div");
        flashDiv.id = "juice-hitstop-flash";
        flashDiv.className = "juice-hitstop-flash";
        document.body.appendChild(flashDiv);
      }
      getVfxLayer();
    },

    getLastPointer() {
      return {
        x: lastPointer.x ?? window.innerWidth / 2,
        y: lastPointer.y ?? window.innerHeight * 0.45,
      };
    },

    getAnchorCenter(target = "center") {
      if (target === "enemy") {
        const el =
          document.getElementById("enemy-display-image") ||
          document.getElementById("enemy-viewport-card");
        const c = getElementCenter(el);
        if (c) return c;
      } else if (target === "hero") {
        const el =
          document.getElementById("player-avatar-combat-img") ||
          document.getElementById("player-avatar-combat");
        const c = getElementCenter(el);
        if (c) return c;
      } else if (target === "pointer") {
        const p = this.getLastPointer();
        return { x: p.x, y: p.y, rect: null };
      } else if (target && typeof target === "object" && target.getBoundingClientRect) {
        const c = getElementCenter(target);
        if (c) return c;
      }
      return {
        x: window.innerWidth / 2,
        y: window.innerHeight * 0.42,
        rect: null,
      };
    },

    shake(intensity = "light") {
      if (prefersReducedMotion()) return;
      const preset = SHAKE_PRESETS[intensity] || SHAKE_PRESETS.light;
      const target = resolveShakeTarget();
      if (!target) return;

      // Remove legado do body se alguma função antiga tiver colocado
      document.body.classList.remove("apply-shake", "shake-severe", "shake-light", "shake-effect");

      const now = performance.now();
      if (shakeRafId && shakeTargetEl === target) {
        // Mescla trauma suavemente sem cortar a animação em curso
        const remaining = Math.max(0, 1 - (now - shakeState.startTime) / Math.max(1, shakeState.duration));
        shakeState.amp = Math.min(16, Math.max(preset.amp, shakeState.amp * remaining + preset.amp * 0.45));
        shakeState.rot = Math.min(0.5, Math.max(preset.rot, shakeState.rot));
        shakeState.duration = Math.max(preset.duration, 160);
        shakeState.freq = preset.freq;
        shakeState.startTime = now;
        return;
      }

      if (shakeRafId) {
        cancelAnimationFrame(shakeRafId);
        resetShakeTarget();
      }

      shakeTargetEl = target;
      shakeTargetEl.style.willChange = "transform";
      shakeState = {
        amp: preset.amp,
        duration: preset.duration,
        rot: preset.rot,
        freq: preset.freq,
        startTime: now,
        phaseX: Math.random() * Math.PI * 2,
        phaseY: Math.random() * Math.PI * 2,
      };
      shakeRafId = requestAnimationFrame(stepShake);
    },

    hitStop(color = "rgba(255, 245, 220, 0.22)", durationMs = 75) {
      if (prefersReducedMotion()) return;
      const flash = document.getElementById("juice-hitstop-flash");
      if (!flash) return;
      flash.style.background = `radial-gradient(circle at center, ${color} 0%, transparent 72%)`;
      flash.style.opacity = "1";
      clearTimeout(hitStopTimer);
      hitStopTimer = setTimeout(() => {
        flash.style.opacity = "0";
      }, durationMs);
    },

    pulseElement(el, className, durationMs = 360) {
      if (!el || prefersReducedMotion()) return;
      const prev = pulseTimers.get(el);
      if (prev && prev.timer) {
        clearTimeout(prev.timer);
        if (prev.cls && prev.cls !== className) {
          el.classList.remove(prev.cls);
        }
      }
      el.classList.remove(className);
      void el.offsetWidth;
      el.classList.add(className);
      const timer = setTimeout(() => {
        el.classList.remove(className);
        pulseTimers.delete(el);
      }, durationMs);
      pulseTimers.set(el, { timer, cls: className });
    },

    spawnSparks(x, y, opts = {}) {
      if (prefersReducedMotion()) return;
      const layer = getVfxLayer();
      const count = Math.min(24, Math.max(4, opts.count || 10));
      const color = opts.color || "#fbbf24";
      const spread = opts.spread || 85;
      const gravity = opts.gravity !== undefined ? opts.gravity : 38;
      const baseSize = opts.size || 5;
      const baseDur = opts.duration || 460;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
        const dist = spread * (0.45 + Math.random() * 0.7);
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist + gravity * (0.4 + Math.random() * 0.8);
        const sz = Math.max(2.5, baseSize * (0.65 + Math.random() * 0.7));
        const dur = Math.round(baseDur * (0.75 + Math.random() * 0.45));

        const sp = document.createElement("span");
        sp.className = "juice-spark";
        sp.style.width = `${sz}px`;
        sp.style.height = `${sz}px`;
        sp.style.background = color;
        sp.style.boxShadow = `0 0 ${Math.round(sz * 2.2)}px ${color}`;
        sp.style.setProperty("--sp-x0", `${(x - sz / 2).toFixed(1)}px`);
        sp.style.setProperty("--sp-y0", `${(y - sz / 2).toFixed(1)}px`);
        sp.style.setProperty("--sp-x1", `${(x + dx - sz / 2).toFixed(1)}px`);
        sp.style.setProperty("--sp-y1", `${(y + dy - sz / 2).toFixed(1)}px`);
        sp.style.setProperty("--sp-dur", `${dur}ms`);
        layer.appendChild(sp);
        setTimeout(() => sp.remove(), dur + 40);
      }
    },

    spawnImpactRing(x, y, color = "#fbbf24", size = 110, durationMs = 420) {
      if (prefersReducedMotion()) return;
      const layer = getVfxLayer();
      const ring = document.createElement("div");
      ring.className = "juice-impact-ring";
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      ring.style.width = `${size}px`;
      ring.style.height = `${size}px`;
      ring.style.setProperty("--ring-col", color);
      ring.style.setProperty("--ring-dur", `${durationMs}ms`);
      layer.appendChild(ring);
      setTimeout(() => ring.remove(), durationMs + 40);
    },

    spawnHealAura(target = "hero", color = "#4ade80") {
      if (prefersReducedMotion()) return;
      const anchor = this.getAnchorCenter(target);
      const layer = getVfxLayer();
      const count = 10;
      for (let i = 0; i < count; i++) {
        const ox = (Math.random() - 0.5) * 110;
        const oy = 35 + (Math.random() - 0.5) * 40;
        const rise = -85 - Math.random() * 55;
        const sz = 4 + Math.random() * 4;
        const dur = 580 + Math.round(Math.random() * 280);

        const mote = document.createElement("span");
        mote.className = "juice-aura-mote";
        mote.style.width = `${sz}px`;
        mote.style.height = `${sz}px`;
        mote.style.background = color;
        mote.style.boxShadow = `0 0 10px ${color}`;
        mote.style.setProperty("--m-x0", `${(anchor.x + ox).toFixed(1)}px`);
        mote.style.setProperty("--m-y0", `${(anchor.y + oy).toFixed(1)}px`);
        mote.style.setProperty("--m-x1", `${(anchor.x + ox * 0.7).toFixed(1)}px`);
        mote.style.setProperty("--m-y1", `${(anchor.y + oy + rise).toFixed(1)}px`);
        mote.style.setProperty("--mote-dur", `${dur}ms`);
        layer.appendChild(mote);
        setTimeout(() => mote.remove(), dur + 50);
      }
    },

    spawnCombatSlash(target = "enemy", style = "physical", isCrit = false) {
      if (prefersReducedMotion()) return;
      const anchor = this.getAnchorCenter(target);
      const pal = SLASH_PALETTES[isCrit ? "crit" : style] || SLASH_PALETTES.physical;
      const layer = getVfxLayer();

      const fx = document.createElement("div");
      const modeClass =
        style === "arrow"
          ? "is-arrow"
          : style === "arcane" || style === "shadow" || style === "holy" || style === "fire" || style === "ice" || style === "poison"
            ? "is-arcane"
            : "";
      fx.className = `juice-slash-fx ${modeClass}${isCrit ? " is-crit" : ""}`;
      fx.style.left = `${anchor.x}px`;
      fx.style.top = `${anchor.y}px`;
      fx.style.setProperty("--sl-rot", `${(-24 + Math.random() * 34).toFixed(1)}deg`);

      if (style === "arrow") {
        fx.innerHTML = `
          <svg viewBox="0 0 200 200" width="100%" height="100%" style="filter:drop-shadow(0 0 10px ${pal.glow});">
            <line x1="12" y1="100" x2="178" y2="100" stroke="${pal.stroke}" stroke-width="5" stroke-linecap="round" />
            <line x1="40" y1="100" x2="176" y2="100" stroke="${pal.core}" stroke-width="2" stroke-linecap="round" />
            <polygon points="188,100 162,88 170,100 162,112" fill="${pal.core}" />
            <path d="M128,74 Q168,100 128,126" fill="none" stroke="${pal.glow}" stroke-width="3" opacity="0.85" />
          </svg>`;
      } else if (modeClass === "is-arcane") {
        fx.innerHTML = `
          <svg viewBox="0 0 200 200" width="100%" height="100%" style="filter:drop-shadow(0 0 14px ${pal.glow});">
            <circle cx="100" cy="100" r="56" fill="none" stroke="${pal.glow}" stroke-width="4" stroke-dasharray="22 10" opacity="0.9"/>
            <polygon points="100,26 116,84 174,100 116,116 100,174 84,116 26,100 84,84" fill="${pal.stroke}" opacity="0.85"/>
            <circle cx="100" cy="100" r="18" fill="${pal.core}" />
          </svg>`;
      } else {
        // Corte em arco afiado (com segundo corte cruzado em Crítico)
        fx.innerHTML = `
          <svg viewBox="0 0 200 200" width="100%" height="100%" style="filter:drop-shadow(0 0 12px ${pal.glow});">
            <path d="M 24 166 Q 92 78 178 30 Q 112 96 36 174 Z" fill="${pal.stroke}" />
            <path d="M 32 162 Q 96 86 172 36" fill="none" stroke="${pal.core}" stroke-width="3.5" stroke-linecap="round" />
            ${
              isCrit
                ? `<path d="M 34 32 Q 108 92 174 166 Q 94 110 26 42 Z" fill="${pal.glow}" opacity="0.92" />`
                : ""
            }
          </svg>`;
      }

      layer.appendChild(fx);
      setTimeout(() => fx.remove(), 440);

      // Faíscas do golpe + anel de impacto em críticos
      this.spawnSparks(anchor.x, anchor.y, {
        count: isCrit ? 16 : 8,
        color: pal.spark,
        spread: isCrit ? 115 : 72,
        size: isCrit ? 6 : 4.5,
      });
      if (isCrit) {
        this.spawnImpactRing(anchor.x, anchor.y, pal.spark, 130, 420);
      }
    },

    spawnLevelUpBurst() {
      if (prefersReducedMotion()) return;
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight * 0.45;
      this.hitStop("rgba(251, 191, 36, 0.28)", 120);
      this.spawnImpactRing(cx, cy, "#fbbf24", 180, 560);
      setTimeout(() => this.spawnImpactRing(cx, cy, "#fde68a", 240, 620), 90);
      this.spawnSparks(cx, cy, { count: 22, color: "#fde047", spread: 190, gravity: -40, size: 6, duration: 720 });
      this.shake("medium");
    },

    // 1) POÇÃO DE CURA (HP): Bolhas alquímicas esmeralda-rubi + anel vital
    playPotionHealFX(target = "hero") {
      if (prefersReducedMotion()) return;
      const anchor = this.getAnchorCenter(target);
      const layer = getVfxLayer();

      this.spawnImpactRing(anchor.x, anchor.y, "#22c55e", 105, 460);
      this.hitStop("rgba(34, 197, 94, 0.14)", 75);

      const heroFrame = document.getElementById("player-avatar-combat");
      if (heroFrame && target === "hero") {
        this.pulseElement(heroFrame, "hero-potion-hp-glow", 620);
      }

      for (let i = 0; i < 14; i++) {
        const b = document.createElement("span");
        b.className = "juice-potion-bubble";
        const sz = 6 + Math.random() * 8;
        const ox = (Math.random() - 0.5) * 110;
        const oy = 38 + (Math.random() - 0.5) * 35;
        const sway = (Math.random() - 0.5) * 36;
        const rise = -95 - Math.random() * 65;
        const dur = 620 + Math.round(Math.random() * 300);

        b.style.width = `${sz.toFixed(1)}px`;
        b.style.height = `${sz.toFixed(1)}px`;
        b.style.setProperty("--bx0", `${(anchor.x + ox).toFixed(1)}px`);
        b.style.setProperty("--by0", `${(anchor.y + oy).toFixed(1)}px`);
        b.style.setProperty("--bxm", `${(anchor.x + ox + sway).toFixed(1)}px`);
        b.style.setProperty("--bym", `${(anchor.y + oy + rise * 0.45).toFixed(1)}px`);
        b.style.setProperty("--bx1", `${(anchor.x + ox - sway * 0.4).toFixed(1)}px`);
        b.style.setProperty("--by1", `${(anchor.y + oy + rise).toFixed(1)}px`);
        b.style.setProperty("--b-dur", `${dur}ms`);
        layer.appendChild(b);
        setTimeout(() => b.remove(), dur + 50);
      }
      this.shake("micro");
    },

    // 2) HABILIDADE DE CURA (SKILL): Pilar de Luz Sagrada + Halo Rúnico Dourado
    playSkillHealFX(target = "hero") {
      if (prefersReducedMotion()) return;
      const anchor = this.getAnchorCenter(target);
      const layer = getVfxLayer();

      this.hitStop("rgba(254, 240, 138, 0.22)", 95);
      const heroFrame = document.getElementById("player-avatar-combat");
      if (heroFrame && target === "hero") {
        this.pulseElement(heroFrame, "hero-skill-heal-glow", 780);
      }

      // Pilar de luz descendo
      const pillar = document.createElement("div");
      pillar.className = "juice-holy-pillar";
      pillar.style.left = `${anchor.x}px`;
      pillar.style.top = `${anchor.y}px`;
      layer.appendChild(pillar);
      setTimeout(() => pillar.remove(), 800);

      // Halo rúnico giratório SVG
      const halo = document.createElement("div");
      halo.className = "juice-holy-halo";
      halo.style.left = `${anchor.x}px`;
      halo.style.top = `${anchor.y}px`;
      halo.innerHTML = `
        <svg viewBox="0 0 200 200" width="100%" height="100%" style="filter:drop-shadow(0 0 14px #fbbf24);">
          <circle cx="100" cy="100" r="76" fill="none" stroke="#fef08a" stroke-width="2.5" stroke-dasharray="14 8" opacity="0.9"/>
          <circle cx="100" cy="100" r="56" fill="none" stroke="#fbbf24" stroke-width="2" opacity="0.85"/>
          <path d="M100,18 L108,82 L172,100 L108,118 L100,182 L92,118 L28,100 L92,82 Z" fill="rgba(254, 240, 138, 0.42)" stroke="#ffffff" stroke-width="1.5"/>
        </svg>`;
      layer.appendChild(halo);
      setTimeout(() => halo.remove(), 860);

      this.spawnImpactRing(anchor.x, anchor.y, "#fef08a", 145, 520);
      this.spawnHealAura(target, "#fde047");
      this.shake("light");
    },

    // 3) POÇÃO DE MANA (MP): Vórtice Arcano Safira + Cristais de Éter
    playPotionManaFX(target = "hero") {
      if (prefersReducedMotion()) return;
      const anchor = this.getAnchorCenter(target);
      const layer = getVfxLayer();

      this.hitStop("rgba(56, 189, 248, 0.16)", 80);
      const heroFrame = document.getElementById("player-avatar-combat");
      if (heroFrame && target === "hero") {
        this.pulseElement(heroFrame, "hero-potion-mp-glow", 640);
      }

      // Vórtice arcano convergindo
      const vortex = document.createElement("div");
      vortex.className = "juice-mana-vortex";
      vortex.style.left = `${anchor.x}px`;
      vortex.style.top = `${anchor.y}px`;
      vortex.innerHTML = `
        <svg viewBox="0 0 200 200" width="100%" height="100%" style="filter:drop-shadow(0 0 14px #38bdf8);">
          <circle cx="100" cy="100" r="78" fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="26 14" opacity="0.92"/>
          <circle cx="100" cy="100" r="54" fill="none" stroke="#818cf8" stroke-width="2.5" stroke-dasharray="12 10" opacity="0.9"/>
          <path d="M100,26 A74,74 0 0,1 174,100" fill="none" stroke="#e0f2fe" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M100,174 A74,74 0 0,1 26,100" fill="none" stroke="#e0f2fe" stroke-width="3.5" stroke-linecap="round"/>
        </svg>`;
      layer.appendChild(vortex);
      setTimeout(() => vortex.remove(), 760);

      // Cristais de mana subindo
      for (let i = 0; i < 12; i++) {
        const c = document.createElement("span");
        c.className = "juice-mana-crystal";
        const angle = (Math.PI * 2 * i) / 12;
        const r = 46 + Math.random() * 34;
        const x0 = anchor.x + Math.cos(angle) * r;
        const y0 = anchor.y + Math.sin(angle) * r * 0.7 + 20;
        const x1 = anchor.x + Math.cos(angle + 0.6) * (r * 0.45);
        const y1 = y0 - 85 - Math.random() * 45;
        const dur = 560 + Math.round(Math.random() * 260);
        c.style.setProperty("--mx0", `${x0.toFixed(1)}px`);
        c.style.setProperty("--my0", `${y0.toFixed(1)}px`);
        c.style.setProperty("--mx1", `${x1.toFixed(1)}px`);
        c.style.setProperty("--my1", `${y1.toFixed(1)}px`);
        c.style.setProperty("--mc-dur", `${dur}ms`);
        layer.appendChild(c);
        setTimeout(() => c.remove(), dur + 50);
      }

      this.spawnImpactRing(anchor.x, anchor.y, "#38bdf8", 118, 440);
      this.shake("micro");
    },

    // 4) DANO CRÍTICO CINEMATOGRÁFICO: Corte Cruzado em X + Duplo Anel + Estilhaços + Hit-Stop
    playCriticalHitFX(target = "enemy") {
      if (prefersReducedMotion()) return;
      const anchor = this.getAnchorCenter(target);
      const layer = getVfxLayer();

      this.hitStop("rgba(251, 191, 36, 0.3)", 95);
      this.shake("heavy");

      const burst = document.createElement("div");
      burst.className = "juice-crit-burst";
      burst.style.left = `${anchor.x}px`;
      burst.style.top = `${anchor.y}px`;
      burst.innerHTML = `
        <svg viewBox="0 0 240 240" width="100%" height="100%" style="filter:drop-shadow(0 0 18px #ef4444) drop-shadow(0 0 10px #fde047);">
          <path d="M 18 206 Q 112 108 224 24 Q 134 122 32 220 Z" fill="#fde047"/>
          <path d="M 28 24 Q 124 114 218 214 Q 116 130 16 38 Z" fill="#ef4444" opacity="0.95"/>
          <path d="M 26 204 Q 118 112 216 30" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M 32 30 Q 122 118 210 206" fill="none" stroke="#fef9c3" stroke-width="3.5" stroke-linecap="round"/>
          <polygon points="120,56 132,106 184,120 132,134 120,184 108,134 56,120 108,106" fill="#ffffff" opacity="0.92"/>
        </svg>`;
      layer.appendChild(burst);
      setTimeout(() => burst.remove(), 520);

      // Duplo anel de choque (ouro + carmesim)
      this.spawnImpactRing(anchor.x, anchor.y, "#fde047", 140, 400);
      setTimeout(() => this.spawnImpactRing(anchor.x, anchor.y, "#ef4444", 185, 460), 65);

      // Explosão de faíscas douradas e carmesim
      this.spawnSparks(anchor.x, anchor.y, { count: 14, color: "#fde047", spread: 135, gravity: 25, size: 6.5, duration: 520 });
      this.spawnSparks(anchor.x, anchor.y, { count: 8, color: "#ef4444", spread: 115, gravity: 45, size: 5.5, duration: 480 });

      const enemyImg = document.getElementById("enemy-display-image");
      if (enemyImg && target === "enemy") {
        this.pulseElement(enemyImg, "enemy-recoil-heavy", 420);
      }
      const heroCard = document.getElementById("player-avatar-combat");
      if (heroCard) {
        this.pulseElement(heroCard, "hero-lunge", 260);
      }
    },

    // 5) AURA DE ESPINHOS (ATIVAÇÃO) + REFLEXÃO DE DANO (DISPARO CONTRA O AGRESSOR)
    playThornsAuraFX(target = "hero") {
      if (prefersReducedMotion()) return;
      const anchor = this.getAnchorCenter(target);
      const layer = getVfxLayer();

      const ring = document.createElement("div");
      ring.className = "juice-thorns-ring";
      ring.style.left = `${anchor.x}px`;
      ring.style.top = `${anchor.y}px`;
      ring.innerHTML = `
        <svg viewBox="0 0 200 200" width="100%" height="100%" style="filter:drop-shadow(0 0 12px #f59e0b);">
          <circle cx="100" cy="100" r="64" fill="none" stroke="#fbbf24" stroke-width="3" opacity="0.9"/>
          <polygon points="100,8 108,38 92,38" fill="#fde047"/>
          <polygon points="100,192 108,162 92,162" fill="#fde047"/>
          <polygon points="8,100 38,92 38,108" fill="#fde047"/>
          <polygon points="192,100 162,92 162,108" fill="#fde047"/>
          <polygon points="34,34 58,48 48,58" fill="#ef4444"/>
          <polygon points="166,34 152,58 142,48" fill="#ef4444"/>
          <polygon points="34,166 48,142 58,152" fill="#ef4444"/>
          <polygon points="166,166 142,152 152,142" fill="#ef4444"/>
        </svg>`;
      layer.appendChild(ring);
      setTimeout(() => ring.remove(), 680);

      this.spawnSparks(anchor.x, anchor.y, { count: 12, color: "#fbbf24", spread: 95, gravity: 10, size: 5 });
      this.shake("light");
    },

    playThornsReflectFX() {
      if (prefersReducedMotion()) return;
      const heroC = this.getAnchorCenter("hero");
      const enemyC = this.getAnchorCenter("enemy");
      const layer = getVfxLayer();
      const angleDeg = (Math.atan2(enemyC.y - heroC.y, enemyC.x - heroC.x) * 180) / Math.PI;

      // Estilhaços de espinhos voando do herói até o agressor
      for (let i = 0; i < 6; i++) {
        const sh = document.createElement("span");
        sh.className = "juice-thorn-shard";
        const jY = (Math.random() - 0.5) * 70;
        const jX = (Math.random() - 0.5) * 35;
        sh.style.setProperty("--sx0", `${(heroC.x + jX).toFixed(1)}px`);
        sh.style.setProperty("--sy0", `${(heroC.y + jY).toFixed(1)}px`);
        sh.style.setProperty("--sx1", `${(enemyC.x + jX * 0.8).toFixed(1)}px`);
        sh.style.setProperty("--sy1", `${(enemyC.y + jY * 0.6).toFixed(1)}px`);
        sh.style.setProperty("--srot", `${angleDeg.toFixed(1)}deg`);
        layer.appendChild(sh);
        setTimeout(() => sh.remove(), 400);
      }

      this.spawnImpactRing(enemyC.x, enemyC.y, "#f59e0b", 105, 360);
      this.spawnSparks(enemyC.x, enemyC.y, { count: 10, color: "#fbbf24", spread: 80, size: 4.8 });
      const enemyImg = document.getElementById("enemy-display-image");
      if (enemyImg) {
        this.pulseElement(enemyImg, "enemy-recoil", 300);
      }
    },

    // Mantém retrocompatibilidade com chamadas diretas antigas
    spawnDamage(amount, isCrit, isHeal, x, y) {
      if (typeof window.generateFloatingText === "function") {
        window.generateFloatingText(
          amount,
          isCrit ? "crit" : isHeal ? "heal" : "damage",
          { getBoundingClientRect: () => ({ left: x, top: y, width: 0, height: 0 }) },
        );
      }
    },

    spawnDamageAtElement(amount, isCrit, isHeal, elementId) {
      const el = document.getElementById(elementId);
      if (!el) return;
      if (typeof window.generateFloatingText === "function") {
        window.generateFloatingText(amount, isCrit ? "crit" : isHeal ? "heal" : "damage", el);
      }
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => window.JuiceEngine.init());
  } else {
    window.JuiceEngine.init();
  }
})();
