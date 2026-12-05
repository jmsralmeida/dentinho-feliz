# Dentinho Feliz — jogo web de escovação

Jogo para crianças de 3 a 7 anos, baseado no livro sensorial da aluna. Funciona no celular, tablet e computador, em pé ou deitado. Não tem cadastro, anúncios nem coleta de dados. Sem servidor: são só arquivos HTML, CSS, JS e imagens.

## Como abrir

- **No computador, para testar:** dentro desta pasta, rode `python3 -m http.server 8000` e abra http://localhost:8000. (Abrir o `index.html` com duplo clique também funciona, mas sem o modo offline.)
- **Para compartilhar com escolas e consultórios:** publique a pasta inteira num endereço gratuito (GitHub Pages, Netlify Drop ou Cloudflare Pages: basta arrastar a pasta). Depois gere um QR code com o link. Depois da primeira visita, o jogo funciona sem internet.

## Telas

1. Capa · 2. Vamos descobrir! · 3. Hora do Lanche (arrastar) · 4. Amigos e Inimigos (bolhas) · 5. Xô, Bichinho da Cárie! (esfregar a escova) · 6. Joinha ou Não? · 7. Tchau, Chupeta (opcional, dá para desligar em "Pais e professores") · 8. Kit do Dentinho · 9. Fim e certificado Guardião do Sorriso.

Extra: **Escovar Junto** (cronômetro de 2 minutos com música, mostra onde escovar) e **Pais e professores** (dicas e ajustes). O botão 📖 abre o índice de páginas, útil para o professor ir direto a um mini-jogo. Endereço direto: `#escovar-junto`, `#lanche`, `#escovar` etc.

**Guias:** a dentista (menina) e o dentista (menino) revezam no canto da tela, um em cada página, e também a cada etapa do Escovar Junto; a voz da menina é um pouco mais aguda. Na capa e no certificado do fim aparecem os dois juntos. A Fada do Dente continua na página da chupeta (caixinha da Fada) e no álbum de figurinhas.

Sem derrota: no erro, o Dentinho faz careta e o guia dá uma dica. Após 8 segundos sem tocar, aparece uma mãozinha mostrando o que fazer. A arcada no topo acende um dente por página concluída.

## Trocar artes

Todas as imagens estão em `assets/img/` e o mapa fica em `js/assets.js`. Para trocar, salve o novo arquivo com o mesmo nome ou mude o caminho no mapa. Se um arquivo faltar, o jogo usa um desenho ou emoji de reserva e continua funcionando.

Ainda usam reserva (não há arte própria): copo de água, lua e criança chupando o dedo (tela Joinha ou Não).

## Narração

Hoje os dentistas falam com a voz do próprio aparelho (português do Brasil). Para usar a voz da aluna: grave um arquivo por fala, coloque em `assets/audio/` e liste em `window.NARRACAO` dentro de `js/assets.js` (as chaves são `capa`, `descobrir`, `lanche`, `amigos`, `escovar`, `chupeta`, `kit`, `fim`, `ej`, e as versões `-fim` de cada tela). O texto de cada fala está em `js/game.js`, na chamada `falar(...)` de cada tela.

## Créditos

Baseado no livro sensorial de Leniza Vargas, estudante de Odontologia. Desenvolvimento: James Almeida. Para mudar, edite `window.CREDITOS` em `js/assets.js`. O jogo não usa imagens de terceiros do livro.
