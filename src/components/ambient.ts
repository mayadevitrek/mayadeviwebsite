// A quiet synthesized soundscape. One looping source, with no audio requests.
export function ambience() {
  const context = new AudioContext();
  const seconds = 24;
  const rate = context.sampleRate;
  const buffer = context.createBuffer(2, rate * seconds, rate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    let breeze = 0,
      low = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      breeze += 0.085 * (Math.random() * 2 - 1 - breeze);
      low += 0.018 * (breeze - low);
      data[i] =
        (breeze - low) *
        (0.17 +
          0.075 * Math.sin((Math.PI * t) / 4 + channel * 0.7) +
          0.04 * Math.sin((Math.PI * t) / 3));
    }
    for (const [start, note] of [
      [0.4, 330],
      [2.9, 494],
      [8, 740],
      [12.8, 440],
      [15.3, 660],
      [18.1, 494],
    ]) {
      for (let i = 0; i < rate * 7; i++) {
        const t = i / rate,
          phase = 2 * Math.PI * note * t;
        const wave =
          Math.sin(phase) +
          0.43 * Math.sin(phase * 1.003) +
          0.35 * Math.sin(phase * 2.64) * Math.exp(-2 * t);
        data[(Math.round(start * rate) + i) % data.length] +=
          wave *
          0.053 *
          Math.exp(-0.88 * t) *
          (1 - Math.exp(-45 * t)) *
          (channel === 0 ? 0.96 : 0.76);
      }
    }
  }
  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  source.loop = true;
  gain.gain.value = 0;
  gain.gain.linearRampToValueAtTime(1, context.currentTime + 0.75);
  source.connect(gain).connect(context.destination);
  source.start();
  return {
    pause: () => context.suspend(),
    play: () => context.resume(),
    close: () => context.close(),
  };
}
