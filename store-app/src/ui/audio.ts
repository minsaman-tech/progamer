/* 소리: BGM 1곡(홈) + Web Audio 합성 효과음. 첫 터치 뒤에만 재생해요(iOS 자동재생 정책). */
let ctx: AudioContext | null = null;
let bgm: HTMLAudioElement | null = null;
let unlocked = false;
let opts = { bgm: true, sfx: true };

function tone(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.05, slide = 0): void {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slide) o.frequency.linearRampToValueAtTime(freq + slide, ctx.currentTime + dur);
  g.gain.setValueAtTime(vol, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(ctx.currentTime + dur);
}

export const audio = {
  unlock(): void {
    if (unlocked) return;
    unlocked = true;
    try { ctx = new (window.AudioContext || (window as any).webkitAudioContext)(); } catch { ctx = null; }
    this.apply(opts);
  },
  apply(o: { bgm: boolean; sfx: boolean }): void {
    opts = { bgm: o.bgm, sfx: o.sfx };
    if (!unlocked) return;
    if (!bgm) { bgm = new Audio('assets/bgm-home.mp3'); bgm.loop = true; bgm.volume = 0.22; }
    if (opts.bgm) void bgm.play().catch(() => undefined);
    else bgm.pause();
    if (ctx && ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
  },
  pause(): void {
    bgm?.pause();
    if (ctx && ctx.state === 'running') void ctx.suspend().catch(() => undefined);
  },
  sfx(kind: 'tap' | 'hit' | 'crit' | 'win' | 'lose' | 'coin' | 'up'): void {
    if (!opts.sfx || !ctx) return;
    switch (kind) {
      case 'tap': tone(660, 0.05, 'triangle', 0.03); break;
      case 'hit': tone(180, 0.09, 'square', 0.04, -60); break;
      case 'crit': tone(320, 0.14, 'sawtooth', 0.05, 240); break;
      case 'win': tone(523, 0.12, 'triangle', 0.06); setTimeout(() => tone(784, 0.2, 'triangle', 0.06), 110); break;
      case 'lose': tone(300, 0.25, 'sine', 0.06, -160); break;
      case 'coin': tone(988, 0.07, 'square', 0.03); setTimeout(() => tone(1319, 0.1, 'square', 0.03), 70); break;
      case 'up': tone(440, 0.08, 'triangle', 0.04, 220); break;
    }
  },
};
