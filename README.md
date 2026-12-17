# girocubo

Landing page em React para aprender o método de camadas do cubo 3×3.

## Rodar localmente

```bash
npm install
npm run dev
```

Gerar build de produção com `npm run build` e visualizar com `npm run preview`.

## Pastas e arquivos

- `src/App.jsx` — landing page, navegação, laboratório de giros e tutorial.
- `src/components/Cube3D.jsx` — cena Three.js, materiais, luzes, órbita por arraste e giros de camada.
- `src/engine/cubeEngine.js` — cores, notação e conteúdo dos seis passos.
- `src/styles.css` — direção visual, responsividade e preferência por movimento reduzido.

## Dependências

React, Three.js, GSAP, `@gsap/react`, Vite e Lucide React.

O agrupamento para um giro seleciona as peças pela coordenada da camada, anima um pivô temporário e encaixa as coordenadas na grade ao terminar. O ScrollTrigger anima camadas de DOM da página; o canvas Three.js mantém seu próprio ciclo de renderização, sem disputar transforms CSS.

O modelo foi reconstruído proceduralmente a partir das referências: corpo preto, stickers coloridos arredondados e acabamento brilhante. As imagens mostram orientações de cores diferentes; a cena usa a disposição padrão: branco/amarelo, verde/azul e vermelho/laranja opostos.
