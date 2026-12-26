const tones: Record<string, [frequency: number, duration: number, volume: number]> = {
  correct: [760, 0.17, 0.18], strike: [145, 0.24, 0.20], steal: [380, 0.22, 0.18],
  round: [620, 0.24, 0.18], game: [880, 0.34, 0.18],
  silence: [0, 0.06, 0]
};
const sources = new Map<string, string>();

export function gameAudioSource(effect: string): string {
  if (!Object.hasOwn(tones,effect)) effect = 'correct';
  const cached = sources.get(effect);
  if (cached) return cached;
  const [frequency, duration, volume] = tones[effect];
  const rate = 24000;
  const frames = Math.round(rate * duration);
  const pcmSize = frames * 2;
  const bytes = new ArrayBuffer(44 + pcmSize);
  const header = new DataView(bytes);
  // PCM WAV, mono, 16-bit little-endian.
  header.setUint32(0, 0x52494646);
  header.setUint32(4, 36 + pcmSize, true);
  header.setUint32(8, 0x57415645);
  header.setUint32(12, 0x666d7420);
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, 1, true);
  header.setUint32(24, rate, true);
  header.setUint32(28, rate * 2, true);
  header.setUint16(32, 2, true);
  header.setUint16(34, 16, true);
  header.setUint32(36, 0x64617461);
  header.setUint32(40, pcmSize, true);

  for (let frame = 0; frame < frames; frame++) {
    const time = frame / rate;
    const sine = Math.sin(2 * Math.PI * frequency * time);
    const wave = effect === 'strike' ? (2 / Math.PI) * Math.asin(sine) : sine;
    const envelope = Math.min(1, time / 0.015, (duration - time) / 0.045);
    header.setInt16(44 + frame * 2, Math.round(wave * envelope * volume * 32767), true);
  }
  const source = 'data:audio/wav;base64,' + btoa(String.fromCharCode(...new Uint8Array(bytes)));
  sources.set(effect, source);
  return source;
}
