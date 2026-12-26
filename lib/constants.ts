import type { FocusMode } from "./supabase/types";

export const MODE_CONFIG: Record<
  FocusMode,
  { label: string; minutes: number; isFocus: boolean; description: string }
> = {
  pomodoro: {
    label: "Pomodoro",
    minutes: 25,
    isFocus: true,
    description: "Classic 25-minute single-task sprint",
  },
  deep_work: {
    label: "Deep Work",
    minutes: 50,
    isFocus: true,
    description: "Extended uninterrupted focus block",
  },
  short_break: {
    label: "Short Break",
    minutes: 5,
    isFocus: false,
    description: "Quick stretch and eye rest",
  },
  long_break: {
    label: "Long Break",
    minutes: 15,
    isFocus: false,
    description: "Full recharge between cycles",
  },
};

export function playCompletionChime() {
  if (typeof window === "undefined") return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.12 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.7);
    });
  } catch {
    // Ignore audio context errors when blocked by browser autoplay policy
  }
}
