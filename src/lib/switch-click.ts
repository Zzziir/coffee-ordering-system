/**
 * The click of a pull-cord switch, made on the spot with Web Audio rather than
 * shipped as a file: a short bright snap over a low knock, about 70ms in all.
 * Quiet on purpose. iPhones keep it silent when the ringer is off.
 */

let context: AudioContext | null = null;

export function playSwitchClick() {
  try {
    context ??= new AudioContext();
    const ctx = context;
    if (ctx.state === "suspended") void ctx.resume();
    const t = ctx.currentTime;

    // The snap: 30ms of noise that dies away fast, through a bright band.
    const length = Math.floor(ctx.sampleRate * 0.03);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 4;
    const snap = ctx.createBufferSource();
    snap.buffer = buffer;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 3200;
    band.Q.value = 0.9;
    const snapGain = ctx.createGain();
    snapGain.gain.value = 0.3;
    snap.connect(band).connect(snapGain).connect(ctx.destination);
    snap.start(t);

    // The knock: a low tone that drops and fades, the switch's body.
    const knock = ctx.createOscillator();
    knock.type = "sine";
    knock.frequency.setValueAtTime(190, t);
    knock.frequency.exponentialRampToValueAtTime(90, t + 0.05);
    const knockGain = ctx.createGain();
    knockGain.gain.setValueAtTime(0.16, t);
    knockGain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    knock.connect(knockGain).connect(ctx.destination);
    knock.start(t);
    knock.stop(t + 0.08);
  } catch {
    // No Web Audio, or the browser refused: the switch still works, silently.
  }
}
