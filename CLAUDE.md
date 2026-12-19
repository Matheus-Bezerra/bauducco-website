# Bauducco Natal · experiência conceitual

Redesign conceitual independente (portfólio de Matheus Bezerra · @dev.matheusbezerra). Sem vínculo ou aprovação da Bauducco.
O aviso de conceito aparece na faixa fixa do topo e no rodapé. Projeto de vitrine para reels no Instagram: as animações
precisam ser impressionantes, suaves (60 fps) e boas de gravar em tela.

## Princípio do portfólio
Cada projeto apresenta uma INOVAÇÃO. Não repetir mecânicas dos projetos anteriores:
- Vero Latte: caixa que abre no scroll, padrão de picolés.
- Monster: clicar na lata, seletor de 4 latas, "Raio-X" de números, palavra gigante em contorno, catálogo em faixas.
Aqui as mecânicas novas são: panettone que se parte ao meio no hero, divisor arrastável Panettone × Chocottone,
scroll horizontal com a massa crescendo e gerador de cartão de Natal em PNG.
Clima natalino integrado à experiência, nunca clip-art (nada de Papai Noel colado, gorro em tudo ou pisca-pisca):
o destaque natalino é o laço de presente no hero, mais a contagem para a ceia e a neve sutil só no rodapé. Sem som automático.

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
- Prioridade 1: fotos oficiais do site da Bauducco / loja oficial (lojabauducco.vtexassets.com, decoims.com/bauducco).
  Baixar com scripts/download-images.mjs (mesmo padrão do monster-energy): 1 pedido por vez, ~1 s de intervalo,
  sem contornar bloqueio (403/429/captcha: para e avisa), sem adivinhar URL.
- Prioridade 2: se a imagem não existir no site oficial, buscar na web (Google) preferindo fontes oficiais da marca
  ou bancos com licença livre (Unsplash, Pexels). Sempre registrar origem e link.
- Toda imagem salva em public/img/ com registro em public/img/CREDITS.md (arquivo, origem, URL, data).
  Gerar variantes webp/avif 640/960/1440 com sharp. Não alterar as fotos originais.
- Imagens geradas por IA só com minha aprovação explícita, registradas em CREDITS.md como "gerada por IA".
- Peças do hero (caixa, panettone em metades, passas, frutas, gotas) começam como SVG em camadas separadas,
  com comentário "TROCAR: nome-do-arquivo.png", para eu substituir por fotos recortadas depois.
- Permissão de uso das fotos não verificada: manter robots noindex e o aviso de conceito.

## Código
- Tema por seção via variáveis CSS (--bg, --bg2, --fg, --accent, --on).
- Animar só transform, opacity e clip-path. Respeitar prefers-reduced-motion.
- Server Components por padrão; "use client" só onde há interação, scroll ou GSAP.
- Lenis integrado ao ScrollTrigger (lenis.on("scroll", ScrollTrigger.update) + gsap.ticker).
- Sem any. Sem warnings no console. Contraste AA. Interações acessíveis por teclado e touch.

## Comandos
pnpm dev · pnpm lint · pnpm tsc --noEmit · pnpm build
Para conferir uma mudança, basta `pnpm tsc --noEmit` e `pnpm lint` (com o dev rodando). `pnpm build` só quando eu pedir.

## Git
SÓ fazer commit com minha aprovação explícita no chat. Ao terminar uma mudança, mostrar o que mudou, propor a mensagem
de commit e esperar meu "ok". Conventional Commits em português (tipo(escopo): descrição no imperativo, minúsculas).
Branch própria, commits por fase. NUNCA git push, nem alterar remotes ou abrir PR. Sem --force nem reescrever histórico.