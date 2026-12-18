# Girocubo

O Girocubo é um site interativo para aprender a montar o cubo mágico 3×3. Você pode explorar as peças em 3D, praticar giros e acompanhar a solução do seu próprio cubo, movimento por movimento.

## Como funciona

- **Anatomia** — Separe as peças na visualização 3D para entender a diferença entre centros, arestas e quinas.
- **Laboratório** — Arraste o cubo para mudar o ângulo de visão e use os botões para girar uma face. Cada giro altera o estado que aparece em **Meu cubo**.
- **Método de camadas** — Acompanhe seis aulas, da cruz branca até o encaixe das últimas peças. O destaque visual mostra quais peças observar em cada etapa.
- **Exemplo guiado** — Veja um cubo embaralhado ser resolvido em nove giros. Avance, volte, pause ou ajuste o ritmo da reprodução sem alterar seu cubo pessoal.
- **Meu cubo** — Copie as cores do seu cubo físico ou continue a partir do laboratório. O site verifica se a montagem é possível e calcula uma solução para aquele estado. A sequência pode ser diferente da apresentada nas aulas.

## Tecnologias

A interface usa React e TypeScript. O Three.js renderiza o cubo sob demanda, o GSAP anima os giros e a API Web Audio fornece o retorno sonoro. Em dispositivos sem WebGL 2, uma grade mostra as seis faces em 2D.

O solucionador usa a biblioteca cubejs em um Web Worker. O cálculo acontece no navegador e a sequência é conferida antes de ser exibida. O estado do cubo é mantido enquanto a página está aberta, e a preferência de som fica salva entre visitas.
