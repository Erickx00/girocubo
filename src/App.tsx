import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  RotateCcw,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Move3d,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Cube3D from "./components/Cube3D";
import {
  STEPS,
  EXAMPLE_STATE,
  EXAMPLE_SOLUTION,
  EXAMPLE_STAGES,
  WHITE_CROSS_HIGHLIGHTS,
  ALL_STICKER_HIGHLIGHTS,
  MOVES,
  SOLVED,
  FACE_ORDER,
  COLOR_NAMES,
  type Face,
  type Move,
  validateFacelets,
  solveFacelets,
} from "./engine/cubeEngine";
import { playUiSound } from "./engine/uiAudio";
gsap.registerPlugin(ScrollTrigger, useGSAP);
export default function App() {
  const page = useRef(null),
    demoCursorRef = useRef(0),
    faceletsRef = useRef(SOLVED),
    [move, setMove] = useState(0),
    [lastMove, setLastMove] = useState(""),
    [lessonMove, setLessonMove] = useState(""),
    [lessonPlayback, setLessonPlayback] = useState(false),
    [step, setStep] = useState(0),
    [playing, setPlaying] = useState(false),
    [speed, setSpeed] = useState(1),
    [explode, setExplode] = useState(0),
    [mute, setMute] = useState(() => {
      try {
        return localStorage.getItem("girocubo-sound") !== "on";
      } catch {
        return true;
      }
    }),
    [demoFacelets, setDemoFacelets] = useState(EXAMPLE_STATE),
    [demoCursor, setDemoCursor] = useState(0),
    [demoPlaying, setDemoPlaying] = useState(false),
    [demoSignal, setDemoSignal] = useState(0),
    [demoLastMove, setDemoLastMove] = useState(""),
    [facelets, setFacelets] = useState(SOLVED),
    [solution, setSolution] = useState<Move[]>([]),
    [solutionStart, setSolutionStart] = useState(SOLVED),
    [cursor, setCursor] = useState(0),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [activeFace, setActiveFace] = useState<Face>("U"),
    [activeColor, setActiveColor] = useState<Face>("U");
  const setSticker = (i: number, color: Face) => {
    setPlaying(false);
    setSolution([]);
    setLastMove("");
    const next =
      faceletsRef.current.slice(0, i) +
      color +
      faceletsRef.current.slice(i + 1);
    faceletsRef.current = next;
    setFacelets(next);
  };
  const doMove = async (alg: string): Promise<void> => {
    const { default: Cube } = await import("cubejs");
    const cube = Cube.fromString(faceletsRef.current);
    cube.move(alg);
    const nextFacelets = cube.asString();
    faceletsRef.current = nextFacelets;
    setFacelets(nextFacelets);
    setSolution([]);
    setPlaying(false);
    setLastMove(alg);
    setLessonMove(alg.split(/\s+/).at(-1) ?? "");
    playUiSound("turn", !mute);
    setMove((m) => m + 1);
  };
  const demoEnds = EXAMPLE_STAGES.map((_, index) =>
    EXAMPLE_STAGES.slice(0, index + 1).reduce(
      (sum, stage) => sum + stage.moves.length,
      0,
    ),
  );
  const demoStep = Math.min(
    demoEnds.findIndex((end) => demoCursor < end) < 0
      ? EXAMPLE_STAGES.length - 1
      : demoEnds.findIndex((end) => demoCursor < end),
    EXAMPLE_STAGES.length - 1,
  );
  const demoStage = EXAMPLE_STAGES[demoStep];
  const current = STEPS[step];
  const lessonHighlights =
    step === 0
      ? WHITE_CROSS_HIGHLIGHTS
      : current.moves.flatMap((move) => {
          const faceIndex = FACE_ORDER.indexOf(move[0] as Face);
          return faceIndex < 0
            ? []
            : Array.from({ length: 9 }, (_, i) => faceIndex * 9 + i);
        });
  const changeStep = (next: number) => {
    setStep(next);
    playUiSound("advance", !mute);
  };
  const demoHighlights =
    demoCursor === EXAMPLE_SOLUTION.length
      ? ALL_STICKER_HIGHLIGHTS
      : demoStage.moves.flatMap((move) => {
          const faceIndex = FACE_ORDER.indexOf(move[0] as Face);
          return faceIndex < 0
            ? []
            : Array.from({ length: 9 }, (_, i) => faceIndex * 9 + i);
        });
  const moveDemoTo = async (nextCursor: number): Promise<void> => {
    const bounded = Math.max(0, Math.min(EXAMPLE_SOLUTION.length, nextCursor));
    const previous = demoCursorRef.current;
    demoCursorRef.current = bounded;
    const { default: Cube } = await import("cubejs");
    const cube = Cube.fromString(EXAMPLE_STATE);
    cube.move(EXAMPLE_SOLUTION.slice(0, bounded).join(" "));
    const transitions =
      bounded >= previous
        ? EXAMPLE_SOLUTION.slice(previous, bounded)
        : EXAMPLE_SOLUTION.slice(bounded, previous)
            .reverse()
            .map((move) =>
              move.endsWith("2")
                ? move
                : move.endsWith("'")
                  ? move.slice(0, -1)
                  : `${move}'`,
            );
    setDemoFacelets(cube.asString());
    setDemoCursor(bounded);
    setDemoLastMove(transitions.join(" "));
    setDemoSignal((m) => m + 1);
    playUiSound("advance", !mute);
    if (bounded === EXAMPLE_SOLUTION.length) setDemoPlaying(false);
  };
  useEffect(() => {
    try {
      localStorage.setItem("girocubo-sound", mute ? "off" : "on");
    } catch {
      // Keep the in-memory preference when storage is unavailable.
    }
  }, [mute]);
  useEffect(() => {
    if (!demoPlaying) return;
    const timer = window.setTimeout(
      () => moveDemoTo(demoCursor + 1),
      850 / speed,
    );
    return () => window.clearTimeout(timer);
  }, [demoPlaying, demoCursor, speed]);
  const solve = async () => {
    setMessage("");
    setPlaying(false);
    const inputState = faceletsRef.current;
    const error = validateFacelets(inputState);
    if (error) {
      setMessage(error);
      return;
    }
    setBusy(true);
    playUiSound("start", !mute);
    try {
      const moves = await solveFacelets(inputState);
      if (faceletsRef.current !== inputState) {
        setMessage(
          "O cubo mudou durante o cálculo. Valide o estado atualizado.",
        );
        return;
      }
      setSolution(moves);
      setSolutionStart(inputState);
      setCursor(0);
      setMessage(
        moves.length
          ? `Solução encontrada: ${moves.length} movimentos.`
          : "O cubo já está resolvido.",
      );
    } catch (e: unknown) {
      setSolution([]);
      setMessage(
        e instanceof Error
          ? e.message
          : "Não foi possível resolver este estado.",
      );
    } finally {
      setBusy(false);
    }
  };
  const jumpTo = (index: number) => {
    const visualMoves =
      index >= cursor
        ? solution.slice(cursor, index)
        : solution
            .slice(index, cursor)
            .reverse()
            .map((move: Move) =>
              move.endsWith("2")
                ? move
                : move.endsWith("'")
                  ? move.slice(0, -1)
                  : `${move}'`,
            );
    import("cubejs").then(({ default: Cube }) => {
      const c = Cube.fromString(solutionStart);
      c.move(solution.slice(0, index).join(" "));
      faceletsRef.current = c.asString();
      setFacelets(faceletsRef.current);
      setCursor(index);
      setLastMove(visualMoves.join(" "));
      setMove((m) => m + 1);
    });
  };
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () =>
        setCursor((c) => {
          const n = c + 1;
          if (n > solution.length) {
            setPlaying(false);
            return solution.length;
          }
          import("cubejs").then(({ default: Cube }) => {
            const cube = Cube.fromString(solutionStart);
            cube.move(solution.slice(0, n).join(" "));
            faceletsRef.current = cube.asString();
            setFacelets(faceletsRef.current);
            setLastMove(solution[n - 1]);
            setMove((m) => m + 1);
          });
          return n;
        }),
      Math.max(140, 650 / speed),
    );
    return () => clearInterval(timer);
  }, [playing, solution, solutionStart, speed]);
  useGSAP(
    () => {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;
      gsap.to(".parallax-title", {
        y: -100,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.to(".cube-stage", {
        y: 80,
        scale: 0.88,
        ease: "none",
        scrollTrigger: {
          trigger: ".anatomy",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.from(".reveal", {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: ".lesson", start: "top 75%" },
      });
    },
    { scope: page },
  );
  return (
    <main ref={page}>
      <nav className="nav">
        <a className="brand" href="#top">
          <span className="brand-mark">✳</span> giro
          <span className="brand-light">cubo</span>
        </a>
        <div className="nav-links">
          <a href="#anatomia">O cubo</a>
          <a href="#metodo">Método</a>
          <a href="#exemplo">Exemplo</a>
          <a href="#laboratorio">Praticar</a>
        </div>
        <a className="nav-cta" href="#metodo">
          Começar <ArrowRight size={15} />
        </a>
      </nav>
      <section className="hero" id="top">
        <div className="hero-copy parallax-title">
          <div className="eyebrow">
            <span /> UM GIRO DE CADA VEZ
          </div>
          <h1>
            O cubo não é<br />
            difícil. <em>Só parece.</em>
          </h1>
          <p>
            Aprenda do zero, entendendo cada movimento. Sem decorar fórmulas no
            escuro.
          </p>
          <div className="hero-actions">
            <a className="button primary" href="#metodo">
              Aprender a montar <ArrowRight size={17} />
            </a>
            <a href="#laboratorio" className="text-button">
              <Move3d size={17} /> Girar livremente
            </a>
          </div>
          <div className="proof">
            <div className="mini-faces">
              <i />
              <i />
              <i />
              <i />
            </div>
            <span>Um método simples. Um cubo de cada vez.</span>
          </div>
        </div>
        <div className="hero-art">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="float-label label-top">
            6 faces <span>·</span> 1 solução
          </div>
          <div className="cube-stage">
            <Cube3D
              moveSignal={move}
              moveName={lastMove}
              exploded={explode}
              stateString={facelets}
            />
          </div>
          <div className="float-label label-bottom">
            arraste para girar o cubo inteiro <Move3d size={14} />
          </div>
          <div className="spark spark-a">✳</div>
          <div className="spark spark-b">✳</div>
        </div>
        <a className="scroll-cue" href="#anatomia">
          <ArrowDown size={16} /> role para descobrir
        </a>
      </section>
      <section className="anatomy" id="anatomia">
        <div className="section-head">
          <div className="eyebrow">01 — ANATOMIA</div>
          <h2>
            Peças diferentes.
            <br />
            <em>Uma lógica simples.</em>
          </h2>
          <p>
            Um cubo tem 26 peças visíveis. Cada tipo tem um trabalho — e
            entender isso muda tudo.
          </p>
          <button
            className="explode-toggle"
            onClick={() => setExplode(explode ? 0 : 1)}
          >
            {explode ? "Juntar peças" : "Ver por dentro"}{" "}
            <ArrowRight size={16} />
          </button>
        </div>
        <div className="anatomy-cards">
          <article>
            <span className="piece-icon center" />
            <small>01 / CENTROS</small>
            <h3>O ponto fixo</h3>
            <p>
              Seis centros definem a cor de cada face. Eles ficam no lugar do
              começo ao fim.
            </p>
          </article>
          <article>
            <span className="piece-icon edge" />
            <small>02 / ARESTAS</small>
            <h3>As ligações</h3>
            <p>
              Doze peças com duas cores. Cada uma conecta duas faces vizinhas.
            </p>
          </article>
          <article>
            <span className="piece-icon corner" />
            <small>03 / QUINAS</small>
            <h3>Os encaixes</h3>
            <p>
              Oito cantos com três cores. Eles completam os encontros das faces.
            </p>
          </article>
        </div>
        <div className="anatomy-index">
          26 <span>peças que você precisa entender</span>
        </div>
      </section>
      <section className="notation" id="laboratorio">
        <div className="notation-copy">
          <div className="eyebrow">02 — LABORATÓRIO</div>
          <h2>
            Aprenda a falar
            <br />
            com o <em>cubo.</em>
          </h2>
          <p>
            Arraste o cubo para mudar a visão. Use os botões para girar uma face
            e alterar o estado.
          </p>
          <div className="legend">
            <span>
              <b>R</b> direita
            </span>
            <span>
              <b>U</b> topo
            </span>
            <span>
              <b>F</b> frente
            </span>
            <span>
              <b>'</b> sentido inverso
            </span>
          </div>
          <button
            className={`sound ${mute ? "is-muted" : "is-on"}`}
            type="button"
            aria-pressed={!mute}
            onClick={() => {
              const nextMuted = !mute;
              setMute(nextMuted);
              if (!nextMuted) playUiSound("advance", true);
            }}
          >
            {mute ? <VolumeX size={16} /> : <Volume2 size={16} />}
            <span>{mute ? "Som desligado" : "Som ligado"}</span>
            <span className="sound-state">{mute ? "OFF" : "ON"}</span>
          </button>
        </div>
        <div className="notation-panel">
          <div className="panel-top">
            <span>GIROS DE FACE</span>
            <span className="live">
              <i /> CUBO INTEIRO
            </span>
          </div>
          <Cube3D
            moveSignal={move}
            moveName={lastMove}
            stateString={facelets}
          />
          <div className="move-grid">
            {MOVES.map((m) => (
              <button key={m} onClick={() => doMove(m)}>
                {m}
              </button>
            ))}
          </div>
          <div className="panel-foot">
            Arraste o canvas para orbitar; botões alteram as peças{" "}
            <ArrowRight size={14} />
          </div>
        </div>
      </section>
      <section className="lesson" id="metodo">
        <header className="lesson-header">
          <div>
            <div className="eyebrow">03 — MÉTODO DE CAMADAS</div>
            <h2>
              Seis passos.
              <br />
              <em>Um cubo resolvido.</em>
            </h2>
          </div>
          <p>
            Pratique as sequências no seu próprio cubo. Para gerar a solução
            exata do seu estado, use “Meu cubo” abaixo.
          </p>
        </header>
        <div className="lesson-body">
          <aside className="steps-list">
            {STEPS.map((s, i) => (
              <button
                key={s.title}
                className={step === i ? "active" : ""}
                onClick={() => changeStep(i)}
              >
                <span>0{i + 1}</span>
                {s.title}
                <ArrowRight size={15} />
              </button>
            ))}
          </aside>
          <div className="lesson-workspace">
            <div className="lesson-cube-panel">
              <div className="lesson-cube-heading">
                <span className="eyebrow">CUBO INTERATIVO</span>
                <span className="lesson-move-badge">
                  {lessonMove
                    ? `MOVIMENTO ${lessonMove}`
                    : "ARRASTE PARA GIRAR"}
                </span>
              </div>
              <Cube3D
                moveSignal={move}
                moveName={lastMove}
                stateString={facelets}
                highlightIndices={lessonHighlights}
              />
              <div className="lesson-cube-caption">
                <span className="highlight-legend">
                  <span>
                    <i className="legend-glow" /> Peças da etapa
                  </span>
                  <span>
                    <i className="legend-dim" /> Demais peças
                  </span>
                </span>
              </div>
            </div>
            <article className="lesson-card">
              <div className="lesson-top">
                <span>PASSO 0{step + 1} / 06</span>
                <span className="progress">
                  {Array.from({ length: 6 }, (_, i) => (
                    <i className={i <= step ? "on" : ""} key={i} />
                  ))}
                </span>
              </div>
              <h3>{current.title}</h3>
              <p>{current.goal}</p>
              <div className="tip">
                <span>OLHE PARA</span>
                {current.hint}
              </div>
              <div className="sequence">
                <span>SEQUÊNCIA DE MOVIMENTOS</span>
                <div>
                  {current.moves.map((m, i) => (
                    <button key={i} onClick={() => doMove(m)}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <div className="lesson-controls">
                <button
                  className="play-button"
                  onClick={() => {
                    setLessonPlayback(true);
                    doMove(current.moves.join(" "));
                    window.setTimeout(
                      () => setLessonPlayback(false),
                      (current.moves.length * 420) / speed,
                    );
                  }}
                >
                  <Play size={17} fill="currentColor" />
                  {lessonPlayback
                    ? "Executando no cubo…"
                    : "Ver sequência no cubo"}
                </button>
                <button
                  className="icon-control"
                  onClick={() => changeStep(Math.max(0, step - 1))}
                >
                  <RotateCcw size={16} /> Passo anterior
                </button>
                <button
                  className="icon-control"
                  onClick={() => changeStep((step + 1) % 6)}
                >
                  Próximo passo <ArrowRight size={16} />
                </button>
                <label>
                  RITMO{" "}
                  <select
                    value={speed}
                    onChange={(e) => setSpeed(+e.target.value)}
                  >
                    <option value="0.5">0.5×</option>
                    <option value="1">1×</option>
                    <option value="1.5">1.5×</option>
                    <option value="2">2×</option>
                  </select>
                </label>
              </div>
            </article>
          </div>
        </div>
      </section>
      <section className="guided-example" id="exemplo">
        <div className="guided-intro">
          <div className="eyebrow">EXEMPLO GUIADO · CUBO EMBARALHADO</div>
          <h2>
            Veja a solução
            <br />
            <em>acontecer.</em>
          </h2>
          <p>
            Este exemplo começa em um embaralhamento válido e conhecido. Avance
            um movimento por vez ou reproduza a sequência completa. Ele não
            altera o estado do seu cubo.
          </p>
          <div className="guided-stage-copy">
            <span>ETAPA {String(demoStep + 1).padStart(2, "0")} / 06</span>
            <h3>{demoStage.title}</h3>
            <p>{demoStage.goal}</p>
          </div>
          <a className="text-button" href="#meu-cubo">
            Inserir meu próprio cubo <ArrowRight size={16} />
          </a>
        </div>
        <div className="guided-board">
          <div className="guided-board-head">
            <span>
              ESTADO {demoCursor} / {EXAMPLE_SOLUTION.length}
            </span>
            <span
              className={`guided-current-move ${demoCursor === EXAMPLE_SOLUTION.length ? "is-solved" : ""}`}
            >
              {demoCursor === EXAMPLE_SOLUTION.length
                ? "CUBO RESOLVIDO ✦"
                : demoCursor
                  ? EXAMPLE_SOLUTION[demoCursor - 1]
                  : "PRONTO"}
            </span>
          </div>
          <Cube3D
            moveSignal={demoSignal}
            moveName={demoLastMove}
            stateString={demoFacelets}
            highlightIndices={demoHighlights}
          />
          <div className="highlight-legend">
            <span>
              <i className="legend-glow" /> Peças em foco
            </span>
            <span>
              <i className="legend-dim" /> Outras peças
            </span>
          </div>
          <div className="guided-moves">
            {EXAMPLE_SOLUTION.map((move, index) => (
              <button
                key={`${move}-${index}`}
                className={index === demoCursor - 1 ? "current" : ""}
                onClick={() => moveDemoTo(index + 1)}
                aria-label={`Ir para movimento ${index + 1}: ${move}`}
              >
                {move}
              </button>
            ))}
          </div>
          <div className="guided-controls">
            <button
              onClick={() => {
                setDemoPlaying(false);
                moveDemoTo(0);
              }}
            >
              <RotateCcw size={16} /> Reiniciar
            </button>
            <button
              onClick={() => moveDemoTo(Math.max(0, demoCursor - 1))}
              disabled={demoCursor === 0}
            >
              Voltar
            </button>
            <button
              className="play-button"
              onClick={() => {
                if (demoPlaying) setDemoPlaying(false);
                else {
                  if (demoCursor >= EXAMPLE_SOLUTION.length) moveDemoTo(0);
                  setDemoPlaying(true);
                  playUiSound("start", !mute);
                }
              }}
            >
              {demoPlaying ? (
                <Pause size={16} />
              ) : (
                <Play size={16} fill="currentColor" />
              )}
              {demoPlaying ? "Pausar" : "Reproduzir"}
            </button>
            <button
              onClick={() =>
                moveDemoTo(Math.min(EXAMPLE_SOLUTION.length, demoCursor + 1))
              }
              disabled={demoCursor >= EXAMPLE_SOLUTION.length}
            >
              Avançar <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
      <section className="cube-entry" id="meu-cubo">
        <div className="eyebrow">04 — MEU CUBO</div>
        <h2>
          Monte o estado
          <br />
          <em>do seu cubo.</em>
        </h2>
        <p>
          Escolha uma face, selecione uma cor e toque nos adesivos. Os centros
          ficam travados.
        </p>
        <div className="entry-layout">
          <div className="entry-editor">
            <div className="face-tabs">
              {FACE_ORDER.map((f) => (
                <button
                  className={activeFace === f ? "selected" : ""}
                  key={f}
                  onClick={() => setActiveFace(f)}
                >
                  {
                    {
                      U: "Topo",
                      R: "Direita",
                      F: "Frente",
                      D: "Base",
                      L: "Esquerda",
                      B: "Trás",
                    }[f]
                  }
                </button>
              ))}
            </div>
            <div className="sticker-grid">
              {Array.from({ length: 9 }, (_, i) => {
                const pos = FACE_ORDER.indexOf(activeFace) * 9 + i;
                return (
                  <button
                    key={pos}
                    className={"sticker c-" + COLOR_NAMES[facelets[pos]]}
                    disabled={i === 4}
                    aria-label={`adesivo ${i + 1}`}
                    onClick={() => setSticker(pos, activeColor)}
                  />
                );
              })}
            </div>
            <div className="palette">
              {FACE_ORDER.map((f) => (
                <button
                  title={COLOR_NAMES[f]}
                  aria-label={`Selecionar ${COLOR_NAMES[f]}`}
                  className={
                    "palette-swatch c-" +
                    COLOR_NAMES[f] +
                    (activeColor === f ? " chosen" : "")
                  }
                  onClick={() => setActiveColor(f)}
                  key={f}
                />
              ))}
            </div>
            <div className="entry-actions">
              <button
                onClick={() => {
                  setPlaying(false);
                  setSolution([]);
                  setLastMove("");
                  faceletsRef.current = SOLVED;
                  setFacelets(SOLVED);
                  setMessage("Estado reiniciado.");
                }}
              >
                Restaurar cores padrão
              </button>
              <button
                className="button primary"
                onClick={solve}
                disabled={busy}
              >
                {busy ? "Calculando…" : "Validar e resolver"}{" "}
                <ArrowRight size={16} />
              </button>
            </div>
            {message && (
              <div className="solve-message" role="status">
                {message}
              </div>
            )}
          </div>
          <div className="entry-preview">
            <div className="panel-top">
              <span>PRÉVIA DO ESTADO</span>
              <span>{facelets.length}/54</span>
            </div>
            <Cube3D
              stateString={facelets}
              moveSignal={move}
              moveName={lastMove}
            />
            <div className="solve-progress">
              <b>
                {solution.length
                  ? `${cursor} / ${solution.length}`
                  : "Sem solução carregada"}
              </b>
              <span>{cursor > 0 ? solution[cursor - 1] : "—"}</span>
            </div>
            <div className="solve-controls">
              <button
                onClick={() => jumpTo(Math.max(0, cursor - 1))}
                disabled={!solution.length}
              >
                <RotateCcw size={16} /> Voltar
              </button>
              <button
                onClick={() => setPlaying(!playing)}
                disabled={!solution.length}
              >
                {playing ? <Pause size={16} /> : <Play size={16} />}{" "}
                {playing ? "Pausar" : "Reproduzir"}
              </button>
              <button
                onClick={() => jumpTo(Math.min(solution.length, cursor + 1))}
                disabled={!solution.length}
              >
                Avançar <ArrowRight size={16} />
              </button>
              <button
                onClick={() => {
                  setPlaying(false);
                  jumpTo(0);
                }}
                disabled={!solution.length}
              >
                Reiniciar
              </button>
            </div>
            <div className="solution-list">
              {solution.map((m, i) => (
                <button
                  className={i === cursor - 1 ? "current" : ""}
                  key={i}
                  onClick={() => jumpTo(i + 1)}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
      <footer>
        <div className="footer-cta">
          <div className="eyebrow">SUA VEZ</div>
          <h2>
            Agora, é só
            <br />
            <em>dar o primeiro giro.</em>
          </h2>
          <a className="button primary" href="#top">
            Voltar ao começo <ArrowRight size={17} />
          </a>
        </div>
        <div className="footer-bottom">
          <a className="brand" href="#top">
            <span className="brand-mark">✳</span> giro
            <span className="brand-light">cubo</span>
          </a>
          <span>Aprender também pode ser leve.</span>
          <span>© 2026 girocubo</span>
        </div>
      </footer>
    </main>
  );
}
