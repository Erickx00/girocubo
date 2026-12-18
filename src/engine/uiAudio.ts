type SoundKind = "turn" | "start" | "advance";
type SoundDefinition = {
  frequency: number;
  duration: number;
  type: OscillatorType;
};
type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

let audioContext: AudioContext | undefined;

const sounds: Record<SoundKind, SoundDefinition> = {
  turn: { frequency: 420, duration: 0.055, type: "triangle" },
  start: { frequency: 540, duration: 0.09, type: "sine" },
  advance: { frequency: 660, duration: 0.065, type: "sine" },
};

export function playUiSound(kind: SoundKind, enabled: boolean): void {
  if (!enabled || typeof window === "undefined") return;

  try {
    const AudioContextCtor =
      window.AudioContext || (window as AudioWindow).webkitAudioContext;
    if (!AudioContextCtor) return;

    audioContext ??= new AudioContextCtor();
    if (audioContext.state === "suspended")
      audioContext.resume().catch(() => {});

    const sound = sounds[kind];
    if (!sound) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;

    oscillator.type = sound.type;
    oscillator.frequency.setValueAtTime(sound.frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + sound.duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + sound.duration);
  } catch {
    // Audio is an optional enhancement; browser restrictions must not interrupt UI actions.
  }
}
