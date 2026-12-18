/* eslint-disable sonarjs/cognitive-complexity */
import "./dbService.js";
import "./engine/AudioEngine.js";
import {
  initGemini,
  fetchFullMobLore,
  fetchDynamicDiaryEntry,
  fetchDynamicFusion,
} from "./services/aiService.js";
window.fetchDynamicDiaryEntry = fetchDynamicDiaryEntry;
window.fetchDynamicFusion = fetchDynamicFusion;
import {
  initBestiaryTome,
  openTomeBook,
  closeTomeBook,
  turnTomePage,
  goToTomeSpread,
} from "./bestiaryTome.js";

initGemini(import.meta.env.VITE_GEMINI_API_KEY);

// --- BANCO DE DADOS (Modelo Lógico Simples) ---
// Aqui você controla todo o conteúdo das 3 abas
const LORE_DB = {
  locations: [
    {
      id: "catacumbas",
      name: "Catacumbas Sombrias",
      biome: "Catacumbas Sombrias",
      level: "Andares 1 – 5",
      minFloor: 1,
      maxFloor: 5,
      x: 24,
      y: 69,
      color: "#d4a373",
      glow: "rgba(212, 163, 115, 0.45)",
      svg: "/assets/images/icons/skull.svg",
      banner: "assets/images/biomes/bg_catacumbas.webp",
      desc: "Labirintos de pedra úmida onde ecos de prisioneiros mortos nunca cessam. Ratos mutantes, guardas esqueléticos e o Lorde Necromante vigiam a entrada para as profundezas.",
      connects: ["pantano"],
    },
    {
      id: "pantano",
      name: "Pântano da Peste",
      biome: "Pântano da Peste",
      level: "Andares 6 – 10",
      minFloor: 6,
      maxFloor: 10,
      x: 41,
      y: 55,
      color: "#4ade80",
      glow: "rgba(74, 222, 128, 0.42)",
      svg: "/assets/images/icons/status/poison.svg",
      banner: "assets/images/biomes/bg_pantano.webp",
      desc: "Águas venenosas e árvores podres abrigam cultistas sombrios e bestas deformadas. A bruxa Vex governa os lodos corrosivos sob uma neblina perpétua.",
      connects: ["catacumbas", "forja", "floresta"],
    },
    {
      id: "forja",
      name: "Forja Profana do Abismo",
      biome: "Forja Profana do Abismo",
      level: "Andares 11 – 15",
      minFloor: 11,
      maxFloor: 15,
      x: 26,
      y: 34,
      color: "#fb923c",
      glow: "rgba(251, 146, 60, 0.45)",
      svg: "/assets/images/icons/status/burn.svg",
      banner: "assets/images/biomes/bg_forja.webp",
      desc: "O calor derrete armaduras e espadas. Demônios e golens operam fornalhas alimentadas por magma e ossos para o implacável Senhor da Forja.",
      connects: ["pantano", "magma"],
    },
    {
      id: "magma",
      name: "Cavernas de Magma",
      biome: "Cavernas de Magma",
      level: "Andares 16 – 20",
      minFloor: 16,
      maxFloor: 20,
      x: 47,
      y: 23,
      color: "#ef4444",
      glow: "rgba(239, 68, 68, 0.48)",
      svg: "/assets/images/icons/attack.svg",
      banner: "assets/images/biomes/bg_magma.webp",
      desc: "O coração incandescente da cordilheira vulcânica. Habitado por elementais ardentes e guardado pelo jovem dragão que nunca dorme.",
      connects: ["forja", "cristal"],
    },
    {
      id: "floresta",
      name: "Floresta das Sombras",
      biome: "Floresta das Sombras",
      level: "Andares 21 – 25",
      minFloor: 21,
      maxFloor: 25,
      x: 62,
      y: 66,
      color: "#a78bfa",
      glow: "rgba(167, 139, 250, 0.45)",
      svg: "/assets/images/icons/flee.svg",
      banner: "assets/images/biomes/bg_floresta.webp",
      desc: "Uma mata primordial onde a luz jamais toca o solo. Kobolds furtivos armam emboscadas sob o comando do brutal Rei Illfang.",
      connects: ["pantano", "eclipse"],
    },
    {
      id: "cristal",
      name: "Abismo de Cristal",
      biome: "Abismo de Cristal",
      level: "Andares 26 – 30",
      minFloor: 26,
      maxFloor: 30,
      x: 70,
      y: 28,
      color: "#38bdf8",
      glow: "rgba(56, 189, 248, 0.48)",
      svg: "/assets/images/icons/status/freeze.svg",
      banner: "assets/images/biomes/bg_cristal.webp",
      desc: "Galerias congeladas de brilho cortante. O frio extremo drena a força vital de quem ousa marchar rumo ao domínio do Dragão Branco.",
      connects: ["magma", "eclipse"],
    },
    {
      id: "eclipse",
      name: "Corredores do Eclipse",
      biome: "Corredores do Eclipse",
      level: "Andares 31 – 35+",
      minFloor: 31,
      maxFloor: 999,
      x: 84,
      y: 45,
      color: "#f43f5e",
      glow: "rgba(244, 63, 94, 0.52)",
      svg: "/assets/images/icons/status/curse.svg",
      banner: "assets/images/sanctuary_world_map.jpg",
      desc: "A cidadela erguida sobre o penhasco final sob um eclipse eterno. A realidade se dobra enquanto cavaleiros corrompidos guardam o portão demoníaco.",
      connects: ["floresta", "cristal"],
    },
  ],
  bestiary: [
    {
      id: "rato_mutante",
      gameKey: "Rato Mutante",
      biome: "Catacumbas Sombrias",
      category: "monster",
      name: "Rato Mutante",
      abates: 0,
      lore: "Roedor corroído pelos ventos sombrios das profundezas, sua mordida é pequena, mas carregada de toxinas.",
      status: { hp: "45", atk: "8", def: "5" },
      passivas: ["Pequeno e Escorregadio"],
      anatomia: {
        req: 5,
        texto:
          "Dentição afiada e circulação acelerada fazem dele uma presa difícil de acertar.",
      },
      fraqueza: { req: 15, texto: "Muito fraco a golpes cortantes e sal." },
    },
    {
      id: "esqueleto_guarda",
      gameKey: "Esqueleto de Guarda",
      biome: "Catacumbas Sombrias",
      category: "monster",
      name: "Esqueleto de Guarda",
      abates: 0,
      lore: "Antigos soldados esqueléticos que ainda guardam corredores esquecidos com armaduras manchadas.",
      status: { hp: "65", atk: "12", def: "15" },
      passivas: ["ossos resistentes"],
      anatomia: {
        req: 10,
        texto:
          "Estrutura óssea reforçada e massa compacta conferem alta resistência física.",
      },
      fraqueza: {
        req: 25,
        texto: "Vulnerável a magia sagrada e ataques perfurantes.",
      },
    },
    {
      id: "zumbi_putrefo",
      gameKey: "Zumbi Putrefo",
      biome: "Catacumbas Sombrias",
      category: "monster",
      name: "Zumbi Putrefo",
      abates: 0,
      lore: "Corpo em decomposição, movido apenas pelo desejo de arrastar vítimas para as sombras.",
      status: { hp: "80", atk: "10", def: "10" },
      passivas: ["resistência mórbida"],
      anatomia: {
        req: 10,
        texto:
          "Carnes necrosadas e tendões rígidos escondem músculos endurecidos.",
      },
      fraqueza: {
        req: 30,
        texto: "Extremamente suscetível a fogo e lâminas afiadas.",
      },
    },
    {
      id: "dulahn_algoz",
      gameKey: "Dulahn, O Algoz Decapitado",
      biome: "Catacumbas Sombrias",
      category: "elite",
      name: "Dulahn, O Algoz Decapitado",
      abates: 0,
      lore: "Elite amaldiçoado que se regenera com cada gota de sangue derramada.",
      status: { hp: "160", atk: "22", def: "25" },
      passivas: ["roubo de vida", "atordoamento imune"],
      anatomia: {
        req: 25,
        texto:
          "A cabeça perdida parece guardar o núcleo de sua fúria. Seus músculos ainda contraem com precisão mortal.",
      },
      fraqueza: {
        req: 50,
        texto:
          "Ataques sagrados e dragões de gelo enfraquecem sua regeneração.",
      },
    },
    {
      id: "lorde_necromante_do_abismo",
      gameKey: "☠️ Lorde Necromante",
      biome: "Catacumbas Sombrias",
      category: "boss",
      name: "Lorde Necromante",
      abates: 0,
      lore: "Tudo o que resta desta abadia é um feérico feitiço de morte, alimentado pela carne dos condenados.",
      status: { hp: "300", atk: "28", def: "70" },
      passivas: ["maldição", "barreira profana"],
      anatomia: {
        req: 50,
        texto:
          "Os ossos do Necromante são incrustados em runas profanas que reforçam sua defesa.",
      },
      fraqueza: {
        req: 100,
        texto:
          "Fragmentos de fé e gelo são seus únicos verdadeiros antagonistas.",
      },
    },
    {
      id: "sapo_demoníaco",
      gameKey: "Sapo Demoníaco",
      biome: "Pântano da Peste",
      category: "monster",
      name: "Sapo Demoníaco",
      abates: 0,
      lore: "Criatura pestilenta que exala veneno antes de saltar até seus inimigos.",
      status: { hp: "120", atk: "22", def: "12" },
      passivas: ["pele tóxica"],
      anatomia: {
        req: 10,
        texto:
          "A pele é coberta por glândulas venenosas que inflamam com o contato.",
      },
      fraqueza: {
        req: 30,
        texto: "Fogo seco e cortes profundos rompem suas defesas.",
      },
    },
    {
      id: "cultista_lodo",
      gameKey: "Cultista do Lodo",
      biome: "Pântano da Peste",
      category: "monster",
      name: "Cultista do Lodo",
      abates: 0,
      lore: "Corrompidos pela lama, cultistas voam ao redor de runas tóxicas para amaldiçoar quem passa.",
      status: { hp: "100", atk: "28", def: "8" },
      passivas: ["magia sombria"],
      anatomia: {
        req: 15,
        texto:
          "A carne é fina, mas o metal encharcado de lama ainda corta profundamente.",
      },
      fraqueza: {
        req: 30,
        texto: "Vocês pode quebrar seu foco com ataques rápidos e precisos.",
      },
    },
    {
      id: "lodo_acido",
      gameKey: "Lodo Ácido",
      biome: "Pântano da Peste",
      category: "monster",
      name: "Lodo Ácido",
      abates: 0,
      lore: "Um monstro amorfo composto por substâncias corrosivas e vísceras retorcidas.",
      status: { hp: "160", atk: "18", def: "25" },
      passivas: ["corrosão"],
      anatomia: {
        req: 20,
        texto: "Sua membrana viscosa dissolve metal e carne lentamente.",
      },
      fraqueza: {
        req: 45,
        texto:
          "Fogo intenso e ataques contundentes fazem com que ele se desfaça.",
      },
    },
    {
      id: "vex_bruxa",
      gameKey: "Vex, A Bruxa do Pântano",
      biome: "Pântano da Peste",
      category: "elite",
      name: "Vex, A Bruxa do Pântano",
      abates: 0,
      lore: "Encantadora de pântanos que manipula miasmas e prende as almas dos desavisados.",
      status: { hp: "250", atk: "35", def: "20" },
      passivas: ["hex", "magia aguçada"],
      anatomia: {
        req: 40,
        texto: "Seus nervos fermentados convertem dor em energia arcana.",
      },
      fraqueza: { req: 70, texto: "Ataques físicos quebram seu foco sombrio." },
    },
    {
      id: "hidra_corrompida",
      gameKey: "☠️ Hidra Corrompida",
      biome: "Pântano da Peste",
      category: "boss",
      name: "Hidra Corrompida",
      abates: 0,
      lore: "Monstro de múltiplas cabeças cujo sangue ácido dissolveria a própria rocha.",
      status: { hp: "600", atk: "45", def: "90" },
      passivas: ["sangue ácido", "regeneração reptiliana"],
      anatomia: {
        req: 55,
        texto:
          "Cada cabeça pulsa como serpente independente, pronta para atacar em avanços sincronizados.",
      },
      fraqueza: {
        req: 100,
        texto: "Corte profundo e fogo burilam sua pele espessa.",
      },
    },
    {
      id: "diabrete_ferreiro",
      gameKey: "Diabrete Ferreiro",
      biome: "Forja Profana do Abismo",
      category: "monster",
      name: "Diabrete Ferreiro",
      abates: 0,
      lore: "Criatura infernal forjada entre martelos e chamas, seu golpe derruba os mais valentes.",
      status: { hp: "220", atk: "45", def: "20" },
      passivas: ["crítico feroz"],
      anatomia: {
        req: 35,
        texto:
          "Músculos endurecidos pelo calor o lançam em violentos golpes de martelo.",
      },
      fraqueza: { req: 60, texto: "Aço frio acalma seu ímpeto incandescente." },
    },
    {
      id: "golem_magma",
      gameKey: "Golem de Magma",
      biome: "Forja Profana do Abismo",
      category: "monster",
      name: "Golem de Magma",
      abates: 0,
      lore: "Corpo de rocha derretida e aço, imune a chamas comuns e resistente ao impacto.",
      status: { hp: "400", atk: "30", def: "50" },
      passivas: ["imunidade a fogo"],
      anatomia: {
        req: 45,
        texto:
          "Suas placas são feitas de lava solidificada; quebra-las libera explosões internas.",
      },
      fraqueza: {
        req: 75,
        texto: "Água gelada e gelo extraem seu calor vital.",
      },
    },
    {
      id: "sucubo_torturadora",
      gameKey: "Súcubo Torturadora",
      biome: "Forja Profana do Abismo",
      category: "monster",
      name: "Súcubo Torturadora",
      abates: 0,
      lore: "Seduz e dilacera com igual prazer, seus ataques desconsideram a proteção inimiga.",
      status: { hp: "190", atk: "55", def: "15" },
      passivas: ["perfuração de armadura"],
      anatomia: {
        req: 35,
        texto: "Suas garras cortantes se dobram em ângulos impossíveis.",
      },
      fraqueza: {
        req: 65,
        texto: "O contra-ataque rápido é a melhor defesa contra sua fúria.",
      },
    },
    {
      id: "ignis_arauto",
      gameKey: "Ignis, O Arauto das Chamas",
      biome: "Forja Profana do Abismo",
      category: "elite",
      name: "Ignis, O Arauto das Chamas",
      abates: 0,
      lore: "Força flamejante que incendeia o solo a cada passo, espalhando caos em ondas de calor.",
      status: { hp: "500", atk: "65", def: "40" },
      passivas: ["aura incandescente"],
      anatomia: {
        req: 60,
        texto: "Corpus ígneo onde chamas fervem sob escamas derretidas.",
      },
      fraqueza: {
        req: 90,
        texto: "Ataques frios quebram sua energia flamejante.",
      },
    },
    {
      id: "senhor_da_forja",
      gameKey: "☠️ Senhor da Forja",
      biome: "Forja Profana do Abismo",
      category: "boss",
      name: "Senhor da Forja",
      abates: 0,
      lore: "Soberano dos metais em chamas, sua presença distorce a própria gravidade do ferro.",
      status: { hp: "1200", atk: "75", def: "150" },
      passivas: ["armadura implacável", "golpe atordoante"],
      anatomia: {
        req: 80,
        texto:
          "Sua carapaça metálica é fundida a runas antigas. Somente ataques místicos penetram-na.",
      },
      fraqueza: {
        req: 120,
        texto: "Impactos fortes e magia sagrada são seus maiores adversários.",
      },
    },
    {
      id: "lagarto_lava",
      gameKey: "Lagarto de Lava",
      biome: "Cavernas de Magma",
      category: "monster",
      name: "Lagarto de Lava",
      abates: 0,
      lore: "Rasteja entre chamas e pedras incandescentes, espalhando brasas com cada movimento.",
      status: { hp: "110", atk: "15", def: "12" },
      passivas: ["calor latente"],
      anatomia: {
        req: 25,
        texto: "Escamas incandescentes se curvam para proteger órgãos vitais.",
      },
      fraqueza: { req: 45, texto: "Ataques frios tornam-no rígido e lento." },
    },
    {
      id: "cao_infernal",
      gameKey: "Cão Infernal",
      biome: "Cavernas de Magma",
      category: "monster",
      name: "Cão Infernal",
      abates: 0,
      lore: "Canino flamejante que persegue sem cessar, sua mordida incinera a carne.",
      status: { hp: "130", atk: "25", def: "20" },
      passivas: ["mordida ardente"],
      anatomia: {
        req: 35,
        texto: "Mandíbulas de magma puro com músculos de obsidiana.",
      },
      fraqueza: {
        req: 55,
        texto: "Ataques ágeis e frios o desaceleram rapidamente.",
      },
    },
    {
      id: "salamandra_obsidiana",
      gameKey: "Salamandra de Obsidiana",
      biome: "Cavernas de Magma",
      category: "monster",
      name: "Salamandra de Obsidiana",
      abates: 0,
      lore: "Criatura de cia, sua pele é dura como pedra negra e suas garras cortam como lâminas.",
      status: { hp: "150", atk: "20", def: "60" },
      passivas: ["escamas duras"],
      anatomia: {
        req: 40,
        texto:
          "Escamas cristalizadas protegem seus órgãos. Perfurá-las é doloroso.",
      },
      fraqueza: {
        req: 70,
        texto: "Ataques concentrados nas juntas provocam fissuras.",
      },
    },
    {
      id: "elementar_fogo",
      gameKey: "Elementar de Fogo",
      biome: "Cavernas de Magma",
      category: "monster",
      name: "Elementar de Fogo",
      abates: 0,
      lore: "Fagulhas vivas que se aglomeram em uma forma fluida e feroz.",
      status: { hp: "90", atk: "18", def: "8" },
      passivas: ["queimadura"],
      anatomia: {
        req: 20,
        texto: "Sua essência é pura chama, difícil de conter com armas comuns.",
      },
      fraqueza: { req: 40, texto: "Gelo e água dispersam sua forma instável." },
    },
    {
      id: "diabrete_flamejante",
      gameKey: "Diabrete Flamejante",
      biome: "Cavernas de Magma",
      category: "monster",
      name: "Diabrete Flamejante",
      abates: 0,
      lore: "Pequeno demônio flamejante que se move rápido e ataca com baforadas ardentes.",
      status: { hp: "75", atk: "22", def: "12" },
      passivas: ["explosão de sangue"],
      anatomia: {
        req: 25,
        texto:
          "Suas chamas internas crepitam, aumentando o calor de seus ataques.",
      },
      fraqueza: {
        req: 50,
        texto: "Extremamente vulnerável a água e golpes precisos.",
      },
    },
    {
      id: "esqueleto_carbonizado",
      gameKey: "Esqueleto Carbonizado",
      biome: "Cavernas de Magma",
      category: "monster",
      name: "Esqueleto Carbonizado",
      abates: 0,
      lore: "Restos de um guerreiro carbonizado que se levanta com chamas negras a percorrer seus ossos.",
      status: { hp: "100", atk: "28", def: "10" },
      passivas: ["chama negra"],
      anatomia: {
        req: 30,
        texto:
          "Seu esqueleto está coberto por carvão incandescente e teias de fogo.",
      },
      fraqueza: {
        req: 55,
        texto: "Água fria e gelo drenam rapidamente seu calor vital.",
      },
    },
    {
      id: "dragon_filhote",
      gameKey: "☠️ Dragão Filhote",
      biome: "Cavernas de Magma",
      category: "boss",
      name: "Dragão Filhote",
      abates: 0,
      lore: "Filhote ancestral que solta chamas vermelhas e encara qualquer intruso com fúria juvenil.",
      status: { hp: "450", atk: "35", def: "90" },
      passivas: ["sopro de fogo", "escamas incandescentes"],
      anatomia: {
        req: 60,
        texto:
          "Suas escamas negras cintilam com magma vivo; ataques então se refletem em chamas.",
      },
      fraqueza: {
        req: 100,
        texto:
          "Ataques de gelo profundo e empurrões bruscos abalam seu equilíbrio.",
      },
    },
    {
      id: "lobo_ruina",
      gameKey: "Lobo da Ruína",
      biome: "Floresta das Sombras",
      category: "monster",
      name: "Lobo da Ruína",
      abates: 0,
      lore: "Predador fantasmagórico que se mistura com a névoa preta do bosque.",
      status: { hp: "85", atk: "14", def: "8" },
      passivas: ["ataque furtivo"],
      anatomia: {
        req: 20,
        texto: "Músculos ágeis e olfato apurado tornam-no letal em emboscadas.",
      },
      fraqueza: {
        req: 40,
        texto: "Luzes fortes e ataques à distância desequilibram-no.",
      },
    },
    {
      id: "sentinela_kobold",
      gameKey: "Sentinela Kobold",
      biome: "Floresta das Sombras",
      category: "monster",
      name: "Sentinela Kobold",
      abates: 0,
      lore: "Guarda tribal armado com lanças envenenadas e armaduras leves.",
      status: { hp: "130", atk: "12", def: "10" },
      passivas: ["veneno pontiagudo"],
      anatomia: {
        req: 25,
        texto:
          "Pele escamosa e estrutura esguia permitem ataques rápidos do alto.",
      },
      fraqueza: {
        req: 45,
        texto: "Ataques pesados quebram sua formação defensiva.",
      },
    },
    {
      id: "pequena_nepenthes",
      gameKey: "Pequena Nepenthes",
      biome: "Floresta das Sombras",
      category: "monster",
      name: "Pequena Nepenthes",
      abates: 0,
      lore: "Planta carnívora animada que esmaga e suga a vida de suas presas.",
      status: { hp: "90", atk: "18", def: "12" },
      passivas: ["sucção de vida"],
      anatomia: {
        req: 25,
        texto: "Folhas pegajosas prendem o corpo e liberam toxinas.",
      },
      fraqueza: {
        req: 45,
        texto: "Fogo e cortes rápidos rompem suas pétalas resistentes.",
      },
    },
    {
      id: "madeira_viva",
      gameKey: "Madeira Viva",
      biome: "Floresta das Sombras",
      category: "elite",
      name: "Madeira Viva",
      abates: 0,
      lore: "Espírito arbóreo animado, punhando raízes afiadas contra invasores.",
      status: { hp: "100", atk: "15", def: "10" },
      passivas: ["enraizamento"],
      anatomia: {
        req: 30,
        texto:
          "Sua casca viva se contorce, prendendo qualquer intruso que se aproxime.",
      },
      fraqueza: {
        req: 60,
        texto: "Fogo e lâminas cortantes quebram suas fibras vegetais.",
      },
    },
    {
      id: "illfang_rei_kobold",
      gameKey: "☠️ Illfang, o Rei Kobold",
      biome: "Floresta das Sombras",
      category: "boss",
      name: "Illfang, o Rei Kobold",
      abates: 0,
      lore: "Líder guerreiro de seus kobolds, governa a floresta com estratégia e lâmina afiada.",
      status: { hp: "600", atk: "55", def: "200" },
      passivas: ["troca de arma", "imunidade a gelo"],
      anatomia: {
        req: 70,
        texto:
          "Seu corpo está acostumado a golpes, e seus reflexos são quase inumanos.",
      },
      fraqueza: {
        req: 110,
        texto: "Alvos rápidos e ataques de gelo são sua maior ameaça.",
      },
    },
    {
      id: "elemental_gelo",
      gameKey: "Elemental de Gelo",
      biome: "Abismo de Cristal",
      category: "monster",
      name: "Elemental de Gelo",
      abates: 0,
      lore: "Ser gelado que nasce nas cavernas de cristais, cortante e impiedoso.",
      status: { hp: "150", atk: "20", def: "10" },
      passivas: ["frio cortante"],
      anatomia: {
        req: 30,
        texto: "Seu corpo gelado reflete luz e impede aproximações abruptas.",
      },
      fraqueza: {
        req: 55,
        texto: "Impactos fortes e calor intenso o quebram.",
      },
    },
    {
      id: "morcego_cristal",
      gameKey: "Morcego de Cristal",
      biome: "Abismo de Cristal",
      category: "monster",
      name: "Morcego de Cristal",
      abates: 0,
      lore: "Voa nas galerias cristalinas cuspindo fragmentos cortantes.",
      status: { hp: "70", atk: "28", def: "8" },
      passivas: ["ataques cortantes"],
      anatomia: {
        req: 20,
        texto: "As asas são lâminas vivas feitas de vidro congelado.",
      },
      fraqueza: {
        req: 40,
        texto: "Fogo derrete seu casco e o deixa vulnerável.",
      },
    },
    {
      id: "golem_prata",
      gameKey: "Golem de Prata",
      biome: "Abismo de Cristal",
      category: "elite",
      name: "Golem de Prata",
      abates: 0,
      lore: "Constructo de prata pura com reflexos de escudo, difícil de penetrar.",
      status: { hp: "200", atk: "15", def: "80" },
      passivas: ["bloqueio cristalino"],
      anatomia: {
        req: 40,
        texto:
          "Suas juntas metálicas absorvem impactos que dariam fim a inimigos comuns.",
      },
      fraqueza: {
        req: 65,
        texto: "Ataques elétricos e magias de choque quebram seu núcleo.",
      },
    },
    {
      id: "xraphan_dragao_branco",
      gameKey: "☠️ X'rphan, o Dragão Branco",
      biome: "Abismo de Cristal",
      category: "boss",
      name: "X'rphan, o Dragão Branco",
      abates: 0,
      lore: "Dragão ancestral que guarda o cristal eterno com olhos gelados e espírito indomável.",
      status: { hp: "900", atk: "50", def: "400" },
      passivas: ["sopro congelante", "pele de diamante"],
      anatomia: {
        req: 90,
        texto: "Escamas de diamante formam uma couraça quase impenetrável.",
      },
      fraqueza: {
        req: 130,
        texto: "Ataques massivos e magia flamejante podem rachar sua carapaça.",
      },
    },
    {
      id: "cavaleiro_caido",
      gameKey: "Cavaleiro Caído",
      biome: "Corredores do Eclipse",
      category: "monster",
      name: "Cavaleiro Caído",
      abates: 0,
      lore: "Espírito guerreiro preso à armadura quebrada, ainda luta com honra maculada.",
      status: { hp: "220", atk: "30", def: "20" },
      passivas: ["juízo pesado"],
      anatomia: {
        req: 50,
        texto: "Sua armadura pesada absorve impactos, mas o torna lento.",
      },
      fraqueza: {
        req: 80,
        texto: "Ataques rápidos e magia cortante desgastam a couraça.",
      },
    },
    {
      id: "gargula_obsidiana",
      gameKey: "Gárgula de Obsidiana",
      biome: "Corredores do Eclipse",
      category: "monster",
      name: "Gárgula de Obsidiana",
      abates: 0,
      lore: "Estátua viva feita de pedra negra, capaz de lançar-se como uma flecha contra o alvo.",
      status: { hp: "180", atk: "35", def: "30" },
      passivas: ["queda mortal"],
      anatomia: {
        req: 45,
        texto: "Seu corpo pesado e pontiagudo é ideal para ataques surpresa.",
      },
      fraqueza: {
        req: 75,
        texto: "Tiros de precisão e choques elétricos quebram sua postura.",
      },
    },
    {
      id: "cultista_sombras",
      gameKey: "Cultista das Sombras",
      biome: "Corredores do Eclipse",
      category: "elite",
      name: "Cultista das Sombras",
      abates: 0,
      lore: "Mago sinistro que drena vida através de feitiços sombrios e furtivos.",
      status: { hp: "140", atk: "45", def: "12" },
      passivas: ["dreno vital"],
      anatomia: {
        req: 45,
        texto: "Seu corpo magro é sustentado por sangue roubado de cavernas.",
      },
      fraqueza: {
        req: 80,
        texto: "Silêncio e quebra de concentração detêm seu ritual.",
      },
    },
    {
      id: "eclipse_lord_1783707318854",
      gameKey: "☠️ The Gleam Eyes",
      biome: "Corredores do Eclipse",
      category: "boss",
      name: "The Gleam Eyes",
      abates: 0,
      lore: "Demoníaco e de visão letal, cada olhar é uma sentença para os fracos.",
      status: { hp: "2000", atk: "200", def: "300" },
      passivas: ["lâmina gigante", "olhar do demônio"],
      anatomia: {
        req: 120,
        texto:
          "Um corpo enorme coberto por olhos cintilantes e placas demoníacas.",
      },
      fraqueza: {
        req: 180,
        texto: "Sobrecarregar seus olhos com luz intensa deixa-o desorientado.",
      },
    },
    {
      id: "zumbi_pútrido",
      gameKey: "Zumbi Pútrido",
      biome: "Catacumbas  Sombrias",
      category: "comum",
      name: "Zumbi Pútrido",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 80, atk: 10, def: 10 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "roda_de_esqueletos",
      gameKey: "Roda de Esqueletos",
      biome: "Catacumbas  Sombrias",
      category: "comum",
      name: "Roda de Esqueletos",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 55, atk: 15, def: 10 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "morcego_vampiro",
      gameKey: "Morcego Vampiro",
      biome: "Catacumbas  Sombrias",
      category: "comum",
      name: "Morcego Vampiro",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 40, atk: 14, def: 5 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "carrasco_zumbi",
      gameKey: "Carrasco Zumbi",
      biome: "Catacumbas  Sombrias",
      category: "comum",
      name: "Carrasco Zumbi",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 95, atk: 18, def: 12 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "rato_tumular",
      gameKey: "Rato Tumular",
      biome: "Catacumbas  Sombrias",
      category: "comum",
      name: "Rato Tumular",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 50, atk: 9, def: 5 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "esqueleto_mago",
      gameKey: "Esqueleto Mago",
      biome: "Catacumbas  Sombrias",
      category: "comum",
      name: "Esqueleto Mago",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 55, atk: 16, def: 8 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "aranha_das_criptas",
      gameKey: "Aranha das Criptas",
      biome: "Catacumbas  Sombrias",
      category: "comum",
      name: "Aranha das Criptas",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 60, atk: 11, def: 10 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "lodo_carnívoro",
      gameKey: "Lodo Carnívoro",
      biome: "Catacumbas  Sombrias",
      category: "comum",
      name: "Lodo Carnívoro",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 110, atk: 7, def: 20 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "cavaleiro_do_crisol_decaído",
      gameKey: "Cavaleiro do Crisol Decaído",
      biome: "Catacumbas  Sombrias",
      category: "comum",
      name: "Cavaleiro do Crisol Decaído",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 200, atk: 25, def: 45 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "morte_menor",
      gameKey: "Morte Menor",
      biome: "Catacumbas  Sombrias",
      category: "comum",
      name: "Morte Menor",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 140, atk: 35, def: 15 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "paladino_corrompido",
      gameKey: "Paladino Corrompido",
      biome: "Catacumbas  Sombrias",
      category: "comum",
      name: "Paladino Corrompido",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 180, atk: 20, def: 35 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "amálgama_de_ossos",
      gameKey: "Amálgama de Ossos",
      biome: "Catacumbas  Sombrias",
      category: "comum",
      name: "Amálgama de Ossos",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 250, atk: 18, def: 20 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "lorde_necromante_do_abismo",
      gameKey: "Lorde Necromante",
      biome: "Catacumbas  Sombrias",
      category: "boss",
      name: "Lorde Necromante",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 300, atk: 28, def: 70 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "sapo_demoniaco",
      gameKey: "Sapo Demoníaco",
      biome: "Pântano de  Peste",
      category: "comum",
      name: "Sapo Demoníaco",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 85, atk: 22, def: 5 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "cultista_do_lodo",
      gameKey: "Cultista do Lodo",
      biome: "Pântano de  Peste",
      category: "comum",
      name: "Cultista do Lodo",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 75, atk: 30, def: 8 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "lodo_acido",
      gameKey: "Lodo Ácido",
      biome: "Pântano de  Peste",
      category: "comum",
      name: "Lodo Ácido",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 150, atk: 12, def: 40 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "corvo_da_podridao",
      gameKey: "Corvo da Podridão",
      biome: "Pântano de  Peste",
      category: "comum",
      name: "Corvo da Podridão",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 90, atk: 35, def: 10 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "sanguessuga_gigante",
      gameKey: "Sanguessuga Gigante",
      biome: "Pântano de  Peste",
      category: "comum",
      name: "Sanguessuga Gigante",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 85, atk: 15, def: 15 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "verme_da_lama",
      gameKey: "Verme da Lama",
      biome: "Pântano de  Peste",
      category: "comum",
      name: "Verme da Lama",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 130, atk: 20, def: 18 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "bruxa_menor",
      gameKey: "Bruxa Menor do Pântano",
      biome: "Pântano de  Peste",
      category: "comum",
      name: "Bruxa Menor do Pântano",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 95, atk: 25, def: 10 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "cao_infectado",
      gameKey: "Cão Infectado",
      biome: "Pântano de  Peste",
      category: "comum",
      name: "Cão Infectado",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 105, atk: 24, def: 12 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "troll_de_podridao",
      gameKey: "Troll de Podridão",
      biome: "Pântano de  Peste",
      category: "comum",
      name: "Troll de Podridão",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 180, atk: 18, def: 30 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "arvore_podre_andante",
      gameKey: "Árvore Podre Andante",
      biome: "Pântano de  Peste",
      category: "comum",
      name: "Árvore Podre Andante",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 200, atk: 14, def: 35 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "macaco_guardiao",
      gameKey: "Macaco Guardião Sem Cabeça",
      biome: "Pântano de  Peste",
      category: "elite",
      name: "Macaco Guardião Sem Cabeça",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 350, atk: 45, def: 25 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "o_omen_caido",
      gameKey: "O Omen Caído",
      biome: "Pântano de  Peste",
      category: "elite",
      name: "O Omen Caído",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 300, atk: 38, def: 40 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "besta_sanguinaria",
      gameKey: "Besta Sanguinária",
      biome: "Pântano de  Peste",
      category: "elite",
      name: "Besta Sanguinária",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 280, atk: 50, def: 15 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "kelpie,_o_cavalo_do_afogamento",
      gameKey: "Kelpie, o Cavalo do Afogamento",
      biome: "Pântano de  Peste",
      category: "elite",
      name: "Kelpie, o Cavalo do Afogamento",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 320, atk: 32, def: 30 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "hidra_corrompida",
      gameKey: "Hidra Corrompida",
      biome: "Pântano de  Peste",
      category: "boss",
      name: "Hidra Corrompida",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 600, atk: 45, def: 90 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "mineiro_enlouquecido",
      gameKey: "Mineiro Enlouquecido",
      biome: "Forja  Profana dos  Abismo",
      category: "comum",
      name: "Mineiro Enlouquecido",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 200, atk: 40, def: 25 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "demônio_de_fornalha_menor",
      gameKey: "Demônio de Fornalha Menor",
      biome: "Forja  Profana dos  Abismo",
      category: "comum",
      name: "Demônio de Fornalha Menor",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 280, atk: 35, def: 35 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "verme_de_magma",
      gameKey: "Verme de Magma",
      biome: "Forja  Profana dos  Abismo",
      category: "comum",
      name: "Verme de Magma",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 250, atk: 38, def: 22 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "morcego_de_fogo",
      gameKey: "Morcego de Fogo",
      biome: "Forja  Profana dos  Abismo",
      category: "comum",
      name: "Morcego de Fogo",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 150, atk: 28, def: 12 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "escravo_de_cinzas",
      gameKey: "Escravo de Cinzas",
      biome: "Forja  Profana dos  Abismo",
      category: "comum",
      name: "Escravo de Cinzas",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 180, atk: 30, def: 18 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "lagarto_escamoso",
      gameKey: "Lagarto Escamoso",
      biome: "Forja  Profana dos  Abismo",
      category: "comum",
      name: "Lagarto Escamoso",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 230, atk: 32, def: 40 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "elemental_do_fogo",
      gameKey: "Elemental do Fogo",
      biome: "Forja  Profana dos  Abismo",
      category: "comum",
      name: "Elemental do Fogo",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 210, atk: 42, def: 10 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "zodd,_o_imortal",
      gameKey: "Zodd, O Imortal",
      biome: "Forja  Profana dos  Abismo",
      category: "comum",
      name: "Zodd, O Imortal",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 600, atk: 75, def: 45 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "perseguidor_flutuante",
      gameKey: "Perseguidor Flutuante",
      biome: "Forja  Profana dos  Abismo",
      category: "comum",
      name: "Perseguidor Flutuante",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 450, atk: 80, def: 35 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "dragão_de_magma_terrestre",
      gameKey: "Dragão de Magma Terrestre",
      biome: "Forja  Profana dos  Abismo",
      category: "comum",
      name: "Dragão de Magma Terrestre",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 550, atk: 60, def: 55 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "demônio_capra",
      gameKey: "Demônio Capra",
      biome: "Forja  Profana dos  Abismo",
      category: "comum",
      name: "Demônio Capra",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 480, atk: 85, def: 25 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "senhor_da_forja",
      gameKey: "Senhor da Forja",
      biome: "Forja  Profana dos  Abismo",
      category: "boss",
      name: "Senhor da Forja",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 1200, atk: 75, def: 150 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "pássaro_de_fogo",
      gameKey: "Pássaro de Fogo",
      biome: "Cavernas de  Magma",
      category: "comum",
      name: "Pássaro de Fogo",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 80, atk: 25, def: 5 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "verme_de_rocha",
      gameKey: "Verme de Rocha",
      biome: "Cavernas de  Magma",
      category: "comum",
      name: "Verme de Rocha",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 170, atk: 20, def: 40 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "cultista_de_chamas",
      gameKey: "Cultista de Chamas",
      biome: "Cavernas de  Magma",
      category: "comum",
      name: "Cultista de Chamas",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 95, atk: 30, def: 10 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "gigante_de_cinzas",
      gameKey: "Gigante de Cinzas",
      biome: "Cavernas de  Magma",
      category: "comum",
      name: "Gigante de Cinzas",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 200, atk: 35, def: 20 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "golem_de_magma_ancião",
      gameKey: "Golem de Magma Ancião",
      biome: "Cavernas de  Magma",
      category: "comum",
      name: "Golem de Magma Ancião",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 260, atk: 29, def: 100 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "guarda-fogo_ancestral",
      gameKey: "Guarda-fogo Ancestral",
      biome: "Cavernas de  Magma",
      category: "comum",
      name: "Guarda-fogo Ancestral",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 280, atk: 45, def: 30 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "cavaleiro_negro_de_fumaça",
      gameKey: "Cavaleiro Negro de Fumaça",
      biome: "Cavernas de  Magma",
      category: "comum",
      name: "Cavaleiro Negro de Fumaça",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 350, atk: 55, def: 50 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "wyvern_vermelho_menor",
      gameKey: "Wyvern Vermelho Menor",
      biome: "Cavernas de  Magma",
      category: "comum",
      name: "Wyvern Vermelho Menor",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 300, atk: 50, def: 25 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "centopei_de_lava",
      gameKey: "Centopei de Lava",
      biome: "Cavernas de  Magma",
      category: "comum",
      name: "Centopei de Lava",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 220, atk: 40, def: 45 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "dragão_filhote",
      gameKey: "Dragão Filhote",
      biome: "Cavernas de  Magma",
      category: "boss",
      name: "Dragão Filhote",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 450, atk: 35, def: 90 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "lobo_de_ruína",
      gameKey: "Lobo de Ruína",
      biome: "Floresta das  Sombras",
      category: "comum",
      name: "Lobo de Ruína",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 85, atk: 14, def: 5 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "fada_dos_pesadelos",
      gameKey: "Fada dos Pesadelos",
      biome: "Floresta das  Sombras",
      category: "comum",
      name: "Fada dos Pesadelos",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 70, atk: 10, def: 5 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "yom_voraz",
      gameKey: "Yom Voraz",
      biome: "Floresta das  Sombras",
      category: "comum",
      name: "Yom Voraz",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 150, atk: 25, def: 5 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "leshen_ancião",
      gameKey: "Leshen Ancião",
      biome: "Floresta das  Sombras",
      category: "comum",
      name: "Leshen Ancião",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 200, atk: 15, def: 25 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "aranha_viúva_negra",
      gameKey: "Aranha Viúva Negra",
      biome: "Floresta das  Sombras",
      category: "comum",
      name: "Aranha Viúva Negra",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 110, atk: 22, def: 10 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "ent_corrompido",
      gameKey: "Ent Corrompido",
      biome: "Floresta das  Sombras",
      category: "comum",
      name: "Ent Corrompido",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 250, atk: 18, def: 40 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "cultista_de_floresta",
      gameKey: "Cultista de Floresta",
      biome: "Floresta das  Sombras",
      category: "comum",
      name: "Cultista de Floresta",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 120, atk: 28, def: 12 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "verme_de_madeira",
      gameKey: "Verme de Madeira",
      biome: "Floresta das  Sombras",
      category: "comum",
      name: "Verme de Madeira",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 140, atk: 20, def: 30 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "priscilla_a_desperta",
      gameKey: "Priscilla, A Desperta",
      biome: "Floresta das  Sombras",
      category: "comum",
      name: "Priscilla, A Desperta",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 320, atk: 45, def: 20 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "o_demônio_do_refúgio",
      gameKey: "O Demônio do Refúgio",
      biome: "Floresta das  Sombras",
      category: "comum",
      name: "O Demônio do Refúgio",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 450, atk: 55, def: 40 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "fiend,_a_fera_de_chifres",
      gameKey: "Fiend, A Fera de Chifres",
      biome: "Floresta das  Sombras",
      category: "comum",
      name: "Fiend, A Fera de Chifres",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 380, atk: 40, def: 30 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "riful_do_oeste",
      gameKey: "Riful do Oeste",
      biome: "Floresta das  Sombras",
      category: "comum",
      name: "Riful do Oeste",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 350, atk: 60, def: 25 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "illfang,_o_rei_kobold",
      gameKey: "Illfang, o Rei Kobold",
      biome: "Floresta das  Sombras",
      category: "boss",
      name: "Illfang, o Rei Kobold",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 600, atk: 55, def: 200 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "cria_de_seath",
      gameKey: "Cria de Seath",
      biome: "Abismo de  Cristal",
      category: "comum",
      name: "Cria de Seath",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 180, atk: 25, def: 20 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "feiticeiro_enlouquecido",
      gameKey: "Feiticeiro Enlouquecido",
      biome: "Abismo de  Cristal",
      category: "comum",
      name: "Feiticeiro Enlouquecido",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 110, atk: 35, def: 10 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "borbolet_de_cristal",
      gameKey: "Borbolet de Cristal",
      biome: "Abismo de  Cristal",
      category: "comum",
      name: "Borbolet de Cristal",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 80, atk: 15, def: 5 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "esqueleto_mágico",
      gameKey: "Esqueleto Mágico",
      biome: "Abismo de  Cristal",
      category: "comum",
      name: "Esqueleto Mágico",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 130, atk: 22, def: 15 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "lobo_das_estrelas",
      gameKey: "Lobo das Estrelas",
      biome: "Abismo de  Cristal",
      category: "comum",
      name: "Lobo das Estrelas",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 140, atk: 30, def: 12 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "marionete_quebrada",
      gameKey: "Marionete Quebrada",
      biome: "Abismo de  Cristal",
      category: "comum",
      name: "Marionete Quebrada",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 160, atk: 18, def: 25 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "ratos_de_biblioteca",
      gameKey: "Ratos de Biblioteca",
      biome: "Abismo de  Cristal",
      category: "comum",
      name: "Ratos de Biblioteca",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 60, atk: 12, def: 5 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "espectro_arcano",
      gameKey: "Espectro Arcano",
      biome: "Abismo de  Cristal",
      category: "comum",
      name: "Espectro Arcano",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 100, atk: 32, def: 5 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "renna,_iluso",
      gameKey: "Renna,  Iluso",
      biome: "Abismo de  Cristal",
      category: "comum",
      name: "Renna,  Iluso",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 280, atk: 45, def: 20 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "sábio_de_cristal",
      gameKey: "Sábio de Cristal",
      biome: "Abismo de  Cristal",
      category: "comum",
      name: "Sábio de Cristal",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 320, atk: 55, def: 15 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "lobo_cinzento_gigante",
      gameKey: "Lobo Cinzento Gigante",
      biome: "Abismo de  Cristal",
      category: "comum",
      name: "Lobo Cinzento Gigante",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 450, atk: 60, def: 40 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "arauto_de_lua",
      gameKey: "Arauto de Lua",
      biome: "Abismo de  Cristal",
      category: "comum",
      name: "Arauto de Lua",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 380, atk: 50, def: 35 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "x'rphan,_o_dragão_branco",
      gameKey: "X'rphan, o Dragão Branco",
      biome: "Abismo de  Cristal",
      category: "boss",
      name: "X'rphan, o Dragão Branco",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 900, atk: 50, def: 400 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "apóstolo_menor",
      gameKey: "Apóstolo Menor",
      biome: "Corredores dos  Eclipse",
      category: "comum",
      name: "Apóstolo Menor",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 150, atk: 40, def: 20 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "semente_dos_mal",
      gameKey: "Semente dos Mal",
      biome: "Corredores dos  Eclipse",
      category: "comum",
      name: "Semente dos Mal",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 200, atk: 25, def: 30 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "cria_cósmica",
      gameKey: "Cria Cósmica",
      biome: "Corredores dos  Eclipse",
      category: "comum",
      name: "Cria Cósmica",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 160, atk: 45, def: 10 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "devorador_de_mentes",
      gameKey: "Devorador de Mentes",
      biome: "Corredores dos  Eclipse",
      category: "comum",
      name: "Devorador de Mentes",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 140, atk: 50, def: 5 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "cavaleiro_dos_sol_negro",
      gameKey: "Cavaleiro dos Sol Negro",
      biome: "Corredores dos  Eclipse",
      category: "comum",
      name: "Cavaleiro dos Sol Negro",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 250, atk: 35, def: 45 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "sombra_distorcida",
      gameKey: "Sombra Distorcida",
      biome: "Corredores dos  Eclipse",
      category: "comum",
      name: "Sombra Distorcida",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 120, atk: 38, def: 5 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "carniçal_do_eclipse",
      gameKey: "Carniçal do Eclipse",
      biome: "Corredores dos  Eclipse",
      category: "comum",
      name: "Carniçal do Eclipse",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 190, atk: 28, def: 15 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "verme_do_vazio",
      gameKey: "Verme do Vazio",
      biome: "Corredores dos  Eclipse",
      category: "comum",
      name: "Verme do Vazio",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 280, atk: 25, def: 35 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "artorias_o_corrompido",
      gameKey: "Artorias, O Corrompido",
      biome: "Corredores dos  Eclipse",
      category: "comum",
      name: "Artorias, O Corrompido",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 550, atk: 85, def: 60 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "femto,_o_falcão_negro",
      gameKey: "Femto, O Falcão Negro",
      biome: "Corredores dos  Eclipse",
      category: "comum",
      name: "Femto, O Falcão Negro",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 600, atk: 90, def: 40 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "grunbeld,_o_dragão_de_fogo",
      gameKey: "Grunbeld, O Dragão de Fogo",
      biome: "Corredores dos  Eclipse",
      category: "comum",
      name: "Grunbeld, O Dragão de Fogo",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 700, atk: 75, def: 80 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "óórfão_de_kos",
      gameKey: "ÓÓrfão de Kos",
      biome: "Corredores dos  Eclipse",
      category: "comum",
      name: "ÓÓrfão de Kos",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 450, atk: 110, def: 20 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
    {
      id: "the_gleam_eyes",
      gameKey: "The Gleam Eyes",
      biome: "Corredores dos  Eclipse",
      category: "boss",
      name: "The Gleam Eyes",
      lore: "Uma criatura lendária descrita apenas em contos.",
      status: { hp: 2000, atk: 200, def: 300 },
      passivas: [],
      anatomia: { req: 10, texto: "Estudos anatômicos concluídos." },
      fraqueza: { req: 25, texto: "Fraqueza exposta." },
    },
  ],
};

const GAME_SAVE_KEY = "SANCTUARY_APEX_V5";
const BROWSER_HEROES_DB_KEY = "SANCTUARY_BROWSER_HEROES_DB";
const ACTIVE_PROFILE_ID_KEY = "SANCTUARY_ACTIVE_PROFILE_ID";

function syncHeroToBrowserHeroesDb(hero) {
  if (!hero) return null;
  try {
    const raw = localStorage.getItem(BROWSER_HEROES_DB_KEY);
    if (!raw) return null;
    const heroes = JSON.parse(raw);
    if (!Array.isArray(heroes) || heroes.length === 0) return null;

    const activeProfileId = localStorage.getItem(ACTIVE_PROFILE_ID_KEY);
    let idx = -1;
    if (activeProfileId) {
      idx = heroes.findIndex((h) => String(h.id) === String(activeProfileId));
    }
    if (idx === -1 && hero.name) {
      idx = heroes.findIndex(
        (h) => h && h.name === hero.name && (!hero.class || h.class === hero.class),
      );
    }
    if (idx === -1) return null;

    const now = new Date().toISOString();
    const target = heroes[idx];
    heroes[idx] = {
      ...target,
      name: hero.name || target.name,
      class: hero.class || target.class,
      race: hero.race || target.race,
      level: hero.level ?? target.level ?? 1,
      experience: hero.exp ?? target.experience ?? 0,
      gold: hero.gold ?? target.gold ?? 0,
      current_hp: hero.currentHp ?? hero.hp ?? target.current_hp ?? 100,
      current_mana: hero.currentMana ?? hero.mana ?? target.current_mana ?? 50,
      save_data: hero,
      last_played: now,
    };
    localStorage.setItem(BROWSER_HEROES_DB_KEY, JSON.stringify(heroes));
    return target.id;
  } catch (err) {
    console.warn("Falha ao sincronizar SANCTUARY_BROWSER_HEROES_DB:", err);
    return null;
  }
}

async function persistLoreState(appState, hero) {
  if (!appState) return;
  try {
    localStorage.setItem(GAME_SAVE_KEY, JSON.stringify(appState));
  } catch (err) {
    console.warn("Falha ao salvar SANCTUARY_APEX_V5:", err);
  }

  const targetHero =
    hero ||
    (Array.isArray(appState.slots)
      ? appState.slots[appState.activeSlotIndex || 0] || appState.slots.find(Boolean)
      : null);
  if (!targetHero) return;

  const matchedId = syncHeroToBrowserHeroesDb(targetHero);
  const profileId = matchedId ?? localStorage.getItem(ACTIVE_PROFILE_ID_KEY);

  if (window.dbService && profileId) {
    try {
      await window.dbService.saveHero({
        id: Number(profileId) || profileId,
        name: targetHero.name,
        class: targetHero.class,
        race: targetHero.race,
        level: targetHero.level || 1,
        experience: targetHero.exp || 0,
        gold: targetHero.gold || 0,
        save_data: targetHero,
        current_hp: targetHero.currentHp ?? targetHero.hp ?? 100,
        current_mana: targetHero.currentMana ?? targetHero.mana ?? 50,
      });
    } catch (err) {
      console.warn("Falha ao persistir Lore no dbService:", err);
    }
  }
}

function hydrateStateFromBrowserHeroesDb() {
  try {
    const raw = localStorage.getItem(BROWSER_HEROES_DB_KEY);
    if (!raw) return null;
    const heroes = JSON.parse(raw);
    if (!Array.isArray(heroes) || heroes.length === 0) return null;

    const activeProfileId = localStorage.getItem(ACTIVE_PROFILE_ID_KEY);
    const chosen =
      (activeProfileId && heroes.find((h) => String(h.id) === String(activeProfileId))) ||
      heroes[0];
    if (!chosen || !chosen.save_data) return null;

    const appState = { slots: [chosen.save_data], activeSlotIndex: 0 };
    localStorage.setItem(GAME_SAVE_KEY, JSON.stringify(appState));
    return { appState, hero: chosen.save_data };
  } catch (err) {
    console.warn("Falha ao hidratar Lore do banco de perfis:", err);
    return null;
  }
}
let pendingFragmentToHighlight = null;
let pendingFragmentLabel = null;
let currentMemoryFilter = "all";
let memorySearchQuery = "";

function getQueryParameter(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function loadGameState() {
  try {
    const data = localStorage.getItem(GAME_SAVE_KEY);
    if (!data) return hydrateStateFromBrowserHeroesDb();

    let appState = JSON.parse(data);

    // Auto-recover from the previous corruption bug where state was nested
    if (appState.appState) {
      appState = appState.appState;
      localStorage.setItem(GAME_SAVE_KEY, JSON.stringify(appState));
    }

    if (!appState || !Array.isArray(appState.slots)) {
      return hydrateStateFromBrowserHeroesDb();
    }

    let hero = null;
    if (typeof appState.activeSlotIndex === "number") {
      hero = appState.slots[appState.activeSlotIndex];
    }
    if (!hero) hero = appState.slots.find((slot) => slot) || null;
    if (!hero) return hydrateStateFromBrowserHeroesDb();
    return { appState, hero };
  } catch (error) {
    console.warn("Erro ao carregar save do Lore:", error);
    return hydrateStateFromBrowserHeroesDb();
  }
}

function normalizeMemoryLookupText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const MEMORY_FRAGMENT_ALIASES = [
  { id: "frag_catacumbas_1", keys: ["o ritual"] },
  { id: "frag_catacumbas_2", keys: ["a vigilia"] },
  { id: "frag_catacumbas_3", keys: ["a oracao"] },
  { id: "frag_pantano_1", keys: ["diario ensanguentado: ve", "bruxa vex", ": vex"] },
  { id: "frag_pantano_2", keys: ["a nevoa"] },
  { id: "frag_pantano_3", keys: ["coracao do lodo", "coracao dos lodo"] },
  { id: "frag_magma_1", keys: [": calor"] },
  { id: "frag_magma_2", keys: ["o ferreiro"] },
  { id: "frag_magma_3", keys: ["a lava"] },
  { id: "frag_cristal_1", keys: ["o dragao"] },
  { id: "frag_cristal_2", keys: ["os cristais"] },
  { id: "frag_cristal_3", keys: ["o altar"] },
];

function resolveMemoryFragmentId(itemOrId) {
  const knownIds = Object.values(MEMORY_CHAPTERS).flatMap((ch) => ch.fragments);
  if (!itemOrId) return "";

  const rawCandidates =
    typeof itemOrId === "string"
      ? [itemOrId]
      : [itemOrId.fragmentId, itemOrId.id, itemOrId.name];

  for (const raw of rawCandidates) {
    if (!raw) continue;
    const str = String(raw).trim();
    if (knownIds.includes(str)) return str;
    const embedded = knownIds.find((kid) => str.includes(kid));
    if (embedded) return embedded;
  }

  const nameNorm = normalizeMemoryLookupText(
    typeof itemOrId === "string" ? itemOrId : itemOrId.name || itemOrId.desc || "",
  );
  if (nameNorm) {
    const aliasHit = MEMORY_FRAGMENT_ALIASES.find((entry) =>
      entry.keys.some((k) => nameNorm.includes(k)),
    );
    if (aliasHit) return aliasHit.id;
  }
  return typeof itemOrId === "string" ? itemOrId : String(itemOrId.fragmentId || "");
}

function handlePendingFragmentFromUrl() {
  const rawFragmentParam = getQueryParameter("fragment");
  if (!rawFragmentParam) return;
  const fragmentId = resolveMemoryFragmentId(rawFragmentParam);
  pendingFragmentToHighlight = fragmentId;
  const fragmentDef = getMemoryFragmentDefinition(fragmentId);
  pendingFragmentLabel = fragmentDef.name || fragmentId;
  currentMemoryFilter = "all";
  currentMemoryChapter = "all";
  const memTabButton = document.querySelector('.tab-btn[data-tab="memorias"]');
  openTab("memorias", memTabButton);
}

function loadGameBestiary() {
  let bestiary = {};
  let heroName = null;
  let heroClass = null;
  let hero = null;
  try {
    const state = loadGameState();
    if (state && state.hero) {
      hero = state.hero;
      heroName = hero.name || null;
      heroClass = hero.class || null;
      bestiary = hero.bestiary || {};
    }
  } catch (error) {
    console.warn("Não foi possível ler o save do jogo:", error);
  }
  return { heroName, heroClass, bestiary, hero };
}

function getSavedKillCount(savedKills, mob) {
  if (!savedKills) return null;
  if (savedKills[mob.gameKey] !== undefined) return savedKills[mob.gameKey];
  if (savedKills[mob.name] !== undefined) return savedKills[mob.name];
  if (savedKills[mob.id] !== undefined) return savedKills[mob.id];
  return null;
}


function getSaveInfoText(saveInfo) {
  if (!saveInfo.heroName) {
    return "Nenhum save do jogo encontrado ou nenhum personagem ativo.";
  }
  return `Save ativo: ${saveInfo.heroName} (${saveInfo.heroClass || "classe desconhecida"}) – bestiário sincronizado.`;
}

function refreshGameBestiary() {
  renderBestiary();
}

// --- EXPOSIÇÃO GLOBAL (Para uso nos HTMLs) ---

// --- ATLAS CARTOGRÁFICO INTERATIVO (PAN, ZOOM, NÉVOA E DOSSIÊ) ---
const atlasTransform = {
  scale: 1,
  x: 0,
  y: 0,
  dragging: false,
  moved: false,
  startX: 0,
  startY: 0,
  bound: false,
  cartographerVision: false,
};

function applyAtlasTransform() {
  const stage = document.getElementById("atlas-stage");
  const zoomReadout = document.getElementById("atlas-zoom-readout");
  if (stage) {
    stage.style.transform = `translate(${atlasTransform.x}px, ${atlasTransform.y}px) scale(${atlasTransform.scale})`;
  }
  if (zoomReadout) {
    zoomReadout.textContent = `${Math.round(atlasTransform.scale * 100)}%`;
  }
}

function clampAtlasPan() {
  const maxPanX = Math.max(0, (atlasTransform.scale - 1) * 520 + 120);
  const maxPanY = Math.max(0, (atlasTransform.scale - 1) * 320 + 80);
  atlasTransform.x = Math.max(-maxPanX, Math.min(maxPanX, atlasTransform.x));
  atlasTransform.y = Math.max(-maxPanY, Math.min(maxPanY, atlasTransform.y));
}

function atlasZoomBy(delta) {
  atlasTransform.scale = Math.max(0.9, Math.min(2.2, Number((atlasTransform.scale + delta).toFixed(2))));
  if (atlasTransform.scale <= 1) {
    atlasTransform.x = 0;
    atlasTransform.y = 0;
  } else {
    clampAtlasPan();
  }
  applyAtlasTransform();
}

function atlasResetView() {
  atlasTransform.scale = 1;
  atlasTransform.x = 0;
  atlasTransform.y = 0;
  applyAtlasTransform();
}

function toggleCartographerVision() {
  atlasTransform.cartographerVision = !atlasTransform.cartographerVision;
  const vp = document.getElementById("map-container");
  const btn = document.getElementById("atlas-vision-btn");
  if (vp) vp.classList.toggle("cartographer-vision", atlasTransform.cartographerVision);
  if (btn) {
    btn.classList.toggle("is-active", atlasTransform.cartographerVision);
    btn.textContent = atlasTransform.cartographerVision ? "Ocultar Névoa: ON" : "Visão do Cartógrafo";
  }
}

function bindAtlasPanZoom() {
  if (atlasTransform.bound) return;
  const vp = document.getElementById("map-container");
  if (!vp) return;
  atlasTransform.bound = true;

  vp.addEventListener("mousedown", (e) => {
    if (e.target.closest(".atlas-pin, .atlas-dossier, .atlas-controls-dock, .atlas-hud-top")) {
      return;
    }
    atlasTransform.dragging = true;
    atlasTransform.moved = false;
    atlasTransform.startX = e.clientX - atlasTransform.x;
    atlasTransform.startY = e.clientY - atlasTransform.y;
    vp.classList.add("is-dragging");
  });

  window.addEventListener("mousemove", (e) => {
    if (!atlasTransform.dragging) return;
    const nx = e.clientX - atlasTransform.startX;
    const ny = e.clientY - atlasTransform.startY;
    if (Math.abs(nx - atlasTransform.x) > 3 || Math.abs(ny - atlasTransform.y) > 3) {
      atlasTransform.moved = true;
    }
    atlasTransform.x = nx;
    atlasTransform.y = ny;
    clampAtlasPan();
    applyAtlasTransform();
  });

  window.addEventListener("mouseup", () => {
    if (!atlasTransform.dragging) return;
    atlasTransform.dragging = false;
    vp.classList.remove("is-dragging");
  });

  vp.addEventListener(
    "wheel",
    (e) => {
      if (e.target.closest(".atlas-dossier")) return;
      e.preventDefault();
      atlasZoomBy(e.deltaY < 0 ? 0.16 : -0.16);
    },
    { passive: false },
  );

  vp.addEventListener("click", (e) => {
    if (atlasTransform.moved) return;
    if (!e.target.closest(".atlas-pin, .atlas-dossier, .atlas-controls-dock, .atlas-hud-top")) {
      closeMapPanel();
    }
  });
}

function closeMapPanel() {
  const panel = document.getElementById("map-side-panel");
  if (panel) panel.classList.remove("open");
  document.querySelectorAll(".atlas-pin").forEach((l) => l.classList.remove("active"));
  document.querySelectorAll(".atlas-route-path").forEach((r) => r.classList.remove("active"));
}

function jumpToBestiaryFromAtlas(mobId = null) {
  const bestiaryBtn = document.querySelector('.tab-btn[data-tab="bestiario"]');
  openTab("bestiario", bestiaryBtn);
  renderBestiary();
  openTomeBook(mobId);
}

function buildCurvedRoutePath(a, b) {
  const x1 = (a.x / 100) * 1000;
  const y1 = (a.y / 100) * 562.5;
  const x2 = (b.x / 100) * 1000;
  const y2 = (b.y / 100) * 562.5;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  // Curva cartográfica orgânica perpendicular ao trajeto
  const cx = mx - dy * 0.14;
  const cy = my + dx * 0.14;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function openRegionDossier(loc, ctx) {
  const panel = document.getElementById("map-side-panel");
  if (!panel) return;

  document.querySelectorAll(".atlas-pin").forEach((l) => l.classList.remove("active"));
  document.querySelectorAll(".atlas-route-path").forEach((r) => r.classList.remove("active"));

  const marker = document.getElementById(`marker-${loc.id}`);
  if (marker) marker.classList.add("active");
  document.querySelectorAll(`.route-${loc.id}`).forEach((r) => r.classList.add("active"));

  const banner = document.getElementById("atlas-dossier-banner");
  if (banner) {
    banner.style.backgroundImage = `url('${loc.banner || "assets/images/sanctuary_world_map.jpg"}')`;
  }
  panel.style.setProperty("--dossier-color", loc.color || "#fbbf24");

  const statusTag = document.getElementById("panel-status-tag");
  if (statusTag) {
    if (ctx.isCurrent) {
      statusTag.className = "atlas-dossier-tag tag-here";
      statusTag.textContent = `Você está aqui · Andar ${ctx.curFloor}`;
    } else if (ctx.isUnlocked) {
      statusTag.className = "atlas-dossier-tag";
      statusTag.textContent = "Região Descoberta";
    } else {
      statusTag.className = "atlas-dossier-tag tag-locked";
      statusTag.textContent = `Território Selado (Andar ${loc.minFloor}+)`;
    }
  }

  const levelEl = document.getElementById("panel-level");
  if (levelEl) levelEl.textContent = loc.level;
  const titleEl = document.getElementById("panel-title");
  if (titleEl) titleEl.textContent = loc.name;
  const descEl = document.getElementById("panel-desc");
  if (descEl) descEl.textContent = loc.desc;

  const localMobs = LORE_DB.bestiary.filter((m) => m.biome === loc.biome);
  const savedKills = (ctx.hero && ctx.hero.bestiary) || {};

  let discoveredCount = 0;
  let totalKills = 0;
  localMobs.forEach((mob) => {
    const k = getSavedKillCount(savedKills, mob) || 0;
    if (k > 0) discoveredCount++;
    totalKills += k;
  });

  const masteryPct = localMobs.length > 0 ? Math.round((discoveredCount / localMobs.length) * 100) : 0;
  const masteryText = document.getElementById("atlas-mastery-text");
  const masteryFill = document.getElementById("atlas-mastery-fill");
  if (masteryText) {
    masteryText.textContent = `${discoveredCount}/${localMobs.length} catalogadas · ${totalKills} abates`;
  }
  if (masteryFill) {
    masteryFill.style.width = `${masteryPct}%`;
  }

  const monstersList = document.getElementById("panel-monsters");
  if (monstersList) {
    if (localMobs.length === 0) {
      monstersList.innerHTML =
        '<div style="font-size:0.82rem;color:#8b8173;font-style:italic;">Nenhum registro no bestiário.</div>';
    } else {
      monstersList.innerHTML = localMobs
        .map((mob) => {
          const kills = getSavedKillCount(savedKills, mob) || 0;
          const isBoss = mob.category === "boss";
          const isElite = mob.category === "elite";
          const typeColor = isBoss ? "#f87171" : isElite ? "#fbbf24" : "#cbd5e1";
          const typeName = isBoss ? "Chefe" : isElite ? "Elite" : "Comum";
          return `
            <div class="atlas-mob-card" style="--mob-color:${typeColor};" onclick="window.jumpToBestiaryFromAtlas('${mob.id}')">
              <div>
                <div class="atlas-mob-name">${mob.name}</div>
                <div class="atlas-mob-stats">HP ${mob.status.hp} · ATK ${mob.status.atk} · DEF ${mob.status.def}</div>
              </div>
              <div class="atlas-mob-right">
                <span class="atlas-mob-tier">${typeName}</span>
                <span class="atlas-mob-kills">${kills > 0 ? `${kills} abates` : "Não abatido"}</span>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  panel.classList.add("open");
}

// 1. Renderiza o Atlas Cartográfico Completo de Sanctuary
function renderMap() {
  const svgLayer = document.getElementById("map-routes");
  const landmarksLayer = document.getElementById("map-landmarks-layer");
  const fogLayer = document.getElementById("atlas-fog-layer");
  if (!svgLayer || !landmarksLayer) return;

  bindAtlasPanZoom();

  const state = loadGameState();
  const hero = state ? state.hero : null;
  const curFloor = hero && hero.dungeonLevel ? Number(hero.dungeonLevel) : 1;
  const maxLvl = Math.max(
    curFloor,
    hero && hero.maxDungeonLevel ? Number(hero.maxDungeonLevel) : 1,
  );

  svgLayer.innerHTML = "";
  landmarksLayer.innerHTML = "";
  if (fogLayer) fogLayer.innerHTML = "";

  // Atualiza barra superior de progresso global do Atlas
  const unlockedCount = LORE_DB.locations.filter((l) => maxLvl >= (l.minFloor || 1)).length;
  const savedKills = (hero && hero.bestiary) || {};
  const catalogedMobs = LORE_DB.bestiary.filter((m) => (getSavedKillCount(savedKills, m) || 0) > 0).length;

  const statRegions = document.getElementById("atlas-stat-regions");
  if (statRegions) statRegions.textContent = `${unlockedCount}/${LORE_DB.locations.length}`;
  const statFloor = document.getElementById("atlas-stat-floor");
  if (statFloor) statFloor.textContent = `Andar ${maxLvl}`;
  const statBestiary = document.getElementById("atlas-stat-bestiary");
  if (statBestiary) statBestiary.textContent = `${catalogedMobs}/${LORE_DB.bestiary.length}`;

  // 1) Desenha rotas curvas cartográficas (todas, estilizando desbloqueadas vs seladas)
  const drawnPairs = new Set();
  LORE_DB.locations.forEach((loc) => {
    if (!loc.connects) return;
    loc.connects.forEach((targetId) => {
      const target = LORE_DB.locations.find((l) => l.id === targetId);
      if (!target) return;
      const pairKey = [loc.id, target.id].sort().join("--");
      if (drawnPairs.has(pairKey)) return;
      drawnPairs.add(pairKey);

      const bothUnlocked = maxLvl >= (loc.minFloor || 1) && maxLvl >= (target.minFloor || 1);
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("id", `line-${loc.id}-${target.id}`);
      path.setAttribute(
        "class",
        `atlas-route-path route-${loc.id} route-${target.id}${bothUnlocked ? "" : " is-locked"}`,
      );
      path.setAttribute("d", buildCurvedRoutePath(loc, target));
      svgLayer.appendChild(path);
    });
  });

  // 2) Desenha os 7 Medalhões + Nuvens de Névoa sobre territórios ainda inexplorados
  LORE_DB.locations.forEach((loc) => {
    const isUnlocked = maxLvl >= (loc.minFloor || 1);
    const isCurrent = curFloor >= (loc.minFloor || 1) && curFloor <= (loc.maxFloor || 999);

    if (!isUnlocked && fogLayer) {
      const fog = document.createElement("div");
      fog.className = "atlas-fog-cloud";
      fog.style.left = `${loc.x}%`;
      fog.style.top = `${loc.y}%`;
      fogLayer.appendChild(fog);
    }

    const marker = document.createElement("div");
    marker.className = `atlas-pin${isCurrent ? " is-current" : ""}${isUnlocked ? "" : " is-locked"}`;
    marker.id = `marker-${loc.id}`;
    marker.style.left = `${loc.x}%`;
    marker.style.top = `${loc.y}%`;
    marker.style.setProperty("--pin-color", loc.color || "#fbbf24");
    marker.style.setProperty("--pin-glow", loc.glow || "rgba(251, 191, 36, 0.4)");

    const beaconHtml = isCurrent
      ? `<div class="atlas-pin-beacon">Você está aqui · Andar ${curFloor}</div>`
      : "";

    marker.innerHTML = `
      ${beaconHtml}
      <div class="atlas-pin-medallion">
        <span class="atlas-svg-icon" style="--map-icon:url('${loc.svg || "/assets/images/icons/skull.svg"}');"></span>
      </div>
      <div class="atlas-pin-plate">
        <span class="atlas-pin-name">${loc.name}</span>
        <span class="atlas-pin-lvl">${isUnlocked ? loc.level : `Selado · Andar ${loc.minFloor}+`}</span>
      </div>
    `;

    marker.addEventListener("click", (event) => {
      event.stopPropagation();
      openRegionDossier(loc, { hero, curFloor, maxLvl, isUnlocked, isCurrent });
    });

    landmarksLayer.appendChild(marker);
  });

  applyAtlasTransform();
}

// 2. Renderiza o Bestiário como um Livro Real (Aba 2)
// ==========================================================
// MOTOR PROCEDURAL DE LORE & AUDIO
// ==========================================================
function playPaperSound() {
  if (window.AudioEngine) {
    window.AudioEngine.play("page_turn");
  }
}

function renderBestiary() {
  const saveInfo = loadGameBestiary();
  initBestiaryTome({
    getMobs: () => (LORE_DB && LORE_DB.bestiary) || [],
    getKills: () => (saveInfo && saveInfo.bestiary) || {},
    getKillCount: getSavedKillCount,
    playPaper: playPaperSound,
    fetchAiLore: fetchFullMobLore,
  });
}

// 3. Renderiza Memórias perdidas e capítulos completos
let currentMemoryChapter = "all";

const MEMORY_CHAPTERS = {
  catacumbas: {
    name: "Catacumbas Sombrias",
    floors: "Andares 1 – 5",
    color: "#d4a373",
    glow: "rgba(212, 163, 115, 0.32)",
    banner: "assets/images/biomes/bg_catacumbas.webp",
    dropHint: "Dropa em combates nas Catacumbas Sombrias",
    sealName: "Selo do Ossuário",
    sealDesc: "+5% Crítico · +10% Dano Crítico",
    fragments: ["frag_catacumbas_1", "frag_catacumbas_2", "frag_catacumbas_3"],
  },
  pantano: {
    name: "Pântano da Peste",
    floors: "Andares 6 – 10",
    color: "#4ade80",
    glow: "rgba(74, 222, 128, 0.3)",
    banner: "assets/images/biomes/bg_pantano.webp",
    dropHint: "Dropa em combates no Pântano da Peste",
    sealName: "Selo do Antídoto Ancestral",
    sealDesc: "-25% Veneno/Sangramento · +10% Curas & Poções",
    fragments: ["frag_pantano_1", "frag_pantano_2", "frag_pantano_3"],
  },
  magma: {
    name: "Cavernas de Magma",
    floors: "Andares 16 – 20",
    color: "#fb923c",
    glow: "rgba(251, 146, 60, 0.32)",
    banner: "assets/images/biomes/bg_magma.webp",
    dropHint: "Dropa em combates nas Cavernas de Magma",
    sealName: "Selo da Bigorna Viva",
    sealDesc: "+8% Poder de Combate · -20% desgaste de durabilidade",
    fragments: ["frag_magma_1", "frag_magma_2", "frag_magma_3"],
  },
  cristal: {
    name: "Abismo de Cristal",
    floors: "Andares 26 – 30",
    color: "#38bdf8",
    glow: "rgba(56, 189, 248, 0.32)",
    banner: "assets/images/biomes/bg_cristal.webp",
    dropHint: "Dropa em combates no Abismo de Cristal",
    sealName: "Selo da Lucidez Eterna",
    sealDesc: "+12% Mana Máx. · +8% Poder das Habilidades · +3% Mana/turno",
    fragments: ["frag_cristal_1", "frag_cristal_2", "frag_cristal_3"],
  },
};

const RUNE_GLYPHS = [
  "ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ ᚷ ᚹ",
  "ᚺ ᚾ ᛁ ᛃ ᛇ ᛈ ᛉ ᛊ",
  "ᛏ ᛒ ᛖ ᛗ ᛚ ᛜ ᛞ ᛟ",
];

function setMemoryChapter(chapterKey) {
  currentMemoryChapter = chapterKey;
  renderMemories();
}

function openMemoryReaderById(fragmentId) {
  const def = getMemoryFragmentDefinition(fragmentId);
  if (!def) return;
  showLoreStoryReveal(def);
}

function renderMemories() {
  const saveInfo = loadGameBestiary();
  const hero = saveInfo.hero;
  const container = document.getElementById("memories-container");
  const header = document.getElementById("memories-header");
  if (!container) return;

  // Preserva foco/cursor se o usuário estiver digitando na busca
  const wasSearching =
    document.activeElement && document.activeElement.id === "memory-search-input";
  const caretPos = wasSearching ? document.activeElement.selectionStart : null;

  container.innerHTML = "";

  if (!hero) {
    if (header) {
      header.innerHTML = `
        <div class="mem-topbar">
          <div class="mem-title-block">
            <div class="mem-sigil">
              <span class="mem-svg-icon" style="--mem-icon:url('/assets/images/icons/scroll.svg');"></span>
            </div>
            <div>
              <h2>Santuário das Memórias</h2>
              <div class="mem-title-sub">Nenhum personagem carregado. Volte ao Menu Principal e selecione um perfil.</div>
            </div>
          </div>
        </div>
      `;
    }
    return;
  }

  const ownedFragments = (hero.inventory || [])
    .filter((i) => i && i.type === "lore_fragment")
    .map((i) => ({ item: i, resolvedId: resolveMemoryFragmentId(i) }));
  const readChapters = hero.loreChapters || {};
  const chapterKeys = Object.keys(MEMORY_CHAPTERS);

  let totalFragments = 0;
  let totalRead = 0;
  let chaptersCompleted = 0;

  chapterKeys.forEach((chKey) => {
    const ch = MEMORY_CHAPTERS[chKey];
    const readList = (readChapters[chKey] && readChapters[chKey].fragments) || [];
    totalFragments += ch.fragments.length;
    totalRead += ch.fragments.filter((id) => readList.includes(id)).length;
    if (ch.fragments.every((id) => readList.includes(id))) chaptersCompleted++;
  });

  const eraPct = Math.round((chaptersCompleted / chapterKeys.length) * 100);

  if (header) {
    const chapterTabsHtml =
      `
      <button type="button" class="mem-chapter-tab${currentMemoryChapter === "all" ? " active" : ""}" style="--ch-color:#fbbf24;--ch-glow:rgba(251,191,36,0.28);" onclick="window.setMemoryChapter('all')">
        <div class="mem-chapter-tab-top">
          <span class="mem-chapter-tab-name">Todos os Tomos</span>
          <span class="mem-chapter-tab-prog">${totalRead}/${totalFragments}</span>
        </div>
        <span class="mem-chapter-tab-sub">Visão completa do arquivo</span>
      </button>
    ` +
      chapterKeys
        .map((chKey) => {
          const ch = MEMORY_CHAPTERS[chKey];
          const readList = (readChapters[chKey] && readChapters[chKey].fragments) || [];
          const count = ch.fragments.filter((id) => readList.includes(id)).length;
          const done = count >= ch.fragments.length;
          return `
            <button type="button" class="mem-chapter-tab${currentMemoryChapter === chKey ? " active" : ""}" style="--ch-color:${ch.color};--ch-glow:${ch.glow};--ch-bg:url('/${ch.banner}');" onclick="window.setMemoryChapter('${chKey}')">
              <div class="mem-chapter-tab-top">
                <span class="mem-chapter-tab-name">${ch.name}</span>
                <span class="mem-chapter-tab-prog">${done ? "Completo" : `${count}/${ch.fragments.length}`}</span>
              </div>
              <span class="mem-chapter-tab-sub">${ch.floors}</span>
            </button>
          `;
        })
        .join("");

    header.innerHTML = `
      <div class="mem-topbar">
        <div class="mem-title-block">
          <div class="mem-sigil">
            <span class="mem-svg-icon" style="--mem-icon:url('/assets/images/icons/scroll.svg');"></span>
          </div>
          <div>
            <h2>Santuário das Memórias</h2>
            <div class="mem-title-sub">Reúna páginas rasgadas nas masmorras e sele cada capítulo no altar para despertar a Era Secreta</div>
          </div>
        </div>

        <div class="mem-topbar-right">
          <div class="mem-stat-pill">Restauradas <strong>${totalRead}/${totalFragments}</strong></div>
          <div class="mem-stat-pill">No Inventário <strong>${ownedFragments.length}</strong></div>
          <div class="mem-stat-pill pill-era">Capítulos <strong>${chaptersCompleted}/${chapterKeys.length}</strong></div>
          ${ownedFragments.length > 0 ? `<button type="button" class="mem-seal-btn" style="padding:8px 14px;font-size:0.78rem;" onclick="window.sealAllInventoryFragments()">Selar Todos (${ownedFragments.length})</button>` : ""}
          <button type="button" class="mem-sync-btn" onclick="refreshMemories()">Sincronizar</button>
        </div>
      </div>

      <div class="mem-era-strip">
        <div class="mem-era-info">
          <span class="mem-era-title">${chaptersCompleted >= 4 ? "Era Secreta Despertada na Cronologia!" : "Selos Ancestrais & Era Secreta"}</span>
          <span class="mem-era-desc">Cada capítulo completo desperta um <strong>Selo Ancestral permanente</strong> na sua Ficha + <strong>1 Ponto de Habilidade</strong>. Complete os 4 para revelar a Era Secreta.</span>
        </div>
        <div class="mem-era-bar-wrap">
          <div class="mem-era-track"><div class="mem-era-fill" style="width:${eraPct}%;"></div></div>
        </div>
      </div>

      <div class="mem-chapters-row">${chapterTabsHtml}</div>

      <div class="mem-controls-bar">
        <div class="mem-filter-group">
          <button type="button" class="mem-filter-btn${currentMemoryFilter === "all" ? " active" : ""}" onclick="setMemoryFilter('all')">Todos</button>
          <button type="button" class="mem-filter-btn${currentMemoryFilter === "available" ? " active" : ""}" onclick="setMemoryFilter('available')">Prontos para Selar (${ownedFragments.length})</button>
          <button type="button" class="mem-filter-btn${currentMemoryFilter === "read" ? " active" : ""}" onclick="setMemoryFilter('read')">Restaurados (${totalRead})</button>
          <button type="button" class="mem-filter-btn${currentMemoryFilter === "lost" ? " active" : ""}" onclick="setMemoryFilter('lost')">Perdidos</button>
        </div>
        <input id="memory-search-input" class="mem-search-input" type="search" placeholder="Buscar título ou passagem..." value="${memorySearchQuery.replace(/"/g, "&quot;")}" oninput="updateMemorySearch(event)" />
      </div>

      ${pendingFragmentLabel ? `<div class="mem-era-strip" style="border-color:rgba(251,191,36,0.45);"><span class="mem-era-desc" style="color:#fde68a;">Fragmento selecionado no baú: <strong>${pendingFragmentLabel}</strong> — clique em <strong>Selar Memória no Altar</strong> abaixo.</span></div>` : ""}
    `;
  }

  const visibleChapters =
    currentMemoryChapter === "all" ? chapterKeys : [currentMemoryChapter];

  visibleChapters.forEach((chKey) => {
    const chapter = MEMORY_CHAPTERS[chKey];
    if (!chapter) return;

    const readList = (readChapters[chKey] && readChapters[chKey].fragments) || [];
    const readCount = chapter.fragments.filter((id) => readList.includes(id)).length;
    const isComplete = readCount >= chapter.fragments.length;

    const filteredFragments = chapter.fragments.filter((fragmentId) => {
      const fragmentDef = getMemoryFragmentDefinition(fragmentId);
      const hasItem = ownedFragments.some(
        (entry) => entry.resolvedId === fragmentId || entry.item.name === fragmentDef.name,
      );
      const isRead = readList.includes(fragmentId);

      if (currentMemoryFilter === "available" && !hasItem) return false;
      if (currentMemoryFilter === "read" && !isRead) return false;
      if (currentMemoryFilter === "lost" && (hasItem || isRead)) return false;

      if (memorySearchQuery.trim()) {
        const searchText =
          `${fragmentDef.name} ${fragmentDef.desc} ${fragmentDef.story}`.toLowerCase();
        return searchText.includes(memorySearchQuery.trim().toLowerCase());
      }
      return true;
    });

    if (filteredFragments.length === 0 && currentMemoryChapter === "all") {
      return;
    }

    const cardsHtml =
      filteredFragments.length === 0
        ? `<div style="grid-column:1/-1;color:#a89db0;font-style:italic;padding:18px;background:rgba(12,9,13,0.6);border-radius:8px;">Nenhum fragmento corresponde aos filtros atuais neste capítulo.</div>`
        : filteredFragments
            .map((fragmentId, idx) => {
              const fragmentDef = getMemoryFragmentDefinition(fragmentId);
              const hasItem = ownedFragments.some(
                (entry) => entry.resolvedId === fragmentId || entry.item.name === fragmentDef.name,
              );
              const isRead = readList.includes(fragmentId);
              const stateCls = isRead
                ? "state-read"
                : hasItem
                  ? "state-ready"
                  : "state-lost";
              const hlCls =
                fragmentId === pendingFragmentToHighlight
                  ? " highlighted-memory"
                  : "";

              const statusChip = isRead
                ? `<span class="mem-status-chip chip-read">Restaurada</span>`
                : hasItem
                  ? `<span class="mem-status-chip chip-ready">No Inventário</span>`
                  : `<span class="mem-status-chip chip-lost">Perdida</span>`;

              let bodyHtml = "";
              let footHtml = "";

              if (isRead) {
                bodyHtml = `<p class="mem-card-excerpt">"${fragmentDef.story || fragmentDef.desc}"</p>`;
                footHtml = `
                  <div class="mem-card-foot">
                    <span class="mem-card-biome-tag">${chapter.name}</span>
                    <button type="button" class="mem-open-btn" onclick="event.stopPropagation(); window.openMemoryReaderById('${fragmentId}')">Abrir Pergaminho</button>
                  </div>
                `;
              } else if (hasItem) {
                bodyHtml = `<p class="mem-card-excerpt">${fragmentDef.desc}</p>`;
                footHtml = `
                  <div class="mem-card-foot" style="border-top:none;padding-top:4px;">
                    <button type="button" class="mem-seal-btn" onclick="event.stopPropagation(); readMemoryFragment('${fragmentId}')">Selar Memória no Altar</button>
                  </div>
                `;
              } else {
                const runeLine = RUNE_GLYPHS[idx % RUNE_GLYPHS.length];
                bodyHtml = `
                  <div class="mem-runes-veil">
                    <div class="mem-runes-glyphs">${runeLine}</div>
                    <div class="mem-drop-hint">${chapter.dropHint}</div>
                  </div>
                `;
                footHtml = `
                  <div class="mem-card-foot">
                    <span class="mem-card-biome-tag">${chapter.floors}</span>
                    <span class="mem-card-biome-tag">Selo Intacto</span>
                  </div>
                `;
              }

              const cardClick = isRead
                ? ` onclick="window.openMemoryReaderById('${fragmentId}')"`
                : "";

              return `
                <article class="mem-scroll-card memory-page ${stateCls}${hlCls}"${cardClick}>
                  <div>
                    <div class="mem-card-head">
                      <h4 class="mem-card-title">${fragmentDef.name}</h4>
                      ${statusChip}
                    </div>
                  </div>
                  ${bodyHtml}
                  ${footHtml}
                </article>
              `;
            })
            .join("");

    const chapterRewardText = isComplete
      ? `✦ ${chapter.sealName} Ativo · ${chapter.sealDesc}`
      : `${chapter.sealName}: ${chapter.sealDesc} · +1 PH`;

    container.innerHTML += `
      <section class="mem-chapter-section" style="--ch-color:${chapter.color};">
        <div class="mem-chapter-banner">
          <div>
            <h3>${chapter.name}</h3>
            <span class="mem-title-sub">${chapter.floors} · Progresso ${readCount}/${chapter.fragments.length}</span>
          </div>
          <span class="mem-chapter-reward${isComplete ? " is-done" : ""}">
            ${chapterRewardText}
          </span>
        </div>
        <div class="mem-scroll-grid">${cardsHtml}</div>
      </section>
    `;
  });

  if (container.innerHTML.trim() === "") {
    container.innerHTML =
      '<div style="color:#c4b6cd;font-style:italic;padding:24px;text-align:center;background:rgba(12,9,13,0.68);border-radius:10px;border:1px solid rgba(201,169,98,0.22);">Nenhum fragmento encontrado com os filtros selecionados.</div>';
  }

  if (wasSearching) {
    const newInput = document.getElementById("memory-search-input");
    if (newInput) {
      newInput.focus();
      if (caretPos !== null) {
        newInput.setSelectionRange(caretPos, caretPos);
      }
    }
  }
}

function getMemoryFragmentDefinition(id) {
  const pool = [
    {
      id: "frag_catacumbas_1",
      name: "Página Rasgada: O Ritual",
      desc: "Um pedaço de pergaminho queimado descrevendo um ritual antigo nas catacumbas.",
      story:
        "Ao montar esta página, o sacrifício esquecido do culto ressurge — as sombras aprendem a cantar o nome do Senhor dos Ossos.",
    },
    {
      id: "frag_catacumbas_2",
      name: "Página Rasgada: A Vigília",
      desc: "Notas de vigília que descrevem monstros ancestrais à espreita nos corredores.",
      story:
        "As sentinelas de pedra não descansam. Esta passagem revela os passos que atraem a criatura para fora do túmulo.",
    },
    {
      id: "frag_catacumbas_3",
      name: "Página Rasgada: A Oração",
      desc: "Um canto roto que revela segredos do culto do Senhor dos Ossos.",
      story:
        "Quando a oração é recitada em voz baixa, o eco desperta as almas aprisionadas e faz com que as paredes sangrem história.",
    },
    {
      id: "frag_pantano_1",
      name: "Diário Ensanguentado: Vex",
      desc: "Notas de um caçador sobre a bruxa Vex e seus encantamentos de lama.",
      story:
        "Vex carrega o pântano em sua pele. Esta página descreve o ritual de sangue que sela um portal de veneno.",
    },
    {
      id: "frag_pantano_2",
      name: "Diário Ensanguentado: A Névoa",
      desc: "Entradas sobre o miasma do pântano e as feras escondidas na lama.",
      story:
        "O véu de névoa não é apenas um manto de invisibilidade — é uma memória viva que devora o tempo.",
    },
    {
      id: "frag_pantano_3",
      name: "Diário Ensanguentado: O Coração do Lodo",
      desc: "Passagens que descrevem a origem corrupta das criaturas da lama.",
      story:
        "Dentro do lodo pulsa um coração antigo. Ele conhece quem já se perdeu no brejo e dá sinais ao caçador atento.",
    },
    {
      id: "frag_magma_1",
      name: "Fragmento de Memória: Calor",
      desc: "Palavras manchadas de sangue que falam de uma forja ancestral e seus horrores.",
      story:
        "O calor desta página revela uma forja que molda mais do que armas — ela forja destinos e rituais de sangue.",
    },
    {
      id: "frag_magma_2",
      name: "Fragmento de Memória: O Ferreiro",
      desc: "Um registro sobre um senhor da forja que dominava chamas vivas.",
      story:
        "O ferreiro sussurra segredos às chamas. Sua criação não é uma lâmina, mas um juramento de destruição eterna.",
    },
    {
      id: "frag_magma_3",
      name: "Fragmento de Memória: A Lava",
      desc: "Um relato sobre florestas de fogo e monstros feitos de magma.",
      story:
        "A lava carrega memórias cristalizadas. Um fluxo incandescente revela como o Santuário foi consumido pelo fogo ancestral.",
    },
    {
      id: "frag_cristal_1",
      name: "Carta Congelada: O Dragão",
      desc: "Uma carta lacrada com gelo que menciona o Dragão Branco e seus juramentos.",
      story:
        "Ao desembrulhar esta carta, o juramento do Dragão Branco desperta e grava-se como gelo na sua mente.",
    },
    {
      id: "frag_cristal_2",
      name: "Carta Congelada: Os Cristais",
      desc: "Fragmentos de uma carta descrevendo cristais que roubam calor e memória.",
      story:
        "Os cristais sussurram antigas verdades. Esta página revela o preço de quem busca sua luz e perde seu passado.",
    },
    {
      id: "frag_cristal_3",
      name: "Carta Congelada: O Altar",
      desc: "Um registro de um altar ancestral onde a história do Santuário foi selada.",
      story:
        "No altar congelado, as memórias do Santuário ficam presas — esta página é a chave para libertá-las.",
    },
  ];
  return (
    pool.find((f) => f.id === id) || {
      id,
      name: "Fragmento desconhecido",
      desc: "Esta memória está corrompida.",
    }
  );
}

function animateMemoryPages() {
  document.querySelectorAll(".memory-page").forEach((page, index) => {
    setTimeout(() => page.classList.add("placed"), 70 * index);
  });
}

function setMemoryFilter(filter) {
  currentMemoryFilter = filter;
  renderMemories();
  showLoreActivation(
    `Filtro de Memórias aplicado: <strong>${filter === "all" ? "Todos" : filter === "available" ? "Disponíveis" : filter === "read" ? "Lidos" : "Perdidos"}</strong>`,
  );
}

function updateMemorySearch(event) {
  memorySearchQuery = event.target.value;
  renderMemories();
}

let typeWriterTimeout = null;

function playScratch() {
  if (window.AudioEngine) {
    window.AudioEngine.play("writing", { volume: 0.45 });
  }
}

function showLoreStoryReveal(fragmentDef) {
  const overlay = document.getElementById("lore-story-overlay");
  if (!overlay) return;

  const fullText = fragmentDef.story || fragmentDef.desc || "";
  const chKey = fragmentDef.id ? fragmentDef.id.split("_")[1] : "";
  const chInfo = MEMORY_CHAPTERS[chKey];
  const bannerUrl = chInfo ? chInfo.banner : "assets/images/memories_bg.jpg";
  const kicker = chInfo ? `Memória Restaurada · ${chInfo.name}` : "Memória Despertada";

  overlay.innerHTML = `
    <div class="mem-reader-card" onclick="event.stopPropagation()">
      <div class="mem-reader-banner" style="background-image:url('${bannerUrl}');">
        <div class="mem-reader-kicker">${kicker}</div>
        <h2 class="mem-reader-title">${fragmentDef.name}</h2>
      </div>
      <div class="mem-reader-body">
        <p id="typewriter-text" class="mem-reader-text"></p>
        <div class="mem-reader-foot">
          <button type="button" class="mem-open-btn" id="mem-skip-type-btn">Revelar Tudo</button>
          <button type="button" class="mem-sync-btn" onclick="closeLoreStoryOverlay()">Fechar Pergaminho</button>
        </div>
      </div>
    </div>
  `;
  overlay.classList.add("visible");

  const textElement = document.getElementById("typewriter-text");
  const skipBtn = document.getElementById("mem-skip-type-btn");
  let i = 0;
  if (typeWriterTimeout) clearTimeout(typeWriterTimeout);

  if (skipBtn) {
    skipBtn.addEventListener("click", () => {
      if (typeWriterTimeout) clearTimeout(typeWriterTimeout);
      if (textElement) textElement.textContent = fullText;
      skipBtn.style.display = "none";
    });
  }

  function typeWriter() {
    if (!textElement) return;
    if (i < fullText.length) {
      textElement.textContent += fullText.charAt(i);
      if (fullText.charAt(i) !== " " && Math.random() < 0.35) playScratch();
      i++;
      typeWriterTimeout = setTimeout(typeWriter, 22);
    } else if (skipBtn) {
      skipBtn.style.display = "none";
    }
  }
  typeWriterTimeout = setTimeout(typeWriter, 220);
}

function closeLoreStoryOverlay() {
  if (typeWriterTimeout) clearTimeout(typeWriterTimeout);
  const overlay = document.getElementById("lore-story-overlay");
  if (!overlay) return;
  overlay.classList.remove("visible");
}

function showLoreActivation(message) {
  const toast = document.getElementById("lore-activation-toast");
  if (!toast) return;
  toast.innerHTML = message;
  toast.classList.add("active");
  if (toast.dataset.timeoutId) {
    clearTimeout(Number(toast.dataset.timeoutId));
  }
  toast.dataset.timeoutId = setTimeout(
    () => toast.classList.remove("active"),
    4200,
  );
}

function refreshMemories() {
  renderBestiary();
  renderMemories();
  renderDiaryFeed();
  renderRelics();
  showLoreActivation(
    "Memórias e Diário sincronizados com o progresso do jogo.",
  );
}

async function readMemoryFragment(rawFragmentId) {
  const state = loadGameState();
  if (!state || !state.hero || !state.appState) return;
  const { appState, hero } = state;

  const fragmentId = resolveMemoryFragmentId(rawFragmentId);
  if (!Array.isArray(hero.inventory)) hero.inventory = [];
  if (!hero.loreChapters) hero.loreChapters = {};
  const fragmentDef = getMemoryFragmentDefinition(fragmentId);
  const chapter = fragmentDef.id.split("_")[1] || "catacumbas";
  if (!hero.loreChapters[chapter]) {
    hero.loreChapters[chapter] = { fragments: [], completed: false };
  }
  if (!Array.isArray(hero.loreChapters[chapter].fragments)) {
    hero.loreChapters[chapter].fragments = [];
  }

  const isMatch = (i) =>
    i &&
    i.type === "lore_fragment" &&
    (resolveMemoryFragmentId(i) === fragmentId ||
      i.fragmentId === rawFragmentId ||
      i.id === rawFragmentId ||
      i.name === fragmentDef.name);

  const hasInInventory = hero.inventory.some(isMatch);
  const alreadyRead = hero.loreChapters[chapter].fragments.includes(fragmentId);

  if (!hasInInventory) {
    if (alreadyRead) {
      showLoreStoryReveal(fragmentDef);
      return;
    }
    showLoreActivation("Esse fragmento não está no inventário ou já foi selado.");
    return;
  }

  // Remove todas as cópias desse fragmento do inventário (limpa eventuais duplicatas)
  hero.inventory = hero.inventory.filter((i) => !isMatch(i));

  if (!alreadyRead) {
    hero.loreChapters[chapter].fragments.push(fragmentId);
  }

  const chapterDefs = {
    catacumbas: 3,
    pantano: 3,
    magma: 3,
    cristal: 3,
  };
  const chapterState = hero.loreChapters[chapter];
  let chapterBonusMsg = "";
  if (
    !chapterState.completed &&
    chapterDefs[chapter] &&
    chapterState.fragments.length >= chapterDefs[chapter]
  ) {
    chapterState.completed = true;
    hero.skillPoints = (hero.skillPoints || 0) + 1;
    const chMeta = MEMORY_CHAPTERS[chapter];
    const sealInfo = chMeta ? `${chMeta.sealName} (${chMeta.sealDesc})` : "Selo Ancestral";
    chapterBonusMsg = ` Capítulo completo! ✦ ${sealInfo} desperto + 1 Ponto de Habilidade!`;
  }

  await persistLoreState(appState, hero);
  if (window.AudioEngine) {
    window.AudioEngine.play(chapterBonusMsg ? "levelup" : "memory_seal");
  }
  pendingFragmentToHighlight = fragmentId;
  pendingFragmentLabel = "";
  renderMemories();
  renderBestiary();

  const completas = Object.values(hero.loreChapters).filter((c) => c && c.completed).length;
  if (completas >= 4) {
    const eraSecreta = document.getElementById("era-secreta");
    if (eraSecreta) eraSecreta.style.display = "block";
  }

  const highlightNode = document.querySelector(
    ".memory-page.highlighted-memory",
  );
  if (highlightNode) {
    highlightNode.scrollIntoView({ behavior: "smooth", block: "center" });
    highlightNode.classList.add("pulse-highlight");
    setTimeout(() => highlightNode.classList.remove("pulse-highlight"), 3800);
  }
  showLoreActivation(
    alreadyRead
      ? `Memória já restaurada: <strong>${fragmentDef.name}</strong> (cópia duplicada removida do baú).`
      : `Página selada no Altar: <strong>${fragmentDef.name}</strong>.${chapterBonusMsg}`,
  );
  showLoreStoryReveal(fragmentDef);
}

async function sealAllInventoryFragments() {
  const state = loadGameState();
  if (!state || !state.hero || !state.appState) return;
  const { appState, hero } = state;
  if (!Array.isArray(hero.inventory)) return;
  if (!hero.loreChapters) hero.loreChapters = {};

  const chapterDefs = { catacumbas: 3, pantano: 3, magma: 3, cristal: 3 };
  const owned = hero.inventory.filter((i) => i && i.type === "lore_fragment");
  if (owned.length === 0) {
    showLoreActivation("Nenhum fragmento de memória no inventário para selar.");
    return;
  }

  let newlySealed = 0;
  let cleanedDupes = 0;
  let bonusPoints = 0;
  let lastSealedDef = null;

  owned.forEach((item) => {
    const resolvedId = resolveMemoryFragmentId(item);
    const chapter = resolvedId.split("_")[1];
    if (!chapterDefs[chapter]) return;
    if (!hero.loreChapters[chapter]) {
      hero.loreChapters[chapter] = { fragments: [], completed: false };
    }
    if (!Array.isArray(hero.loreChapters[chapter].fragments)) {
      hero.loreChapters[chapter].fragments = [];
    }
    if (hero.loreChapters[chapter].fragments.includes(resolvedId)) {
      cleanedDupes++;
    } else {
      hero.loreChapters[chapter].fragments.push(resolvedId);
      newlySealed++;
      lastSealedDef = getMemoryFragmentDefinition(resolvedId);
    }
    if (
      !hero.loreChapters[chapter].completed &&
      hero.loreChapters[chapter].fragments.length >= chapterDefs[chapter]
    ) {
      hero.loreChapters[chapter].completed = true;
      hero.skillPoints = (hero.skillPoints || 0) + 1;
      bonusPoints++;
    }
  });

  hero.inventory = hero.inventory.filter((i) => {
    if (!i || i.type !== "lore_fragment") return true;
    const ch = resolveMemoryFragmentId(i).split("_")[1];
    return !chapterDefs[ch];
  });

  await persistLoreState(appState, hero);
  pendingFragmentLabel = "";
  renderMemories();
  renderBestiary();

  const completas = Object.values(hero.loreChapters).filter((c) => c && c.completed).length;
  if (completas >= 4) {
    const eraSecreta = document.getElementById("era-secreta");
    if (eraSecreta) eraSecreta.style.display = "block";
  }

  const parts = [];
  if (newlySealed > 0) parts.push(`${newlySealed} página(s) selada(s) no Altar`);
  if (cleanedDupes > 0) parts.push(`${cleanedDupes} duplicata(s) limpa(s)`);
  if (bonusPoints > 0) parts.push(`+${bonusPoints} Ponto(s) de Habilidade`);
  showLoreActivation(parts.join(" · ") || "Memórias sincronizadas!");
  if (lastSealedDef) showLoreStoryReveal(lastSealedDef);
}

// 4. Renderiza Relíquias Falantes
function renderRelics() {
  const container = document.getElementById("relics-container");
  const header = document.getElementById("relics-header");
  if (!container) return;
  container.innerHTML = "";

  const state = loadGameState();
  const hero = state ? state.hero : null;

  if (!hero) {
    if (header) header.innerHTML = "";
    container.innerHTML =
      '<div style="color:#9ca3af; font-style:italic;">Nenhum personagem carregado. Retorne ao jogo.</div>';
    return;
  }

  if (header) {
    header.innerHTML = `
                    <div style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 12px 16px; display:flex; flex-wrap: wrap; align-items:center; justify-content:space-between; gap:12px;">
                        <div style="color:#cbd5e1; font-size:0.95rem;">Relíquias do Santuário - Equipamento e Inventário</div>
                        <button class="btn" style="width:auto; padding:10px 16px; min-width: 160px;" onclick="refreshMemories()">Atualizar Sincronização</button>
                    </div>
                `;
  }

  // Pega itens do inventario e equipamento
  let allItems = hero.inventory || [];
  Object.values(hero.equipment || {}).forEach((eq) => {
    if (eq) allItems.push(eq);
  });

  // Filtra Lendários (e Épicos se quiser)
  let relics = allItems.filter(
    (i) =>
      i.rarity === "legendary" ||
      i.rarity === "epic" ||
      i.rarity === "mythic" ||
      i.rarity === "Lendário" ||
      i.rarity === "Épico" ||
      i.rarity === "Mítico" ||
      i.rarity === "Lendario" ||
      i.rarity === "Epico" ||
      i.rarity === "Mitico" ||
      i.rarity === "Unico",
  );

  // Remove duplicatas por nome
  const seen = new Set();
  relics = relics.filter((el) => {
    const duplicate = seen.has(el.name);
    seen.add(el.name);
    return !duplicate;
  });

  if (relics.length === 0) {
    container.innerHTML = `
                    <div class="card" style="text-align:center; color:#9ca3af;">
                        <h3>Nenhuma Relíquia Encontrada</h3>
                        <p>Você não possui itens Épicos ou Lendários. Continue sua jornada.</p>
                    </div>
                `;
    return;
  }

  relics.forEach((relic) => {
    const isLegendary =
      relic.rarity === "legendary" ||
      relic.rarity === "mythic" ||
      relic.rarity === "Lendário" ||
      relic.rarity === "Mítico" ||
      relic.rarity === "Lendario" ||
      relic.rarity === "Mitico" ||
      relic.rarity === "Unico";
    const color = isLegendary ? "#fbbf24" : "#a855f7";

    // Gera a lore dinamicamente
    const loreTitle = `A Lenda de ${relic.name}`;
    const baseLoreText = `Forjado nas profundezas antigas, a aura deste artefato vibra com a energia dos que o empunharam antes de você. Dizem as lendas que quem porta a ${relic.name} absorve tanto a glória quanto a maldição do criador original. Cada cicatriz no metal conta uma história de massacre.`;

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
                    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-dark); padding-bottom: 8px; margin-bottom: 12px;">
                        <h3 style="margin: 0; border: none; padding: 0; color: ${color};">${relic.name}</h3>
                        <span style="font-size: 0.7rem; background:rgba(255,255,255,0.05); padding:3px 8px; border-radius:4px;">${relic.rarity.toUpperCase()}</span>
                    </div>
                    
                    <div style="background: rgba(0,0,0,0.5); padding: 12px; border-radius: 10px; border: 1px dashed ${color}33; margin-bottom: 16px;">
                        <div style="font-size: 0.8rem; color: #fff;">
                            <span style="color: #93c5fd;">Poder Básico: ${relic.atk || relic.def || relic.hp || "Especial"}</span>
                        </div>
                    </div>
                `;
    const btn = document.createElement("button");
    btn.className = "btn";
    btn.style.cssText = `width:100%; border:1px solid ${color};`;
    btn.innerText = "Ler História do Artefato";
    btn.onclick = () =>
      showLoreStoryReveal({ name: loreTitle, story: baseLoreText });
    card.appendChild(btn);

    container.appendChild(card);
  });
}

// Sistema de Abas
function openTab(tabName, button) {
  document
    .querySelectorAll(".tab-content")
    .forEach((t) => t.classList.remove("active"));
  document
    .querySelectorAll(".tab-btn")
    .forEach((b) => b.classList.remove("active"));

  const target = document.getElementById(tabName);
  if (target) target.classList.add("active");
  if (button) button.classList.add("active");

  if (tabName === "diario") {
    renderDiaryFeed();
  } else if (tabName === "memorias") {
    renderMemories();
  }
}

// Inicialização segura para módulo ES (disparada ao final do arquivo após todos os bindings/declarações)
let _lorePageBootstrapped = false;
function initLorePage() {
  if (_lorePageBootstrapped) return;
  _lorePageBootstrapped = true;

  const safeRun = (label, fn) => {
    try {
      fn();
    } catch (err) {
      console.error(`[Lore] Falha em ${label}:`, err);
    }
  };

  safeRun("renderMap", renderMap);
  safeRun("renderBestiary", renderBestiary);
  safeRun("handlePendingFragmentFromUrl", handlePendingFragmentFromUrl);
  safeRun("renderMemories", renderMemories);
  safeRun("renderDiaryFeed", renderDiaryFeed);
  safeRun("renderRelics", renderRelics);

  safeRun("eraSecreta", () => {
    const state = loadGameState();
    const hero = state ? state.hero : null;
    if (hero && hero.loreChapters) {
      const completas = Object.values(hero.loreChapters).filter(
        (c) => c && c.completed,
      ).length;
      if (completas >= 4) {
        const eraSecreta = document.getElementById("era-secreta");
        if (eraSecreta) eraSecreta.style.display = "block";

        if (hero.claimedUltimateLore && eraSecreta) {
          eraSecreta.innerHTML =
            '<div style="color: #fbbf24; font-size: 1.2rem; text-align:center; padding: 20px;">Você renasceu através do conhecimento. A Chama vive em você.</div>';
        }
      }
    }
  });

  if (pendingFragmentToHighlight) {
    const targetFrag = pendingFragmentToHighlight;
    setTimeout(() => {
      // Ao clicar em "Ler Fragmento" no inventário, já sela automaticamente no Altar!
      const st = loadGameState();
      const h = st ? st.hero : null;
      const hasInBag =
        h &&
        Array.isArray(h.inventory) &&
        h.inventory.some(
          (i) =>
            i &&
            i.type === "lore_fragment" &&
            (resolveMemoryFragmentId(i) === targetFrag ||
              i.fragmentId === targetFrag ||
              i.id === targetFrag),
        );
      if (hasInBag) {
        readMemoryFragment(targetFrag);
      } else {
        const node = document.querySelector(".memory-page.highlighted-memory");
        if (node) {
          node.scrollIntoView({ behavior: "smooth", block: "center" });
          node.classList.add("pulse-highlight");
        }
      }
      history.replaceState(null, "", window.location.pathname);
    }, 120);
  }
}

window.claimUltimateLoreSecret = async function () {
  const state = loadGameState();
  if (!state || !state.hero) return;
  const hero = state.hero;
  if (hero.claimedUltimateLore) {
    showLoreActivation("Você já reivindicou a Dádiva dos Primeiros.");
    return;
  }

  hero.claimedUltimateLore = true;
  hero.gold = (hero.gold || 0) + 50000;
  hero.skillPoints = (hero.skillPoints || 0) + 5;

  await persistLoreState(state.appState, hero);
  if (window.AudioEngine) window.AudioEngine.play("achieve");

  showLoreStoryReveal({
    name: "A Dádiva dos Primeiros",
    story:
      "A luz irrompe da escuridão. O conhecimento transcendeu a mortalidade. Você absorveu a essência dos criadores originais do Santuário. Ouro chove em seus bolsos e sua mente expande além do limite humano. (50,000 de Ouro e +5 Pontos de Habilidade ganhos!)",
  });

  const eraSecreta = document.getElementById("era-secreta");
  if (eraSecreta)
    eraSecreta.innerHTML =
      '<div style="color: #fbbf24; font-size: 1.2rem; text-align:center; padding: 20px;">Você renasceu através do conhecimento. A Chama vive em você.</div>';
};

window.addEventListener("storage", (event) => {
  if (event.key === GAME_SAVE_KEY) {
    renderBestiary();
    renderMemories();
    renderDiaryFeed();
  }
});

// ==========================================================
//  DIÁRIO DE CAMPANHA DO NEPHALEM 2.0 (CÓDICE VIVO + OLLAMA)
// ==========================================================
let currentDiaryFilter = "all";
let currentDiarySearch = "";
let currentDiaryMood = "reflexao";
let isDiaryReflecting = false;

const DIARY_CATEGORY_META = {
  milestone: { label: "Marco da Jornada", accent: "#f59e0b" },
  marco: { label: "Marco da Jornada", accent: "#f59e0b" },
  combat: { label: "Crônica de Batalha", accent: "#ef4444" },
  batalha: { label: "Crônica de Batalha", accent: "#ef4444" },
  reflexao: { label: "Reflexão", accent: "#c084fc" },
  estrategia: { label: "Estratégia", accent: "#38bdf8" },
  descoberta: { label: "Descoberta", accent: "#34d399" },
  luto: { label: "Luto & Cicatriz", accent: "#fb7185" },
  personal: { label: "Nota Pessoal", accent: "#d97706" },
  pessoal: { label: "Nota Pessoal", accent: "#d97706" },
};

const DIARY_PATRON_NAMES = {
  god_war: "Zarok, A Lâmina Eterna",
  god_shield: "Aegis, A Titã de Aço",
  god_vampire: "Lilith, A Sanguinária",
  god_eye: "Oráculo das Sombras",
  god_greed: "Mammon, O Avarento",
  god_arcane: "A Tecelã do Vazio",
};

function escapeDiaryHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getDiaryBiomeName(floor) {
  const f = Math.max(1, Number(floor) || 1);
  if (f <= 5) return "Catacumbas Sombrias";
  if (f <= 10) return "Pântano da Peste";
  if (f <= 15) return "Grande Forja Ancestral";
  if (f <= 20) return "Cavernas de Magma";
  if (f <= 25) return "Floresta das Sombras";
  if (f <= 30) return "Abismo de Cristal";
  return "Corredores do Eclipse";
}

function getDiaryTotalKills(hero) {
  if (!hero) return 0;
  const bestiaryTotal =
    hero.bestiary && typeof hero.bestiary === "object"
      ? Object.values(hero.bestiary).reduce(
          (sum, val) => sum + (Number(val) || 0),
          0,
        )
      : 0;
  const statKills =
    (hero.stats && (Number(hero.stats.kills) || Number(hero.stats.monstersKilled))) || 0;
  return Math.max(bestiaryTotal, statKills);
}

function normalizeDiaryCategory(entry) {
  if (!entry) return "personal";
  if (entry.category && DIARY_CATEGORY_META[entry.category]) {
    return entry.category;
  }
  if (entry.type === "auto") {
    const txt = String(entry.text || "").toLowerCase();
    if (
      txt.includes("nível") ||
      txt.includes("ascend") ||
      txt.includes("andar") ||
      txt.includes("pacto") ||
      txt.includes("aliado")
    ) {
      return "milestone";
    }
    return "combat";
  }
  return "personal";
}

function matchesDiaryFilter(entry, filter) {
  if (filter === "all") return true;
  if (filter === "pinned") return Boolean(entry.pinned);
  const cat = normalizeDiaryCategory(entry);
  if (filter === "milestone") return cat === "milestone" || cat === "marco";
  if (filter === "combat") return cat === "combat" || cat === "batalha" || cat === "luto";
  if (filter === "personal") {
    return (
      entry.type === "manual" ||
      cat === "personal" ||
      cat === "pessoal" ||
      cat === "reflexao" ||
      cat === "estrategia" ||
      cat === "descoberta"
    );
  }
  return true;
}

function formatDiaryNow() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm} · ${hh}:${min}`;
}

function ensureDiaryBootstrapped(state) {
  if (!state || !state.hero) return false;
  const hero = state.hero;
  let dirty = false;

  if (!Array.isArray(hero.diaryEntries)) {
    hero.diaryEntries = [];
    dirty = true;
  }

  // Migração única do diário legado (localStorage antigo)
  const oldDiary = localStorage.getItem("sanctuary_diary");
  if (oldDiary && oldDiary.trim().length > 0) {
    hero.diaryEntries.unshift({
      id: "legacy_" + Date.now(),
      title: "Folha Solta do Passado",
      text: oldDiary.trim(),
      category: "personal",
      type: "manual",
      date: "Relato do Passado",
      floor: 1,
      level: 1,
      pinned: false,
      source: "manual",
    });
    localStorage.removeItem("sanctuary_diary");
    dirty = true;
  }

  // Limpeza automática de entradas presas no bug antigo de "Desenhando pensamentos..."
  hero.diaryEntries.forEach((entry) => {
    if (
      entry &&
      typeof entry.text === "string" &&
      entry.text.includes("Desenhando pensamentos em sangue e tinta")
    ) {
      entry.text =
        "Os selos do combate secaram em cinza e sangue sobre o pergaminho. Mesmo que as palavras daquela hora tenham se perdido na fumaça, a cicatriz permanece gravada em minha jornada.";
      entry.title = entry.title || "Crônica Recuperada do Combate";
      entry.category = entry.category || "combat";
      dirty = true;
    }
  });

  // Auto-bootstrap do Prólogo + Marco Retroativo para saves que ainda tinham 0 entradas
  if (hero.diaryEntries.length === 0) {
    const heroName = hero.name || "Nephalem";
    const heroClass = hero.class || "Exilado";
    const heroRace = hero.race || "Humano";
    const floor = Math.max(1, Number(hero.dungeonLevel) || 1);
    const level = Math.max(1, Number(hero.level) || 1);
    const totalKills = getDiaryTotalKills(hero);
    const biome = getDiaryBiomeName(floor);
    const nowStr = formatDiaryNow();

    hero.diaryEntries.push({
      id: "prologue_" + Date.now().toString(36),
      title: "Capítulo I — O Despertar nas Cinzas",
      text: `Eu, ${heroName}, ${heroRace} de linhagem ${heroClass}, abro este códice antes de cruzar os portões das Catacumbas Sombrias. O Eclipse engoliu o sol e os ecos da Primeira Chama já quase não alcançam a superfície. Se eu tombar nas profundezas do Santuário, que estas páginas sobrevivam como prova de que enfrentei a escuridão de olhos abertos.`,
      category: "milestone",
      type: "auto",
      date: "Prólogo",
      floor: 1,
      level: 1,
      pinned: true,
      source: "chronicle",
    });

    if (level > 1 || floor > 1 || totalKills > 0) {
      const alliesCount = Array.isArray(hero.companions) ? hero.companions.length : 0;
      const patronName = hero.pantheonPatron ? DIARY_PATRON_NAMES[hero.pantheonPatron] : null;
      const alliesClause =
        alliesCount > 0
          ? ` Na Guilda dos Renegados, ${alliesCount} aliado(s) já respondem ao meu estandarte.`
          : "";
      const patronClause = patronName
        ? ` No Panteão, meu juramento permanece selado sob o olhar de ${patronName}.`
        : "";

      hero.diaryEntries.push({
        id: "retro_" + (Date.now() + 1).toString(36),
        title: `Estado da Campanha — ${biome}`,
        text: `Retomo a pena no Andar ${floor} (${biome}), agora no Nível ${level}, após ${totalKills} abates registrados no Bestiário.${alliesClause}${patronClause} Cada passo adiante exige aço mais firme e mente mais fria.`,
        category: "milestone",
        type: "auto",
        date: nowStr,
        floor,
        level,
        pinned: false,
        source: "chronicle",
      });
    }
    dirty = true;
  }

  if (dirty) {
    persistLoreState(state.appState, state.hero);
  }
  return dirty;
}

function renderDiaryHeroProfile(hero) {
  const profileEl = document.getElementById("diary-hero-profile");
  if (!profileEl) return;

  if (!hero) {
    profileEl.innerHTML = `
      <div class="diary-empty-state" style="padding:20px 12px;">
        Nenhum aventureiro ativo encontrado no save.
      </div>`;
    return;
  }

  const floor = Math.max(1, Number(hero.dungeonLevel) || 1);
  const level = Math.max(1, Number(hero.level) || 1);
  const totalKills = getDiaryTotalKills(hero);
  const biome = getDiaryBiomeName(floor);
  const activeTitle =
    hero.equippedTitle || hero.activeTitle || hero.title || "Portador das Cinzas";
  const patronName = hero.pantheonPatron ? DIARY_PATRON_NAMES[hero.pantheonPatron] : null;
  const subMeta = [hero.race || "Nephalem", hero.class || "Exilado", biome]
    .filter(Boolean)
    .join(" · ");

  profileEl.innerHTML = `
    <div class="diary-hero-head">
      <div class="diary-hero-crest">
        <span class="diary-svg-icon" style="--d-icon:url('/assets/images/icons/scroll.svg');"></span>
      </div>
      <div>
        <h3 class="diary-hero-name">${escapeDiaryHtml(hero.name || "Herói Sem Nome")}</h3>
        <div class="diary-hero-meta">${escapeDiaryHtml(subMeta)}</div>
        <span class="diary-hero-title-tag">${escapeDiaryHtml(activeTitle)}</span>
      </div>
    </div>
    <div class="diary-stats-grid">
      <div class="diary-stat-box">
        <strong>${level}</strong>
        <span>Nível</span>
      </div>
      <div class="diary-stat-box">
        <strong>${floor}</strong>
        <span>Andar</span>
      </div>
      <div class="diary-stat-box">
        <strong>${totalKills}</strong>
        <span>Abates</span>
      </div>
    </div>
    ${
      patronName
        ? `<div class="diary-hero-meta" style="margin-top:10px;text-align:center;color:#d8b4fe;">Patrono: <strong style="color:#f3e8ff;">${escapeDiaryHtml(patronName)}</strong></div>`
        : ""
    }
  `;
}

function updateDiaryFilterUI(entries) {
  const counts = {
    all: entries.length,
    milestone: entries.filter((e) => matchesDiaryFilter(e, "milestone")).length,
    combat: entries.filter((e) => matchesDiaryFilter(e, "combat")).length,
    personal: entries.filter((e) => matchesDiaryFilter(e, "personal")).length,
    pinned: entries.filter((e) => matchesDiaryFilter(e, "pinned")).length,
  };

  document.querySelectorAll("#diary-filter-tabs .diary-filter-btn").forEach((btn) => {
    const f = btn.dataset.filter;
    btn.classList.toggle("active", f === currentDiaryFilter);
    const baseLabel = btn.dataset.label || btn.textContent;
    if (f && typeof counts[f] === "number") {
      btn.textContent = `${baseLabel} (${counts[f]})`;
    }
  });

  document.querySelectorAll("#diary-mood-pills .diary-mood-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mood === currentDiaryMood);
  });
}

function renderDiaryFeed() {
  const feed = document.getElementById("diary-feed");
  if (!feed) return;

  const state = loadGameState();
  const hero = state ? state.hero : null;
  renderDiaryHeroProfile(hero);

  if (!hero) {
    feed.innerHTML = `
      <div class="diary-empty-state">
        Nenhum personagem carregado. Inicie ou carregue sua jornada no Santuário para abrir este códice.
      </div>`;
    return;
  }

  ensureDiaryBootstrapped(state);
  const allEntries = Array.isArray(hero.diaryEntries) ? hero.diaryEntries : [];
  updateDiaryFilterUI(allEntries);

  const q = currentDiarySearch.trim().toLowerCase();
  const filtered = allEntries
    .map((entry, idx) => ({ entry, idx }))
    .filter(({ entry }) => {
      if (!matchesDiaryFilter(entry, currentDiaryFilter)) return false;
      if (!q) return true;
      const catMeta = DIARY_CATEGORY_META[normalizeDiaryCategory(entry)] || DIARY_CATEGORY_META.personal;
      const hay = `${entry.title || ""} ${entry.text || ""} ${entry.date || ""} ${catMeta.label}`.toLowerCase();
      return hay.includes(q);
    });

  // Pinned first, then newest to oldest
  filtered.sort((a, b) => {
    const pinDiff = (b.entry.pinned ? 1 : 0) - (a.entry.pinned ? 1 : 0);
    if (pinDiff !== 0) return pinDiff;
    return b.idx - a.idx;
  });

  if (filtered.length === 0) {
    feed.innerHTML = `
      <div class="diary-empty-state">
        Nenhuma crônica encontrada para este filtro. Ajuste a busca ou sele uma nova anotação na escrivaninha.
      </div>`;
    return;
  }

  feed.innerHTML = filtered
    .map(({ entry }) => {
      const catKey = normalizeDiaryCategory(entry);
      const meta = DIARY_CATEGORY_META[catKey] || DIARY_CATEGORY_META.personal;
      const isPinned = Boolean(entry.pinned);
      const canDelete = entry.type === "manual" || entry.deletable === true;
      const entryIdSafe = escapeDiaryHtml(entry.id || "");
      const titleText =
        entry.title && entry.title.trim().length > 0 ? entry.title.trim() : meta.label;
      const metaPieces = [entry.date || "Sem data"];
      if (entry.floor) metaPieces.push(`Andar ${entry.floor}`);
      if (entry.level) metaPieces.push(`Nv. ${entry.level}`);
      const sourceBadge =
        entry.source === "ollama"
          ? `<span class="diary-cat-pill" style="--entry-accent:#c084fc;">Ollama</span>`
          : "";

      // Strip legacy inline HTML tags from old auto-entries safely while rendering clean prose
      const cleanBody = String(entry.text || "")
        .replace(/<[^>]+>/g, "")
        .trim();

      return `
        <article class="diary-entry-card${isPinned ? " is-pinned" : ""}" style="--entry-accent:${meta.accent};">
          <div class="diary-entry-top">
            <div class="diary-entry-title-wrap">
              <div class="diary-entry-badges">
                <span class="diary-cat-pill">${escapeDiaryHtml(meta.label)}</span>
                ${sourceBadge}
                <span class="diary-entry-date-meta">${escapeDiaryHtml(metaPieces.join(" · "))}</span>
              </div>
              <h4 class="diary-entry-title">${escapeDiaryHtml(titleText)}</h4>
            </div>
            <div class="diary-entry-tools">
              <button
                type="button"
                class="diary-tool-btn${isPinned ? " is-active" : ""}"
                onclick="toggleDiaryPin('${entryIdSafe}')"
                title="${isPinned ? "Desafixar crônica" : "Fixar nos favoritos"}"
              >${isPinned ? "★ Fixada" : "☆ Fixar"}</button>
              ${
                canDelete
                  ? `<button
                      type="button"
                      class="diary-tool-btn btn-del"
                      onclick="deleteDiaryEntry('${entryIdSafe}')"
                      title="Apagar anotação"
                    >✕</button>`
                  : ""
              }
            </div>
          </div>
          <p class="diary-entry-body">${escapeDiaryHtml(cleanBody)}</p>
        </article>
      `;
    })
    .join("");
}

function setDiaryMood(mood) {
  if (DIARY_CATEGORY_META[mood]) {
    currentDiaryMood = mood;
    document.querySelectorAll("#diary-mood-pills .diary-mood-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mood === currentDiaryMood);
    });
  }
}

function setDiaryFilter(filter) {
  currentDiaryFilter = filter || "all";
  renderDiaryFeed();
}

function setDiarySearch(query) {
  currentDiarySearch = String(query || "");
  renderDiaryFeed();
}

function toggleDiaryPin(entryId) {
  const state = loadGameState();
  if (!state || !state.hero || !Array.isArray(state.hero.diaryEntries)) return;
  const entry = state.hero.diaryEntries.find((e) => e.id === entryId);
  if (!entry) return;
  entry.pinned = !entry.pinned;
  persistLoreState(state.appState, state.hero);
  renderDiaryFeed();
}

function deleteDiaryEntry(entryId) {
  const state = loadGameState();
  if (!state || !state.hero || !Array.isArray(state.hero.diaryEntries)) return;
  const idx = state.hero.diaryEntries.findIndex((e) => e.id === entryId);
  if (idx === -1) return;
  const target = state.hero.diaryEntries[idx];
  if (target.type !== "manual" && target.deletable !== true) return;
  state.hero.diaryEntries.splice(idx, 1);
  persistLoreState(state.appState, state.hero);
  renderDiaryFeed();
  if (window.AudioEngine) window.AudioEngine.play("paper_tear");
  showLoreActivation("Anotação removida do Diário de Campanha.");
}

window.addManualDiaryEntry = function () {
  const titleInput = document.getElementById("diary-title-input");
  const bodyInput = document.getElementById("adventure-diary-input");
  const text = bodyInput ? bodyInput.value.trim() : "";
  if (!text) {
    showLoreActivation("Escreva seu relato antes de selar a página.");
    return;
  }

  const state = loadGameState();
  if (!state || !state.hero) {
    showLoreActivation("Nenhum personagem ativo carregado no save.");
    return;
  }

  const hero = state.hero;
  if (!Array.isArray(hero.diaryEntries)) hero.diaryEntries = [];

  const meta = DIARY_CATEGORY_META[currentDiaryMood] || DIARY_CATEGORY_META.personal;
  const customTitle = titleInput ? titleInput.value.trim() : "";
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  hero.diaryEntries.push({
    id,
    title: customTitle || `${meta.label} — ${getDiaryBiomeName(hero.dungeonLevel)}`,
    text,
    category: currentDiaryMood,
    type: "manual",
    date: formatDiaryNow(),
    floor: Math.max(1, Number(hero.dungeonLevel) || 1),
    level: Math.max(1, Number(hero.level) || 1),
    pinned: false,
    source: "manual",
    deletable: true,
  });

  persistLoreState(state.appState, hero);

  if (titleInput) titleInput.value = "";
  if (bodyInput) bodyInput.value = "";
  if (currentDiaryFilter !== "all" && currentDiaryFilter !== "personal") {
    currentDiaryFilter = "all";
  }
  renderDiaryFeed();
  if (window.AudioEngine) window.AudioEngine.play("writing");
  showLoreActivation("Crônica selada no Diário de Campanha.");
};

async function generateOllamaReflection() {
  if (isDiaryReflecting) return;
  const state = loadGameState();
  if (!state || !state.hero) {
    showLoreActivation("Nenhum personagem ativo encontrado para gerar reflexão.");
    return;
  }

  const btn = document.getElementById("diary-btn-reflect");
  const originalLabel = btn ? btn.textContent : "";
  isDiaryReflecting = true;
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Consultando o Escriba (Ollama)...";
  }

  try {
    const hero = state.hero;
    const floor = Math.max(1, Number(hero.dungeonLevel) || 1);
    const biome = getDiaryBiomeName(floor);
    const totalKills = getDiaryTotalKills(hero);
    const companionsCount = Array.isArray(hero.companions) ? hero.companions.length : 0;
    const patronName = hero.pantheonPatron ? DIARY_PATRON_NAMES[hero.pantheonPatron] : "";

    const res = await fetchDynamicDiaryEntry({
      eventType: "journey_reflection",
      heroName: hero.name || "Nephalem",
      heroClass: hero.class || "Exilado",
      level: hero.level || 1,
      dungeonLevel: floor,
      totalKills,
      companionsCount,
      patronName,
    });

    const text = typeof res === "string" ? res : res && res.text ? res.text : "";
    const source = res && res.source ? res.source : "offline";

    if (text) {
      if (!Array.isArray(hero.diaryEntries)) hero.diaryEntries = [];
      hero.diaryEntries.push({
        id: "refl_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        title: `Reflexão à Luz de Velas — ${biome}`,
        text,
        category: currentDiaryMood || "reflexao",
        type: "auto",
        date: formatDiaryNow(),
        floor,
        level: Math.max(1, Number(hero.level) || 1),
        pinned: false,
        source,
        deletable: true,
      });

      await persistLoreState(state.appState, hero);
      if (currentDiaryFilter !== "all") currentDiaryFilter = "all";
      renderDiaryFeed();
      if (window.AudioEngine) window.AudioEngine.play("memory_seal");
      showLoreActivation(
        source === "ollama"
          ? "Reflexão escrita pelo Ollama e selada no Diário."
          : "Ollama offline — crônica escrita pelo Escriba do Santuário.",
      );
    }
  } catch (err) {
    console.warn("[Sanctuary] Erro ao gerar reflexão do Diário:", err);
    showLoreActivation("Não foi possível consultar o Escriba agora.");
  } finally {
    isDiaryReflecting = false;
    if (btn) {
      btn.disabled = false;
      btn.textContent = originalLabel || "Escrever Reflexão (Ollama)";
    }
  }
}

// ==========================================================
//  FOG OF WAR DINÂMICO
// ==========================================================
const mapViewport = document.getElementById("map-container");
const fogOfWar = document.querySelector(".fog-of-war");
if (mapViewport && fogOfWar) {
  mapViewport.addEventListener("mousemove", (e) => {
    const rect = mapViewport.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    fogOfWar.style.background = `radial-gradient(circle at ${x}% ${y}%, transparent 12%, rgba(8,8,12,0.98) 55%)`;
  });
  mapViewport.addEventListener("mouseleave", () => {
    fogOfWar.style.background = `radial-gradient(circle at 50% 50%, transparent 18%, rgba(8,8,12,0.95) 70%)`;
  });
}

// ==========================================================
// SISTEMA DE ENCICLOPÉDIA DE MONSTROS (TOMO 3D GPU 60 FPS)
// ==========================================================
function openRealBook(mobId = null) {
  renderBestiary();
  openTomeBook(mobId);
}

function closeRealBook() {
  closeTomeBook();
}

function turnRealPage(direction) {
  turnTomePage(direction);
}

function jumpToBookPage(target) {
  goToTomeSpread(target);
}

function handleBookClick() {
  // Interações agora são nativas no DOM 3D
}

function buildBookInterior() {
  const book = document.getElementById("real-book");
  const nav = document.getElementById("real-book-nav");
  if (!book) return;

  const saveInfo = loadGameBestiary();
  const savedKills = saveInfo.bestiary || {};

  let html = "";
  let pageIndex = 0;

  // PÁGINA 0: Prefácio e Índice
  html += `
        <div class="page" id="book-page-0" style="--right-z: 100; --left-z: 1; --page-z: 20px;">
            <div class="page-front">
                <h2 class="enc-title">Prefácio</h2>
                <p class="enc-text" style="font-style: italic;">"Muitos pereceram tentando documentar os horrores deste Santuário. O que você tem em mãos não é um livro de contos, mas um testamento de sobrevivência."</p>
                <div style="margin-top: 40px; text-align: center; opacity: 0.5;">
                    <img src="assets/images/skull_icon.webp" onerror="this.style.display='none'" style="width: 80px; filter: grayscale(1) invert(1);" />
                </div>
                <div style="position:absolute; bottom:20px; right:30px; font-family:'Georgia', serif; font-size:1rem; color:#8a7a63; opacity:0.8;">I</div>
            </div>
            <div class="page-back">
                <h2 class="enc-title">Índice Geral</h2>
                <ul class="enc-list index-list">
    `;

  const mobs = LORE_DB.bestiary || [];
  mobs.forEach((mob, idx) => {
    const targetPage = 1 + idx * 3;
    const displayPageNum = targetPage * 2 - 1;
    html += `<li onclick="jumpToBookPage(${targetPage})" style="color: #c9bfa7; font-family: 'UnifrakturCook', cursive; font-size: 1.5rem; border-bottom: 1px dashed rgba(158, 27, 27, 0.3); padding: 5px 0; cursor: pointer; list-style-type: none;">${mob.name} <span style="float:right; font-family:'Georgia', serif; font-size:0.9rem; color:#8a7a63;">Pág ${displayPageNum}</span></li>`;
  });
  html += `
                </ul>
                <div style="position:absolute; bottom:20px; left:30px; font-family:'Georgia', serif; font-size:1rem; color:#8a7a63; opacity:0.8;">II</div>
            </div>
        </div>
    `;
  pageIndex++;

  // Páginas dos Monstros
  mobs.forEach((mob, idx) => {
    const kills =
      getSavedKillCount(savedKills, mob) !== null
        ? getSavedKillCount(savedKills, mob)
        : mob.abates;
    const hasAnat = kills >= mob.anatomia.req;
    const hasFraq = kills >= mob.fraqueza.req;

    const imgHtml = `
            <div class="enc-img" style="display: none; position: relative; border-bottom: 2px solid rgba(59, 23, 11, 0.4); border-top: 2px solid rgba(59, 23, 11, 0.4); margin-bottom: 15px;">
                <img src="bestiary/${mob.id}.webp" onload="this.parentElement.style.display='block'" onerror="this.parentElement.style.display='none'" style="width:100%; height:100%; object-fit:cover;" />
            </div>
        `;

    // Página 1 Física
    let zDepth = (100 - pageIndex) * 0.2;
    let rightZ1 = 100 - pageIndex;
    let leftZ1 = pageIndex + 1;
    html += `
            <div class="page" id="book-page-${pageIndex}" style="--right-z: ${rightZ1}; --left-z: ${leftZ1}; --page-z: ${zDepth}px;">
                <div class="page-front">
                    <h2 class="enc-title">${mob.name}</h2>
                    ${imgHtml}
                    <div style="text-align: center; margin-bottom: 20px;">
                        <span style="font-family: 'Georgia', serif; font-size: 0.85rem; color: #591616; border: 1px solid #591616; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; font-weight: bold;">Espécie: ${mob.category}</span>
                    </div>
                    <h3 class="enc-subtitle" style="margin-top: 0;">Lendas Obscuras</h3>
                    <p class="enc-text drop-cap" id="dyn-lore-idx${idx}-myth"><span style="opacity:0.5; font-style:italic;">Decifrando textos antigos...</span></p>
                    <div style="position:absolute; bottom:20px; right:30px; font-family:'Georgia', serif; font-size:1rem; color:#8a7a63; opacity:0.8;">${pageIndex * 2 - 1}</div>
                </div>
                <div class="page-back">
                    <h3 class="enc-subtitle">Origens e Manifestação</h3>
                    <p class="enc-text drop-cap" id="dyn-lore-idx${idx}-origin"><span style="opacity:0.5; font-style:italic;">Decifrando textos antigos...</span></p>
                    <h3 class="enc-subtitle" style="margin-top:20px;">Boatos Populares</h3>
                    <p class="enc-text" id="dyn-lore-idx${idx}-lore"><span style="opacity:0.5; font-style:italic;">Decifrando textos antigos...</span></p>
                    <div style="position:absolute; bottom:20px; left:30px; font-family:'Georgia', serif; font-size:1rem; color:#8a7a63; opacity:0.8;">${pageIndex * 2}</div>
                </div>
            </div>
        `;
    pageIndex++;

    // Página 2 Física
    let zDepth2 = (100 - pageIndex) * 0.2;
    let rightZ2 = 100 - pageIndex;
    let leftZ2 = pageIndex + 1;
    html += `
            <div class="page" id="book-page-${pageIndex}" style="--right-z: ${rightZ2}; --left-z: ${leftZ2}; --page-z: ${zDepth2}px;">
                <div class="page-front">
                    <h3 class="enc-subtitle">Ecologia e Hábitos</h3>
                    <p class="enc-text drop-cap" id="dyn-lore-idx${idx}-ecology"><span style="opacity:0.5; font-style:italic;">Decifrando textos antigos...</span></p>
                    <div style="margin-top: 30px; border-top: 1px solid rgba(0,0,0,0.2); padding-top: 15px;">
                        <p class="enc-text"><strong>Bioma Nativo:</strong> ${mob.biome}</p>
                        <p class="enc-text"><strong>Abates Confirmados:</strong> ${kills}</p>
                    </div>
                    <div style="position:absolute; bottom:20px; right:30px; font-family:'Georgia', serif; font-size:1rem; color:#8a7a63; opacity:0.8;">${pageIndex * 2 - 1}</div>
                </div>
                <div class="page-back">
                    <h3 class="enc-subtitle">Registros de Combate</h3>
                    <ul class="enc-list" style="margin-bottom: 20px;">
                        <li><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style="vertical-align: middle;"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg> <b>Vitalidade Estimada:</b> ${mob.status.hp}</li>
                        <li><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style="vertical-align: middle;"><path d="M19.7 4.3c-.4-.4-1-.4-1.4 0L14 8.6c-.4.4-.4 1 0 1.4.4.4 1 .4 1.4 0l4.3-4.3c.4-.4.4-1 0-1.4zM4.3 19.7c.4.4 1 .4 1.4 0l4.3-4.3c.4-.4.4-1 0-1.4-.4-.4-1-.4-1.4 0L4.3 18.3c-.4.4-.4 1 0 1.4zM19.7 19.7c.4-.4 1-.4 1.4 0l-4.3-4.3c-.4-.4-.4-1 0-1.4-.4-.4-1-.4-1.4 0l4.3 4.3c.4.4.4 1 0 1.4zM4.3 4.3c-.4-.4-1-.4-1.4 0l4.3 4.3c.4.4.4 1 0 1.4.4.4 1 .4 1.4 0L4.3 5.7c-.4-.4-.4-1 0-1.4zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/></svg> <b>Força de Ataque:</b> ${mob.status.atk}</li>
                        <li><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style="vertical-align: middle;"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 2.18l7 3.12v4.7c0 4.67-3.13 8.89-7 10-3.87-1.11-7-5.33-7-10v-4.7l7-3.12z"/></svg> <b>Resistência Base:</b> ${mob.status.def}</li>
                    </ul>
                    <p class="enc-text">Anomalias táticas observadas:</p>
                    <ul class="enc-list" style="font-size:0.85rem; padding-bottom: 10px; border-bottom: 1px solid rgba(0,0,0,0.2);">
                        ${(mob.passivas || []).length > 0 ? mob.passivas.map((p) => `<li><b>${p.toUpperCase()}</b></li>`).join("") : "<li>Sem comportamentos anômalos registrados.</li>"}
                    </ul>
                    <div style="position:absolute; bottom:20px; left:30px; font-family:'Georgia', serif; font-size:1rem; color:#8a7a63; opacity:0.8;">${pageIndex * 2}</div>
                </div>
            </div>
        `;
    pageIndex++;

    // Página 3 Física
    let zDepth3 = (100 - pageIndex) * 0.2;
    let rightZ3 = 100 - pageIndex;
    let leftZ3 = pageIndex + 1;
    html += `
            <div class="page" id="book-page-${pageIndex}" style="--right-z: ${rightZ3}; --left-z: ${leftZ3}; --page-z: ${zDepth3}px;">
                <div class="page-front">
                    <h3 class="enc-subtitle">Estudo Anatômico</h3>
                    <div class="enc-text ${hasAnat ? "drop-cap" : "locked-data"}" id="dyn-lore-idx${idx}-anatomy">${hasAnat ? '<span style="opacity:0.5; font-style:italic;">Decifrando textos antigos...</span>' : `<i>Requer ${mob.anatomia.req} abates para descobrir.</i>`}</div>
                    
                    <h3 class="enc-subtitle" style="margin-top: 25px;">Análise de Fraqueza</h3>
                    <div class="enc-text ${hasFraq ? "drop-cap" : "locked-data"}" id="dyn-lore-idx${idx}-weakness">${hasFraq ? '<span style="opacity:0.5; font-style:italic;">Decifrando textos antigos...</span>' : `<i>Requer ${mob.fraqueza.req} abates para descobrir.</i>`}</div>
                </div>
                <div class="page-back">
                    <h2 class="enc-title" style="margin-top:80px; border:none;">Fim do Registro</h2>
                    <p class="enc-text" style="text-align:center; opacity:0.6;">- Escrito pelo Erudito Esquecido -</p>
                    <div style="position:absolute; bottom:20px; left:30px; font-family:'Georgia', serif; font-size:1rem; color:#8a7a63; opacity:0.8;">${pageIndex * 2}</div>
                </div>
            </div>
        `;
    pageIndex++;
  });

  const cover = book.innerHTML;
  book.innerHTML = cover + html;

  currentBookPage = 0;
  totalBookPages = pageIndex;

  if (nav) nav.style.display = "flex";
  checkAndLoadDynamicLore(0);
}

let loadedMobs = new Set();
async function checkAndLoadDynamicLore(pageIndex) {
  if (pageIndex === 0) return;

  const mobIndex = Math.floor((pageIndex - 1) / 3);
  const mobs = LORE_DB.bestiary || [];

  if (mobIndex >= 0 && mobIndex < mobs.length) {
    const mob = mobs[mobIndex];
    // Ensure duplicated mobs get unique caching per index so we don't break UI lookup
    if (loadedMobs.has(mobIndex)) return;

    loadedMobs.add(mobIndex); // Mark as requested

    const saveInfo = loadGameBestiary();
    const savedKills = saveInfo.bestiary || {};
    const kills =
      getSavedKillCount(savedKills, mob) !== null
        ? getSavedKillCount(savedKills, mob)
        : mob.abates;

    const hasAnat = kills >= mob.anatomia.req;
    const hasFraq = kills >= mob.fraqueza.req;

    const loreData = await fetchFullMobLore(mob, kills);

    // Helper para colocar a primeira letra num span pro html2canvas reconhecer
    const wrapDropCap = (text) => {
      if (!text) return "";
      const trimmed = text.trim();
      if (!trimmed) return "";
      const first = trimmed.charAt(0);
      const rest = trimmed.slice(1);
      let result = `<span class="drop-cap-letter">${first}</span>${rest}`;
      return result.replace(/\n\n/g, "</p><p class='enc-text'>");
    };

    // Update UI robustly with optional chaining to prevent crashes
    const loreEl = document.getElementById(`dyn-lore-idx${mobIndex}-lore`);
    if (loreEl) loreEl.innerHTML = wrapDropCap(loreData.lore);

    const mythEl = document.getElementById(`dyn-lore-idx${mobIndex}-myth`);
    if (mythEl) mythEl.innerHTML = wrapDropCap(loreData.myth);

    const originEl = document.getElementById(`dyn-lore-idx${mobIndex}-origin`);
    if (originEl) originEl.innerHTML = wrapDropCap(loreData.origin);

    const ecologyEl = document.getElementById(
      `dyn-lore-idx${mobIndex}-ecology`,
    );
    if (ecologyEl) ecologyEl.innerHTML = wrapDropCap(loreData.ecology);

    const survivorEl = document.getElementById(
      `dyn-lore-idx${mobIndex}-survivor`,
    );
    if (survivorEl)
      survivorEl.innerHTML = `<div class="enc-quote">${loreData.survivor}</div>`;

    const anatEl = document.getElementById(`dyn-lore-idx${mobIndex}-anatomy`);
    if (anatEl && hasAnat) anatEl.innerHTML = wrapDropCap(loreData.anatomy);

    const weakEl = document.getElementById(`dyn-lore-idx${mobIndex}-weakness`);
    if (weakEl && hasFraq) weakEl.innerHTML = wrapDropCap(loreData.weakness);

    // Atualizar as texturas no WebGL para que o texto gerado apareça no livro 3D
    const p1 = 1 + mobIndex * 3;
    const p2 = 2 + mobIndex * 3;
    const p3 = 3 + mobIndex * 3;
    if (typeof updatePageTexture === "function") {
      updatePageTexture(p1, `book-page-${p1}`);
      setTimeout(() => updatePageTexture(p2, `book-page-${p2}`), 250);
      setTimeout(() => updatePageTexture(p3, `book-page-${p3}`), 500);
    }
  }
}

// Legacy threeBook page turn replaced by bestiaryTome.js
// --- MASTERPIECE TIMELINE FEATURES ---
function setupConstellationFeatures() {
  const map = document.querySelector(".constellation-map");
  const minorConstellations = document.getElementById("minor-constellations");
  const clusters = document.querySelectorAll(".constellation-cluster");

  if (!map) return;

  // 1. Parallax
  map.addEventListener("mousemove", (e) => {
    const rect = map.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    // Move minor constellations slightly with the mouse
    if (minorConstellations) {
      minorConstellations.style.transform = `translate(${x * 20}px, ${y * 20}px)`;
    }

    // Move main clusters opposite to the mouse for depth
    clusters.forEach((cluster) => {
      cluster.style.transform = `translate(${x * -35}px, ${y * -35}px)`;
    });
  });

  map.addEventListener("mouseleave", () => {
    if (minorConstellations)
      minorConstellations.style.transform = `translate(0px, 0px)`;
    clusters.forEach((cluster) => {
      cluster.style.transform = `translate(0px, 0px)`;
    });
  });

  // 2. Click-to-Focus
  clusters.forEach((cluster) => {
    cluster.addEventListener("click", (e) => {
      e.stopPropagation(); // Prevent clicking map from clearing it immediately

      // Clear others
      clusters.forEach((c) => c.classList.remove("active-focus"));

      cluster.classList.add("active-focus");
      map.classList.add("overlay-active");
    });
  });

  // Dismiss focus
  map.addEventListener("click", () => {
    clusters.forEach((c) => c.classList.remove("active-focus"));
    map.classList.remove("overlay-active");
  });
}

document.addEventListener("DOMContentLoaded", setupConstellationFeatures);
setTimeout(setupConstellationFeatures, 500); // Fallback for dynamic load

// --- VITE ES6 MODULE GLOBAL BINDINGS ---
if (typeof closeLoreStoryOverlay === "function")
  window.closeLoreStoryOverlay = closeLoreStoryOverlay;
if (typeof addManualDiaryEntry === "function")
  window.addManualDiaryEntry = addManualDiaryEntry;
if (typeof claimUltimateLoreSecret === "function")
  window.claimUltimateLoreSecret = claimUltimateLoreSecret;
if (typeof closeMapPanel === "function") window.closeMapPanel = closeMapPanel;
window.atlasZoomBy = atlasZoomBy;
window.atlasResetView = atlasResetView;
window.toggleCartographerVision = toggleCartographerVision;
window.jumpToBestiaryFromAtlas = jumpToBestiaryFromAtlas;
if (typeof openTab === "function") window.openTab = openTab;

// Substitui o openTab do global.js temporariamente para despachar resize
const originalOpenTab = window.openTab;
window.openTab = function (tabName, elmnt) {
  if (typeof originalOpenTab === "function") {
    originalOpenTab(tabName, elmnt);
  } else {
    // Fallback básico
    const tabcontent = document.getElementsByClassName("tab-content");
    for (let i = 0; i < tabcontent.length; i++) {
      tabcontent[i].style.display = "none";
    }
    const tablinks = document.getElementsByClassName("tab-btn");
    for (let i = 0; i < tablinks.length; i++) {
      tablinks[i].classList.remove("active");
    }
    document.getElementById(tabName).style.display = "block";
    if (elmnt) elmnt.classList.add("active");
  }

  if (tabName === "bestiario") {
    setTimeout(() => window.dispatchEvent(new Event("resize")), 50);
  }
};

// --- VITE ES6 MODULE GLOBAL BINDINGS ---
if (typeof claimUltimateLoreSecret === "function")
  window.claimUltimateLoreSecret = claimUltimateLoreSecret;
if (typeof openTab === "function") window.openTab = openTab;
if (typeof closeLoreStoryOverlay === "function")
  window.closeLoreStoryOverlay = closeLoreStoryOverlay;

// --- DEEP DYNAMIC BINDINGS ---
if (typeof animateMemoryPages === "function")
  window.animateMemoryPages = animateMemoryPages;
if (typeof getMemoryFragmentDefinition === "function")
  window.getMemoryFragmentDefinition = getMemoryFragmentDefinition;
if (typeof handlePendingFragmentFromUrl === "function")
  window.handlePendingFragmentFromUrl = handlePendingFragmentFromUrl;
if (typeof renderMap === "function") window.renderMap = renderMap;
if (typeof setMemoryFilter === "function")
  window.setMemoryFilter = setMemoryFilter;
window.setMemoryChapter = setMemoryChapter;
window.openMemoryReaderById = openMemoryReaderById;
if (typeof closeMapPanel === "function") window.closeMapPanel = closeMapPanel;
window.atlasZoomBy = atlasZoomBy;
window.atlasResetView = atlasResetView;
window.toggleCartographerVision = toggleCartographerVision;
window.jumpToBestiaryFromAtlas = jumpToBestiaryFromAtlas;
if (typeof readMemoryFragment === "function")
  window.readMemoryFragment = readMemoryFragment;
if (typeof sealAllInventoryFragments === "function")
  window.sealAllInventoryFragments = sealAllInventoryFragments;
if (typeof refreshMemories === "function")
  window.refreshMemories = refreshMemories;
if (typeof updateMemorySearch === "function")
  window.updateMemorySearch = updateMemorySearch;
if (typeof closeLoreStoryOverlay === "function")
  window.closeLoreStoryOverlay = closeLoreStoryOverlay;
if (typeof typeWriter === "function") window.typeWriter = typeWriter;
if (typeof renderRelics === "function") window.renderRelics = renderRelics;
if (typeof renderBestiary === "function")
  window.renderBestiary = renderBestiary;
if (typeof getSavedKillCount === "function")
  window.getSavedKillCount = getSavedKillCount;
if (typeof getSaveInfoText === "function")
  window.getSaveInfoText = getSaveInfoText;
if (typeof getQueryParameter === "function")
  window.getQueryParameter = getQueryParameter;
if (typeof renderDiaryFeed === "function")
  window.renderDiaryFeed = renderDiaryFeed;
window.setDiaryMood = setDiaryMood;
window.setDiaryFilter = setDiaryFilter;
window.setDiarySearch = setDiarySearch;
window.toggleDiaryPin = toggleDiaryPin;
window.deleteDiaryEntry = deleteDiaryEntry;
window.generateOllamaReflection = generateOllamaReflection;
if (typeof renderMemories === "function")
  window.renderMemories = renderMemories;
if (typeof showLoreActivation === "function")
  window.showLoreActivation = showLoreActivation;
if (typeof playScratch === "function") window.playScratch = playScratch;
if (typeof showLoreStoryReveal === "function")
  window.showLoreStoryReveal = showLoreStoryReveal;
if (typeof openTab === "function") window.openTab = openTab;
if (typeof loadGameState === "function") window.loadGameState = loadGameState;
if (typeof loadGameBestiary === "function")
  window.loadGameBestiary = loadGameBestiary;
if (typeof refreshGameBestiary === "function")
  window.refreshGameBestiary = refreshGameBestiary;

if (typeof openRealBook === "function") window.openRealBook = openRealBook;
if (typeof closeRealBook === "function") window.closeRealBook = closeRealBook;
if (typeof turnRealPage === "function") window.turnRealPage = turnRealPage;
if (typeof jumpToBookPage === "function")
  window.jumpToBookPage = jumpToBookPage;
if (typeof handleBookClick === "function")
  window.handleBookClick = handleBookClick;

// ===================== ALT+ENTER FULLSCREEN TOGGLE =====================
let isFs = true;
window.addEventListener("keydown", async (e) => {
  if (e.altKey && e.key === "Enter") {
    e.preventDefault();
    isFs = !isFs;
    try {
      const { invoke } = window.__TAURI__.core;
      await invoke("set_fullscreen", { state: isFs });
    } catch (err) {
      console.warn("Erro ao mudar tela cheia:", err);
    }
  }
});

// Dispara inicialização apenas após TODAS as variáveis let/const e bindings window.* existirem
const startLoreAndAudio = () => {
  initLorePage();
  if (window.AudioEngine && typeof window.AudioEngine.mountHudControl === "function") {
    window.AudioEngine.mountHudControl("#hud-audio-slot");
  }
  if (window.MusicManager && typeof window.MusicManager.syncContext === "function") {
    window.MusicManager.syncContext({ page: "lore" });
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startLoreAndAudio, { once: true });
} else {
  startLoreAndAudio();
}