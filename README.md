# girocubo

Landing page em React para aprender o método de camadas do cubo 3×3.

## Rodar localmente

```bash
npm install
npm run dev
```

Gerar build de produção com `npm run build` e visualizar com `npm run preview`.

## Pastas e arquivos

- `src/App.tsx` — landing page, navegação, laboratório de giros e tutorial.
- `src/components/Cube3D.tsx` — cena Three.js, materiais, luzes, órbita por arraste e giros de camada.
- `src/engine/cubeEngine.ts` — tipos do cubo, notação e conteúdo dos passos.
- `src/engine/uiAudio.ts` — efeitos sonoros curtos com Web Audio API.
- `src/styles.css` — direção visual, responsividade e preferência por movimento reduzido.
- `src/types/cubejs.d.ts` — contrato tipado local para a biblioteca `cubejs`, que não publica definições TypeScript.
- `scripts/review.mjs` — revisor local de contratos estáticos; gera relatório sem editar o app.

## Dependências

React, Three.js, GSAP, `@gsap/react`, Vite e Lucide React.

O código da aplicação está em TypeScript estrito. Rode `npm run typecheck` para validar tipos; `npm run build` também executa essa verificação antes da compilação.

O agrupamento para um giro seleciona as peças pela coordenada da camada, anima um pivô temporário e encaixa as coordenadas na grade ao terminar. O ScrollTrigger anima camadas de DOM da página; o canvas Three.js mantém seu próprio ciclo de renderização, sem disputar transforms CSS.

O modelo foi reconstruído proceduralmente a partir das referências: corpo preto, stickers coloridos arredondados e acabamento brilhante. As imagens mostram orientações de cores diferentes; a cena usa a disposição padrão: branco/amarelo, verde/azul e vermelho/laranja opostos.

## Revisão manual

Execute `npm run review` para gerar `reports/review-latest.md`. O revisor é local, determinístico e somente leitura sobre o código; não aplica correções. Ele verifica contratos de áudio, exemplo, destaque e fila de movimentos. Não substitui testes em navegador nem revisão visual, e não usa IA ou serviços externos.

## Exemplo e áudio

A seção “Exemplo guiado” usa um embaralhamento conhecido e uma sequência inversa validada, isolados do estado em “Meu cubo”. O botão de som guarda a escolha no armazenamento local do navegador; os tons curtos são sintetizados com Web Audio API, sem arquivos ou dependências adicionais.
