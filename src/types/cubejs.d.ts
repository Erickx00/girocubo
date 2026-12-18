declare module "cubejs" {
  export interface CubeState {
    cp: number[];
    co: number[];
    ep: number[];
    eo: number[];
  }

  export default class Cube {
    constructor(state?: Cube | CubeState);
    static fromString(facelets: string): Cube;
    static initSolver(): void;
    move(algorithm: string | string[]): this;
    asString(): string;
    toJSON(): CubeState;
    solve(maxDepth?: number): string;
    isSolved(): boolean;
  }
}
