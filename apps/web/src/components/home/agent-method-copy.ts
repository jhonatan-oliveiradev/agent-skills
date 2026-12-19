export const methodCopy = {
  "pt-BR": {
    title: "Anatomia de uma skill",
    example: "Exemplo: a entrada de um acervo digital.",
    steps: [
      ["Entrada", "“Melhore esta tela.” As duas ações parecem ter a mesma importância."],
      ["Método", "Dê destaque a “Ver peças”. Deixe o link sobre o acervo em segundo plano."],
      ["Verificação", "Use Tab até “Ver peças” e pressione Enter. O foco tem que estar visível."],
    ],
    archive: "Acervo", explore: "Ver peças", about: "Sobre o acervo",
    opened: "Peças do acervo", return: "Voltar ao início", skill: "Ler a skill de sistemas de interface",
    pieces: ["Esfera armilar", "Fragmento de coluna", "Cavalo de xadrez"],
  },
  en: {
    title: "Anatomy of a skill",
    example: "Example: the entrance to a digital collection.",
    steps: [
      ["Input", "“Improve this screen.” Both actions look equally important."],
      ["Method", "Make “View pieces” the primary action. Give the about link less weight."],
      ["Verification", "Tab to “View pieces” and press Enter. The focus indicator must be visible."],
    ],
    archive: "Collection", explore: "View pieces", about: "About the collection",
    opened: "Pieces in the collection", return: "Back to the entrance", skill: "Read the interface systems skill",
    pieces: ["Armillary sphere", "Column fragment", "Chess knight"],
  },
} as const;
