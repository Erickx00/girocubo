import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  RotateCcw,
  Check,
} from "lucide-react";
import type { Playback } from "../hooks/usePlayback";
import { describeMove } from "../engine/cubeEngine";

export function Player({ player: p }: { player: Playback }) {
  return (
    <>
      <div className="transport">
        <button
          onClick={() => p.go(0)}
          disabled={!p.cursor && !p.playing}
          aria-label="Reiniciar"
          title="Reiniciar"
        >
          <RotateCcw />
        </button>
        <button
          onClick={() => p.go(p.cursor - 1)}
          disabled={!p.cursor}
          aria-label="Voltar"
          title="Voltar"
        >
          <ArrowLeft />
        </button>
        <button className="primary" onClick={p.toggle}>
          {p.playing ? <Pause /> : <Play fill="currentColor" />}
          {p.playing ? "Pausar" : p.complete ? "Repetir" : "Reproduzir"}
        </button>
        <button
          onClick={() => p.go(p.cursor + 1)}
          disabled={p.complete}
          aria-label="Avançar"
          title="Avançar"
        >
          <ArrowRight />
        </button>
        <select
          aria-label="Ritmo da sequência"
          title="Ritmo da sequência"
          value={p.speed}
          onChange={(e) => p.setSpeed(Number(e.target.value))}
        >
          {[0.5, 1, 1.5, 2].map((n) => (
            <option key={n} value={n}>
              {String(n).replace(".", ",")}×
            </option>
          ))}
        </select>
      </div>
      <div
        className="move-list"
        aria-label="Sequência de movimentos"
        role="group"
      >
        {p.moves.map((move, i) => (
          <button
            key={i}
            className={i < p.cursor ? "done" : ""}
            aria-current={i === p.cursor - 1 ? "step" : undefined}
            aria-label={`Ir para movimento ${i + 1}: ${move}, ${describeMove(move)}`}
            onClick={() => p.go(i + 1)}
          >
            {move}
          </button>
        ))}
      </div>
    </>
  );
}
export function Progress({
  player: p,
  finish = "Cubo resolvido",
}: {
  player: Playback;
  finish?: string;
}) {
  const move = p.moves[p.cursor - 1];
  return (
    <div className="panel-top" role="status">
      <span>
        {p.cursor} / {p.moves.length} giros
      </span>
      {p.complete ? (
        <strong className="success">
          <Check />
          {finish}
        </strong>
      ) : (
        <strong>
          {move ? move + " · " + describeMove(move) : "Pronto para começar"}
        </strong>
      )}
    </div>
  );
}
export function HighlightLegend() {
  return (
    <div className="highlight-legend">
      <span>Peças em foco</span>
      <span>Demais peças</span>
    </div>
  );
}
