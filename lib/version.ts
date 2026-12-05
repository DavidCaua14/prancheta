/** Versão embutida no bundle no momento do build (ver next.config.ts). */
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? "dev";

/**
 * Notas da versão atual. Atualize a cada deploy: o texto aparece no aviso
 * de atualização obrigatória que os jogadores veem.
 */
export const RELEASE_NOTES: string[] = [
  "Novo: cartas Mito na Loja! Força de Fenômeno, já no nível máximo, em pacotes a partir de R$ 2,90",
  "Nova Loja: só visual! Cor do nome, selos, molduras de escudo e estilos de carta. O jogo continua 100% grátis e justo",
  "Novo: Primeiros passos no Início — 6 tarefas com moedas e um Pacote de Recompensa no fim",
  "Novo: convide amigos para o jogo! Quando ele jogar 3 partidas, vocês dois ganham 2 Pacotes de Recompensa (Amigos → Convidar)",
  "Novo: edite nome, sigla, escudo e uniforme do seu clube em Meu clube (custa moedas)",
  "Cartão da partida: o selo de EMPATE agora fica legível",
  "Partidas no estilo dos managers clássicos: só a narração lance a lance, sem o campinho, e bem mais leves no celular",
  "Correção: o clássico da rodada não cai mais sempre no seu jogo; técnico contra técnico tem prioridade",
  "Medalhas novas nas conquistas: bronze, prata e ouro, cada uma com seu desenho, e ícone novo das conquistas no Início",
  "Novo: Pacotes de Recompensa! Ganhe jogando e abra: moedas ou as cartas exclusivas Ídolo e Fenômeno, já no nível máximo",
  "Você ganhou 3 pacotes para estrear. Complete a coleção de 12 exclusivas no Meu clube",
  "Telas com problema agora avisam a equipe sozinhas, para corrigirmos mais rápido",
  "Novo: amigos! Convide técnicos pelo nome do time e dispute o ranking só entre amigos",
  "Novo: compartilhe o resultado da partida com um cartão do placar, gols e craque do jogo",
  "Novo: clássico da rodada, com pontos em dobro no ranking e +100 moedas para quem vencer",
  "Novo: 20 conquistas com prêmios em moedas",
  "Novo: barrinha de condição física na escalação; quem joga muitas rodadas seguidas rende um pouco menos (ligas novas)",
  "Novo: coleção de medalhas das suas conquistas no Meu clube",
  "Novo: baú diário com sequência (o 7º dia vale 300 moedas) e 3 missões por dia",
  "Novo: ao voltar, veja o que aconteceu enquanto você estava fora: jogos, tabela, leilão e moedas",
  "Treino no celular mostra estatísticas e o seu time antes do apito; telas com erro mostram aviso em vez de ficar em branco",
  "Botão de voltar no Elenco e no Meu clube (e o voltar do celular agora volta para o Início)",
  "Presente: 5.000 moedas para todos os técnicos, para um lance forte no leilão",
  "Copas abrem 2× mais rápido, com a chave e os placares de uma vez",
  "Leilão abre mais rápido, com lotes e lances juntos, e gasta menos bateria",
  "Tela da liga abre quase 2× mais rápido e não engasga durante os jogos ao vivo",
  "Tela de eventos até 3× mais rápida",
  "Correções para muitos jogadores ao mesmo tempo: vagas na liga e inscrições nas copas",
  "Ranking pontua mais rápido quando vários técnicos abrem o jogo juntos",
];

export type VersionPayload = {
  version: string;
  notes: string[];
};
