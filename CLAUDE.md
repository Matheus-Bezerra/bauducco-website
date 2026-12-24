# Bauducco Natal · experiência conceitual

Redesign conceitual independente (portfólio de Matheus Bezerra · @dev.matheusbezerra). Sem vínculo ou aprovação da Bauducco.
O aviso de conceito aparece só no rodapé. Projeto de vitrine para reels no Instagram: as animações
precisam ser impressionantes, suaves (60 fps) e boas de gravar em tela.

## Trabalho por fatias (ênfase)
O projeto é feito em fatias (F0 a F6, em PROMPT-INICIAL.md). Uma fatia por vez, sem adiantar trabalho da próxima.
Ao fim de cada fatia: parar, mostrar o que mudou, propor o commit e esperar meu "ok". Não avançar sem ele.
O checkbox da fatia em PROMPT-INICIAL.md só é marcado ([x]) depois que eu aprovar e pedir o commit; o check entra
no mesmo commit. Fatia sem minha aprovação continua [ ], mesmo que o código esteja pronto e passando.
Novas seções além das fatias só depois de F0 a F6 aprovadas, e combinadas comigo.

## Princípio do portfólio
Cada projeto apresenta uma INOVAÇÃO. Não repetir mecânicas dos projetos anteriores:
- Vero Latte: caixa que abre no scroll, padrão de picolés.
- Monster: clicar na lata, seletor de 4 latas, "Raio-X" de números, palavra gigante em contorno, catálogo em faixas.
Aqui as mecânicas novas são: laço que se puxa para abrir o presente e panettone que se parte ao meio no hero,
fita arrastável que troca o recheio entre Panettone e Chocottone, scroll horizontal com a massa que cresce e empurra as letras e gerador de cartão de Natal em PNG.
Clima natalino integrado à experiência, nunca clip-art (nada de Papai Noel colado, gorro em tudo ou pisca-pisca):
o destaque natalino é o laço de presente no hero, mais a neve sutil só no rodapé. Sem contador na navbar. Sem som automático.

## Referência de estilo: ../monster-energy
Meu projeto anterior fica na pasta irmã ../monster-energy. Use como referência do MEU jeito de criar sites:
estrutura de pastas, src/data tipado, tema por seção, componentes, padrões de GSAP, scripts e o CLAUDE.md dele.
Reaproveite a organização e a qualidade, nunca as mecânicas visuais (ver "Princípio do portfólio"). Só leitura: não altere nada lá.

## Stack
Next.js (App Router) · React · TypeScript estrito · Tailwind v4 (@theme) · GSAP + ScrollTrigger (@gsap/react) · Lenis · sharp · pnpm.
Mesma base do projeto monster-energy. Outras libs só com motivo claro e depois de perguntar.

## Identidade visual (referência: bauducco.com.br)
- Amarelo-ouro (principal), marrom chocolate (textos, botões), vermelho (só logo e detalhes), creme (fundos).
  Tons iniciais: #FDB71A, #4B2A1A, #D52B1E, #FBF6EE. Conferir com o conta-gotas no site oficial e ajustar no @theme.
- Títulos: Fraunces (800–900). Texto: Inter. Via next/font.
- Tom de voz: caloroso, tradição, família. Português do Brasil.

## Regras de conteúdo
- Conteúdo em src/data/, tipado. Nada de texto, link ou número fixo em componente.
- Não inventar ingredientes, pesos, tempos de fermentação, dados nutricionais, preços ou história da marca.
  Textos de produto só do site oficial, com fonte e data de consulta.
- Textos já conferidos em bauducco.com.br (19/12/2026):
  - Panettone: "Massa macia, com frutas cristalizadas e uvas-passas, o sabor tradicional do Natal."
  - Chocottone: "Criado pela Bauducco, massa macia com generosas gotas de chocolate."
  - Fermentação natural: "A técnica usada há mais de 70 anos em nossos Pães, Panettones, Chocottone e Colombas."
- Sem preços no site.

## Imagens
- Fotos do site oficial (bauducco.com.br / loja oficial) primeiro; se não houver, buscar na web. Baixar por script,
  no padrão do ../monster-energy/scripts/download-images.mjs, com origem registrada em public/img/CREDITS.md.
- Imagens por IA só com minha aprovação. Peças do hero começam em SVG por camadas ("TROCAR: arquivo.png").
- Manter robots noindex e o aviso de conceito.

## Código
- Tema por seção via variáveis CSS (--bg, --bg2, --fg, --accent, --on).
- Animar só transform, opacity e clip-path. Respeitar prefers-reduced-motion.
- Server Components por padrão; "use client" só onde há interação, scroll ou GSAP.
- Lenis integrado ao ScrollTrigger (lenis.on("scroll", ScrollTrigger.update) + gsap.ticker).
- Sem comentários no código (TS, TSX, CSS, mjs). Nomes claros no lugar. Única exceção: "TROCAR: arquivo.png" nas peças SVG.
- Sem any. Sem warnings no console. Contraste AA. Interações acessíveis por teclado e touch.

## Comandos
pnpm dev · pnpm lint · pnpm tsc --noEmit · pnpm build
Para conferir uma mudança, basta `pnpm tsc --noEmit` e `pnpm lint` (com o dev rodando). `pnpm build` só quando eu pedir.

## Git
SÓ fazer commit com minha aprovação explícita no chat. Ao terminar uma mudança, mostrar o que mudou, propor a mensagem
de commit e esperar meu "ok". Conventional Commits em português (tipo(escopo): descrição no imperativo, minúsculas).
Branch própria, commits por fase. NUNCA git push, nem alterar remotes ou abrir PR. Sem --force nem reescrever histórico.