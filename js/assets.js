/*
  MAPA DE ARTES DO JOGO
  ---------------------
  Para trocar uma arte, basta colocar o novo arquivo em assets/img/ com o mesmo
  nome, ou mudar o caminho aqui. Se o arquivo não existir, o jogo mostra o
  "emoji" de reserva no lugar, então nada quebra.
*/
window.ARTES = {
  // Dentinho (protagonista)
  'dente-feliz':    { src: 'assets/img/dente-feliz.png',    emoji: '🦷', alt: 'Dentinho feliz de coroa' },
  'dente-triste':   { src: 'assets/img/dente-triste.png',   emoji: '😢', alt: 'Dentinho triste' },
  'dente-acenando': { src: 'assets/img/dente-acenando.png', emoji: '🦷', alt: 'Dentinho acenando' },
  'dente-carie':    { src: 'assets/img/dente-carie.png',    emoji: '😭', alt: 'Dentinho com cárie' },
  'dente-bichinho': { src: 'assets/img/dente-bichinho.png', emoji: '😖', alt: 'Dentinho com o Bichinho da Cárie' },

  'dente-brilhando': { src: 'assets/img/dente-brilhando.png', emoji: '🦷', alt: 'Dentinho brilhando' },
  'dente-dor':       { src: 'assets/img/dente-dor.png',       emoji: '🤕', alt: 'Dentinho com dor' },

  // Guias: a dentista e o dentista revezam no canto da tela; juntos na capa e no fim
  'dentista-menina': { src: 'assets/img/dentista-menina.png', emoji: '👩‍⚕️', alt: 'Dentista menina' },
  'dentista-menino': { src: 'assets/img/dentista-menino.png', emoji: '👨‍⚕️', alt: 'Dentista menino' },
  'dentistas':       { src: 'assets/img/dentistas-juntos.png', emoji: '🧑‍⚕️', alt: 'A dentista e o dentista juntos' },

  // Fada (aparece na caixinha da chupeta e no álbum) e vilão
  'fada':     { src: 'assets/img/fada-anim.webp',     emoji: '🧚', alt: 'Fada do Dente' },
  'bichinho': { src: 'assets/img/bichinho-anim.webp', emoji: '👾', alt: 'Bichinho da Cárie' },

  // Amigos do dentinho
  'escova':     { src: 'assets/img/escova.png',     emoji: '🪥', alt: 'Escova de dente' },
  'pasta':      { src: 'assets/img/pasta.png',      emoji: '🧴', alt: 'Pasta de dente' },
  'fio-dental': { src: 'assets/img/fio-dental-caixa.png', emoji: '🧵', alt: 'Caixinha de fio dental sorridente' },
  'fio-dental-antigo': { src: 'assets/img/fio-dental.png', emoji: '🧵', alt: 'Fio dental' },
  'agua':       { src: 'assets/img/agua.png',       emoji: '💧', alt: 'Copo de água', svg: 'agua' },
  'dentista':   { src: 'assets/img/dentistas-juntos.png', emoji: '🧑‍⚕️', alt: 'Dentista e dentista juntos' },

  // Inimigos (doces)
  'pirulito':  { src: 'assets/img/pirulito.png',  emoji: '🍭', alt: 'Pirulito' },
  'pizza':     { src: 'assets/img/pizza.png',     emoji: '🍕', alt: 'Pizza' },
  'refri':     { src: 'assets/img/refri.png',     emoji: '🥤', alt: 'Refrigerante' },
  'bala':      { src: 'assets/img/bala.png',      emoji: '🍬', alt: 'Bala' },
  'chocolate': { src: 'assets/img/chocolate.png', emoji: '🍫', alt: 'Chocolate' },

  // Doces "travessos" (versão menos assustadora, recomendada para os pequenos)
  'travesso-bala':      { src: 'assets/img/travesso-bala.png',      emoji: '🍬', alt: 'Bala' },
  'travesso-pirulito':  { src: 'assets/img/travesso-pirulito.png',  emoji: '🍭', alt: 'Pirulito' },
  'travesso-refri':     { src: 'assets/img/travesso-refri.png',     emoji: '🥤', alt: 'Refrigerante' },
  'travesso-chocolate': { src: 'assets/img/travesso-chocolate.png', emoji: '🍫', alt: 'Chocolate' },

  // Frutas e legumes
  'maca':     { src: 'assets/img/maca.png',     emoji: '🍎', alt: 'Maçã' },
  'banana':   { src: 'assets/img/banana.png',   emoji: '🍌', alt: 'Banana' },
  'cenoura':  { src: 'assets/img/cenoura.png',  emoji: '🥕', alt: 'Cenoura' },
  'brocolis': { src: 'assets/img/brocolis.png', emoji: '🥦', alt: 'Brócolis' },
  'morango':  { src: 'assets/img/morango.png',  emoji: '🍓', alt: 'Morango' },
  'laranja':  { src: 'assets/img/laranja.png',  emoji: '🍊', alt: 'Laranja' },
  'milho':    { src: 'assets/img/milho.png',    emoji: '🌽', alt: 'Milho' },

  // Objetos
  'estrela':  { src: 'assets/img/estrela.png',  emoji: '⭐', alt: 'Estrela' },
  'chupeta':  { src: 'assets/img/chupeta.png',  emoji: '🍼', alt: 'Chupeta', svg: 'chupeta' },
  'caixinha': { src: 'assets/img/caixinha.png', emoji: '🎁', alt: 'Caixinha da Fada', svg: 'caixinha' },
  'caixinha-aberta': { src: 'assets/img/caixinha-aberta.png', emoji: '🎁', alt: 'Caixinha da Fada aberta', svg: 'caixinha' },
  'lua':      { src: 'assets/img/lua.png',      emoji: '🌙', alt: 'Lua' },
  'dedo':     { src: 'assets/img/dedo.png',     emoji: '👶', alt: 'Criança chupando o dedo' },
};

/* Fundo da capa (estampa de dentinhos). */
window.FUNDO_CAPA = 'assets/img/fundo-dentinhos.jpg';

/*
  NARRAÇÃO GRAVADA (opcional)
  Enquanto não houver gravação, o jogo usa a voz do próprio aparelho (pt-BR).
  Para usar a voz da aluna, grave um arquivo por fala, coloque em assets/audio/
  e escreva o caminho aqui, por exemplo:  capa: 'assets/audio/capa.mp3'
*/
window.NARRACAO = {
  // capa: 'assets/audio/capa.mp3',
};

/* Créditos (editar com o nome da autora e da turma). */
window.CREDITOS = {
  autora: 'Aluna do curso de Odontologia (nome a definir)',
  turma: 'Turma de Odontologia',
  artes: 'Ilustrações originais de James Almeida',
};
