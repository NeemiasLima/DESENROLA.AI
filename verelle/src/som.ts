import { useSyncExternalStore } from "react";

/** Sopro de névoa sintetizado (sem arquivo de áudio). Desligado até a pessoa pedir. */
const CHAVE = "verelle:som";
let ligado = (() => { try { return localStorage.getItem(CHAVE) === "1"; } catch { return false; } })();
let ctx: AudioContext | null = null;
let chiado: AudioBuffer | null = null;
const ouvintes = new Set<() => void>();

export function sopro(forca = 1) {
  if (!ligado) return;
  try {
    ctx ??= new AudioContext();
    // o navegador só libera áudio depois de um gesto; sem ele, fica em silêncio
    if (ctx.state === "suspended") { ctx.resume().catch(() => {}); }
    if (!chiado) {
      chiado = ctx.createBuffer(1, ctx.sampleRate * 1.6, ctx.sampleRate);
      const d = chiado.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t = ctx.currentTime + 0.01, f = ctx.createBufferSource(), agudo = ctx.createBiquadFilter(), corpo = ctx.createBiquadFilter(), g = ctx.createGain();
    f.buffer = chiado;
    agudo.type = "highpass"; agudo.frequency.value = 1400;
    corpo.type = "bandpass"; corpo.Q.value = 0.6;
    corpo.frequency.setValueAtTime(6800, t); corpo.frequency.exponentialRampToValueAtTime(2300, t + 1.1);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.11 * forca, t + 0.035);
    g.gain.setTargetAtTime(0.0001, t + 0.20, 0.22);
    f.connect(agudo).connect(corpo).connect(g).connect(ctx.destination);
    f.start(t); f.stop(t + 1.5);
  } catch { /* sem áudio, o site segue igual */ }
}

export function alternarSom() {
  ligado = !ligado;
  try { localStorage.setItem(CHAVE, ligado ? "1" : "0"); } catch { /* navegação privada */ }
  ouvintes.forEach((f) => f());
  sopro();
}
export const useSom = () => useSyncExternalStore((f) => { ouvintes.add(f); return () => { ouvintes.delete(f); }; }, () => ligado);
