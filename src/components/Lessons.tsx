import { useState, useMemo, useRef } from "react";
import { ArrowLeft, ArrowRight, Lightbulb } from "lucide-react";
import {
  LESSONS,
  lessonHighlights,
  EXAMPLE_SOLUTION,
  EXAMPLE_STAGES,
  EXAMPLE_STATE,
  ALL_STICKER_HIGHLIGHTS,
  FACE_ORDER,
  type Face,
} from "../engine/cubeEngine";
import { playUiSound } from "../engine/uiAudio";
import { usePlayback } from "../hooks/usePlayback";
import { HighlightLegend, Player, Progress } from "./Playback";
import Cube3D from "./Cube3D";
import Stepper from "./Stepper";

export function Lessons({ sound }: { sound: boolean }) {
  const workspace = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const current = LESSONS[step];
  const player = usePlayback(current.start, current.moves, sound);
  const highlights = useMemo(
    () => lessonHighlights(step, player.view.stateString),
    [step, player.view.stateString],
  );
  const change = (index: number) => {
    if (index === step) return;
    player.reset();
    setStep(index);
    if (matchMedia("(max-width:960px)").matches)
      workspace.current?.scrollIntoView({ block: "start" });
    playUiSound("advance", sound);
  };
  return (
    <section className="lesson" id="metodo">
      <header className="lesson-header">
        <div>
          <div className="eyebrow">03 / Método de camadas</div>
          <h2>
            Seis passos.
            <br />
            <em>Um cubo resolvido.</em>
          </h2>
        </div>
        <p>
          Cada passo começa com um exemplo pronto. Reproduza os giros ou escolha
          um movimento para ver o resultado no cubo.
        </p>
      </header>
      <Stepper steps={LESSONS} current={step} onChange={change} />
      <div className="lesson-workspace" ref={workspace}>
        <div className="lesson-cube-panel">
          <Cube3D {...player.view} highlightIndices={highlights} />
          <HighlightLegend />
        </div>
        <article className="lesson-card">
          <div className="eyebrow">Passo 0{step + 1} / 06</div>
          <h3 aria-live="polite">{current.title}</h3>
          <p>{current.goal}</p>
          <div className="tip">
            <Lightbulb />
            {current.hint}
          </div>
          <Progress
            player={player}
            finish={step === 5 ? "Cubo resolvido" : "Passo concluído"}
          />
          <Player player={player} />
          <div className="lesson-controls">
            <button disabled={!step} onClick={() => change(step - 1)}>
              <ArrowLeft />
              Anterior
            </button>
            {step === 5 ? (
              <a href="#exemplo">
                Ver exemplo <ArrowRight />
              </a>
            ) : (
              <button onClick={() => change(step + 1)}>
                Próximo passo <ArrowRight />
              </button>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}

const stages = EXAMPLE_STAGES.flatMap((stage, index) =>
  stage.moves.map(() => index),
);
export function GuidedExample({ sound }: { sound: boolean }) {
  const player = usePlayback(EXAMPLE_STATE, EXAMPLE_SOLUTION, sound);
  const index = stages[Math.min(player.cursor, stages.length - 1)];
  const stage = EXAMPLE_STAGES[index];
  const next = EXAMPLE_SOLUTION[player.cursor];
  const highlights = useMemo(() => {
    if (!next) return ALL_STICKER_HIGHLIGHTS;
    const offset = FACE_ORDER.indexOf(next[0] as Face) * 9;
    return Array.from({ length: 9 }, (_, i) => offset + i);
  }, [next]);
  return (
    <section className="guided-example split" id="exemplo">
      <div className="guided-intro">
        <div className="eyebrow">Exemplo guiado · 9 giros</div>
        <h2>
          Veja a solução
          <br />
          <em>acontecer.</em>
        </h2>
        <p>
          Siga o exemplo até o fim. A face em destaque indica o próximo giro.
          Seu cubo fica salvo nesta página enquanto você pratica.
        </p>
        <a href="#meu-cubo" className="text-button">
          Inserir meu próprio cubo <ArrowRight />
        </a>
      </div>
      <div className="guided-board panel">
        <Progress player={player} />
        <Cube3D {...player.view} highlightIndices={highlights} highlightFace />
        <div className="guided-stage-copy">
          <b>
            {player.complete
              ? "Tudo alinhado"
              : `0${index + 1} / ${stage.title}`}
          </b>
          <p>
            {player.complete
              ? "Cada face tem uma única cor. Volte um giro para rever o último encaixe."
              : stage.goal}
          </p>
        </div>
        <Player player={player} />
      </div>
    </section>
  );
}
