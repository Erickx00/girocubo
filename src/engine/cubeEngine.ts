import Cube from "cubejs";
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

export const FACE_NAMES: Record<Face, string> = {
  U: "Topo",
  R: "Direita",
  F: "Frente",
  D: "Base",
  L: "Esquerda",
  B: "Trás",
};
export const COLOR_LABELS: Record<string, string> = {
  U: "branco",
  R: "vermelho",
  F: "verde",
  D: "amarelo",
  L: "laranja",
  B: "azul",
};
export const ALL_STICKER_HIGHLIGHTS = Array.from({ length: 54 }, (_, i) => i);
export function describeMove(move: Move) {
  const direction = move.endsWith("2")
    ? "meia-volta"
    : move.endsWith("'")
      ? "anti-horário"
      : "horário";
  return FACE_NAMES[move[0] as Face] + " · " + direction;
}

export function inverse(move: Move): Move {
  if (move.endsWith("2")) return move;
  const face = move[0] as Face;
  return move.endsWith("'") ? face : `${face}'`;
}

export function applyMoves(state: string, moves: Move[]) {
  return moves.length
    ? Cube.fromString(state).move(moves.join(" ")).asString()
    : state;
}

export const EXAMPLE_SCRAMBLE = "R U R' U' F2 D L2 B' U2";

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
    goal: "Gire a face esquerda meia-volta para trocar as peças de cima e de baixo.",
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

export const EXAMPLE_SOLUTION = EXAMPLE_STAGES.flatMap((stage) => stage.moves);
export const EXAMPLE_STATE = new Cube().move(EXAMPLE_SCRAMBLE).asString();

function parity(permutation: number[]) {
  let inversions = 0;
  permutation.forEach((piece, i) => {
    for (let j = 0; j < i; j++) if (permutation[j] > piece) inversions++;
  });
  return inversions % 2;
}
export function validateFacelets(s: string): string {
  if (s.length !== 54 || /[^URFDLB]/.test(s))
    return "Preencha os 54 adesivos do cubo.";
  const wrong = FACE_ORDER.map((f) => ({
    face: f,
    count: [...s].filter((x) => x === f).length,
  })).filter(({ count }) => count !== 9);
  if (wrong.length)
    return (
      "Cada cor precisa aparecer 9 vezes. Confira " +
      wrong
        .map(({ face, count }) => COLOR_LABELS[face] + " (" + count + ")")
        .join(", ") +
      "."
    );
  const misplaced = FACE_ORDER.filter((f, i) => s[i * 9 + 4] !== f);
  if (misplaced.length)
    return (
      "Confira o centro de cada face indicada — " +
      misplaced.map((f) => FACE_NAMES[f]).join(", ") +
      "."
    );
  const cube = Cube.fromString(s);
  // cubejs leaves unmatched pieces at their default position. Require a lossless round trip.
  const normalized = cube.asString();
  const mismatch = [...s].findIndex((code, i) => normalized[i] !== code);
  if (mismatch !== -1)
    return `Combinação impossível. Confira a face ${FACE_NAMES[FACE_ORDER[Math.floor(mismatch / 9)]]}, linha ${Math.floor((mismatch % 9) / 3) + 1}, coluna ${(mismatch % 3) + 1} e as cores vizinhas.`;
  const { cp, co, ep, eo } = cube.toJSON();
  for (const [pieces, kind, names] of [
    [cp, "Quina", ["URF", "UFL", "ULB", "UBR", "DFR", "DLF", "DBL", "DRB"]],
    [
      ep,
      "Aresta",
      ["UR", "UF", "UL", "UB", "DR", "DF", "DL", "DB", "FR", "FL", "BL", "BR"],
    ],
  ] as const) {
    const duplicate = pieces.find((p, i) => pieces.indexOf(p) !== i);
    if (duplicate !== undefined)
      return (
        kind +
        " repetida. Confira as peças com " +
        [...names[duplicate]].map((c) => COLOR_LABELS[c]).join(", ") +
        "."
      );
  }
  if (eo.reduce((a, b) => a + b, 0) % 2)
    return "Há uma aresta invertida. Confira as duas cores das peças entre os cantos.";
  if (co.reduce((a, b) => a + b, 0) % 3)
    return "Há uma quina torcida. Confira a ordem das três cores nos cantos.";
  if (parity(cp) !== parity(ep))
    return "Troca impossível entre peças. Confira a posição das arestas e quinas, principalmente nas faces opostas.";
  return "";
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
    hint: "Encontre a quina pelas três cores e posicione-a abaixo do lugar certo.",
    moves: ["R'", "D'", "R"],
  },
  {
    title: "Camada do meio",
    goal: "Coloque as quatro arestas sem amarelo na camada central.",
    hint: "Vire o cubo com o amarelo para cima e mantenha o verde à frente.",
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

// Build a continuous example backwards so that each sequence ends at its intended milestone.
// After the white layer we turn the whole cube over, keeping green facing forward.
function buildLessons() {
  let goal = new Cube().move("z2").asString();
  return STEPS.slice()
    .reverse()
    .map((stage) => {
      if (stage === STEPS[1])
        goal = Cube.fromString(goal).move("z2").asString();
      const start = applyMoves(
        goal,
        stage.moves.slice().reverse().map(inverse),
      );
      goal = start;
      return { ...stage, start };
    })
    .reverse();
}
export const LESSONS = buildLessons();

export function lessonHighlights(step: number, state: string) {
  if (step === 5) return ALL_STICKER_HIGHLIGHTS;
  const indices: number[] = [];
  // Each pair or triple is one physical piece in cubejs facelet order.
  const edges = [
    [5, 10],
    [7, 19],
    [3, 37],
    [1, 46],
    [32, 16],
    [28, 25],
    [30, 43],
    [34, 52],
    [23, 12],
    [21, 41],
    [50, 39],
    [48, 14],
  ];
  const corners = [
    [8, 9, 20],
    [6, 18, 38],
    [0, 36, 47],
    [2, 45, 11],
    [29, 26, 15],
    [27, 44, 24],
    [33, 53, 42],
    [35, 17, 51],
  ];
  for (const piece of [...edges, ...corners]) {
    const colors = piece.map((i) => state[i]);
    if (colors.includes("U")) {
      if (step > 0 || piece.length === 2) indices.push(...piece);
    } else if (colors.includes("D")) {
      if (step === 4 || (step === 3 && piece.length === 2)) {
        indices.push(...piece.filter((i) => state[i] === "D"));
      }
    } else if (step >= 2) indices.push(...piece);
  }
  indices.push(step < 2 ? 4 : 31, 13, 22, 40, 49);
  if (step >= 3) indices.push(4);
  return indices;
}
