import { useEffect, useRef } from "react";

/**
 * Web Audio API siren (two-tone oscillator wail). Activates when `active` is
 * true; cleans up automatically on deactivation or unmount. No external audio
 * files required.
 */
export function useSiren(active: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const lfoRef = useRef<OscillatorNode | null>(null);
  const lfoGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (!active) {
      stop();
      return;
    }
    try {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new Ctor();
      ctxRef.current = ctx;

      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = 700;

      const gain = ctx.createGain();
      gain.gain.value = 0.0;
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.4);

      // LFO modulates frequency for the classic wail
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.7;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 280;

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      lfo.start();

      oscRef.current = osc;
      gainRef.current = gain;
      lfoRef.current = lfo;
      lfoGainRef.current = lfoGain;
    } catch {
      // Audio may be blocked until user interaction; the siren overlay
      // includes a button which counts as user interaction.
    }

    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  function stop() {
    try {
      const ctx = ctxRef.current;
      const gain = gainRef.current;
      if (gain && ctx) {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.2);
      }
      setTimeout(() => {
        try {
          oscRef.current?.stop();
          lfoRef.current?.stop();
          ctxRef.current?.close();
        } catch {
          /* ignore */
        }
        oscRef.current = null;
        lfoRef.current = null;
        gainRef.current = null;
        lfoGainRef.current = null;
        ctxRef.current = null;
      }, 220);
    } catch {
      /* ignore */
    }
  }
}
