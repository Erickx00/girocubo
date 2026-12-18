import test from "node:test";
import assert from "node:assert/strict";
import Cube from "cubejs";
import {
  SOLVED,
  MOVES,
  LESSONS,
  EXAMPLE_STATE,
  EXAMPLE_SOLUTION,
  applyMoves,
  inverse,
  validateFacelets,
  lessonHighlights,
} from "../src/engine/cubeEngine.ts";

test("todos os giros são válidos e reversíveis", () => {
  for (const move of MOVES) {
    const next = applyMoves(EXAMPLE_STATE, [move]);
    assert.equal(validateFacelets(next), "");
    assert.equal(applyMoves(next, [inverse(move)]), EXAMPLE_STATE);
  }
});
test("o exemplo chega à solução e pode voltar a qualquer movimento", () => {
  let state = SOLVED;
  for (let i = EXAMPLE_SOLUTION.length; i > 0; i--) {
    assert.equal(
      state,
      applyMoves(EXAMPLE_STATE, EXAMPLE_SOLUTION.slice(0, i)),
    );
    state = applyMoves(state, [inverse(EXAMPLE_SOLUTION[i - 1])]);
  }
  assert.equal(state, EXAMPLE_STATE);
});
test("as seis aulas formam uma sequência, com inversão da visão após a camada branca", () => {
  const states = LESSONS.map(({ start, moves }) => applyMoves(start, moves));
  for (let i = 0; i < states.length - 1; i++) {
    assert.equal(
      i === 1 ? Cube.fromString(states[i]).move("z2").asString() : states[i],
      LESSONS[i + 1].start,
    );
  }
  assert.equal([1, 3, 4, 5, 7].map((i) => states[0][i]).join(""), "UUUUU");
  const highlighted = new Set(lessonHighlights(0, states[0]));
  for (const i of [1, 3, 4, 5, 7, 10, 19, 37, 46]) assert(highlighted.has(i));
  for (const i of [0, 2, 6, 8]) assert(!highlighted.has(i));
  for (const i of [10, 19, 37, 46])
    assert.equal(states[0][i], states[0][i + 3]);
  assert.equal(states[1].slice(0, 9), "UUUUUUUUU");
  for (const offset of [9, 18, 36, 45])
    assert.equal(new Set(states[2].slice(offset + 3, offset + 9)).size, 1);
  assert.equal([1, 3, 4, 5, 7].map((i) => states[3][i]).join(""), "DDDDD");
  assert.equal(states[4].slice(0, 9), "DDDDDDDDD");
  assert(Cube.fromString(states[5]).isSolved());
});
test("rejeita dados incompletos, contagens incorretas e centros trocados", () => {
  assert.match(validateFacelets(""), /54/);
  assert.match(validateFacelets(SOLVED.slice(1) + "D"), /9 vezes/);
  const swapped = [...SOLVED];
  [swapped[4], swapped[13]] = ["R", "U"];
  assert.match(validateFacelets(swapped.join("")), /centro/);
});
test("rejeita peças impossíveis mesmo com nove adesivos por cor", () => {
  function invalid(change) {
    const state = new Cube().toJSON();
    change(state);
    return validateFacelets(new Cube(state).asString());
  }
  assert.match(
    invalid((s) => (s.eo[0] = 1)),
    /aresta invertida/,
  );
  assert.match(
    invalid((s) => (s.co[0] = 2)),
    /quina torcida/,
  );
  assert.match(
    invalid((s) => ([s.ep[0], s.ep[1]] = [1, 0])),
    /Troca impossível/,
  );
  const bad = [...SOLVED];
  [bad[5], bad[28]] = ["D", "U"];
  assert(validateFacelets(bad.join("")));
});
