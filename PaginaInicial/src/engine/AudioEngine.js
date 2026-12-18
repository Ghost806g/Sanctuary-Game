/**
 * AudioEngine.js
 * Motor unificado de trilha sonora (BGM com crossfade + loop suave) e efeitos sonoros (SFX).
 * Pronto para expansão: basta registrar novos MP3/OGG/WAV em TRACK_CATALOG ou SFX_FILES.
 */
(function initSanctuaryAudio() {
  const STORAGE_KEY = "sanctuary_audio_prefs_v1";
  const DEFAULT_PREFS = {
    bgmVolume: 0.36,
    sfxVolume: 0.42,
    bgmMuted: false,
    sfxMuted: false,
    muted: false,
  };

  const TRACK_CATALOG = {
    catacumbas: {
      src: "/assets/audio/bgm_catacumbas.mp3",
      label: "Catacumbas Sombrias",
      volumeScale: 0.92,
      fadeMs: 1300,
      resumePosition: true,
    },
    pantano: {
      src: "/assets/audio/bgm_pantano.mp3",
      label: "Pântano da Peste",
      volumeScale: 1.0,
      fadeMs: 1300,
      resumePosition: true,
    },
    forja_bioma: {
      src: "/assets/audio/bgm_forja_bioma.mp3",
      label: "Forja Profana",
      volumeScale: 0.88,
      fadeMs: 1300,
      resumePosition: true,
      endAtSec: 58.2,
    },
    magma: {
      src: "/assets/audio/bgm_magma.mp3",
      label: "Cavernas de Magma",
      volumeScale: 0.8,
      fadeMs: 1300,
      resumePosition: true,
      endAtSec: 208.5,
    },
    floresta: {
      src: "/assets/audio/bgm_floresta.mp3",
      label: "Floresta das Sombras",
      volumeScale: 0.9,
      fadeMs: 1300,
      resumePosition: true,
      endAtSec: 131.8,
    },
    cristal: {
      src: "/assets/audio/bgm_cristal.mp3",
      label: "Abismo de Cristal",
      volumeScale: 0.94,
      fadeMs: 1400,
      resumePosition: true,
    },
    eclipse: {
      src: "/assets/audio/bgm_eclipse.mp3",
      label: "Corredores do Eclipse",
      volumeScale: 0.94,
      fadeMs: 1400,
      resumePosition: true,
    },
    combat: {
      src: "/assets/audio/bgm_combat.mp3",
      label: "Em Combate",
      volumeScale: 0.92,
      fadeMs: 380,
      resumePosition: false,
      // Pula a intro lenta de 45s e corta antes da cauda silenciosa aos 153s
      startAtSec: 45,
      endAtSec: 152,
    },
    boss: {
      src: "/assets/audio/bgm_boss.mp3",
      label: "Confronto de Chefe",
      volumeScale: 0.98,
      fadeMs: 380,
      resumePosition: false,
      // Já abre com cordas intensas em 0s; faz loop suave antes da queda aos 119.4s
      endAtSec: 118.2,
    },
    refuge: {
      src: "/assets/audio/bgm_acampamento.mp3",
      label: "Santuário",
      volumeScale: 0.82,
      fadeMs: 1400,
      resumePosition: true,
    },
    tavern: {
      src: "/assets/audio/bgm_taverna.mp3",
      label: "Taverna",
      volumeScale: 0.85,
      fadeMs: 1300,
      resumePosition: true,
    },
    camp: {
      src: "/assets/audio/bgm_acampamento.mp3",
      label: "Acampamento",
      volumeScale: 0.86,
      fadeMs: 1400,
      resumePosition: true,
    },
    forge: {
      src: "/assets/audio/bgm_forja.mp3",
      label: "Forja & Bazar",
      volumeScale: 0.92,
      fadeMs: 1300,
      resumePosition: true,
      tailFadeSec: 2.5,
    },
    alchemy: {
      src: "/assets/audio/bgm_alquimia.mp3",
      label: "Câmara de Alquimia",
      volumeScale: 0.9,
      fadeMs: 1300,
      resumePosition: true,
      tailFadeSec: 2.5,
    },
    lore: {
      src: "/assets/audio/bgm_cristal.mp3",
      label: "Arquivos de Sanctuary",
      volumeScale: 0.82,
      fadeMs: 1400,
      resumePosition: true,
    },
    dungeon: {
      src: "/assets/audio/bgm_catacumbas.mp3",
      label: "Masmorra",
      volumeScale: 0.92,
      fadeMs: 1200,
      resumePosition: true,
    },
    menu: {
      src: "/assets/audio/bg_menu.mp3",
      label: "Ecos do Santuário",
      volumeScale: 0.9,
      fadeMs: 1200,
      resumePosition: false,
    },
  };

  // Registro de efeitos sonoros reais (foley + camadas) com variação orgânica de pitch/pool
  const SFX_BASE = "/assets/audio/sfx/";
  const sfxPath = (name) => `${SFX_BASE}${name}.mp3`;
  const SFX_FILES = {
    // Combate & Armas
    hit: { pool: [sfxPath("sword_slice_1"), sfxPath("sword_slice_2"), sfxPath("hit_blunt_1")], volumeScale: 0.88, pitchVar: 0.08, cooldownMs: 45 },
    hit_blade: { pool: [sfxPath("sword_slice_1"), sfxPath("sword_slice_2")], volumeScale: 0.9, pitchVar: 0.08, cooldownMs: 45 },
    hit_blunt: { pool: [sfxPath("hit_blunt_1"), sfxPath("hit_blunt_2"), sfxPath("hit_blunt_3"), sfxPath("hit_crunch")], volumeScale: 0.9, pitchVar: 0.08, cooldownMs: 45 },
    crit: { src: sfxPath("crit_heavy"), volumeScale: 1.0, pitchVar: 0.05, cooldownMs: 60 },
    parry: { pool: [sfxPath("parry_1"), sfxPath("parry_2")], volumeScale: 0.96, pitchVar: 0.06, cooldownMs: 50 },
    dodge: { pool: [sfxPath("dodge_1"), sfxPath("dodge_2")], volumeScale: 0.84, pitchVar: 0.08, cooldownMs: 50 },
    miss: { pool: [sfxPath("miss_1"), sfxPath("miss_2")], volumeScale: 0.8, pitchVar: 0.09, cooldownMs: 50 },
    thorns: { src: sfxPath("thorns"), volumeScale: 0.88, pitchVar: 0.07, cooldownMs: 50 },
    stagger_break: { src: sfxPath("stagger_break"), volumeScale: 1.0, pitchVar: 0.04 },
    warning: { src: sfxPath("qte_warning"), volumeScale: 0.92, pitchVar: 0.03, cooldownMs: 120 },
    qte_warning: { src: sfxPath("qte_warning"), volumeScale: 0.92, pitchVar: 0.03, cooldownMs: 120 },
    sword_unsheath: { src: sfxPath("sword_unsheath"), volumeScale: 0.86, pitchVar: 0.05 },
    dice_roll: { pool: [sfxPath("dice_roll_1"), sfxPath("dice_roll_2"), sfxPath("dice_roll_3"), sfxPath("dice_roll_4")], volumeScale: 0.84, pitchVar: 0.06, cooldownMs: 70 },
    dice_shake: { pool: [sfxPath("dice_shake_1"), sfxPath("dice_shake_2")], volumeScale: 0.82, pitchVar: 0.06 },
    potion_hp: { src: sfxPath("potion_hp"), volumeScale: 0.92, pitchVar: 0.05 },
    potion_mp: { src: sfxPath("potion_mp"), volumeScale: 0.9, pitchVar: 0.05 },
    heal: { src: sfxPath("heal_skill"), volumeScale: 0.84, pitchVar: 0.03, cooldownMs: 80 },
    heal_skill: { src: sfxPath("heal_skill"), volumeScale: 0.86, pitchVar: 0.03, cooldownMs: 80 },
    fire_cast: { src: sfxPath("fire_cast"), volumeScale: 0.9, pitchVar: 0.07 },
    ice_cast: { src: sfxPath("ice_cast"), volumeScale: 0.9, pitchVar: 0.07 },
    poison_cast: { src: sfxPath("poison_cast"), volumeScale: 0.86, pitchVar: 0.07 },
    bleed_bite: { pool: [sfxPath("bleed_bite"), sfxPath("gore_rip")], volumeScale: 0.86, pitchVar: 0.07 },
    boss_roar: { pool: [sfxPath("boss_roar_1"), sfxPath("boss_roar_2")], volumeScale: 1.0, pitchVar: 0.04 },
    enemy_growl: { src: sfxPath("enemy_growl"), volumeScale: 0.84, pitchVar: 0.07 },
    ghost_summon: { src: sfxPath("ghost_summon"), volumeScale: 0.86, pitchVar: 0.06 },
    holy_choir: { src: sfxPath("holy_choir"), volumeScale: 0.88, pitchVar: 0.02 },
    low_hp_breath: { src: sfxPath("low_hp_breath"), volumeScale: 0.7, pitchVar: 0.04, cooldownMs: 2600 },
    sanity_gasp: { src: sfxPath("sanity_gasp"), volumeScale: 0.78, pitchVar: 0.05, cooldownMs: 1200 },
    retreat_run: { src: sfxPath("retreat_run"), volumeScale: 0.86, pitchVar: 0.05 },
    boss_victory: { src: sfxPath("boss_victory"), volumeScale: 0.92, pitchVar: 0 },
    levelup: { src: sfxPath("levelup"), volumeScale: 0.92, pitchVar: 0 },
    achieve: { src: sfxPath("achieve"), volumeScale: 0.9, pitchVar: 0 },
    death: { src: sfxPath("death_stinger"), volumeScale: 0.92, pitchVar: 0 },
    reward: { src: sfxPath("chime_positive"), volumeScale: 0.86, pitchVar: 0.02 },

    // Forja, Economia & Inventário
    forge_anvil: { src: sfxPath("forge_anvil"), volumeScale: 0.98, pitchVar: 0.04 },
    weapon_upgrade: { src: sfxPath("weapon_upgrade"), volumeScale: 0.92, pitchVar: 0.03 },
    temper_fail: { src: sfxPath("temper_fail"), volumeScale: 0.88, pitchVar: 0.05 },
    sharpen: { src: sfxPath("sharpen"), volumeScale: 0.86, pitchVar: 0.05 },
    equip_weapon: { src: sfxPath("equip_weapon"), volumeScale: 0.86, pitchVar: 0.06 },
    equip_armor: { pool: [sfxPath("equip_armor"), sfxPath("equip_cloth_1"), sfxPath("equip_cloth_2")], volumeScale: 0.84, pitchVar: 0.06 },
    unequip: { src: sfxPath("unequip"), volumeScale: 0.8, pitchVar: 0.06 },
    disassemble: { pool: [sfxPath("bone_snap"), sfxPath("temper_fail")], volumeScale: 0.84, pitchVar: 0.07 },
    bag_rustle: { src: sfxPath("bag_rustle"), volumeScale: 0.8, pitchVar: 0.05 },
    coins: { pool: [sfxPath("coins_1"), sfxPath("coins_2"), sfxPath("coin_single")], volumeScale: 0.84, pitchVar: 0.06, cooldownMs: 60 },
    gem_collect: { src: sfxPath("gem_collect"), volumeScale: 0.88, pitchVar: 0.04 },
    chest_open: { src: sfxPath("chest_open"), volumeScale: 0.94, pitchVar: 0.03 },

    // Mina Abissal & Exploração
    mine_stone: { pool: [sfxPath("mine_stone_1"), sfxPath("mine_stone_2"), sfxPath("mine_stone_3")], volumeScale: 0.86, pitchVar: 0.09, cooldownMs: 40 },
    mine_ore: { pool: [sfxPath("mine_ore_1"), sfxPath("mine_ore_2")], volumeScale: 0.88, pitchVar: 0.08, cooldownMs: 40 },
    mine_geode: { src: sfxPath("mine_geode"), volumeScale: 0.94, pitchVar: 0.06 },
    mine_sonar: { src: sfxPath("mine_sonar"), volumeScale: 0.9, pitchVar: 0.04 },
    mine_bomb: { src: sfxPath("mine_bomb"), volumeScale: 1.0, pitchVar: 0.04 },
    footstep: { pool: [sfxPath("step_1"), sfxPath("step_2"), sfxPath("step_3"), sfxPath("step_4")], volumeScale: 0.76, pitchVar: 0.09, cooldownMs: 80 },
    door_open: { src: sfxPath("door_open"), volumeScale: 0.84, pitchVar: 0.04 },
    iron_gate: { src: sfxPath("iron_gate"), volumeScale: 0.88, pitchVar: 0.03 },
    bell_low: { src: sfxPath("bell_low"), volumeScale: 0.9, pitchVar: 0.02 },
    dark_sting: { src: sfxPath("dark_sting"), volumeScale: 0.88, pitchVar: 0.02 },
    horror_sting: { src: sfxPath("horror_sting"), volumeScale: 0.86, pitchVar: 0.02 },

    // Alquimia, Taverna & Acampamento
    cauldron_splash: { src: sfxPath("cauldron_splash"), volumeScale: 0.84, pitchVar: 0.08 },
    cauldron_brew: { src: sfxPath("cauldron_brew"), volumeScale: 0.88, pitchVar: 0.05 },
    potion_cork: { src: sfxPath("potion_cork"), volumeScale: 0.8, pitchVar: 0.08 },
    drink_mead: { src: sfxPath("drink_mead"), volumeScale: 0.86, pitchVar: 0.05 },
    eat_meal: { src: sfxPath("eat_meal"), volumeScale: 0.82, pitchVar: 0.05 },
    bard_serenity: { src: sfxPath("bard_serenity"), volumeScale: 0.9, pitchVar: 0 },
    bard_conqueror: { src: sfxPath("bard_conqueror"), volumeScale: 0.9, pitchVar: 0 },
    chips: { pool: [sfxPath("chips_1"), sfxPath("chips_2"), sfxPath("chips_gather")], volumeScale: 0.8, pitchVar: 0.06 },

    // Panteão, Fusão, Lore, Menu & UI
    fusion_burst: { src: sfxPath("fusion_burst"), volumeScale: 0.95, pitchVar: 0.02 },
    mystery_chime: { src: sfxPath("mystery_chime"), volumeScale: 0.85, pitchVar: 0.02 },
    memory_seal: { src: sfxPath("memory_seal"), volumeScale: 0.9, pitchVar: 0 },
    ritual_chime: { src: sfxPath("ritual_chime"), volumeScale: 0.86, pitchVar: 0.02 },
    intro_boom: { src: sfxPath("intro_boom"), volumeScale: 0.92, pitchVar: 0 },
    card_draw: { pool: [sfxPath("card_draw_1"), sfxPath("card_draw_2"), sfxPath("card_draw_3")], volumeScale: 0.84, pitchVar: 0.07 },
    card_fan: { src: sfxPath("card_fan"), volumeScale: 0.86, pitchVar: 0.04 },
    book_open: { src: sfxPath("book_open"), volumeScale: 0.86, pitchVar: 0.04 },
    book_close: { src: sfxPath("book_close"), volumeScale: 0.84, pitchVar: 0.04 },
    page_turn: { src: sfxPath("page_turn"), volumeScale: 0.8, pitchVar: 0.07, cooldownMs: 70 },
    map_open: { src: sfxPath("map_open"), volumeScale: 0.84, pitchVar: 0.04 },
    map_close: { src: sfxPath("map_close"), volumeScale: 0.8, pitchVar: 0.04 },
    writing: { pool: [sfxPath("writing_1"), sfxPath("writing_2")], volumeScale: 0.7, pitchVar: 0.07, cooldownMs: 140 },
    paper_tear: { src: sfxPath("paper_tear"), volumeScale: 0.84, pitchVar: 0.06 },
    click: { pool: [sfxPath("ui_click_1"), sfxPath("ui_click_2")], volumeScale: 0.48, pitchVar: 0.05, cooldownMs: 45 },
    ui_error: { src: sfxPath("ui_error"), volumeScale: 0.76, pitchVar: 0.04, cooldownMs: 120 },
    ui_tab: { src: sfxPath("ui_tab"), volumeScale: 0.58, pitchVar: 0.04, cooldownMs: 60 },
    ui_modal: { src: sfxPath("ui_modal"), volumeScale: 0.68, pitchVar: 0.04, cooldownMs: 80 },
  };

  const sfxLastPlayedAt = new Map();
  const sfxLastPoolIndex = new Map();

  function pickSfxSource(sfxName, cfg) {
    if (Array.isArray(cfg.pool) && cfg.pool.length > 0) {
      if (cfg.pool.length === 1) return cfg.pool[0];
      const prev = sfxLastPoolIndex.get(sfxName);
      let idx = Math.floor(Math.random() * cfg.pool.length);
      if (idx === prev) idx = (idx + 1) % cfg.pool.length;
      sfxLastPoolIndex.set(sfxName, idx);
      return cfg.pool[idx];
    }
    return cfg.src || null;
  }

  function tryPlayFileSfx(sfxName, fileCfg, vol, opts) {
    const now = performance.now();
    const cooldown = opts.cooldownMs ?? fileCfg.cooldownMs ?? 0;
    if (cooldown > 0 && now - (sfxLastPlayedAt.get(sfxName) || 0) < cooldown) {
      return true;
    }
    const src = pickSfxSource(sfxName, fileCfg);
    if (!src) return false;

    sfxLastPlayedAt.set(sfxName, now);
    try {
      const sfx = new Audio(src);
      const pitchVar = opts.pitchVar ?? fileCfg.pitchVar ?? 0;
      const volJitter = pitchVar > 0 ? 1 + (Math.random() * 2 - 1) * 0.05 : 1;
      sfx.volume = clamp01(vol * (fileCfg.volumeScale ?? 1) * volJitter);
      applyOrganicPitch(sfx, pitchVar, opts.playbackRate);
      sfx.play().catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  function applyOrganicPitch(audioEl, pitchVar, explicitRate) {
    let rate = 1;
    if (Number.isFinite(explicitRate) && explicitRate > 0) {
      rate = explicitRate;
    } else if (pitchVar && pitchVar > 0) {
      rate = 1 + (Math.random() * 2 - 1) * pitchVar;
    }
    if (rate === 1) return;
    try {
      audioEl.preservesPitch = false;
      audioEl.mozPreservesPitch = false;
      audioEl.webkitPreservesPitch = false;
      audioEl.playbackRate = Math.min(1.5, Math.max(0.65, rate));
    } catch {
      // Navegador sem suporte a pitch shift
    }
  }

  function clamp01(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return 0;
    return Math.min(1, Math.max(0, num));
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_PREFS };
      const parsed = JSON.parse(raw);
      return {
        bgmVolume: clamp01(parsed.bgmVolume ?? DEFAULT_PREFS.bgmVolume),
        sfxVolume: clamp01(parsed.sfxVolume ?? DEFAULT_PREFS.sfxVolume),
        bgmMuted: Boolean(parsed.bgmMuted),
        sfxMuted: Boolean(parsed.sfxMuted),
        muted: Boolean(parsed.muted),
      };
    } catch {
      return { ...DEFAULT_PREFS };
    }
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignora erro de quota ou modo privado
    }
  }

  const prefs = loadPrefs();
  let audioCtx = null;

  function ensureAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function getEffectiveBgmVolume(trackScale = 1) {
    if (prefs.muted || prefs.bgmMuted) return 0;
    return clamp01(prefs.bgmVolume * trackScale);
  }

  function getEffectiveSfxVolume(volMod = 1) {
    if (prefs.muted || prefs.sfxMuted) return 0;
    return clamp01(prefs.sfxVolume * volMod);
  }

  function resolveBiomeTrackKey(biomeObj) {
    const name = String((biomeObj && biomeObj.name) || "").toLowerCase();
    if (name.includes("catacumba")) return "catacumbas";
    if (name.includes("pântano") || name.includes("pantano")) return "pantano";
    if (name.includes("forja")) return "forja_bioma";
    if (name.includes("magma") || name.includes("vulc")) return "magma";
    if (name.includes("floresta")) return "floresta";
    if (name.includes("cristal")) return "cristal";
    if (name.includes("eclipse")) return "eclipse";
    return "catacumbas";
  }

  function getActiveTabId() {
    const visible = document.querySelector(".viewport-content:not(.hidden)");
    return visible ? visible.id : null;
  }

  // =========================================================================
  //  MOTOR DE MÚSICA (BGM) COM CROSSFADE DUAL-DECK E LOOP SUAVE
  // =========================================================================
  const MusicManager = {
    tracks: TRACK_CATALOG,
    currentTrack: null,
    currentSrc: null,
    activeDeck: null,
    fadingDecks: new Set(),
    pausedDecks: new Map(),
    pendingUnlock: false,
    externalTrackPlaying: false,
    unlocked: false,

    get volume() {
      return prefs.bgmVolume;
    },
    set volume(val) {
      prefs.bgmVolume = clamp01(val);
      savePrefs(prefs);
      this._applyActiveVolume();
      syncHudWidgets();
    },

    get muted() {
      return prefs.muted || prefs.bgmMuted;
    },
    set muted(val) {
      prefs.bgmMuted = Boolean(val);
      savePrefs(prefs);
      this._applyMuteState();
      syncHudWidgets();
    },

    init() {
      this._bindUnlockListeners();
    },

    _bindUnlockListeners() {
      if (this._unlockBound) return;
      this._unlockBound = true;
      const unlock = () => {
        this.unlocked = true;
        ensureAudioContext();
        if (this.pendingUnlock && this.activeDeck && !this.muted && !this.externalTrackPlaying) {
          this.pendingUnlock = false;
          this._safePlayDeck(this.activeDeck, this._getTrackConfig(this.currentTrack));
        }
      };
      ["pointerdown", "keydown", "click"].forEach((evt) => {
        document.addEventListener(evt, unlock, { passive: true });
      });
    },

    _getTrackConfig(trackKey) {
      const cfg = TRACK_CATALOG[trackKey];
      if (!cfg) return null;
      return typeof cfg === "string"
        ? { src: cfg, label: trackKey, volumeScale: 1, fadeMs: 1200 }
        : cfg;
    },

    _cancelFade(deck) {
      if (deck && deck._fadeRaf) {
        cancelAnimationFrame(deck._fadeRaf);
        deck._fadeRaf = null;
      }
    },

    _fadeDeck(deck, fromVol, toVol, durationMs, onDone) {
      this._cancelFade(deck);
      const startVol = clamp01(fromVol);
      const endVol = clamp01(toVol);

      if (durationMs <= 16) {
        deck.volume = endVol;
        if (onDone) onDone();
        return;
      }

      const startTime = performance.now();
      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        // Curva suave (easeInOutSine) para transição sem degraus
        const eased = 0.5 - Math.cos(progress * Math.PI) / 2;
        deck.volume = clamp01(startVol + (endVol - startVol) * eased);
        if (progress < 1) {
          deck._fadeRaf = requestAnimationFrame(step);
        } else {
          deck._fadeRaf = null;
          if (onDone) onDone();
        }
      };
      deck._fadeRaf = requestAnimationFrame(step);
    },

    _fadeOutAndDispose(deck, durationMs) {
      if (!deck) return;
      this.fadingDecks.add(deck);
      deck._disposing = true;
      const shouldSuspend = Boolean(deck._resumePosition && deck._trackSrc);

      if (shouldSuspend) {
        this.pausedDecks.set(deck._trackSrc, deck);
      }

      this._fadeDeck(deck, deck.volume, 0, durationMs, () => {
        // Se a faixa foi retomada antes do fade-out terminar, não pausar nem descartar
        if (deck === this.activeDeck || !deck._disposing) {
          this.fadingDecks.delete(deck);
          return;
        }
        try {
          deck.pause();
          if (!shouldSuspend) {
            deck.currentTime = 0;
            deck.src = "";
          }
        } catch {
          // Ignora falha ao pausar/limpar deck
        }
        this.fadingDecks.delete(deck);
      });
    },

    _applyStartOffset(deck, cfg) {
      if (!cfg || !cfg.startAtSec || cfg.startAtSec <= 0) return;
      const applySeek = () => {
        if (deck._disposing) return;
        const maxSafe = Number.isFinite(deck.duration) ? Math.max(0, deck.duration - 2) : cfg.startAtSec;
        const target = Math.min(cfg.startAtSec, maxSafe);
        if (Math.abs(deck.currentTime - target) > 0.35 && deck.currentTime < target) {
          try {
            deck.currentTime = target;
          } catch {
            // Ignora caso o metadata ainda não permita seek
          }
        }
      };

      if (deck.readyState >= 1) {
        applySeek();
      } else {
        deck.addEventListener("loadedmetadata", applySeek, { once: true });
      }
    },

    _createDeck(cfg, trackKey) {
      const deck = new Audio(cfg.src);
      deck.preload = "auto";
      const hasCustomLoop = Boolean(cfg.tailFadeSec || cfg.endAtSec || cfg.startAtSec);
      deck.loop = !hasCustomLoop;
      deck.volume = 0;
      deck._trackKey = trackKey;
      deck._trackSrc = cfg.src;
      deck._trackScale = cfg.volumeScale ?? 1;
      deck._resumePosition = Boolean(cfg.resumePosition);
      deck._tailTriggered = false;

      this._applyStartOffset(deck, cfg);

      if (hasCustomLoop) {
        deck.addEventListener("timeupdate", () => {
          if (deck._disposing || deck._tailTriggered || deck !== this.activeDeck) return;
          let triggerAt = null;
          if (cfg.endAtSec && cfg.endAtSec > 0) {
            triggerAt = cfg.endAtSec;
          } else if (cfg.tailFadeSec && Number.isFinite(deck.duration) && deck.duration > cfg.tailFadeSec + 1) {
            triggerAt = deck.duration - cfg.tailFadeSec;
          }
          if (triggerAt !== null && deck.currentTime >= triggerAt) {
            deck._tailTriggered = true;
            this._crossfadeIntoTrack(trackKey, cfg, 1500, true);
          }
        });
        deck.addEventListener("ended", () => {
          if (!deck._disposing && deck === this.activeDeck && !deck._tailTriggered) {
            deck._tailTriggered = true;
            this._crossfadeIntoTrack(trackKey, cfg, 700, true);
          }
        });
      }

      return deck;
    },

    _acquireDeck(cfg, trackKey, forceRestart = false) {
      if (!forceRestart && cfg.resumePosition && this.pausedDecks.has(cfg.src)) {
        const cached = this.pausedDecks.get(cfg.src);
        this.pausedDecks.delete(cfg.src);
        if (cached) {
          this._cancelFade(cached);
          this.fadingDecks.delete(cached);
          cached._disposing = false;
          cached._trackKey = trackKey;
          cached._trackScale = cfg.volumeScale ?? 1;
          cached._resumePosition = true;
          return cached;
        }
      }
      return this._createDeck(cfg, trackKey);
    },

    _safePlayDeck(deck, cfg, fadeMsOverride) {
      const targetVol = getEffectiveBgmVolume(cfg ? cfg.volumeScale ?? 1 : 1);
      const fadeMs = fadeMsOverride ?? (cfg ? cfg.fadeMs ?? 1200 : 1200);
      const needsSeekWait = Boolean(cfg && cfg.startAtSec > 0 && deck.readyState < 1);

      const startPlayback = () => {
        if (deck !== this.activeDeck || deck._disposing || this.muted || this.externalTrackPlaying) {
          return;
        }
        this._applyStartOffset(deck, cfg);
        const playPromise = deck.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise
            .then(() => {
              if (deck === this.activeDeck && !deck._disposing) {
                this.pendingUnlock = false;
                this._fadeDeck(deck, deck.volume, targetVol, fadeMs);
                syncHudWidgets();
              }
            })
            .catch(() => {
              this.pendingUnlock = true;
              syncHudWidgets();
            });
        } else {
          this._fadeDeck(deck, deck.volume, targetVol, fadeMs);
          syncHudWidgets();
        }
      };

      if (needsSeekWait) {
        deck.addEventListener("loadedmetadata", startPlayback, { once: true });
        try {
          deck.load();
        } catch {
          startPlayback();
        }
      } else {
        startPlayback();
      }
    },

    _crossfadeIntoTrack(trackKey, cfg, fadeMsOverride, forceRestart = false) {
      const fadeMs = fadeMsOverride ?? cfg.fadeMs ?? 1200;
      const previousDeck = this.activeDeck;

      const nextDeck = this._acquireDeck(cfg, trackKey, forceRestart);
      this.activeDeck = nextDeck;
      this.currentTrack = trackKey;
      this.currentSrc = cfg.src;

      if (previousDeck && previousDeck !== nextDeck) {
        this._fadeOutAndDispose(previousDeck, Math.min(fadeMs, 1100));
      }

      if (!this.muted && !this.externalTrackPlaying) {
        this._safePlayDeck(nextDeck, cfg, fadeMs);
      } else {
        syncHudWidgets();
      }
    },

    play(trackKey, opts = {}) {
      this._bindUnlockListeners();
      const cfg = this._getTrackConfig(trackKey);
      if (!cfg) {
        console.warn(`MusicManager: Track '${trackKey}' não encontrada.`);
        return;
      }

      // Mesmo arquivo físico já tocando (ex: hubs ou biomas que ainda compartilham faixa):
      // mantém a música fluindo sem cortar e só atualiza o rótulo e volume.
      if (
        !opts.forceRestart &&
        this.activeDeck &&
        this.currentSrc === cfg.src &&
        !this.activeDeck._disposing
      ) {
        this.currentTrack = trackKey;
        this.activeDeck._trackKey = trackKey;
        this.activeDeck._trackScale = cfg.volumeScale ?? 1;
        if (!this.muted && !this.externalTrackPlaying) {
          if (this.activeDeck.paused) {
            this._safePlayDeck(this.activeDeck, cfg, opts.fadeMs ?? 600);
          } else {
            this._fadeDeck(
              this.activeDeck,
              this.activeDeck.volume,
              getEffectiveBgmVolume(cfg.volumeScale ?? 1),
              450,
            );
          }
        }
        syncHudWidgets();
        return;
      }

      this._crossfadeIntoTrack(trackKey, cfg, opts.fadeMs, Boolean(opts.forceRestart));
    },

    stop(fadeMs = 500) {
      if (this.activeDeck) {
        this._fadeOutAndDispose(this.activeDeck, fadeMs);
        this.activeDeck = null;
      }
      this.currentTrack = null;
      this.currentSrc = null;
      syncHudWidgets();
    },

    _applyActiveVolume() {
      if (!this.activeDeck || this.activeDeck._disposing) return;
      const target = getEffectiveBgmVolume(this.activeDeck._trackScale ?? 1);
      this._cancelFade(this.activeDeck);
      this.activeDeck.volume = target;
    },

    _applyMuteState() {
      if (!this.activeDeck || this.activeDeck._disposing) return;
      if (this.muted || this.externalTrackPlaying) {
        this._cancelFade(this.activeDeck);
        this.activeDeck.volume = 0;
        this.activeDeck.pause();
      } else {
        const cfg = this._getTrackConfig(this.currentTrack);
        this._safePlayDeck(this.activeDeck, cfg, 450);
      }
    },

    setVolume(val) {
      const numeric = Number(val);
      if (!Number.isFinite(numeric)) return;
      const normalized = numeric > 1 ? numeric / 100 : numeric;
      prefs.bgmVolume = clamp01(normalized);
      if (prefs.bgmVolume > 0 && prefs.bgmMuted) {
        prefs.bgmMuted = false;
      }
      savePrefs(prefs);
      this._applyActiveVolume();
      if (this.activeDeck && this.activeDeck.paused && !this.muted && !this.externalTrackPlaying) {
        const cfg = this._getTrackConfig(this.currentTrack);
        this._safePlayDeck(this.activeDeck, cfg, 350);
      }
      syncHudWidgets();
    },

    toggleBgmMute() {
      prefs.bgmMuted = !prefs.bgmMuted;
      if (!prefs.bgmMuted && prefs.muted) prefs.muted = false;
      savePrefs(prefs);
      this._applyMuteState();
      syncHudWidgets();
    },

    toggleMute() {
      prefs.muted = !prefs.muted;
      savePrefs(prefs);
      this._applyMuteState();
      syncHudWidgets();
    },

    pauseForExternalTrack(externalAudio) {
      this.externalTrackPlaying = true;
      if (this.activeDeck && !this.activeDeck.paused) {
        this._fadeDeck(this.activeDeck, this.activeDeck.volume, 0, 500, () => {
          if (this.externalTrackPlaying && this.activeDeck) {
            this.activeDeck.pause();
          }
        });
      }
      if (externalAudio && typeof externalAudio.addEventListener === "function") {
        const resume = () => {
          this.externalTrackPlaying = false;
          if (!this.muted && this.activeDeck) {
            const cfg = this._getTrackConfig(this.currentTrack);
            this._safePlayDeck(this.activeDeck, cfg, 900);
          }
        };
        externalAudio.addEventListener("ended", resume, { once: true });
        externalAudio.addEventListener("error", resume, { once: true });
      }
    },

    getCurrentLabel() {
      const cfg = this._getTrackConfig(this.currentTrack);
      return cfg ? cfg.label : "Silêncio";
    },

    isPlaying() {
      return Boolean(this.activeDeck && !this.activeDeck.paused && !this.muted && !this.externalTrackPlaying);
    },

    syncContext(opts = {}) {
      if (this.externalTrackPlaying) return;
      if (opts.page === "lore" || document.querySelector(".lore-nav")) {
        this.play("lore");
        return;
      }

      const combat = window.activeCombatInstance;
      if (combat && combat.hp > 0) {
        this.play(combat.isBoss || combat.isBountyTarget ? "boss" : "combat");
        return;
      }

      const tabId = opts.tabId || getActiveTabId();
      const dungeonTabs = new Set(["tab-dungeon", "tab-mina", "tab-quests"]);
      if (!tabId || dungeonTabs.has(tabId)) {
        const biome =
          typeof window.getCurrentBiome === "function" ? window.getCurrentBiome() : null;
        this.play(resolveBiomeTrackKey(biome));
        return;
      }

      const hubTrackMap = {
        "tab-taverna": "tavern",
        "tab-acampamento": "camp",
        "tab-forge": "forge",
        "tab-forja": "forge",
        "tab-alquimia": "alchemy",
      };
      this.play(hubTrackMap[tabId] || "refuge");
    },
  };

  // =========================================================================
  //  MOTOR DE EFEITOS SONOROS (SFX: ARQUIVO REAL + FALLBACK SINTETIZADO)
  // =========================================================================
  function playSynthTone(ctx, freq, type, duration, vol, delay = 0, freqEnd = null) {
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + duration);
    }
    gain.gain.setValueAtTime(Math.max(0.0001, vol), start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration);
  }

  function playSynthNoise(ctx, duration, vol) {
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1000;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(Math.max(0.0001, vol), ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  function playSynthPreset(sfxName, baseVol) {
    const ctx = ensureAudioContext();
    if (!ctx) return;

    switch (sfxName) {
      case "hit":
        playSynthNoise(ctx, 0.18, baseVol * 0.45);
        break;
      case "crit":
        playSynthNoise(ctx, 0.26, baseVol * 0.6);
        playSynthTone(ctx, 780, "square", 0.12, baseVol * 0.18, 0, 220);
        break;
      case "parry":
        playSynthTone(ctx, 1240, "sine", 0.28, baseVol * 0.35, 0, 920);
        playSynthTone(ctx, 1620, "triangle", 0.14, baseVol * 0.2, 0.01, 1180);
        break;
      case "miss":
        playSynthTone(ctx, 160, "sine", 0.24, baseVol * 0.18, 0, 95);
        break;
      case "heal":
        playSynthTone(ctx, 420, "sine", 0.45, baseVol * 0.22, 0, 840);
        break;
      case "warning":
        playSynthTone(ctx, 210, "sawtooth", 0.35, baseVol * 0.25, 0, 145);
        break;
      case "click":
        playSynthTone(ctx, 560, "sine", 0.045, baseVol * 0.08, 0, 420);
        break;
      case "reward":
        playSynthTone(ctx, 880, "triangle", 0.2, baseVol * 0.16, 0, 1175);
        break;
      case "death":
        playSynthTone(ctx, 200, "sawtooth", 0.9, baseVol * 0.25, 0, 55);
        break;
      case "levelup":
        playSynthTone(ctx, 523, "sine", 0.35, baseVol * 0.18, 0);
        playSynthTone(ctx, 659, "sine", 0.35, baseVol * 0.18, 0.13);
        playSynthTone(ctx, 784, "sine", 0.48, baseVol * 0.2, 0.26);
        break;
      case "achieve":
        playSynthTone(ctx, 440, "sine", 0.45, baseVol * 0.18, 0);
        playSynthTone(ctx, 554, "sine", 0.45, baseVol * 0.18, 0.1);
        playSynthTone(ctx, 659, "sine", 0.5, baseVol * 0.18, 0.2);
        playSynthTone(ctx, 880, "sine", 0.6, baseVol * 0.16, 0.32);
        break;
      default:
        break;
    }
  }

  const AudioEngine = {
    music: MusicManager,
    sfxFiles: SFX_FILES,

    get volume() {
      return prefs.sfxVolume;
    },
    set volume(val) {
      prefs.sfxVolume = clamp01(val);
      savePrefs(prefs);
      syncHudWidgets();
    },

    get muted() {
      return prefs.muted || prefs.sfxMuted;
    },
    set muted(val) {
      prefs.sfxMuted = Boolean(val);
      savePrefs(prefs);
      syncHudWidgets();
    },

    setSfxVolume(val) {
      const numeric = Number(val);
      if (!Number.isFinite(numeric)) return;
      const normalized = numeric > 1 ? numeric / 100 : numeric;
      prefs.sfxVolume = clamp01(normalized);
      if (prefs.sfxVolume > 0 && prefs.sfxMuted) prefs.sfxMuted = false;
      savePrefs(prefs);
      syncHudWidgets();
    },

    toggleSfxMute() {
      prefs.sfxMuted = !prefs.sfxMuted;
      if (!prefs.sfxMuted && prefs.muted) prefs.muted = false;
      savePrefs(prefs);
      syncHudWidgets();
    },

    toggleMasterMute() {
      MusicManager.toggleMute();
    },

    registerSfx(key, src, volumeScale = 1) {
      SFX_FILES[key] = { src, volumeScale };
    },

    playTone(freq, type, duration, volMod = 1) {
      const vol = getEffectiveSfxVolume(volMod * 0.35);
      if (vol <= 0) return;
      const ctx = ensureAudioContext();
      if (ctx) playSynthTone(ctx, freq, type, duration, vol);
    },

    playNoise(duration, volMod = 1) {
      const vol = getEffectiveSfxVolume(volMod * 0.35);
      if (vol <= 0) return;
      const ctx = ensureAudioContext();
      if (ctx) playSynthNoise(ctx, duration, vol);
    },

    play(sfxName, opts = {}) {
      const vol = getEffectiveSfxVolume(opts.volume ?? 1);
      if (vol <= 0) return;

      const fileCfg = SFX_FILES[sfxName];
      if (fileCfg && tryPlayFileSfx(sfxName, fileCfg, vol, opts)) {
        return;
      }

      playSynthPreset(sfxName, vol);
    },

    getPrefs() {
      return { ...prefs };
    },

    mountHudControl(target) {
      const host = typeof target === "string" ? document.querySelector(target) : target;
      if (!host || host.dataset.audioMounted === "1") return;
      host.dataset.audioMounted = "1";
      host.classList.add("hud-audio-widget");

      host.innerHTML = `
        <button type="button" class="hud-audio-trigger" aria-label="Controles de Áudio" title="Música e Efeitos Sonoros">
          <span class="hud-audio-icon" data-audio-icon></span>
          <span class="hud-audio-bars" aria-hidden="true"><i></i><i></i><i></i></span>
        </button>
        <div class="hud-audio-popover" hidden>
          <div class="hud-audio-pop-head">
            <span class="hud-audio-kicker">Trilha Sonora</span>
            <strong class="hud-audio-now" data-audio-track>Silêncio</strong>
          </div>

          <div class="hud-audio-row">
            <button type="button" class="hud-audio-mini-mute" data-toggle-bgm title="Silenciar Música"></button>
            <span class="hud-audio-label">Música</span>
            <input type="range" class="hud-audio-slider" data-slider-bgm min="0" max="100" step="1" />
            <span class="hud-audio-pct" data-pct-bgm>36%</span>
          </div>

          <div class="hud-audio-row">
            <button type="button" class="hud-audio-mini-mute" data-toggle-sfx title="Silenciar Efeitos"></button>
            <span class="hud-audio-label">Efeitos</span>
            <input type="range" class="hud-audio-slider" data-slider-sfx min="0" max="100" step="1" />
            <span class="hud-audio-pct" data-pct-sfx>42%</span>
          </div>

          <div class="hud-audio-pop-foot">
            <button type="button" class="hud-audio-master-btn" data-toggle-master>Silenciar Tudo</button>
          </div>
        </div>
      `;

      const trigger = host.querySelector(".hud-audio-trigger");
      const popover = host.querySelector(".hud-audio-popover");
      const bgmSlider = host.querySelector("[data-slider-bgm]");
      const sfxSlider = host.querySelector("[data-slider-sfx]");
      const bgmMuteBtn = host.querySelector("[data-toggle-bgm]");
      const sfxMuteBtn = host.querySelector("[data-toggle-sfx]");
      const masterBtn = host.querySelector("[data-toggle-master]");

      trigger.addEventListener("click", (ev) => {
        ev.stopPropagation();
        popover.hidden = !popover.hidden;
        host.classList.toggle("is-open", !popover.hidden);
        syncHudWidgets();
      });

      popover.addEventListener("click", (ev) => ev.stopPropagation());

      bgmSlider.addEventListener("input", (ev) => {
        MusicManager.setVolume(ev.target.value);
      });

      sfxSlider.addEventListener("input", (ev) => {
        AudioEngine.setSfxVolume(ev.target.value);
      });

      bgmMuteBtn.addEventListener("click", () => {
        MusicManager.toggleBgmMute();
      });

      sfxMuteBtn.addEventListener("click", () => {
        AudioEngine.toggleSfxMute();
      });

      masterBtn.addEventListener("click", () => {
        AudioEngine.toggleMasterMute();
      });

      document.addEventListener("click", () => {
        if (!popover.hidden) {
          popover.hidden = true;
          host.classList.remove("is-open");
        }
      });

      syncHudWidgets();
    },
  };

  const ICON_VOL_ON = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>`;
  const ICON_VOL_OFF = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>`;

  function updateMuteToggleButton(btn, isMuted) {
    if (!btn) return;
    btn.innerHTML = isMuted ? ICON_VOL_OFF : ICON_VOL_ON;
    btn.classList.toggle("muted", isMuted);
  }

  function updateChannelControls(host, channel, pct, isMuted) {
    const slider = host.querySelector(`[data-slider-${channel}]`);
    const pctEl = host.querySelector(`[data-pct-${channel}]`);
    if (slider) slider.value = String(pct);
    if (pctEl) pctEl.textContent = `${pct}%`;
    updateMuteToggleButton(host.querySelector(`[data-toggle-${channel}]`), isMuted);
  }

  function syncHudWidgets() {
    const widgets = document.querySelectorAll(".hud-audio-widget[data-audio-mounted='1']");
    const bgmPct = Math.round(prefs.bgmVolume * 100);
    const sfxPct = Math.round(prefs.sfxVolume * 100);
    const allMuted = prefs.muted || (prefs.bgmMuted && prefs.sfxMuted);
    const bgmIsMuted = prefs.muted || prefs.bgmMuted || bgmPct === 0;
    const sfxIsMuted = prefs.muted || prefs.sfxMuted || sfxPct === 0;
    const playingNow = MusicManager.isPlaying();
    const label = MusicManager.getCurrentLabel();

    widgets.forEach((host) => {
      host.classList.toggle("is-muted", allMuted);
      host.classList.toggle("is-playing", playingNow);

      const mainIcon = host.querySelector("[data-audio-icon]");
      if (mainIcon) mainIcon.innerHTML = allMuted ? ICON_VOL_OFF : ICON_VOL_ON;

      const trackEl = host.querySelector("[data-audio-track]");
      if (trackEl) trackEl.textContent = bgmIsMuted ? `${label} (Silenciado)` : label;

      updateChannelControls(host, "bgm", bgmPct, bgmIsMuted);
      updateChannelControls(host, "sfx", sfxPct, sfxIsMuted);

      const masterBtn = host.querySelector("[data-toggle-master]");
      if (masterBtn) {
        masterBtn.textContent = allMuted ? "Reativar Áudio" : "Silenciar Tudo";
        masterBtn.classList.toggle("is-muted", allMuted);
      }
    });
  }

  window.AudioEngine = AudioEngine;
  window.MusicManager = MusicManager;
  MusicManager.init();

  // Clique global de UI (ignora sliders/botões do próprio controle de áudio para não poluir)
  document.addEventListener("click", (e) => {
    if (!window.AudioEngine) return;
    if (e.target.closest(".hud-audio-widget")) return;
    const isClickable = e.target.closest(
      "button, .btn, .nav-main-item, .nav-sub-item, .item-card",
    );
    if (isClickable) {
      window.AudioEngine.play("click");
    }
  });

  // Auto-monta o widget caso o slot já exista no DOM
  const tryAutoMount = () => {
    const slot = document.getElementById("hud-audio-slot");
    if (slot) AudioEngine.mountHudControl(slot);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", tryAutoMount);
  } else {
    tryAutoMount();
  }
})();
