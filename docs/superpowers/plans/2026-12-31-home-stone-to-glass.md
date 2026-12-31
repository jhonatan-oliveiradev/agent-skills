# Home "Da pedra ao vidro" — plano

**Goal:** transformar a home em seis cenas contínuas guiadas pelo scroll.
**Architecture:** `page.tsx` compõe as cenas em `components/home/cinema/`. O CSS base é o fluxo estático;
`[data-cinema="on"]`, aplicado por `CinemaMotion`, ativa as cenas fixas. `useScrollSteps` liga scroll a etapas.
**Tech Stack:** Next 16, React 19, GSAP ScrollTrigger, Lenis, CSS.
**Spec:** `docs/superpowers/specs/2026-12-31-home-stone-to-glass-design.md`

## Review Focus
- Movimento reduzido: nada fixo, nada oculto.
- Janela baixa ou estreita: fluxo normal, sem corte de conteúdo.
- Redimensionar atravessando o breakpoint: volta ao estado estático.
- Teclado: abas e índice levam o scroll à etapa correspondente e mantêm o foco.
- Navegar para outra página e voltar: header e scroll sem resíduo.

## Tasks
- [x] 1. `scroll-steps.ts` (`stepAt`, `offsetForStep`) com testes; hook `useScrollSteps`.
- [x] 2. Hero com `glass-cloth.webp`, luz e passagem para o verde.
- [x] 3. Pedido/método e Anatomia com etapas por scroll.
- [x] 4. Cases em tela cheia.
- [x] 5. Índice em galeria e packs em lista.
- [x] 6. Instalação, fechamento e transição para o footer.
- [x] 7. Remover CSS substituído, atualizar contratos, rodar testes, typecheck, lint, build e QA visual.

## Notas para continuidade
- **Validar a home sempre na build de produção.** Em dev, o Strict Mode executa os efeitos duas vezes e escondeu
  um erro real: `ScrollTrigger.isActive` é `undefined` até o primeiro refresh, e `toggleAttribute` com `undefined`
  alterna o atributo. Coberto por `scenes.test.ts`.
- Foco por teclado: `followFocus` leva o scroll até a cena que contém o controle focado.
- `glass-cloth.webp` é `glass.webp` com a venda recortada de `stone.webp`. O `glass.webp` ficou sem uso.
- Pendências anteriores a este trabalho, fora do escopo: voltar para uma URL com `#product-demo` mantém o conteúdo
  da página anterior (reproduzido também na `main`); CSS `product-*` antigo ainda em arquivos compartilhados.
- Falta medir fluidez em aparelhos reais; o QA usou Chromium sem GPU.
