import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFile(resolve(root, path), "utf8");
const [app, cube, engine, audio, packageJson] = await Promise.all([
  read("src/App.jsx"),
  read("src/components/Cube3D.jsx"),
  read("src/engine/cubeEngine.js"),
  read("src/engine/uiAudio.js"),
  read("package.json").then(JSON.parse),
]);
const [
  { EXAMPLE_STATE, EXAMPLE_SOLUTION, SOLVED, validateFacelets },
  { default: Cube },
] = await Promise.all([
  import("../src/engine/cubeEngine.js"),
  import("cubejs"),
]);

const checks = [
  ["Preferência de áudio persistida", /girocubo-sound/.test(app)],
  [
    "Sons respeitam o estado do controle",
    /playUiSound\("turn", !mute\)/.test(app),
  ],
  [
    "Exemplo de cubo resolve até o estado padrão",
    Cube.fromString(EXAMPLE_STATE).move(EXAMPLE_SOLUTION.join(" ")).isSolved(),
  ],
  ["Validador aceita o cubo resolvido", validateFacelets(SOLVED) === ""],
  [
    "Validador rejeita contagem inválida",
    Boolean(validateFacelets(SOLVED.slice(0, -1) + "U")),
  ],
  ["Exemplo válido está declarado", /EXAMPLE_STATE\s*=/.test(engine)],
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
    "Destaque visual não altera estado lógico",
    /highlightIndices/.test(cube) && !/setFacelets.*highlight/i.test(app),
  ],
  ["Animações de giros usam fila", /turnQueue\.current\.push/.test(cube)],
  [
    "Comando de revisão está disponível",
    typeof packageJson.scripts?.review === "string",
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
