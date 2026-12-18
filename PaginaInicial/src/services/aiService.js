// =========================================================================
//  AI SERVICE — OLLAMA LOCAL (ZERO DEPENDÊNCIA DO GEMINI)
//  Conecta automaticamente ao Ollama local via proxy /ollama (Vite) ou
//  http://127.0.0.1:11434 (Tauri), auto-detecta o modelo instalado e salva
//  cache persistente em localStorage para leitura instantânea.
// =========================================================================

const OLLAMA_CACHE_KEY = "SANCTUARY_OLLAMA_LORE_V1";
const PREFERRED_MODEL_HINTS = ["llama3", "qwen", "mistral", "gemma", "deepseek", "phi"];

let resolvedEndpoint = null; // "/ollama" | "http://127.0.0.1:11434"
let resolvedModel = null;

// Mantido por retrocompatibilidade com chamadas antigas (ex: lore.js / Jogo.html)
export function initGemini() {
  // Agora usamos Ollama local — nenhuma chave Gemini necessária.
}

function readPersistentCache() {
  try {
    const raw = localStorage.getItem(OLLAMA_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writePersistentCache(cache) {
  try {
    localStorage.setItem(OLLAMA_CACHE_KEY, JSON.stringify(cache));
  } catch (e) {
    console.warn("Falha ao gravar cache local do Bestiário:", e);
  }
}

function getCandidateEndpoints() {
  const isHttp =
    typeof window !== "undefined" &&
    window.location &&
    window.location.protocol.startsWith("http") &&
    !window.__TAURI_INTERNALS__;
  return isHttp
    ? ["/ollama", "http://127.0.0.1:11434"]
    : ["http://127.0.0.1:11434", "/ollama"];
}

async function detectOllamaConfig() {
  if (resolvedEndpoint && resolvedModel) {
    return { endpoint: resolvedEndpoint, model: resolvedModel };
  }

  const envModel =
    typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_OLLAMA_MODEL
      ? String(import.meta.env.VITE_OLLAMA_MODEL).trim()
      : "";

  for (const base of getCandidateEndpoints()) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      const res = await fetch(`${base}/api/tags`, { signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) continue;

      const data = await res.json();
      const models = Array.isArray(data.models) ? data.models.map((m) => m.name) : [];
      if (models.length === 0) continue;

      let chosen = envModel && models.includes(envModel) ? envModel : null;
      if (!chosen) {
        for (const hint of PREFERRED_MODEL_HINTS) {
          const hit = models.find((n) => n.toLowerCase().includes(hint));
          if (hit) {
            chosen = hit;
            break;
          }
        }
      }
      chosen = chosen || models[0];

      resolvedEndpoint = base;
      resolvedModel = chosen;
      console.log(`[Sanctuary] Ollama conectado em ${base} usando modelo "${chosen}".`);
      return { endpoint: resolvedEndpoint, model: resolvedModel };
    } catch {
      // Tenta próximo endpoint
    }
  }

  return null;
}

async function callOllamaGenerate(prompt, expectJson = false) {
  const cfg = await detectOllamaConfig();
  if (!cfg) return null;

  const controller = new AbortController();
  const timeoutMs = 45000;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const body = {
      model: cfg.model,
      prompt,
      stream: false,
      options: {
        temperature: 0.85,
        num_predict: expectJson ? 950 : 260,
      },
    };
    if (expectJson) body.format = "json";

    const res = await fetch(`${cfg.endpoint}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Ollama HTTP ${res.status}`);
    }
    const data = await res.json();
    return typeof data.response === "string" ? data.response.trim() : null;
  } catch (err) {
    clearTimeout(timer);
    console.warn("[Sanctuary] Falha na chamada ao Ollama:", err);
    return null;
  }
}

function buildOfflineMobChronicle(mob) {
  const isBoss = mob.category === "boss";
  const isElite = mob.category === "elite";
  const biome = String(mob.biome || "Catacumbas Sombrias").replace(/\s+/g, " ").trim();

  const origins = {
    "Catacumbas Sombrias":
      "Forjada nos ossuários úmidos onde a luz nunca desceu, esta abominação nasceu do encontro entre corpos insepultos e os rituais quebrados da antiga abadia. Seus sentidos se adaptaram à escuridão absoluta: ela fareja o calor do sangue vivo através de paredes de pedra fria.",
    "Pântano da Peste":
      "Moldada pela lama tóxica e pelas águas estagnadas do brejo, cada fibra de seu corpo carrega miasmas que corrompem raízes e metal. Dizem que brotou das poças negras deixadas pela queda dos primeiros curandeiros.",
    "Forja Profana do Abismo":
      "Temperada nas fornalhas subterrâneas onde ferro incandescente se funde a carne profana, a criatura exala fuligem e enxofre a cada movimento, marchando como um instrumento vivo de tormento.",
    "Cavernas de Magma":
      "Despertada nas fendas vulcânicas sob a montanha, seu sangue ferve em brasas líquidas. O ar ao seu redor ondula de calor antes mesmo que o primeiro golpe seja desferido.",
    "Floresta das Sombras":
      "Crescendo sob copas tão densas que sufocam o luar, aprendeu a imitar o silêncio das árvores mortas para cercar viajantes desavisados antes do bote fatal.",
    "Abismo de Cristal":
      "O frio absoluto das galerias glaciais substituiu seu pulsar natural por fragmentos cortantes de energia arcana, tornando cada avanço silencioso, preciso e implacável.",
    "Corredores do Eclipse":
      "Nascida da fissura aberta sob o eclipse eterno, sua silhueta parece vacilar entre mundos — um eco faminto do vazio que devora a coragem de quem ousa encarar a cidadela.",
  };

  const biomeMatch = Object.keys(origins).find((k) =>
    biome.toLowerCase().includes(k.split(" ")[0].toLowerCase()),
  );

  const ecology = isBoss
    ? `Como guardião supremo de ${biome}, sua presença altera o próprio comportamento das feras menores ao redor. Caçadores experientes relatam que o silêncio súbito nos corredores é o único aviso antes do confronto.`
    : isElite
      ? `Predador territorial e calculista, patrulha as passagens mais perigosas de ${biome} e raramente abandona uma presa ferida até o golpe final.`
      : `Move-se em bandos silenciosos ou emboscadas oportunistas pelas rotas de ${biome}, aproveitando-se da exaustão e da falta de luz dos exploradores.`;

  const myth = `Entre os sobreviventes da Taverna dos Exilados, conta-se que o nome de ${mob.name} só deve ser pronunciado em voz baixa — e que carregar cinzas consagradas da fogueira ajuda a afastar seu rastro durante a noite.`;

  const survivor = `"Ouvi o arrastar antes de ver qualquer forma na névoa de ${biome}. Minha tocha falhou no pior instante e, quando a lâmina finalmente acertou, senti o frio subir pelo braço inteiro. Só voltei para contar porque recuei antes que ela terminasse o cerco." — Nota rasgada encontrada junto à fogueira do acampamento.`;

  return {
    lore: `${mob.lore ? mob.lore + " " : ""}Os escribas do Refúgio registraram dezenas de relatos sobre ${mob.name}, descrevendo como sua simples presença transforma expedições bem preparadas em lutas desesperadas pela sobrevivência.`,
    origin:
      (biomeMatch && origins[biomeMatch]) ||
      "Os registros da antiga ordem sobre sua origem foram parcialmente queimados, restando apenas advertências sobre a corrupção que moldou sua forma.",
    ecology,
    anatomy:
      (mob.anatomia && mob.anatomia.texto) ||
      "Sua constituição mistura tecidos endurecidos pela corrupção do bioma com reflexos agressivos difíceis de prever em combate fechado.",
    weakness:
      (mob.fraqueza && mob.fraqueza.texto) ||
      "Manter postura firme, quebrar seu ritmo de ataque e explorar aberturas após investidas pesadas continuam sendo a defesa mais segura.",
    myth,
    survivor,
    source: "archive",
  };
}

export async function fetchFullMobLore(mob, kills) {
  const cacheKey = `${mob.id}_${Math.floor((Number(kills) || 0) / 10)}`;
  const cache = readPersistentCache();
  if (cache[cacheKey]) {
    return cache[cacheKey];
  }

  const biomeClean = String(mob.biome || "Sanctuary").replace(/\s+/g, " ").trim();
  const passivesStr = Array.isArray(mob.passivas) && mob.passivas.length > 0
    ? mob.passivas.join(", ")
    : "nenhuma registrada";

  const prompt = `Você é o Erudito do Santuário, autor de um grimório sombrio e fascinante de Dark Fantasy (no tom de Diablo, Bloodborne e The Witcher), escrevendo em português do Brasil impecável e envolvente.

Criatura: "${mob.name}"
Categoria: ${mob.category || "monster"}
Bioma: ${biomeClean}
Resumo já conhecido: ${mob.lore || "Criatura sombria das profundezas."}
Atributos: HP ${mob.status?.hp || "?"}, ATK ${mob.status?.atk || "?"}, DEF ${mob.status?.def || "?"}
Passivas conhecidas: ${passivesStr}
Abates registrados pelo viajante: ${kills || 0}

Escreva uma crônica rica, explicativa, criativa e atmosférica sobre esta criatura específica (sem repetir frases genéricas).
Retorne EXCLUSIVAMENTE um JSON válido neste formato exato:
{
  "lore": "2 parágrafos ricos e envolventes explicando lendas, impacto no mundo e como os habitantes do Santuário temem esta criatura.",
  "origin": "1 a 2 parágrafos criativos detalhando a origem sombria, maldição ou evolução biológica da criatura neste bioma.",
  "ecology": "1 a 2 parágrafos explicando hábitos de caça, comportamento no ambiente e táticas que ela usa contra aventureiros.",
  "myth": "1 parágrafo sobre um mito antigo, presságio ou crença popular ligada a esta criatura.",
  "survivor": "Um relato curto e marcante em primeira pessoa (2 a 4 frases) de um explorador que cruzou caminho com a criatura."
}`;

  const raw = await callOllamaGenerate(prompt, true);
  if (raw) {
    try {
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : raw);
      if (parsed && (parsed.lore || parsed.origin || parsed.ecology)) {
        const result = {
          lore: parsed.lore || mob.lore || "",
          origin: parsed.origin || "",
          ecology: parsed.ecology || "",
          myth: parsed.myth || "",
          survivor: parsed.survivor || "",
          source: "ollama",
        };
        cache[cacheKey] = result;
        writePersistentCache(cache);
        return result;
      }
    } catch (parseErr) {
      console.warn("[Sanctuary] Resposta JSON inválida do Ollama:", parseErr);
    }
  }

  return buildOfflineMobChronicle(mob);
}

export async function fetchDynamicDiaryEntry(context) {
  let eventDesc = "";
  const heroLabel = context.heroName
    ? `${context.heroName} (${context.heroClass || "Nephalem"}, Nv. ${context.level || 1}, Andar ${context.dungeonLevel || 1})`
    : `um aventureiro no Andar ${context.dungeonLevel || 1}`;

  if (context.eventType === "boss_kill") {
    eventDesc = `Acabei de derrotar o chefe '${context.enemyName}' no andar ${context.dungeonLevel}. Meu HP restante é ${context.hpPercent}%.`;
  } else if (context.eventType === "level_up") {
    eventDesc = `Alcancei o nível ${context.level} nas profundezas do Santuário.`;
  } else if (context.eventType === "relic_found") {
    eventDesc = `Encontrei a relíquia ancestral '${context.relicName}'.`;
  } else if (context.eventType === "death") {
    eventDesc = `Caí em combate contra '${context.enemyName || "as trevas"}' no andar ${context.dungeonLevel}, mas minha alma recusou o esquecimento e retornou às cinzas.`;
  } else if (context.eventType === "journey_reflection") {
    const patronClause = context.patronName
      ? ` e jurei lealdade a ${context.patronName} no Panteão`
      : "";
    eventDesc = `Sou ${heroLabel}. Já abati ${context.totalKills || 0} criaturas, tenho ${context.companionsCount || 0} aliado(s) na Guilda dos Renegados${patronClause}. Estou refletindo à luz de velas antes de descer mais fundo no Santuário.`;
  } else {
    eventDesc = context.baseText || `Mais um dia sobrevivendo nas profundezas do Santuário (${heroLabel}).`;
  }

  const prompt = `Você é ${heroLabel}, escrevendo em seu diário de campanha em primeira pessoa num mundo Dark Fantasy (estilo Dark Souls / Bloodborne / Darkest Dungeon) em português do Brasil.
Acontecimento: ${eventDesc}
Escreva apenas UM parágrafo curto (3 a 4 frases) poético, sombrio, tático e pessoal. Sem markdown, sem título e sem aspas.`;

  const text = await callOllamaGenerate(prompt, false);
  if (text) {
    return {
      text: text.replace(/[`*]/g, "").replace(/^"|"$/g, "").trim(),
      source: "ollama",
    };
  }

  const fallbackText =
    context.baseText ||
    (context.eventType === "journey_reflection"
      ? `À luz trêmula das velas, reviso cada cicatriz trazida do Andar ${context.dungeonLevel || 1}. Já derrubei ${context.totalKills || 0} abominações neste abismo, e ainda assim o silêncio lá embaixo parece esperar por mais sangue. Ajusto o fio da lâmina e fecho o códice — o Santuário não perdoa quem hesita.`
      : "As brasas diminuem enquanto registro mais um passo nas profundezas do Santuário.");

  return { text: fallbackText, source: "offline" };
}

export async function fetchDynamicFusion(skill1, skill2, className, fusionMeta = {}) {
  const tierLabel = fusionMeta.tierLabel || "Fusão Experimental";
  const guaranteedSummary = fusionMeta.effectSummary || "Efeito tático combinado";
  const canonicalHint = fusionMeta.canonicalName
    ? `\nEsta combinação pertence à receita lendária "${fusionMeta.canonicalName}" — preserve a essência épica dela.`
    : "";

  const prompt = `Você é o Grimório Vivo de Sanctuary, um RPG Dark Fantasy sombrio (estilo Dark Souls / Path of Exile / Hades) em português do Brasil.
A classe ${className} está fundindo duas técnicas em um Altar Arcano (${tierLabel}):
1) "${skill1.name}" (${skill1.type || "Técnica"}): ${skill1.desc || "Técnica base."}
2) "${skill2.name}" (${skill2.type || "Técnica"}): ${skill2.desc || "Técnica base."}
Mecânica garantida pelo altar: ${guaranteedSummary}.${canonicalHint}

Crie a identidade criativa desta habilidade fundida. Retorne APENAS um JSON válido com estas chaves exatas:
{
  "name": "Nome sombrio e memorável (2 a 4 palavras, sem aspas nem asteriscos)",
  "title": "Epíteto curto de 2 a 4 palavras (ex: Arte Proibida do Crisol)",
  "desc": "Descrição tática e visceral em 2 frases explicando visualmente como as duas habilidades se unem.",
  "incantation": "Frase curta de combate (5 a 10 palavras) dita ou narrada ao conjurar a habilidade.",
  "passives": "Rank 5: descrição breve e épica do despertar supremo desta habilidade.",
  "suggestedEffect": "poison|burn|freeze|bleed|stun|blind|buff_def|buff_atk|ignoreDef|regen|lifeSteal|reflectDmg|armor_break"
}`;

  const raw = await callOllamaGenerate(prompt, true);
  if (!raw) return null;

  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : raw);
    if (!parsed || typeof parsed !== "object") return null;

    const clean = (val, maxLen = 220) =>
      String(val || "")
        .replace(/[`*#]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, maxLen);

    return {
      name: clean(parsed.name, 52),
      title: clean(parsed.title, 48),
      desc: clean(parsed.desc, 260),
      incantation: clean(parsed.incantation, 110),
      passives: clean(parsed.passives, 180),
      suggestedEffect: clean(parsed.suggestedEffect, 30),
      source: "ollama",
    };
  } catch (error) {
    console.warn("[Sanctuary] Ollama Fusion parse error:", error);
    return null;
  }
}

let lastOllamaCombatMissAt = 0;

export async function fetchCombatTacticalDecision(snapshot, candidates) {
  if (!snapshot || !Array.isArray(candidates) || candidates.length === 0) {
    return null;
  }
  // Evita spam de rede se Ollama não estiver rodando (tenta novamente após 30s)
  if (!resolvedEndpoint && Date.now() - lastOllamaCombatMissAt < 30000) {
    return null;
  }

  const cfg = await detectOllamaConfig();
  if (!cfg) {
    lastOllamaCombatMissAt = Date.now();
    return null;
  }

  const validIds = candidates.map((c) => c.id);
  const optionsText = candidates
    .map((c) => `- ${c.id} (score ${c.score.toFixed(2)}): ${c.name} — ${c.summary}`)
    .join("\n");

  const prompt = `Você é o cérebro tático do inimigo "${snapshot.enemyName}" num RPG Dark Fantasy.
ESTADO DO CAMPO (Turno ${snapshot.turn}):
- Inimigo: HP ${Math.round(snapshot.enemyHpPct * 100)}% (${snapshot.enemyHp}/${snapshot.enemyMaxHp}), Postura ${Math.round(snapshot.enemyPosturePct * 100)}%, Fúria ${snapshot.enrageMult > 1 ? "ATIVA (+45%)" : "não"}, Últimas ações: [${snapshot.recentActions.join(", ") || "nenhuma"}]
- Herói (${snapshot.heroClass}): HP ${Math.round(snapshot.heroHpPct * 100)}% (${snapshot.heroHp}/${snapshot.heroMaxHp}), Estamina ${Math.round(snapshot.heroStaminaPct * 100)}%, Postura ${snapshot.heroStance}, Defesa ${snapshot.totalHeroDef}, Guarda Quebrada: ${snapshot.heroStaggerBroken ? "SIM" : "não"}, Imune a Dano: ${snapshot.heroImmune ? "SIM" : "não"}, Status: [${snapshot.heroStatuses.join(", ") || "nenhum"}]
- Alerta Letal: ${snapshot.canKillWithExecute || snapshot.canKillWithHeavy || snapshot.canKillWithBasic ? "PODE ABATER O HERÓI AGORA!" : "não"}

AÇÕES VÁLIDAS NESTE TURNO (escolha EXATAMENTE um actionId desta lista):
${optionsText}

Retorne APENAS JSON válido neste formato:
{"actionId":"um_dos_ids_acima","taunt":"frase tática sombria curta em PT-BR (máx 12 palavras) reagindo ao estado do herói"}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2400);

  try {
    const res = await fetch(`${cfg.endpoint}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: cfg.model,
        prompt,
        stream: false,
        format: "json",
        options: {
          temperature: 0.35,
          num_predict: 110,
        },
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;

    const data = await res.json();
    const raw = (data && data.response ? String(data.response) : "").trim();
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : raw);

    if (!parsed || typeof parsed.actionId !== "string" || !validIds.includes(parsed.actionId)) {
      return null;
    }
    const cleanTaunt =
      typeof parsed.taunt === "string"
        ? parsed.taunt.replace(/["`*]/g, "").trim().slice(0, 110)
        : "";
    return {
      actionId: parsed.actionId,
      taunt: cleanTaunt,
      model: cfg.model,
    };
  } catch {
    clearTimeout(timer);
    return null;
  }
}
