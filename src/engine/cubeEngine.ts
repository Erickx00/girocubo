export const COLORS: Record<string, number> = {
  white: 0xf4f0e8,
  yellow: 0xffd735,
  green: 0x18a879,
  blue: 0x2875e8,
  red: 0xf04d43,
  orange: 0xff8a32,
  black: 0x17191d,
};
export const COLOR_NAMES: Record<string, string> = {
  U: "white",
  R: "red",
  F: "green",
  D: "yellow",
  L: "orange",
  B: "blue",
};
export type Face = "U" | "R" | "F" | "D" | "L" | "B";
export type Move = Face | `${Face}'` | `${Face}2`;
export const FACE_ORDER: Face[] = ["U", "R", "F", "D", "L", "B"];
export const MOVES: Move[] = [
  "U",
  "U'",
  "U2",
  "D",
  "D'",
  "D2",
  "R",
  "R'",
  "R2",
  "L",
  "L'",
  "L2",
  "F",
  "F'",
  "F2",
  "B",
  "B'",
  "B2",
];
export function isMove(value: string): value is Move {
  return MOVES.includes(value as Move);
}
export const SOLVED = FACE_ORDER.map((f) => f.repeat(9)).join("");
// Four white edge stickers plus the four matching side stickers (U, R, F, D, L, B facelet order).
export const WHITE_CROSS_HIGHLIGHTS = [1, 3, 5, 7, 10, 19, 37, 46];
export const ALL_STICKER_HIGHLIGHTS = Array.from(
  { length: 54 },
  (_, index) => index,
);
export const EXAMPLE_SCRAMBLE = "R U R' U' F2 D L2 B' U2";
export const EXAMPLE_SOLUTION: Move[] = [
  "U2",
  "B",
  "L2",
  "D'",
  "F2",
  "U",
  "R",
  "U'",
  "R'",
];
export const EXAMPLE_STATE =
  "DDDFUDBBURBBLRUDFLLUFBFFRLRUDFUDUFRULRDDLLULBRFFRBRBBL";
export interface TutorialStage {
  title: string;
  goal: string;
  hint?: string;
  moves: Move[];
}
export const EXAMPLE_STAGES: TutorialStage[] = [
  {
    title: "Observe o topo",
    goal: "Comece girando o topo e veja como as peças mudam de posição.",
    moves: ["U2"],
  },
  {
    title: "Traga as peças azuis",
    goal: "A face de trás se move para reorganizar as peças do cubo.",
    moves: ["B"],
  },
  {
    title: "Ajuste a camada esquerda",
    goal: "Um giro duplo da esquerda reposiciona duas camadas de peças.",
    moves: ["L2"],
  },
  {
    title: "Alinhe a base",
    goal: "Gire a base para aproximar as peças de seus centros.",
    moves: ["D'"],
  },
  {
    title: "Reorganize a frente",
    goal: "A meia-volta da frente corrige a orientação deste grupo.",
    moves: ["F2"],
  },
  {
    title: "Complete o exemplo",
    goal: "Finalize com estes giros; o cubo volta ao estado resolvido.",
    moves: ["U", "R", "U'", "R'"],
  },
];
export const faceSlice = (facelet: string, face: Face): string =>
  facelet.slice(FACE_ORDER.indexOf(face) * 9, FACE_ORDER.indexOf(face) * 9 + 9);
export function validateFacelets(s: string): string {
  if (typeof s !== "string" || s.length !== 54)
    return "Preencha os 54 adesivos do cubo.";
  const counts = Object.fromEntries(
    FACE_ORDER.map((f) => [f, [...s].filter((x) => x === f).length]),
  );
  const wrong = Object.entries(counts).filter(([, n]) => n !== 9);
  if (wrong.length)
    return `Cada cor precisa aparecer 9 vezes. ${wrong.map(([f, n]) => `${COLOR_NAMES[f]}: ${n}`).join("; ")}.`;
  const misplaced = FACE_ORDER.filter((f, i) => s[i * 9 + 4] !== f);
  if (misplaced.length)
    return `Os centros precisam ficar fixos: confira ${misplaced.map((f) => COLOR_NAMES[f]).join(", ")}.`;
  return "";
}
export async function solveFacelets(facelets: string): Promise<Move[]> {
  const error = validateFacelets(facelets);
  if (error) throw new Error(error);
  const { default: Cube } = await import("cubejs");
  Cube.initSolver();
  const state = Cube.fromString(facelets);
  const alg = state.solve();
  if (!alg || !Cube.fromString(facelets).move(alg).isSolved())
    throw new Error("O solucionador não encontrou uma sequência válida.");
  if (!alg.trim()) return [];
  const moves = alg.trim().split(/\s+/);
  if (!moves.every(isMove))
    throw new Error("O solucionador retornou um movimento desconhecido.");
  return moves;
}
export const STEPS: TutorialStage[] = [
  {
    title: "Cruz branca",
    goal: "Forme uma cruz branca e combine cada lateral com seu centro.",
    hint: "Olhe primeiro para o centro branco e alinhe as cores laterais.",
    moves: ["F", "R", "U"],
  },
  {
    title: "Quinas brancas",
    goal: "Complete a face branca encaixando os quatro cantos.",
    hint: "Encontre a quina pelas três cores e leve-a acima do lugar certo.",
    moves: ["R'", "D'", "R"],
  },
  {
    title: "Camada do meio",
    goal: "Coloque as quatro arestas sem amarelo na camada central.",
    hint: "Combine a cor da frente com o centro antes de inserir.",
    moves: ["U", "R", "U'", "R'", "U'", "F'", "U", "F"],
  },
  {
    title: "Cruz amarela",
    goal: "Faça uma cruz amarela no topo; os cantos podem esperar.",
    hint: "Observe apenas as arestas amarelas de cima.",
    moves: ["F", "R", "U", "R'", "U'", "F'"],
  },
  {
    title: "Face amarela",
    goal: "Vire as quinas até deixar todo o topo amarelo.",
    hint: "Mantenha o amarelo para cima e repita o padrão com calma.",
    moves: ["R", "U", "R'", "U", "R", "U2", "R'"],
  },
  {
    title: "Últimas peças",
    goal: "Posicione quinas e arestas para completar o cubo.",
    hint: "Os centros mostram onde cada cor deve terminar.",
    moves: [
      "R",
      "U",
      "R'",
      "U'",
      "R'",
      "F",
      "R2",
      "U'",
      "R'",
      "U'",
      "R",
      "U",
      "R'",
      "F'",
    ],
  },
];
