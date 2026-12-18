import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFile(resolve(root, path), "utf8");
const [app, scene, lessons, player, playback, workbench, worker, packageJson] =
  await Promise.all([
    read("src/App.tsx"),
    read("src/engine/cubeScene.ts"),
    read("src/components/Lessons.tsx"),
    read("src/components/Playback.tsx"),
    read("src/hooks/usePlayback.ts"),
    read("src/components/Workbench.tsx"),
    read("src/engine/solver.worker.ts"),
    read("package.json").then(JSON.parse),
  ]);
const {
  EXAMPLE_STATE,
  EXAMPLE_SOLUTION,
  SOLVED,
  applyMoves,
  validateFacelets,
  LESSONS,
  lessonHighlights,
  ALL_STICKER_HIGHLIGHTS,
} = await import("../src/engine/cubeEngine.ts");
const cross = applyMoves(LESSONS[0].start, LESSONS[0].moves);
const lit = lessonHighlights(0, cross);
const swappedCenters = [...SOLVED];
[swappedCenters[4], swappedCenters[13]] = ["R", "U"];
const checks = [
  [
    "Preferência de áudio persistida",
    app.includes("girocubo-sound") && app.includes("localStorage.setItem"),
  ],
  [
    "Sons respeitam o controle",
    /playUiSound\("turn",\s*sound\)/.test(workbench) &&
      /playUiSound\("turn",\s*sound\)/.test(playback),
  ],
  [
    "Exemplo resolve o embaralhamento",
    applyMoves(EXAMPLE_STATE, EXAMPLE_SOLUTION) === SOLVED,
  ],
  ["Exemplo passa pela validação física", !validateFacelets(EXAMPLE_STATE)],
  [
    "Tamanho e centros são validados",
    Boolean(
      validateFacelets("") &&
      validateFacelets(swappedCenters.join("")).includes("centro"),
    ),
  ],
  [
    "Contagem inválida é rejeitada",
    Boolean(validateFacelets(SOLVED.slice(1) + "D")),
  ],
  [
    "Controles de reprodução disponíveis",
    ["Voltar", "Reiniciar", "Pausar", "Avançar", "Reproduzir"].every((label) =>
      player.includes(label),
    ),
  ],
  [
    "Aulas e exemplo usam sequências próprias",
    /usePlayback\(\s*current.start/.test(lessons) &&
      /usePlayback\(\s*EXAMPLE_STATE/.test(lessons),
  ],
  [
    "Destaques chegam ao modelo",
    lessons.includes("highlightIndices={highlights}") &&
      scene.includes("view.highlightIndices"),
  ],
  [
    "Cruz alinhada com os centros",
    [1, 3, 4, 5, 7, 10, 19, 37, 46].every(
      (i) => lit.includes(i) && cross[i] === SOLVED[i],
    ),
  ],
  [
    "Conclusão ilumina todos os adesivos",
    lessons.includes("ALL_STICKER_HIGHLIGHTS") &&
      new Set(ALL_STICKER_HIGHLIGHTS).size === 54,
  ],
  [
    "Giros rápidos finalizam a animação anterior",
    scene.includes("active?.progress(1)"),
  ],
  [
    "Solucionador verifica o resultado antes de exibi-lo",
    worker.includes("isMove") && worker.includes("!== SOLVED"),
  ],
  [
    "Revisão e testes disponíveis",
    Boolean(packageJson.scripts.review && packageJson.scripts.test),
  ],
  [
    "Verificação de TypeScript disponível",
    packageJson.scripts.typecheck.includes("tsc --noEmit"),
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
  "Escopo: verificação do motor e inspeção estática da interface. Nenhuma correção automática.",
  "",
  "## Verificações",
  "",
  ...checks.map(
    ([name, passed]) => `- ${passed ? "PASSOU" : "REVISAR"} — ${name}`,
  ),
  "",
  "## Itens para confirmar manualmente",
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
    : ["Nenhuma divergência detectada nos contratos avaliados.", ""]),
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
if (confirmed.length) process.exitCode = 1;
