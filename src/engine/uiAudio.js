let audioContext;

const sounds = {
  turn: { frequency: 420, duration: 0.055, type: "triangle" },
  start: { frequency: 540, duration: 0.09, type: "sine" },
  advance: { frequency: 660, duration: 0.065, type: "sine" },
};

export function playUiSound(kind, enabled) {
  if (!enabled || typeof window === "undefined") return;

  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    audioContext ??= new AudioContext();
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
