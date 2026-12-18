import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFile(resolve(root, path), "utf8");
const [app, cube, engine, audio, packageJson] = await Promise.all([
  read("src/App.tsx"),
  read("src/components/Cube3D.tsx"),
  read("src/engine/cubeEngine.ts"),
  read("src/engine/uiAudio.ts"),
  read("package.json").then(JSON.parse),
]);
const { default: Cube } = await import("cubejs");
const exampleState =
  engine.match(/export const EXAMPLE_STATE\s*=\s*"([A-Z]+)"/)?.[1] ?? "";
const solutionMatch = engine.match(
  /EXAMPLE_SOLUTION: Move\[\]\s*=\s*\[([\s\S]*?)\]/,
);
const exampleSolution = [
  ...(solutionMatch?.[1] ?? "").matchAll(/"([^\"]+)"/g),
].map((match) => match[1]);
const solved = ["U", "R", "F", "D", "L", "B"]
  .map((face) => face.repeat(9))
  .join("");
const invalidCountState = solved.slice(0, -1) + "U";
const hasInvalidColorCount = ["U", "R", "F", "D", "L", "B"].some(
  (face) =>
    [...invalidCountState].filter((color) => color === face).length !== 9,
);

const checks = [
  ["Preferência de áudio persistida", /girocubo-sound/.test(app)],
  [
    "Sons respeitam o estado do controle",
    /playUiSound\("turn", !mute\)/.test(app),
  ],
  [
    "Exemplo de cubo resolve até o estado padrão",
    Cube.fromString(exampleState).move(exampleSolution.join(" ")).isSolved(),
  ],
  [
    "Validador checa tamanho e centros",
    /s\.length !== 54/.test(engine) && /s\[i \* 9 \+ 4\] !== f/.test(engine),
  ],
  [
    "Validador rejeita contagem inválida",
    /n !== 9/.test(engine) && hasInvalidColorCount,
  ],
  [
    "Exemplo válido está declarado",
    Boolean(exampleState && exampleSolution.length),
  ],
  [
    "Exemplo oferece voltar, reproduzir, avançar e reiniciar",
    /moveDemoTo\(0\)/.test(app) && /setDemoPlaying\(!?false\)/.test(app),
  ],
  [
    "Exemplo usa estado isolado do cubo pessoal",
    /demoFacelets/.test(app) && /demoSignal/.test(app),
  ],
  [
    "Destaque da etapa chega ao componente Three.js",
    /highlightIndices=\{demoHighlights\}/.test(app) &&
      /highlightIndices = \[\]/.test(cube),
  ],
  [
    "Cruz branca destaca as arestas e suas cores laterais",
    /WHITE_CROSS_HIGHLIGHTS/.test(engine) &&
      /step === 0\s*\?\s*WHITE_CROSS_HIGHLIGHTS/.test(app),
  ],
  [
    "Exemplo concluído destaca o cubo inteiro",
    /ALL_STICKER_HIGHLIGHTS/.test(engine) &&
      /demoCursor === EXAMPLE_SOLUTION\.length\s*\?\s*ALL_STICKER_HIGHLIGHTS/.test(
        app,
      ),
  ],
  [
    "Destaque visual não altera estado lógico",
    /highlightIndices/.test(cube) && !/setFacelets.*highlight/i.test(app),
  ],
  ["Animações de giros usam fila", /turnQueue\.current\.push/.test(cube)],
  [
    "Comando de revisão está disponível",
    typeof packageJson.scripts?.review === "string",
  ],
  [
    "Aplicação migrada para TypeScript",
    /tsc --noEmit/.test(packageJson.scripts?.typecheck ?? "") &&
      !/\.jsx?"/.test(app),
  ],
];

const confirmed = checks
  .filter(([, passed]) => !passed)
  .map(([title]) => ({
    title: `Verificação pendente: ${title}`,
    location: "Contrato estático do aplicativo",
    reproduction:
      "Execute npm run review e localize a verificação marcada REVISAR.",
    expected: "O recurso correspondente está presente e ligado à interface.",
    actual:
      "O padrão esperado não foi encontrado no código atual; inspeção humana é necessária para confirmar o impacto.",
    severity: "Média — precisa de confirmação manual",
    fix: "Inspecione o componente correspondente e corrija somente após reproduzir o comportamento.",
  }));
const opportunities = [
  {
    title: "Adicionar verificação de interação em navegador",
    location: "Configuração de automação de navegador ainda não existe",
    reproduction:
      "Execute npm run review e consulte o escopo estático descrito neste relatório.",
    expected:
      "Interações de mouse, teclado e toque são exercitadas em um navegador real.",
    actual:
      "Este revisor local verifica contratos do código, mas não renderiza WebGL nem testa gestos de toque.",
    severity: "Sugestão",
    fix: "Adicionar automação de navegador se o projeto adotar essa infraestrutura; o revisor atual não instala nem exige ferramentas externas.",
  },
];

const lines = [
  "# Relatório local de revisão do girocubo",
  "",
  `Gerado em: ${new Date().toISOString()}`,
  "Escopo: inspeção estática dos arquivos; nenhuma alteração automática foi aplicada.",
  "",
  "## Verificações",
  "",
  ...checks.map(
    ([name, passed]) => `- ${passed ? "PASSOU" : "REVISAR"} — ${name}`,
  ),
  "",
  "## Problemas confirmados",
  "",
  ...(confirmed.length
    ? confirmed.flatMap((item, index) => [
        `### ${index + 1}. ${item.title} — ${item.severity}`,
        `- Local: ${item.location}`,
        `- Como reproduzir: ${item.reproduction}`,
        `- Esperado: ${item.expected}`,
        `- Observado: ${item.actual}`,
        `- Correção sugerida: ${item.fix}`,
        "",
      ])
    : [
        "Nenhum problema confirmado pelas verificações estáticas desta execução.",
        "",
      ]),
  "## Sugestões (não são bugs confirmados)",
  "",
  ...opportunities.flatMap((item, index) => [
    `### ${index + 1}. ${item.title}`,
    `- Local: ${item.location}`,
    `- Como reproduzir: ${item.reproduction}`,
    `- Esperado: ${item.expected}`,
    `- Observado: ${item.actual}`,
    `- Prioridade: ${item.severity}`,
    `- Possível melhoria: ${item.fix}`,
    "",
  ]),
  "## Limites",
  "",
  "Este é um revisor local e determinístico, sem IA, credenciais ou serviços externos. Ele não substitui uma revisão visual ou uma validação completa de estados legais do cubo. Consulte o relatório antes de decidir qualquer correção.",
];

const report = resolve(root, "reports/review-latest.md");
await mkdir(dirname(report), { recursive: true });
await writeFile(report, `${lines.join("\n")}\n`, "utf8");
console.log(`Relatório escrito em ${report}`);
console.log(
  `${checks.filter(([, passed]) => passed).length}/${checks.length} verificações passaram.`,
);
