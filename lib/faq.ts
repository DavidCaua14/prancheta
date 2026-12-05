/** Perguntas frequentes: a página inicial mostra as `home`; /duvidas mostra todas, por assunto. */
export type FaqItem = { q: string; a: string; home?: boolean };
export type FaqGroup = { title: string; items: FaqItem[] };

export const FAQ_GROUPS: FaqGroup[] = [
  {
    title: "Começando",
    items: [
      { home: true, q: "É parecido com o Brasfoot?", a: "A ideia é a mesma: você é o técnico, monta o time e a partida é simulada lance a lance. A diferença é que aqui é tudo online, os adversários são outros técnicos de verdade e você pode acompanhar os jogos ao vivo e mexer no time durante a partida." },
      { home: true, q: "Preciso pagar para jogar?", a: "Não. Você cria o clube, monta o elenco na peneira e joga ligas, copas e amistosos sem gastar nada. As moedas vêm dos prêmios de liga e copa, das missões, do baú diário e da renda do estádio — elas não são vendidas. A Loja vende só itens visuais, que não dão vantagem." },
      { home: true, q: "Roda no meu celular?", a: "Roda. O Prancheta foi feito para ser leve: abre no navegador, sem instalar nada, e gasta pouca internet." },
      { q: "Como entro no jogo?", a: "Pela conta Google, em Entrar. Cada conta tem um único clube. Depois de criar o clube, você escolhe o elenco inicial na peneira e já entra na Liga da Várzea." },
      { q: "O que são os Primeiros passos?", a: "Uma lista de 6 tarefas no Início que apresenta o jogo: escalar, treinar, jogar a 1ª partida, dar um lance, abrir um pacote e adicionar um amigo. Cada tarefa dá moedas e, com todas feitas, você ganha um Pacote de Recompensa." },
    ],
  },
  {
    title: "Partidas, ligas e copas",
    items: [
      { home: true, q: "E se eu não estiver online na hora do jogo?", a: "O jogo acontece do mesmo jeito. Seu time entra com a última escalação e tática salvas. Depois dá para rever a narração da partida inteira." },
      { q: "Como funciona a liga?", a: "As rodadas acontecem de 2 em 2 horas. Os melhores sobem de divisão — da Várzea até a Liga das Lendas — e os últimos caem. No fim da temporada o clube recebe prêmio em moedas e as cartas ganham experiência." },
      { q: "Dá para mexer no time durante o jogo?", a: "Dá. Mude a postura, a tática e faça até 5 substituições. A mudança vale alguns minutos de jogo depois, para chegar igual a todos os aparelhos." },
      { q: "O que é o clássico da rodada?", a: "Um jogo da rodada escolhido como clássico (de preferência técnico contra técnico). Ele vale pontos em dobro no ranking e +100 moedas para quem vencer." },
      { home: true, q: "Posso jogar contra meus amigos?", a: "Pode! Marque um amistoso, escolha o horário e mande o link. A partida é ao vivo, com os times e as táticas de cada um. Amistoso não vale moedas nem pontos no ranking: é só pela resenha." },
    ],
  },
  {
    title: "Cartas, leilão e pacotes",
    items: [
      { home: true, q: "Como as cartas evoluem?", a: "Cada jogo da liga dá experiência às cartas (mais para quem joga, faz gol e vence), que entra no fim da temporada. Cada carta tem o seu potencial — o nível e o overall máximos dela." },
      { home: true, q: "Como funciona o leilão?", a: "A cada 2 horas abrem novos lotes de cartas. Todo mundo pode dar lances com as moedas do clube; cada lance novo dá mais 10 minutos para alguém cobrir. Quem tiver o maior lance no fim leva a carta." },
      { q: "O que são os Pacotes de Recompensa?", a: "Pacotes que você ganha jogando: fim de temporada, copas, baú diário, eventos, conquistas e convites. Cada pacote dá moedas ou, com sorte, uma carta exclusiva Ídolo ou Fenômeno, que já vem no nível máximo. Pacotes não se compram." },
      { q: "O que tem na Loja?", a: "Só visual: Fichas para comprar cor do nome, selo e moldura do escudo, e pacotes com estilos de carta (bronze, prata, ouro, holográfico e galáctico) para aplicar em qualquer carta do seu elenco. Nada muda a força do time. O pagamento é pelo Mercado Pago (Pix ou cartão), e cada pacote mostra o conteúdo antes da compra." },
      { q: "Moedas, cartas e pacotes valem dinheiro?", a: "Não. São itens do jogo, sem valor fora dele, e não podem ser trocados por dinheiro nem transferidos entre contas. Compras na Loja podem ser reembolsadas em até 7 dias, se as Fichas ainda não tiverem sido usadas — é só falar com o suporte." },
    ],
  },
  {
    title: "Clube, ranking e amigos",
    items: [
      { home: true, q: "Como funciona o ranking?", a: "Só técnicos de verdade disputam. Vitórias, empates e goleadas na liga pontuam logo depois do apito final, assim como as fases vencidas nas copas; título e acesso dão bônus. Tem o ranking geral, o da semana e o só entre amigos." },
      { home: true, q: "Como meu clube ganha moedas?", a: "Com prêmios de fim de temporada e de copa, missões do dia e dos eventos semanais, baú diário, conquistas e a renda dos jogos em casa (estádio, lanchonete e loja oficial)." },
      { q: "Posso trocar o nome, a sigla, o escudo ou o uniforme?", a: "Pode, em Meu clube → Editar clube. Cada mudança custa moedas: uniforme 300, escudo 500, sigla 1.000 e nome 2.000." },
      { q: "Como convido um amigo?", a: "Em Amigos → Convidar, copie ou compartilhe seu link. Quando o amigo criar o clube por ele e jogar 3 partidas, vocês dois ganham 2 Pacotes de Recompensa — e já entram como amigos." },
    ],
  },
  {
    title: "Conta e suporte",
    items: [
      { q: "Como saio da conta?", a: "Em Meu clube, no fim da página, toque em Sair da conta." },
      { q: "Quero excluir minha conta e meus dados.", a: "Mande um e-mail para o suporte a partir do mesmo e-mail da sua conta Google, pedindo a exclusão. Apagamos a conta, o clube e os dados ligados a ele." },
      { q: "Encontrei um erro. O que faço?", a: "Mande um e-mail para o suporte com o nome do seu clube, o que aconteceu e, se puder, um print da tela. Erros que travam a tela também chegam para nós automaticamente." },
    ],
  },
];

export const HOME_FAQ: FaqItem[] = FAQ_GROUPS.flatMap((g) => g.items.filter((i) => i.home));
