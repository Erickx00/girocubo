# girocubo

Site em React e TypeScript para aprender a montar o cubo mágico 3×3.

## Desenvolvimento

Use Node.js 22.18+ ou 24+ para que os scripts possam importar TypeScript diretamente. A aplicação foi verificada com Node.js 26.

```sh
npm ci
npm run dev
```

| Comando             | Finalidade                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------ |
| `npm run typecheck` | Verificar TypeScript estrito                                                                                 |
| `npm test`          | Exercitar os giros, o exemplo, os objetivos das aulas e posições inválidas                                   |
| `npm run review`    | Gerar [relatório local](reports/review-latest.md) com verificações do motor e inspeção estática da interface |
| `npm run build`     | Verificar tipos e gerar a versão de produção em dist                                                         |
| `npm run preview`   | Servir a versão compilada                                                                                    |

## Publicação na Vercel

1. Entre na [Vercel](https://vercel.com/new) com GitHub e importe o repositório privado [Erickx00/girocubo](https://github.com/Erickx00/girocubo). Se ele não aparecer, conceda acesso ao aplicativo Vercel no GitHub para esse repositório.
2. Mantenha a raiz do projeto em `./` e a branch de produção em `main`. O arquivo [vercel.json](vercel.json) define Vite, instalação com `npm ci`, build com `npm run build` e saída em `dist`. O site não precisa de variáveis de ambiente.
3. Selecione **Deploy** e abra o endereço gerado. Confira o cubo 3D, as aulas e o botão **Validar e resolver**.

Com a integração Git ativa, novos pushes em `main` iniciam um deploy de produção. Outras branches geram prévias. Para investigar falhas, consulte **Deployments** e abra o log da compilação.

## Como funciona

- O laboratório e o editor compartilham o cubo de trabalho em `components/Workbench.tsx`. Alterar uma peça ou girar uma face cancela qualquer cálculo pendente e descarta a solução anterior. O cubo dura enquanto a página está aberta. Somente a preferência de som persiste no navegador.
- As aulas e o exemplo têm estados próprios em `components/Lessons.tsx`. O seletor em `components/Stepper.tsx` adapta o indicador do [Stepper do React Bits](https://reactbits.dev/components/stepper) para o tema e os controles do projeto. Lucide fornece os ícones.
- `hooks/usePlayback.ts` deriva a posição visual do estado inicial e do índice na sequência. Um avanço ou retorno anima um giro. Saltar entre posições distantes exibe o destino diretamente.
- `engine/cubeEngine.ts` usa a ordem URFDLB do cubejs. Os estados iniciais das aulas são calculados de trás para frente a partir do cubo montado. Na terceira aula o amarelo fica para cima. Essas demonstrações são casos específicos do método. Para um embaralhamento arbitrário, use **Meu cubo**.
- O editor valida contagem, centros, peças, orientações e paridade. `engine/solver.worker.ts` executa a busca localmente e confere a sequência antes de entregá-la. A solução do cubejs pode seguir outro caminho que o método de camadas.
- `components/Cube3D.tsx` carrega `engine/cubeScene.ts` ao se aproximar da tela. O Three.js desenha sob demanda. Na ausência de WebGL 2, uma grade mostra as seis faces. Arraste ou use as setas com o cubo em foco. Home restaura a visão.
- O site usa GSAP para as transições e Web Audio para os sons. A fonte Manrope é distribuída localmente por Fontsource.

## Verificação manual

Abra a página em tela estreita e larga. Confira o menu com Tab e Escape. Gire R no laboratório e use **Resolver este cubo**. Teste voltar, reiniciar e reproduzir. Edite um adesivo para conferir o aviso de contagem. No método, conclua a cruz branca e confira as quatro laterais. No exemplo, alterne pausa e avanços rápidos e confira se as faces ficam uniformes ao final. Repita com a preferência de movimento reduzido.

O revisor funciona apenas quando chamado, termina ao gerar o relatório e não altera o código. Uma divergência de inspeção estática requer reprodução no navegador.
