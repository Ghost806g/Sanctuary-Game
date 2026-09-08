/* ====================================================================================
   BRAINSTORMING DE SISTEMAS - DARK FANTASY RPG
   Pasta: TestesXideias
   ==================================================================================== 
   Aqui estão 3 ideias de sistemas pesados e imersivos para quebrar o bloqueio criativo.
   Analise os conceitos abaixo. O que você gostar mais, nós transformamos em realidade!
*/

// ====================================================================================
// IDEIA 1: CORRUPÇÃO DE EQUIPAMENTOS (Risco vs Recompensa)
// ====================================================================================
/*
  Conceito: O jogador pode usar um material raro (ex: "Sangue de Zodd") para "Corromper" 
  um item normal. O item ganha atributos absurdos, mas recebe uma maldição pesada.
*/
const SistemaCorrupcao = {
  corromperItem: function(item) {
    const maldicoes = [
      { id: "vampirismo_reverso", nome: "Sede Amaldiçoada", desc: "Você perde 1% de HP a cada turno, mas ganha +50% de Dano Físico." },
      { id: "fragilidade_magica", nome: "Mente Despedaçada", desc: "Resistência Mágica zera, mas seus feitiços não custam Mana." },
      { id: "peso_da_morte", nome: "Armadura de Chumbo", desc: "Sua evasão é anulada, mas seu Dano de Impacto (Postura) dobra." }
    ];
    
    let maldicaoSorteada = maldicoes[Math.floor(Math.random() * maldicoes.length)];
    
    item.isCorrupted = true;
    item.damage *= 1.5; // +50% Status
    item.defense *= 1.5;
    item.curse = maldicaoSorteada;
    
    // Na tela, o item ficaria com um brilho vermelho escuro (Dark Red) e o texto da maldição.
    return item;
  }
};


// ====================================================================================
// IDEIA 2: CONTRATOS DE SANGUE (Bounties Mutantes)
// ====================================================================================
/*
  Conceito: Ao invés de apenas farmar andares, o Cartógrafo (ou um novo NPC "Caçador") 
  vende Contratos de monstros específicos que sofreram mutação.
  Eles dropam as peças dos Bosses (que você estava olhando no database.js).
*/
const SistemaContratos = {
  gerarContrato: function(bossOriginal) {
    const mutacoes = [
      { prefixo: "Ígneo", buff: "Ganha +200% de dano de fogo e explode ao morrer." },
      { prefixo: "Espectral", buff: "Imune a Dano Físico, fraco contra Magia." },
      { prefixo: "Frenético", buff: "Ataca duas vezes por turno, mas tem -50% de HP." }
    ];
    
    let mutacao = mutacoes[Math.floor(Math.random() * mutacoes.length)];
    
    return {
      nome: `${mutacao.prefixo} ${bossOriginal.name}`,
      dificuldade: "Extrema",
      recompensaGarantida: `Peça do Set: ${bossOriginal.setName}`,
      efeitoEspecial: mutacao.buff
    };
  }
};


// ====================================================================================
// IDEIA 3: CÂMARA DE CAPTURA & TORTURA (Extração de Lore/Recursos)
// ====================================================================================
/*
  Conceito: No combate, se você quebrar a Postura do inimigo (Stagger) e o HP dele
  estiver abaixo de 10%, aparece um botão "CAPTURAR" em vez de matar.
  O monstro vai para a Prisão no seu Refúgio. Você pode extrair materiais dele aos poucos.
*/
const SistemaCaptura = {
  extrairRecursos: function(monstroCapturado) {
    // A cada hora real, você pode torturar/extrair materiais do monstro preso.
    // Ex: "Troll de Podridão" rende "Esporos Tóxicos".
    // Se extrair demais, o monstro morre e vira Poeira de Alma.
    
    monstroCapturado.vitalidade -= 25; 
    let loot = GeradorLootBaseadoNoTipo(monstroCapturado.tipo);
    
    if (monstroCapturado.vitalidade <= 0) {
       console.log(`${monstroCapturado.name} não resistiu ao interrogatório...`);
       monstroCapturado.status = "Morto";
    }
    
    return loot;
  }
};
