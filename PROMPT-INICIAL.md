Leia o CLAUDE.md antes de tudo. Vamos criar do zero a experiência conceitual "Bauducco Natal" para o meu portfólio.
Trabalhe em fases (F0 a F6). Ao fim de cada fase, pare, mostre o que mudou e proponha o commit. Não avance sem meu ok.

## Andamento
Marcar [x] só quando eu aprovar a fatia e pedir o commit (o check entra no mesmo commit).
- [x] F0 · Setup
- [x] F1 · Imagens
- [ ] F2 · Estrutura + faixa de aviso + navbar
- [ ] F3 · Hero
- [ ] F4 · Time Panettone × Time Chocottone
- [ ] F5 · Fermentação natural + catálogo
- [ ] F6 · Monte seu cartão + rodapé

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

## F2 · Estrutura + faixa de aviso + navbar
Faixa fixa no topo: "Protótipo de portfólio: redesign conceitual independente, sem vínculo ou aprovação da Bauducco."
+ link para o site oficial. Navbar flutuante arredondada com o logo e o botão "Monte seu cartão".
- Contagem para a ceia: um contador discreto na navbar ("faltam 2d 05h para a ceia") até 24/12 às 20h (horário de Brasília).
  De 24/12 às 20h até 25/12, mostra "Feliz Natal!". A partir de 26/12, mostra "Boas festas". Datas em src/data.

## F3 · HERO (a peça principal do reel)
Seção pinada com ScrollTrigger (~300vh):
1. Caixa de panettone amarela fechada no centro, título "O Natal começa quando abre o panettone." e um "Role para abrir" discreto.
2. A caixa começa embrulhada como presente, com uma fita vermelha e um laço. O primeiro trecho do scroll DESFAZ o laço
   (as pontas da fita se soltam e caem para os lados, com clip-path/transform) antes de qualquer outra coisa.
3. Na sequência do scroll: a tampa abre em 3D (rotateX) → o panettone sobe de dentro da caixa → o panettone se PARTE AO MEIO
   (as metades se afastam e giram levemente, revelando o miolo com frutas) → passas e frutas cristalizadas
   "explodem" em parallax, com profundidades e velocidades diferentes → o título vira "Feito com fermentação natural."
Peças em SVG por camadas (comentários "TROCAR:"), prontas para virar PNG recortado depois.
Observação: na F3 pode ser que precisemos de imagens geradas por IA (metades do panettone com miolo, frutas e passas, gotas
de chocolate, panettone inteiro, caixa em branco). Matheus gera no ChatGPT (prompts e regras na conversa da F1) e envia os
PNGs; registrar em public/img/CREDITS.md como "gerada por IA". Avisar antes de começar a F3 quais peças fazem falta.

## F4 · Time Panettone × Time Chocottone (divisor arrastável)
Tela dividida: à esquerda, o panettone (fundo creme, passas e frutas flutuando); à direita, o chocottone (fundo chocolate,
gotas caindo). Uma alça central arrastável (mouse, touch, setas do teclado) revela mais de um lado. Passando de 70%,
aquele lado "vence": o fundo toma a tela e aparece "Você é Time Panettone!" ou "Você é Time Chocottone!".
Use os textos conferidos do CLAUDE.md e as fotos oficiais dos produtos.

## F5 · Fermentação natural (scroll horizontal) + catálogo
- Painéis horizontais pinados: Massa → Fermentação → Forno → Mesa. Uma massa em SVG cresce com o scroll até virar
  panettone no último painel. Frase-âncora: "A técnica usada há mais de 70 anos." Nenhum número inventado.
- Catálogo de Natal: Panettone, Chocottone, latas e cestas, com as fotos oficiais. Sem preços. Hover com elevação e
  tilt 3D leve seguindo o mouse. Botão "Ver na loja oficial".

## F6 · Monte seu cartão de Natal + rodapé
- Campo "Seu nome" + escolha Time Panettone / Time Chocottone + 3 mensagens curtas. Preview ao vivo de um cartão 4:5
  (bom para stories) nas cores da marca. Botão "Baixar cartão" que gera um PNG via canvas.
- Rodapé: neve sutil (canvas leve), "Feliz Natal" grande em Fraunces, crédito "Conceito por Matheus Bezerra ·
  @dev.matheusbezerra" e o aviso de conceito.

Detalhes de qualidade em todas as fases: entrada de títulos com split por palavra, botões magnéticos, padrão gráfico
discreto (estrelas e mini panettones) nas seções creme. Nível de site premiado, não de template.