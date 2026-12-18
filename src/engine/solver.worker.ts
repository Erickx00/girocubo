import Cube from "cubejs";
import { isMove, SOLVED, validateFacelets } from "./cubeEngine";

self.onmessage = ({ data }: MessageEvent<string>) => {
  try {
    const error = validateFacelets(data);
    if (error) throw new Error(error);
    if (data === SOLVED) {
      self.postMessage({ moves: [] });
      return;
    }
    Cube.initSolver();
    const algorithm = Cube.fromString(data).solve()?.trim();
    const moves = algorithm?.split(/\s+/);
    if (
      !algorithm ||
      !moves?.every(isMove) ||
      Cube.fromString(data).move(algorithm).asString() !== SOLVED
    ) {
      throw new Error(
        "Não foi possível confirmar a solução. Revise as faces e tente novamente.",
      );
    }
    self.postMessage({ moves });
  } catch {
    self.postMessage({
      error:
        "Não foi possível confirmar a solução. Revise as faces e tente novamente.",
    });
  }
};
