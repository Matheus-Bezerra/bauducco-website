# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router) · React · TypeScript estrito · Tailwind v4 (@theme) · GSAP + ScrollTrigger (@gsap/react) · Lenis · sharp · pnpm.
Mesma base do projeto anterior (../monster_energy). Outras libs só com motivo claro e depois de perguntar.

## Users

Principal: clientes e recrutadores que veem o reel no Instagram (@dev.matheusbezerra) e abrem o site para conferir.
Querem avaliar, em segundos, o nível de craft, de animação e de interação de quem fez.
Gravação do reel: desktop é o palco principal. O site precisa ser responsivo e funcionar perfeitamente no celular,
porque quem vem do Instagram abre pelo telefone.

## Product Purpose

Experiência conceitual de Natal para a Bauducco, peça de portfólio de Matheus Bezerra. Sucesso = um reel que prende
nos primeiros segundos (o hero) e um site que se sustenta quando o visitante explora por conta própria.
Redesign independente, sem vínculo ou aprovação da Bauducco.

## Positioning

Cada projeto do portfólio traz uma mecânica nova e não repete as anteriores (Vero Latte: caixa que abre no scroll,
padrão de picolés; Monster: clique na lata, seletor de 4 latas, Raio-X de números, palavra gigante em contorno,
catálogo em faixas). Aqui: laço de presente que se desfaz e panettone que se parte ao meio no hero, fita arrastável
Panettone × Chocottone, scroll horizontal com a massa que cresce e empurra as letras e cartão de Natal em PNG com o nome escrito em açúcar peneirado.

## Operating Context

Visitante chega pelo reel, rola o hero pinado, brinca com o divisor, acompanha a massa crescer até a mesa, vê mais produtos, monta e baixa um cartão (4:5, bom para stories)
e pode seguir para a loja oficial. Sem som automático.

## Capabilities and Constraints

- Conteúdo tipado em src/data/; nada de texto, link ou número fixo em componente.
- Sem preços.
- Cabeçalho sem caixa: só o logo e o link "Monte seu cartão", com a cor conforme o fundo. Aparece depois que o presente abre, some ao descer e volta ao subir. Sem links de seção, sem contador e sem faixa no topo.
- Animar só transform, opacity e clip-path; respeitar prefers-reduced-motion; 60 fps.
- Manter robots noindex e o aviso de conceito (só no rodapé).

## Brand Commitments

- Cores de partida (a conferir no site oficial): amarelo-ouro #FDB71A, marrom chocolate #4B2A1A,
  vermelho #D52B1E (só logo e detalhes), creme #FBF6EE.
- Fraunces (títulos 800–900) e Inter (texto).
- Tom de voz: caloroso, tradição, família. Português do Brasil.
- Clima natalino integrado, nunca clip-art: laço de presente no hero, fita de cetim nos times, neve sutil só no rodapé.

## Evidence on Hand

Textos conferidos em bauducco.com.br (19/12/2026):

- Panettone: "Massa macia, com frutas cristalizadas e uvas-passas, o sabor tradicional do Natal."
- Chocottone: "Criado pela Bauducco, massa macia com generosas gotas de chocolate."
- Fermentação natural: "A técnica usada há mais de 70 anos em nossos Pães, Panettones, Chocottone e Colombas."

Fotos de produto: só as oficiais da loja (lista em PROMPT-INICIAL.md, F1). Ilustrações do hero, dos times, da fermentação e do cartão: geradas por IA
com aprovação. Tudo com origem em public/img/CREDITS.md.
Não inventar ingredientes, pesos, tempos de fermentação, dados nutricionais, preços nem história da marca.
Imagens por IA só com aprovação.

## Product Principles

1. O hero é o reel: os primeiros segundos de scroll precisam ser a melhor coisa do site.
2. Mecânica nova a cada projeto; nada repetido do portfólio.
3. Natal pela matéria (laço, massa, miolo, ceia), não por enfeite.
4. Só fatos conferidos da marca; o resto é forma, movimento e interação.
5. Desktop impressiona, celular funciona sem concessão.

## Accessibility & Inclusion

Contraste AA. Interações (divisor, cartão, navbar) acessíveis por teclado e toque. prefers-reduced-motion respeitado
com versão estática de cada cena.
