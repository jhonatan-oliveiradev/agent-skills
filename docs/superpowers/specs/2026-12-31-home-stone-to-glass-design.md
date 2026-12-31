# Home "Da pedra ao vidro" — design

**Status:** direção aprovada por Jhonatan em 2026-12-31. Escopo: somente a home do Studio.

## Intenção
A home abre com uma imagem forte (estátua vendada) e depois vira uma pilha de seções com o mesmo fade.
O redesenho transforma o scroll em uma história: o agente tem ferramentas (pedra), recebe um método (vidro).

## Cenas
| # | Cena | Fundo | Gesto |
| --- | --- | --- | --- |
| 1 | Hero | azul `#372cf8` | luz percorre a estátua, pedra vira vidro, "Dê a ele um método." ocupa a tela |
| 2 | Pedido e método | verde do tecido `#256b47` | câmera entra na venda; a mão sobe com o cubo |
| 3 | Anatomia | azul | abre a partir do cubo; três etapas avançam com o scroll |
| 4 | Cases | pedra, azul, preto | um case por tela, cada um cobre o anterior |
| 5 | Índice e packs | preto | peças em grande formato; packs em lista |
| 6 | Instalação e fechamento | azul até o oceano | estátua de vidro volta e afunda no footer |

## Regras
- Títulos somente em Instrument Sans. Cores: azul, verde, pedra e preto.
- Textos, links, PT/EN, GSAP e Lenis mantidos. Nenhuma dependência nova.
- Cenas fixas só com largura ≥ 1000px, altura ≥ 640px e sem `prefers-reduced-motion`.
  Fora disso, e sem JavaScript, a página é um fluxo normal e completo.
- Pin por `position: sticky`; um único dono por propriedade animada.
- A home tem a mesma arte nos temas claro e escuro.

## Caminhos considerados
1. **Imagens atuais + scroll (escolhido):** usa o par pedra/vidro, já alinhado pixel a pixel.
2. **3D em tempo real:** mais liberdade de câmera; exige modelagem e pesa no mobile.
3. **Polir o que existe:** rápido, mas não muda o patamar.

## Fora do escopo
Estátua sem a venda (exige gerar imagem), páginas internas, Career Lab e footer.
