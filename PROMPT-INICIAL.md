Leia o CLAUDE.md antes de tudo. Vamos criar do zero a experiência conceitual "Bauducco Natal" para o meu portfólio.
Trabalhe em fases (F0 a F6). Ao fim de cada fase, pare, mostre o que mudou e proponha o commit. Não avance sem meu ok.

## Andamento
Marcar [x] só quando eu aprovar a fatia e pedir o commit (o check entra no mesmo commit).
- [x] F0 · Setup
- [x] F1 · Imagens
- [x] F2 · Estrutura + navbar
- [x] F3 · Hero
- [x] F4 · Time Panettone × Time Chocottone
- [x] F5 · Fermentação natural + mais produtos
- [x] F6 · Cartão escrito com açúcar + rodapé

## F0 · Setup
Next.js (App Router) + TypeScript + Tailwind v4 + GSAP/@gsap/react + Lenis + sharp + ESLint/Prettier, com pnpm.
Mesma organização do meu projeto monster-energy: src/app, src/components, src/data, scripts/, public/img/.
Fontes Fraunces e Inter via next/font. Cores no @theme. Lenis + ScrollTrigger integrados num provider client.

## F1 · Imagens
Crie scripts/download-images.mjs seguindo as regras de imagem do CLAUDE.md. Lista inicial (fotos da loja oficial,
conferidas em bauducco.com.br em 19/12/2026). Base: https://lojabauducco.vtexassets.com/arquivos/ids/
- panettone-lata-750g: 161359/Lata-Panettone-750g-Vista-1.jpg e 161358/Lata-Panettone-750g-Vista-2.jpg
- chocottone-lata-750g: 161302/Lata-Chocottone-750g-Vista-1.png e 161298/Lata-Chocottone-750g-Vista-2.png
- cesta-20-itens: 161643/40004150_Cesta-Grande-Bauducco-2755kg_1.jpg e 161646/20-itens.png
- cesta-15-itens: 161641/40004149_Cesta-Pequena-Bauducco-1971kg_1.jpg e 161644/15-itens.png
- cesta-3-itens: 161671/3-itens.png
- a identificar (provável Chocottone 908g pelo código de barras; confirme): 161669/7891962073767.jpg
- a identificar: 161290/capa.jpg e 161291/3.jpg
Logo (SVG): https://decoims.com/bauducco/22861635-0cb8-4fa5-9fd2-eb487db13d72/bauducco-logo.svg
Faltando (Panettone 908g tradicional, fotos de miolo, frutas, gotas de chocolate): procure na loja oficial
(lojabauducco.com.br) e, se não houver, na web, seguindo as prioridades do CLAUDE.md. Me mostre a lista antes de baixar.

## F2 · Estrutura + navbar
Navbar flutuante arredondada com o logo, os links "Panettone e Chocottone", "Fermentação natural" e "Produtos" e o botão
"Monte seu cartão". No celular ficam o logo, "Produtos" e o botão. Sem faixa no topo e sem contador (retirados na F3).
Aviso só no rodapé: "Protótipo de portfólio: redesign conceitual independente, sem vínculo ou aprovação da Bauducco."
+ link para o site oficial.

## F3 · HERO (a peça principal do reel)
Seção pinada (420svh no desktop, 340svh no celular), da noite chocolate ao creme:
1. Abertura: uma fita vermelha cruza a tela escura, dá a volta na caixa e vira o laço. A luz acende e entra o título
   "Abra o presente. A mesa está posta.", com a dica "Puxe o laço ou role para abrir".
2. Puxar o laço (mouse, toque ou Enter) solta a fita e toca a cena inteira sozinha, até a frase final. O scroll faz o mesmo.
3. Na sequência do scroll: a tampa abre em 3D → a luz sai da caixa → o panettone sobe com vapor → uma linha de luz o corta
   e ele se PARTE AO MEIO, com migalhas e frutas em parallax → círculos dourado e creme varrem a tela → o título vira
   "Feito com fermentação natural."
Peças geradas por IA com aprovação, registradas em public/img/CREDITS.md. Originais em assets-src/, processados por
scripts/process-hero-art.mjs.

## F4 · Time Panettone × Time Chocottone (fita arrastável)
Um só panettone partido no centro, continuação do hero, e uma fita de cetim vertical que o divide. À esquerda, fundo creme
e miolo com frutas; à direita, fundo chocolate e miolo com gotas. Arrastar (mouse, toque ou setas do teclado) troca o
recheio ao vivo, e a fita ondula com a velocidade.
1. Entrada: a fita desce, o chocolate se abre e o título "Qual é o seu time?" se divide em volta dela.
2. Dica escondida atrás da fita: "Arraste a fita" e "e escolha seu time". Perto de um lado surge "Quase Time Panettone…"
   ou "Quase Time Chocottone…".
3. Passando de 70%, o lado vence sozinho: a cor toma a tela, os recheios voam e entram "Você é Time Panettone!" ou "Você é
   Time Chocottone!", a caixa oficial de 908 g, o texto conferido, "Ver na loja oficial" e "Trocar de time".
Chocottone partido e gotas gerados por IA com aprovação, registrados em public/img/CREDITS.md. Originais em assets-src/,
processados por scripts/process-team-art.mjs.

## F5 · A massa que empurra (scroll horizontal) + mais produtos na mesa
- Seção pinada (540svh) com uma única massa no centro. Título e frases correm na horizontal e as letras sobem para contornar
  a massa, que cresce, cai na forma, passa pelo arco do forno e chega à mesa como o panettone do hero. Mouse, toque ou Enter
  afundam a massa. Barra com as etapas Massa, Fermentação, Forno e Mesa. Frase oficial dos 70 anos; nenhum número inventado.
- Massa em canvas WebGL, sem lib nova. Sem WebGL aparecem as fotos; com movimento reduzido, as quatro etapas paradas.
- "Mais produtos para a sua mesa": complemento leve, com 9 produtos oficiais pequenos sobre a toalha. Cada um leva à página
  dele na loja oficial. Sem preços. Hover com elevação e tilt 3D leve; no celular, a mesa rola para o lado.
Massas, panettone assando e toalha gerados por IA com aprovação, registrados em public/img/CREDITS.md. Originais em
assets-src/, processados por scripts/process-fermentation-art.mjs. Recortes dos produtos em scripts/process-catalog-art.mjs.

## F6 · Cartão escrito com açúcar + rodapé
- O nome digitado vira um estêncil sobre um cartão 4:5. Arrastar a peneira (mouse ou toque) derruba açúcar; com o nome coberto,
  o estêncil sai voando e o nome fica escrito em açúcar. "Polvilhar açúcar" ou Enter no campo fazem a cena sozinhos.
- Time Panettone / Time Chocottone (já vem da F4; trocar vira o cartão) + 3 mensagens curtas. Sem nome, o açúcar escreve
  "Feliz Natal". Logo oficial no topo. "Baixar cartão" gera um PNG de 1080×1350; no celular abre o compartilhamento, se houver.
- Rodapé: o açúcar vira neve e se acumula sobre "Feliz Natal" (com o nome, se houver); mouse ou dedo sopram. Embaixo, o aviso
  de conceito, o link oficial e o crédito "Conceito por Matheus Bezerra · @dev.matheusbezerra".
Peneira, mesa e textura de açúcar geradas por IA com aprovação, registradas em public/img/CREDITS.md. Originais em assets-src/,
processados por scripts/process-card-art.mjs.

Detalhes de qualidade em todas as fases: entrada de títulos com split por palavra, botões magnéticos, padrão gráfico
discreto (estrelas e mini panettones) nas seções creme. Nível de site premiado, não de template.