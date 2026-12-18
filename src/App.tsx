import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Move3d,
  Volume2,
  VolumeX,
  Menu,
  X,
  Boxes,
} from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import Cube3D from "./components/Cube3D";
import Workbench from "./components/Workbench";
import { Lessons, GuidedExample } from "./components/Lessons";
import { SOLVED, applyMoves } from "./engine/cubeEngine";
import { playUiSound } from "./engine/uiAudio";

gsap.registerPlugin(useGSAP);
const links = [
  ["anatomia", "O cubo"],
  ["laboratorio", "Laboratório"],
  ["metodo", "Método"],
  ["exemplo", "Exemplo"],
];
const heroState = applyMoves(SOLVED, ["R", "U'", "F2", "L", "D'", "B2"]);

function Brand() {
  return (
    <a className="brand" href="#top" aria-label="Girocubo, início">
      <img src="/giro.svg" width="32" height="32" alt="" />
      giro<span>cubo</span>
    </a>
  );
}

function Navigation({ sound, toggle }: { sound: boolean; toggle: () => void }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <header
      className="nav"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <Brand />
      <button
        ref={trigger}
        className="menu"
        aria-controls="links"
        aria-expanded={open}
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav
        className={open ? "open" : ""}
        id="links"
        aria-label="Navegação principal"
      >
        {links.map(([id, name]) => (
          <a key={id} href={"#" + id}>
            {name}
          </a>
        ))}
        <a className="mobile-entry" href="#meu-cubo">
          Meu cubo
        </a>
      </nav>
      <div className="nav-actions">
        <button
          className="sound"
          type="button"
          aria-pressed={sound}
          onClick={toggle}
        >
          {sound ? <Volume2 /> : <VolumeX />}
          <span>Som {sound ? "ligado" : "desligado"}</span>
        </button>
        <a className="nav-cta" href="#meu-cubo">
          Meu cubo <ArrowRight />
        </a>
      </div>
    </header>
  );
}
function Hero() {
  const hero = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        gsap.from(".hero-copy > *", {
          y: 12,
          opacity: 0,
          duration: 0.46,
          stagger: 0.055,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
    },
    { scope: hero },
  );
  return (
    <section className="hero" ref={hero}>
      <div className="hero-copy">
        <div className="eyebrow">
          <span className="dot" />
          Um giro de cada vez
        </div>
        <h1>
          O cubo não é<br />
          difícil. <em>Só parece.</em>
        </h1>
        <p>
          Aprenda a montar o cubo mágico 3×3 com um método em seis passos e
          giros interativos em 3D.
        </p>
        <div className="hero-actions">
          <a className="button primary" href="#metodo">
            Aprender a montar <ArrowRight />
          </a>
          <a className="text-button" href="#laboratorio">
            <Move3d />
            Girar livremente
          </a>
        </div>
      </div>
      <div className="hero-art">
        <div className="orbit" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <Cube3D stateString={heroState} />
        <div className="float-label">
          <Move3d />
          Arraste para girar
        </div>
      </div>
      <a className="scroll-cue eyebrow" href="#anatomia">
        <ArrowDown />
        Conheça as peças
      </a>
    </section>
  );
}
function Anatomy() {
  const [expanded, setExpanded] = useState(false);
  return (
    <section className="anatomy split" id="anatomia">
      <div className="section-head">
        <div className="eyebrow">01 / Anatomia</div>
        <h2>
          Peças diferentes.
          <br />
          <em>Uma lógica simples.</em>
        </h2>
        <p>
          O cubo tem 26 peças visíveis. Descubra como elas se encaixam antes do
          primeiro giro.
        </p>
        <button
          className="explode-toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <Boxes />
          {expanded ? "Juntar peças" : "Ver por dentro"}
        </button>
        {expanded && <Cube3D stateString={SOLVED} exploded />}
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
    </section>
  );
}
export default function App() {
  const [sound, setSound] = useState(() => {
    try {
      return localStorage.getItem("girocubo-sound") === "on";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("girocubo-sound", sound ? "on" : "off");
    } catch {
      /* Keep the in-memory preference. */
    }
  }, [sound]);
  return (
    <div id="top">
      <a className="skip" href="#conteudo">
        Ir ao conteúdo
      </a>
      <Navigation
        sound={sound}
        toggle={() => {
          setSound(!sound);
          playUiSound("advance", !sound);
        }}
      />
      <main id="conteudo">
        <Hero />
        <Anatomy />
        <Workbench sound={sound}>
          <Lessons sound={sound} />
          <GuidedExample sound={sound} />
        </Workbench>
      </main>
      <footer>
        <Brand />
        <span>© 2026 girocubo</span>
        <a href="#top">Voltar ao começo ↑</a>
      </footer>
    </div>
  );
}
