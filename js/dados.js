/* Livros fictícios criados para a coleção local da fase 2. */
const phaseTwoBooks = [
  {
    id: 'marta', code: 'POY-DEMO-MARTA', name: 'Marta Vieira', subtitle: 'O jardim à janela',
    category: 'Família', visibility: 'public', color: '#6d795e',
    spine: { format: 'classic', background: '#6d795e', patternColor: '#f7eed5', color: '#fff8e8' },
    memories: [
      { title: 'O vaso azul', text: 'A minha avó Marta semeava manjericão num vaso azul que tinha uma racha. Dizia que era por ali que a água em excesso encontrava saída. Na primeira primavera em que vivi sozinha, deixou-me o vaso no parapeito, com um papel a dizer «rega quando a terra pedir».', author: 'Lia · neta' },
      { title: 'A primeira colheita', text: 'Quando os tomates amadureceram, só havia três. Ela cortou-os em fatias finas e chamou os vizinhos para provar. Ainda hoje faço a salada como aprendi naquela tarde, com pão ao lado para aproveitar o molho.', author: 'Eva · filha' }
    ]
  },
  {
    id: 'beatriz', code: 'POY-DEMO-BEATRIZ', name: 'Beatriz Vale', subtitle: 'À mesa, lugar para mais um',
    category: 'Comunidade', visibility: 'public', color: '#28493b',
    spine: { format: 'gold-frame', background: '#18392e', patternColor: '#476454', color: '#f7eed5' },
    memories: [
      { title: 'O pano aos quadrados', text: 'Nas festas da rua, a Beatriz estendia um pano aos quadrados sobre duas mesas desiguais. Punha as travessas onde a madeira era mais firme e guardava a ponta para os vizinhos que chegavam tarde do trabalho.', author: 'Raquel · vizinha' },
      { title: 'A receita no verso', text: 'Pedi-lhe a receita do bolo de laranja. Escreveu-a no verso de uma lista de compras e acrescentou «leva uma fatia à D. Alice». Ainda uso esse papel, manchado de sumo num canto.', author: 'Dinis · vizinho' }
    ]
  },
  {
    id: 'rui', code: 'POY-DEMO-RUI', name: 'Rui Matos', subtitle: 'A cidade a acordar',
    category: 'Amigos', visibility: 'public', color: '#4f7569',
    spine: { format: 'ochre-bands', background: '#71998c', patternColor: '#a5beb0', color: '#18392e' },
    memories: [
      { title: 'O primeiro elétrico', text: 'O Rui e eu saíamos cedo com a máquina fotográfica partilhada. No primeiro elétrico do dia, sentávamo-nos junto à janela e escolhíamos o sítio onde descer pela luz que entrava na rua.', author: 'Daniel · amigo' },
      { title: 'Um rolo por revelar', text: 'Encontrámos no bolso do casaco um rolo que julgávamos perdido. A fotografia mais nítida era a de uma pastelaria ainda fechada. No vidro via-se o nosso reflexo, os dois a segurar a mesma máquina.', author: 'Irene · amiga' }
    ]
  },
  {
    id: 'helena', code: 'POY-DEMO-HELENA', name: 'Helena Figueira', subtitle: 'Cartas para dias de chuva',
    category: 'Família', visibility: 'public', color: '#e6ac50', coverInk: '#173b2d',
    spine: { format: 'bands', background: '#e6ac50', patternColor: '#fff0cd', color: '#18392e' },
    memories: [
      { title: 'O envelope amarelo', text: 'A tia Helena passou uns meses a trabalhar longe. Todos os meses chegava um envelope amarelo com uma história e um desenho. Num deles, enviou o mapa de um caminho que me havia de mostrar quando voltasse.', author: 'Leonor · sobrinha' },
      { title: 'Debaixo da ponte', text: 'Quando finalmente fizemos o passeio do mapa, choveu tanto que parámos debaixo da ponte. A Helena tirou dois bolos de arroz da mala. Tinha previsto a paragem desde o dia em que desenhou o caminho.', author: 'Leonor · sobrinha' }
    ]
  },
  {
    id: 'joana', code: 'POY-DEMO-JOANA', name: 'Joana Lemos', subtitle: 'Pequenas coisas que duram',
    category: 'Amigos', visibility: 'public', color: '#858b50',
    spine: { format: 'classic', background: '#909653', patternColor: '#e5dcb8', color: '#fff8e8' },
    memories: [
      { title: 'A caixa de botões', text: 'A Joana guardava os botões soltos numa caixa de bolachas. Numa tarde de inverno, aproveitámos os azuis para compor a cauda de um pássaro num pedaço de tecido.', author: 'Mariana · amiga' },
      { title: 'O remendo visível', text: 'Quando rasguei o casaco, ela coseu por cima um pedaço de pano verde. Ofereceu-se para o trocar por um da mesma cor. Fiquei com o verde. Agora reconheço logo o meu casaco no bengaleiro.', author: 'Tiago · amigo' }
    ]
  },
  {
    id: 'paulo', code: 'POY-DEMO-PAULO', name: 'Paulo Neves', subtitle: 'O que a maré traz',
    category: 'Família', visibility: 'public', color: '#ead3b3', coverInk: '#173b2d',
    spine: { format: 'plain', background: '#ead3b3', color: '#173b2d' },
    memories: [
      { title: 'O caderno das marés', text: 'O meu pai anotava a hora da maré baixa num caderno estreito, ao lado dos recados de casa. Aos domingos íamos ver se as poças já tinham voltado a aparecer entre as rochas.', author: 'Teresa · filha' },
      { title: 'Um barco de papel', text: 'Dobrava barcos de papel com os talões do café. Um dia fizemos um tão pequeno que coube na palma da mão. Guardei-o no caderno em vez de o lançar à água.', author: 'Teresa · filha' }
    ]
  },
  {
    id: 'ines', code: 'POY-DEMO-INES', name: 'Inês Duarte', subtitle: 'A rua onde aprendemos a ouvir',
    category: 'Comunidade', visibility: 'public', color: '#204637',
    spine: { format: 'label', background: '#18392e', patternColor: '#476454', color: '#f7eed5' },
    memories: [
      { title: 'A janela do ensaio', text: 'A Inês abria a janela da associação antes de cada ensaio. Um rapaz que ouvia da rua acabou por bater à porta e perguntar se podia aprender a tocar. Na semana seguinte já tinha uma cadeira no círculo.', author: 'Salomé · colega do coro' },
      { title: 'O silêncio antes da canção', text: 'Na primeira apresentação perdemos a entrada. A Inês respirou fundo, levantou a mão e esperou que toda a sala se calasse. Recomeçámos juntos, sem ninguém precisar de contar em voz alta.', author: 'Pedro · colega do coro' }
    ]
  }
];
