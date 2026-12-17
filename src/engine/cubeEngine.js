export const COLORS={white:0xf4f0e8,yellow:0xffd735,green:0x18a879,blue:0x2875e8,red:0xf04d43,orange:0xff8a32,black:0x17191d};
export const MOVES=['U',"U'",'U2','D',"D'",'D2','R',"R'",'R2','L',"L'",'L2','F',"F'",'F2','B',"B'",'B2'];
export const STEPS=[
{title:'Cruz branca',goal:'Forme uma cruz branca e combine cada lateral com seu centro.',hint:'Olhe primeiro para o centro branco e alinhe as cores laterais.',moves:['F','R','U']},
{title:'Quinas brancas',goal:'Complete a face branca encaixando os quatro cantos.',hint:'Encontre a quina pelas três cores e leve-a acima do lugar certo.',moves:["R'","D'",'R']},
{title:'Camada do meio',goal:'Coloque as quatro arestas sem amarelo na camada central.',hint:'Combine a cor da frente com o centro antes de inserir.',moves:['U','R',"U'","R'","U'","F'",'U','F']},
{title:'Cruz amarela',goal:'Faça uma cruz amarela no topo; os cantos podem esperar.',hint:'Observe apenas as arestas amarelas de cima.',moves:['F','R','U',"R'","U'","F'"]},
{title:'Face amarela',goal:'Vire as quinas até deixar todo o topo amarelo.',hint:'Mantenha o amarelo para cima e repita o padrão com calma.',moves:['R','U',"R'",'U','R','U2',"R'"]},
{title:'Últimas peças',goal:'Posicione quinas e arestas para completar o cubo.',hint:'Os centros mostram onde cada cor deve terminar.',moves:['R','U',"R'","U'","R'",'F','R2',"U'","R'","U'",'R','U',"R'","F'"]}
];
