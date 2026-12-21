// =====================================================================
// DESAFIO DO REINO DE GARRAS: perguntas e configuração
// (página desafio-reino-de-garras.html)
//
// LIGAR OU DESLIGAR O QUIZ
//   true  = o Desafio aparece no site
//   false = o Desafio some do site (as perguntas continuam guardadas aqui)
// Depois de mudar, salve e aperte Ctrl+F5.
// =====================================================================
const QUIZ_ATIVO = true;

// Quantas perguntas o modo Rápido sorteia. O modo Completo usa todas.
const QUIZ_RAPIDO = 10;

// MOSTRAR A MECÂNICA DO JOGO
//   false = só entram as perguntas sem números de regra (dados, custos e
//           porcentagens). É o modo "contar sem contar", até o lançamento.
//   true  = entram também as perguntas marcadas com  mecanica: true
const QUIZ_MOSTRAR_MECANICA = false;


// ---------------------------------------------------------------------
// REGRAS PARA NÃO QUEBRAR O QUIZ
//   - Todo texto fica entre aspas duplas; dentro dele, use aspas simples.
//   - Cada linha termina com vírgula, e nenhum texto pode quebrar de linha.
//   - tipo: "unica"  = o visitante marca só uma opção.
//     tipo: "varias" = o visitante marca todas que se aplicam
//                      (só pontua se acertar todas, como no Google Forms).
//   - Marque as opções corretas com  certa: true
//   - A ordem das opções não importa: o site embaralha a cada partida.
//   - Para tirar uma pergunta do sorteio sem apagar, use  ativa: false
//   - Perguntas com  mecanica: true  revelam regras (dados, custos e
//     porcentagens) e só aparecem com QUIZ_MOSTRAR_MECANICA = true.
//   - Nas outras perguntas, não use números de regra no texto.
//
// Para adicionar uma pergunta, copie um bloco inteiro, de { até },
// e cole antes do ]; no final.
//
// RASCUNHO: o gabarito e as explicações foram montados a partir do
// formulário e precisam da revisão do autor das regras.
// ---------------------------------------------------------------------
const QUIZ_PERGUNTAS = [
  {
    ativa: true,
    mecanica: true,
    tipo: "unica",
    pergunta: "No sistema de Gatundo: Reino de Garras, como é estruturada a Integridade Biológica (HP) dos personagens desde o Nível 1 até o Patamar Lendário?",
    opcoes: [
      { texto: "Todos os personagens iniciam com 20 HP base no Nível 1 e evoluem até o limite de 100 HP no Nível 15+.", certa: true },
      { texto: "Personagens tanques iniciam com 50 HP e os furtivos com 20 HP, sem limite máximo de vida." },
      { texto: "O HP inicial é rolado em 3D6 mais o bônus de classe, atingindo no máximo 50 HP." },
      { texto: "A reserva vital inicia em 100 HP e diminui conforme a Fadiga acumula ao longo dos níveis." },
    ],
    explicacao: "Todo herói começa com 20 HP base no Nível 1 e pode chegar a 100 HP ao alcançar o Patamar Lendário, no Nível 15+.",
  },
  {
    ativa: true,
    mecanica: true,
    tipo: "unica",
    pergunta: "No Estilo I do combate (O Sorteio das Sombras), qual ação metabólica fica disponível ao jogador quando um dos dados da rolagem inicial de 3D6 resulta na face 6?",
    opcoes: [
      { texto: "Posição Espinhal", certa: true },
      { texto: "Ataque Crítico sem Custo" },
      { texto: "Esquiva Absoluta com Fuga" },
      { texto: "Canalização de Feitiço Feral" },
    ],
    explicacao: "No Sorteio das Sombras, a face 6 libera a Posição Espinhal.",
  },
  {
    ativa: true,
    mecanica: true,
    tipo: "unica",
    pergunta: "Ao optar pelo Estilo II (Combate Instintivo e Livre Arbítrio), os jogadores escolhem suas ações livremente sem depender do sorteio. Qual é a contrapartida mecânica paga ao final da rodada?",
    opcoes: [
      { texto: "O pagamento de um Pedágio de Cansaço em 1D6 (+3%, +6% ou +9% de Fadiga extra).", certa: true },
      { texto: "A perda imediata de 5 pontos de HP direto na reserva biológica." },
      { texto: "A impossibilidade de realizar ações de defesa no turno seguinte." },
      { texto: "A obrigação de rolar a magia mística com penalidade de 50% na potência." },
    ],
    explicacao: "Liberdade tem preço: ao fim da rodada, quem escolheu as próprias ações rola 1D6 e paga o Pedágio de Cansaço, de +3% a +9% de Fadiga.",
  },
  {
    ativa: true,
    mecanica: true,
    tipo: "varias",
    pergunta: "De acordo com a Tabela Metabólica de Gatundo, quais das seguintes ações consomem exatamente 5% de Fadiga do personagem ao serem executadas?",
    opcoes: [
      { texto: "Defender", certa: true },
      { texto: "Esquivar", certa: true },
      { texto: "Ativar Habilidade", certa: true },
      { texto: "Atacar" },
    ],
    explicacao: "Defesa, Esquiva e Habilidade ou Feitiço custam 5% de Fadiga cada. O Ataque é a investida mais cara: 8%.",
  },
  {
    ativa: true,
    mecanica: true,
    tipo: "unica",
    pergunta: "No Sorteio das Sombras (Estilo I), o que ocorre quando o jogador obtém dois ou mais dados com resultados idênticos em sua rolagem de 3D6?",
    opcoes: [
      { texto: "Desbloqueia Ações Duplas da mesma categoria ou permite sacrificar um dado para realizar uma Ação Fortificada (Sucesso Crítico).", certa: true },
      { texto: "O personagem sofre um surto metabólico e entra em estado de Exaustão imediato." },
      { texto: "O Mestre ganha o direito de rolar 3D6 adicionais na reserva de instabilidade do ermo." },
      { texto: "Cancela a rolagem e força o jogador a pagar o Pedágio de Cansaço do Estilo II." },
    ],
    explicacao: "Dados repetidos são sorte: liberam Ações Duplas da mesma categoria ou o sacrifício de um dado para uma Ação Fortificada, com Sucesso Crítico.",
  },
  {
    ativa: true,
    tipo: "unica",
    pergunta: "O que acontece com um herói quando o cansaço chega ao limite?",
    opcoes: [
      { texto: "Entra em Exaustão: fica travado por alguns turnos e perde força no ataque e na defesa.", certa: true },
      { texto: "Desmaia na hora e precisa ser carregado até a cidade." },
      { texto: "Ganha um surto de adrenalina que recupera a vida." },
      { texto: "Seus ataques deixam de cansar por um tempo." },
    ],
    explicacao: "Quem passa do limite entra em Exaustão: o corpo trava e o herói fica mais fraco, justo quando mais precisa.",
  },
  {
    ativa: true,
    mecanica: true,
    tipo: "unica",
    pergunta: "Um jogador deseja desarmar um conflito e recrutar pacificamente um NPC durante o combate usando o Sorteio das Sombras. Qual face do dado e custo de fadiga correspondem à Ação de Convite?",
    opcoes: [
      { texto: "Face 2 do D6, custando 2% de Fadiga.", certa: true },
      { texto: "Face 1 do D6, custando 5% de Fadiga." },
      { texto: "Face 4 do D6, custando 7% de Fadiga." },
      { texto: "Face 5 do D6, custando 8% de Fadiga." },
    ],
    explicacao: "A Ação de Convite sai na face 2 do D6 e custa só 2% de Fadiga.",
  },
  {
    ativa: true,
    tipo: "varias",
    pergunta: "Quais afirmações sobre negociar com facções inimigas do Reino de Garras são verdadeiras?",
    opcoes: [
      { texto: "Com clãs hostis, como os Samuranhas, negociar cansa muito mais do que o normal.", certa: true },
      { texto: "Com o Eixo de Dominação não existe conversa: tentar negociar provoca um ataque.", certa: true },
      { texto: "Os sinais da espécie, como o Piscar Lento ou a Reverência do Brincar, ajudam a proposta a ser aceita.", certa: true },
      { texto: "Qualquer negociação que falha deixa o herói sem fôlego nenhum, na hora." },
    ],
    explicacao: "Com os Samuranhas, conversar tem um preço alto. Com o Eixo de Dominação, não há conversa. E o corpo ajuda a convencer: os sinais da espécie contam. Falhar não tira todo o fôlego do herói.",
  },
  {
    ativa: true,
    tipo: "unica",
    pergunta: "Qual é a dupla função desempenhada pelo Mestre no RPG Gatundo: Reino de Garras?",
    opcoes: [
      { texto: "Atua como Guia Ativo (NPC com ficha, inventário e riscos reais) e como Entidade Cósmica que gerencia a instabilidade do mundo.", certa: true },
      { texto: "Funciona exclusivamente como um juiz neutro e impassível que apenas rola os dados dos monstros." },
      { texto: "Substitui todos os jogadores ausentes controlando suas fichas primárias no combate." },
      { texto: "Atua como o único conjurador de feitiços ferais permitidos na mesa de jogo." },
    ],
    explicacao: "O Mestre caminha com o grupo como Guia Ativo, com ficha e riscos reais, e ao mesmo tempo comanda o mundo como Entidade Cósmica.",
  },
  {
    ativa: true,
    tipo: "unica",
    pergunta: "Ao final de um arco da história, o que o Mestre decide no papel de Entidade Cósmica?",
    opcoes: [
      { texto: "Se o mundo recebe bênçãos ou calamidades, como mudanças no clima.", certa: true },
      { texto: "Quais jogadores sobem de nível." },
      { texto: "Quais itens cada herói perde da mochila." },
      { texto: "Qual clã vence a guerra, sem chance de mudança." },
    ],
    explicacao: "Como Entidade Cósmica, o Mestre decide o humor do mundo: bênçãos ou calamidades que mudam o clima e a jornada.",
  },
  {
    ativa: true,
    mecanica: true,
    tipo: "unica",
    pergunta: "Na Feitiçaria Feral (Livro VIII), a conjuração de um feitiço exige a rolagem simultânea do conjunto 3D6 + 1D10. O que é determinado especificamente pelo Dado 2 (1D10)?",
    opcoes: [
      { texto: "A Potência e Efeito do feitiço em porcentagem (10% a 100%).", certa: true },
      { texto: "A Duração do feitiço em turnos de combate." },
      { texto: "A quantidade de catalisadores botânicos consumidos do inventário." },
      { texto: "O custo de fôlego subtraído da Barra de BC (BCC)." },
    ],
    explicacao: "O 1D10 mede a força do feitiço: cada face vale 10%, de 10% a 100% de Potência e Efeito.",
  },
  {
    ativa: true,
    tipo: "unica",
    pergunta: "O que é o Sacrifício Feral?",
    opcoes: [
      { texto: "O conjurador arranca os próprios pelos, penas ou escamas e se fere para garantir a força máxima do feitiço.", certa: true },
      { texto: "O jogador abre mão de todo o descanso para conjurar sem ingredientes." },
      { texto: "O conjurador fica paralisado para que o feitiço dure mais." },
      { texto: "Um ritual para atravessar a defesa de qualquer inimigo." },
    ],
    explicacao: "No Sacrifício Feral, o conjurador paga com o próprio corpo. Dói, mas o feitiço sai com toda a força.",
  },
  {
    ativa: true,
    tipo: "varias",
    pergunta: "Sobre o sono das espécies no Reino de Garras, quais afirmações são verdadeiras?",
    opcoes: [
      { texto: "O Cavalo dorme muito pouco e fica vulnerável por pouco tempo.", certa: true },
      { texto: "O Tamanduá dorme longamente, enrolado na própria cauda como um casulo.", certa: true },
      { texto: "O Escorpião passa o dia em estase, escondido sob as rochas.", certa: true },
      { texto: "O Gato Doméstico é a única espécie que não pode ser atacada enquanto dorme." },
    ],
    explicacao: "Cada espécie dorme do seu jeito, e todo sono deixa uma brecha. Nenhuma espécie fica imune enquanto descansa.",
  },
  {
    ativa: true,
    tipo: "unica",
    pergunta: "Qual diretriz de imersão deve ser aplicada pelo Mestre ao conduzir as declarações de ação dos jogadores em Gatundo?",
    opcoes: [
      { texto: "Inversão da Declaração: a fala é secundária e o jogador deve obrigatoriamente descrever a postura corporal animal antes dos dados ou diálogos.", certa: true },
      { texto: "Declaração Exclusivamente Mecânica: o jogador deve citar a classe e a porcentagem de fadiga antes de interpretar." },
      { texto: "Regra do Silêncio Absoluto: o jogador não pode emitir nenhum som na mesa durante toda a sessão de jogo." },
      { texto: "Livre Arbítrio Verbal: o jogador deve apenas narrar diálogos persuasivos ignorando o corpo do personagem." },
    ],
    explicacao: "Em Gatundo o corpo fala primeiro: pela Inversão da Declaração, o jogador descreve a postura do animal antes dos dados e das falas.",
  },
  {
    ativa: true,
    tipo: "unica",
    pergunta: "Qual perigo ronda quem fica sem abrigo nas Ruínas Urbanas da Mata Atlântica?",
    opcoes: [
      { texto: "A Goteira Ácida", certa: true },
      { texto: "O Calor Extremo" },
      { texto: "A Floresta Alagada" },
      { texto: "A Montanha Íngreme" },
    ],
    explicacao: "Nas ruínas da Mata Atlântica pinga a Goteira Ácida. Quem não encontra abrigo sente o corpo pesar.",
  },
  {
    ativa: true,
    tipo: "unica",
    pergunta: "Na Caatinga, sob o Campo Queimado, por que é arriscado lutar de armadura?",
    opcoes: [
      { texto: "O calor fica preso dentro dela e cansa o herói muito mais rápido.", certa: true },
      { texto: "A armadura perde a defesa para sempre." },
      { texto: "Ela protege contra o veneno dos escorpiões." },
      { texto: "Ela se desfaz assim que o combate começa." },
    ],
    explicacao: "No Campo Queimado, a armadura vira forno: protege do golpe, mas o calor cobra o seu preço.",
  },
  {
    ativa: true,
    tipo: "varias",
    pergunta: "Quais destes fazem parte do equipamento oficial de um herói de Gatundo?",
    opcoes: [
      { texto: "Itens de bolso e itens de cinto", certa: true },
      { texto: "Armas de uma mão e armas de duas mãos", certa: true },
      { texto: "Armadura, capacete e botas", certa: true },
      { texto: "Manto de montaria gigante e sela flutuante" },
    ],
    explicacao: "O herói carrega bolso, cinto, armas, armadura, capacete e botas, cada coisa no seu lugar. Montaria gigante e sela flutuante não existem no Reino.",
  },
  {
    ativa: true,
    tipo: "unica",
    pergunta: "O que o herói ganha ao subir pelos patamares de maestria (Veterano, Mestre e Lenda)?",
    opcoes: [
      { texto: "Mais opções de ação no seu arsenal.", certa: true },
      { texto: "Ações que nunca mais cansam." },
      { texto: "Uma vida praticamente infinita." },
      { texto: "O fim dos perigos do ambiente na campanha." },
    ],
    explicacao: "Experiência vira repertório: quanto mais alto o patamar, mais opções o herói tem em cada cena.",
  },
  {
    ativa: true,
    tipo: "varias",
    pergunta: "Para que um jogador possa realizar a transição de sua classe comum para uma Classe Única no Patamar Lendário, o Mestre deve exigir o cumprimento de Três Pilares. Quais são eles?",
    opcoes: [
      { texto: "O Marco Narrativo (A Provação)", certa: true },
      { texto: "A Herança do Clã (Ritual)", certa: true },
      { texto: "A Evolução Mecânica", certa: true },
      { texto: "A Compra com Moedas de Ouro Urbanas" },
    ],
    explicacao: "Os Três Pilares são a Provação, o Ritual do clã e a Evolução Mecânica. Uma Classe Única não se compra com ouro.",
  },
  {
    ativa: true,
    tipo: "unica",
    pergunta: "No grupo de jogadores experientes (A Matilha Silenciosa), o que sinaliza a micro-expressão de retração labial rápida (mostra de dentes)?",
    opcoes: [
      { texto: "Alerta de perigo iminente ou sinal verde para o bote simultâneo e emboscada.", certa: true },
      { texto: "Pedido de trégua e rendição incondicional ao inimigo." },
      { texto: "Ordem de recuo imediato para a toca mais próxima." },
      { texto: "Indicador de que o personagem precisa realizar a ação de Amassar Pão." },
    ],
    explicacao: "Na Matilha Silenciosa, mostrar os dentes avisa do perigo ou dá o sinal para o bote em conjunto.",
  },
  {
    ativa: true,
    tipo: "unica",
    pergunta: "Como se resolve uma Ação Temática de Duelo Social, como o Cumprimento ou as Vibrissas?",
    opcoes: [
      { texto: "Num duelo de sorte entre o jogador e o Mestre. Quem vence ganha experiência e vantagem, e às vezes evita a luta.", certa: true },
      { texto: "Vence automaticamente quem tem mais vida." },
      { texto: "Exige sempre um feitiço do bioma." },
      { texto: "Só vale contra o Eixo de Dominação." },
    ],
    explicacao: "Duelo Social é um tira-teima entre jogador e Mestre. Vencer rende experiência, vantagem e, às vezes, uma luta a menos.",
  },
  {
    ativa: true,
    tipo: "unica",
    pergunta: "Para que serve a Barra de BC (Fôlego e Controle)?",
    opcoes: [
      { texto: "Segura o esforço do herói para que ele não vire ferimento direto.", certa: true },
      { texto: "Substitui a armadura contra os monstros do abismo." },
      { texto: "Mostra quanto ouro o herói tem na bolsa." },
      { texto: "Indica a chance de errar ataques à distância." },
    ],
    explicacao: "A Barra de BC é o fôlego e o controle do herói. Enquanto ela aguenta, o esforço não vira ferida.",
  },
  {
    ativa: true,
    tipo: "varias",
    pergunta: "Quais destas são Ações Metabólicas de Suporte, usadas pelas espécies para recuperar o fôlego?",
    opcoes: [
      { texto: "Amassar Pão, dos felinos", certa: true },
      { texto: "Pantoflagem, a respiração ofegante dos cães", certa: true },
      { texto: "Heliotermia, o banho de sol de répteis como o Teiú e a Iguana", certa: true },
      { texto: "Banho de Lama Mineral, das Capivaras" },
    ],
    explicacao: "Gatos amassam pão, cães ofegam para esfriar e répteis tomam sol: cada espécie tem o seu jeito de recuperar o fôlego.",
  },
  {
    ativa: true,
    tipo: "unica",
    pergunta: "Como funciona o 'Instinto Protetor' quando um aliado está prestes a sofrer um golpe fatal?",
    opcoes: [
      { texto: "Um herói se joga na frente, absorve o golpe, sai de cena por um tempo e inspira o grupo a lutar com mais força.", certa: true },
      { texto: "Os dois dividem o dano e ficam imunes a feitiços para sempre." },
      { texto: "O atacante é obrigado a desistir do golpe." },
      { texto: "O Mestre ressuscita o aliado na hora." },
    ],
    explicacao: "No Instinto Protetor, alguém da matilha se joga na frente do golpe. Ele sai de cena por um tempo, e o grupo volta com mais coragem.",
  },
  {
    ativa: true,
    tipo: "unica",
    pergunta: "O que acontece quando um conjurador falha na conexão mística ou tenta conjurar sem os ingredientes certos?",
    opcoes: [
      { texto: "Sofre a Rejeição Feral: o corpo cobra o preço em cansaço e o herói fica atordoado.", certa: true },
      { texto: "O feitiço vira automaticamente uma defesa." },
      { texto: "O herói perde a sua classe para sempre." },
      { texto: "O próximo feitiço sai com força máxima." },
    ],
    explicacao: "A magia feral não perdoa descuido. Na Rejeição Feral, o corpo do conjurador paga a conta.",
  },
  {
    ativa: true,
    tipo: "unica",
    pergunta: "Um Gato Doméstico quer evitar que o grupo seja surpreendido e usa as 'Vibrissas'. O que ele consegue se vencer o duelo?",
    opcoes: [
      { texto: "Ler as intenções no ambiente, podendo evitar o combate e ganhar experiência.", certa: true },
      { texto: "Paralisar todos os inimigos da sala." },
      { texto: "Arrancar os próprios bigodes para conjurar um feitiço." },
      { texto: "Apagar todas as luzes da cena." },
    ],
    explicacao: "Com as Vibrissas, os bigodes leem o ar. O gato percebe o perigo antes que ele aconteça e, às vezes, evita a luta.",
  },
];


// ---------------------------------------------------------------------
// TÍTULOS DO RESULTADO
// O visitante recebe o primeiro título cuja porcentagem de acertos seja
// menor ou igual a "ate". Mantenha a ordem do menor para o maior.
// ---------------------------------------------------------------------
const QUIZ_TITULOS = [
  { ate: 40, titulo: "Filhote do Ermo", texto: "Suas garras ainda estão crescendo. Volte às trilhas e tente de novo." },
  { ate: 70, titulo: "Veterano", texto: "Você já sobreviveu a algumas noites no Reino. A matilha confia em você." },
  { ate: 90, titulo: "Mestre", texto: "Poucos conhecem as regras do Reino como você. Os clãs escutam quando você fala." },
  { ate: 100, titulo: "Lenda do Reino", texto: "Seu nome já corre pelas tabernas. O Reino de Garras reconhece uma lenda." },
];
