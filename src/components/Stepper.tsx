import { useLayoutEffect, useRef } from "react";

// Adapted from React Bits Stepper (David Haz), controlled indicator only.
// https://reactbits.dev/components/stepper
export default function Stepper({
  steps,
  current,
  onChange,
}: {
  steps: { title: string }[];
  current: number;
  onChange: (index: number) => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const root = track.current,
      glider = marker.current;
    const target = root?.querySelector<HTMLButtonElement>(
      '[aria-current="step"]',
    );
    if (!root || !target || !glider) return;
    const place = () => {
      glider.style.width = target.offsetWidth + "px";
      glider.style.height = target.offsetHeight + "px";
      glider.style.transform = `translate3d(${target.offsetLeft}px,${target.offsetTop}px,0)`;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(root);
    observer.observe(target);
    return () => observer.disconnect();
  }, [current]);
  return (
    <div
      className="steps-list"
      ref={track}
      aria-label="Passos do método"
      role="group"
    >
      <span className="glider" aria-hidden="true" ref={marker} />
      {steps.map(({ title }, i) => (
        <button
          key={title}
          aria-current={current === i ? "step" : undefined}
          onClick={() => onChange(i)}
        >
          <span>0{i + 1}</span>
          {title}
        </button>
      ))}
    </div>
  );
}
