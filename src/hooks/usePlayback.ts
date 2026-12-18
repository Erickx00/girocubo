import { useState, useEffect, useMemo } from "react";
import { applyMoves, inverse, type Move } from "../engine/cubeEngine";
import { playUiSound } from "../engine/uiAudio";

export function usePlayback(start: string, moves: Move[], sound: boolean) {
  const [cursor, setCursor] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [turn, setTurn] = useState<Move>();
  const states = useMemo(() => {
    const result = [start];
    for (const move of moves) result.push(applyMoves(result.at(-1)!, [move]));
    return result;
  }, [start, moves]);
  const complete = moves.length > 0 && cursor === moves.length;
  const go = (index: number) => {
    setPlaying(false);
    const target = Math.max(0, Math.min(moves.length, index));
    setTurn(
      target === cursor + 1
        ? moves[cursor]
        : target === cursor - 1
          ? inverse(moves[target])
          : undefined,
    );
    setCursor(target);
    if (target !== cursor) playUiSound("advance", sound);
  };
  const reset = () => {
    setPlaying(false);
    setTurn(undefined);
    setCursor(0);
  };
  const toggle = () => {
    if (!playing) {
      if (complete) {
        setCursor(0);
        setTurn(undefined);
      }
      playUiSound("start", sound);
    }
    setPlaying(!playing);
  };
  useEffect(() => {
    if (!playing || complete) return;
    const timer = window.setTimeout(
      () => {
        setTurn(moves[cursor]);
        setCursor(cursor + 1);
        if (cursor + 1 === moves.length) setPlaying(false);
        playUiSound("turn", sound);
      },
      (cursor === 0 ? 420 : 880) / speed,
    );
    return () => window.clearTimeout(timer);
  }, [cursor, playing, moves, speed, sound, complete]);
  return {
    cursor,
    playing,
    speed,
    setSpeed,
    complete,
    reset,
    go,
    toggle,
    moves,
    view: { stateString: states[cursor], turn, speed },
  };
}
export type Playback = ReturnType<typeof usePlayback>;
