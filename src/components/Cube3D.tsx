import { memo, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import type { CubeView, createCubeScene } from "../engine/cubeScene";
import { COLOR_NAMES, FACE_ORDER, FACE_NAMES } from "../engine/cubeEngine";
type Scene = ReturnType<typeof createCubeScene>;

function Cube3D(view: CubeView) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | undefined>(undefined);
  const latest = useRef(view);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">(
    "loading",
  );
  useEffect(() => {
    latest.current = view;
    scene.current?.update(view);
  }, [view]);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("../engine/cubeScene")
          .then(({ createCubeScene }) => {
            if (disposed) return;
            scene.current = createCubeScene(el);
            scene.current.update(latest.current);
            setStatus("ready");
          })
          .catch(() => {
            if (!disposed) setStatus("fallback");
          });
      },
      { rootMargin: "160px" },
    );
    observer.observe(el);
    return () => {
      disposed = true;
      observer.disconnect();
      scene.current?.dispose();
      scene.current = undefined;
    };
  }, []);
  const label =
    "Cubo 3D. Arraste ou use as setas para girar a visão. Home restaura o ângulo.";
  return (
    <div className="cube-canvas">
      <div
        className="viewport"
        ref={host}
        tabIndex={status === "ready" ? 0 : undefined}
        role="group"
        aria-label={label}
        onKeyDown={(event) => {
          const angle = Math.PI / 8;
          switch (event.key) {
            case "ArrowLeft":
              scene.current?.orbit(-angle, 0);
              break;
            case "ArrowRight":
              scene.current?.orbit(angle, 0);
              break;
            case "ArrowUp":
              scene.current?.orbit(0, -angle);
              break;
            case "ArrowDown":
              scene.current?.orbit(0, angle);
              break;
            case "Home":
              scene.current?.reset();
              break;
            default:
              return;
          }
          event.preventDefault();
        }}
      />
      {status === "ready" && (
        <button
          className="reset-view"
          title="Restaurar visão"
          aria-label="Restaurar visão"
          onClick={() => scene.current?.reset()}
        >
          <RotateCcw />
        </button>
      )}
      {status === "loading" && <small>Carregando cubo…</small>}
      {status === "fallback" && (
        <div className="flat">
          <small>3D indisponível · faces do cubo</small>
          {FACE_ORDER.map((face, i) => (
            <div key={face}>
              {FACE_NAMES[face]}
              <div>
                {[...view.stateString.slice(i * 9, i * 9 + 9)].map(
                  (color, j) => (
                    <i
                      key={j}
                      className={"c-" + COLOR_NAMES[color]}
                      style={{
                        opacity:
                          view.highlightIndices?.length &&
                          !view.highlightIndices.includes(i * 9 + j)
                            ? 0.45
                            : 1,
                      }}
                    />
                  ),
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
export default memo(Cube3D);
