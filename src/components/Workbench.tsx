import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, LockKeyhole, RotateCcw } from "lucide-react";
import Cube3D from "./Cube3D";
import { Player, Progress } from "./Playback";
import { usePlayback } from "../hooks/usePlayback";
import {
  applyMoves,
  COLOR_LABELS,
  COLOR_NAMES,
  describeMove,
  FACE_NAMES,
  FACE_ORDER,
  MOVES,
  SOLVED,
  validateFacelets,
  type Face,
  type Move,
} from "../engine/cubeEngine";
import { playUiSound } from "../engine/uiAudio";

export default function Workbench({
  sound,
  children,
}: {
  sound: boolean;
  children: ReactNode;
}) {
  const [start, setStart] = useState(SOLVED);
  const [solution, setSolution] = useState<Move[]>([]);
  const [turn, setTurn] = useState<Move>();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const preview = useRef<HTMLDivElement>(null);
  const worker = useRef<Worker | undefined>(undefined);
  const player = usePlayback(start, solution, sound);
  const view = solution.length ? player.view : { stateString: start, turn };
  const state = view.stateString;
  const error = validateFacelets(state);
  useEffect(() => () => worker.current?.terminate(), []);
  function edit(next: string, move?: Move) {
    worker.current?.terminate();
    worker.current = undefined;
    setBusy(false);
    setMessage("");
    player.reset();
    setSolution([]);
    setTurn(move);
    setStart(next);
  }
  function rotate(move: Move) {
    if (error) return;
    edit(applyMoves(state, [move]), move);
    playUiSound("turn", sound);
  }
  function solve() {
    if (error || busy) return;
    if (state === SOLVED) {
      if (solution.length) {
        preview.current?.scrollIntoView({ block: "center" });
        return;
      }
      setMessage("O cubo já está resolvido.");
      return;
    }
    playUiSound("start", sound);
    edit(state);
    setBusy(true);
    function fail() {
      worker.current?.terminate();
      setMessage("O cálculo falhou. Recarregue a página ou tente novamente.");
      setBusy(false);
    }
    try {
      const task = new Worker(
        new URL("../engine/solver.worker.ts", import.meta.url),
        { type: "module" },
      );
      worker.current = task;
      task.onmessage = ({
        data,
      }: MessageEvent<{ moves: Move[] } | { error: string }>) => {
        if (task !== worker.current) return;
        if ("error" in data) setMessage(data.error);
        else {
          setSolution(data.moves);
          if (
            matchMedia("(max-width:960px)").matches &&
            preview.current &&
            preview.current.getBoundingClientRect().top > innerHeight * 0.55 &&
            preview.current.getBoundingClientRect().top < innerHeight * 2
          ) {
            preview.current.scrollIntoView({ block: "start" });
          }
          setMessage(
            `Solução encontrada em ${data.moves.length} ${data.moves.length === 1 ? "giro" : "giros"}.`,
          );
        }
        setBusy(false);
        task.terminate();
      };
      task.onerror = fail;
      task.onmessageerror = fail;
      task.postMessage(state);
    } catch {
      fail();
    }
  }
  return (
    <>
      <section className="notation split" id="laboratorio">
        <div className="notation-copy">
          <div className="eyebrow">02 / Laboratório</div>
          <h2>
            Aprenda a falar
            <br />
            com o <em>cubo.</em>
          </h2>
          <p>
            Arraste para mudar a visão. Os botões giram uma face do seu cubo. O
            sentido do giro é visto de frente para a face escolhida.
          </p>
          <div className="legend">
            {FACE_ORDER.map((f) => (
              <span key={f}>
                <b>{f}</b>
                {FACE_NAMES[f]}
              </span>
            ))}
            <span>
              <b>′</b>Inverso
            </span>
            <span>
              <b>2</b>Meia-volta
            </span>
          </div>
          <a className="text-button" href="#meu-cubo">
            Resolver este cubo <ArrowRight />
          </a>
        </div>
        <div className="notation-panel panel">
          <div className="panel-top">
            <span>Giros de face</span>
            <button onClick={() => edit(SOLVED)}>
              <RotateCcw />
              Restaurar cubo
            </button>
          </div>
          <Cube3D {...view} />
          <p role="status" className="lab-hint">
            {error ? (
              <a href="#meu-cubo">
                Corrija as cores em Meu cubo para girar as faces.
              </a>
            ) : view.turn ? (
              view.turn + " · " + describeMove(view.turn)
            ) : (
              "Escolha um giro abaixo"
            )}
          </p>
          <div className="move-grid">
            {MOVES.map((m) => (
              <button
                key={m}
                disabled={!!error}
                title={describeMove(m)}
                aria-label={m + " · " + describeMove(m)}
                className={m === view.turn ? "current" : ""}
                onClick={() => rotate(m)}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </section>
      {children}
      <section className="cube-entry" id="meu-cubo">
        <div className="eyebrow">04 / Meu cubo</div>
        <h2>
          Monte o estado
          <br />
          <em>do seu cubo.</em>
        </h2>
        <p>
          Use o estado do laboratório ou copie as cores do seu cubo. Escolha uma
          face, uma cor e toque nos adesivos. Os centros são fixos.
        </p>
        <div className="entry-layout">
          <div className="entry-editor panel">
            <Editor state={state} edit={edit} />
            <div role="status" className={error ? "message error" : "message"}>
              {error ||
                (busy
                  ? "Calculando a solução…"
                  : message || "Cada cor aparece 9 vezes.")}
            </div>
            <div className="entry-actions">
              <button onClick={() => edit(SOLVED)}>Restaurar cores</button>
              <button
                className="primary"
                disabled={busy || !!error}
                onClick={solve}
              >
                {busy ? "Calculando…" : "Validar e resolver"}
                <ArrowRight />
              </button>
            </div>
          </div>
          <div ref={preview} className="entry-preview panel" aria-busy={busy}>
            {solution.length ? (
              <Progress player={player} />
            ) : (
              <div className="panel-top">
                <span>Prévia do cubo</span>
                <span>
                  {error
                    ? "Revise as cores"
                    : state === SOLVED
                      ? "Resolvido"
                      : "Personalizado"}
                </span>
              </div>
            )}
            <Cube3D {...view} />
            {solution.length ? (
              <Player player={player} />
            ) : (
              <p className="empty">
                {busy
                  ? "Buscando uma sequência de giros…"
                  : "Após a validação, acompanhe os giros aqui."}
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function Editor({
  state,
  edit,
}: {
  state: string;
  edit: (state: string) => void;
}) {
  const [face, setFace] = useState<Face>("U");
  const [color, setColor] = useState<Face>("U");
  const above = face === "U" ? "B" : face === "D" ? "F" : "U";
  return (
    <>
      <div className="face-tabs" aria-label="Face para editar" role="group">
        {FACE_ORDER.map((f) => (
          <button key={f} aria-pressed={face === f} onClick={() => setFace(f)}>
            <i className={"c-" + COLOR_NAMES[f]} />
            {FACE_NAMES[f]}
          </button>
        ))}
      </div>
      <p className="orientation">
        Centro {COLOR_LABELS[face]} de frente · {COLOR_LABELS[above]} acima
      </p>
      <div className="sticker-grid">
        {Array.from({ length: 9 }, (_, i) => {
          const pos = FACE_ORDER.indexOf(face) * 9 + i;
          const title = `${FACE_NAMES[face]}, linha ${Math.floor(i / 3) + 1}, coluna ${(i % 3) + 1}, ${COLOR_LABELS[state[pos]]}`;
          return (
            <button
              key={i}
              disabled={i === 4}
              aria-label={title}
              className={"c-" + COLOR_NAMES[state[pos]]}
              onClick={() =>
                edit(state.slice(0, pos) + color + state.slice(pos + 1))
              }
            >
              {i === 4 && <LockKeyhole />}
            </button>
          );
        })}
      </div>
      <div className="palette" aria-label="Cor para pintar" role="group">
        {FACE_ORDER.map((f) => (
          <button
            key={f}
            aria-pressed={color === f}
            aria-label={"Selecionar " + COLOR_LABELS[f]}
            title={COLOR_LABELS[f]}
            onClick={() => setColor(f)}
          >
            <i className={"c-" + COLOR_NAMES[f]}>{color === f && <Check />}</i>
          </button>
        ))}
      </div>
    </>
  );
}
