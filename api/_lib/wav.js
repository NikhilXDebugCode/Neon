/**
 * Wrap raw 16-bit signed little-endian mono PCM (Gemini TTS output) in a standard 44-byte WAV header.
 * If the incoming mimeType is already WAV or the bytes already start with RIFF, returns the raw buffer untouched.
 */
export function pcmToWavBuffer(rawBuffer, { mimeType = 'audio/L16;rate=24000' } = {}) {
  if (/audio\/(wav|x-wav|wave)/i.test(mimeType) || (
    rawBuffer.length >= 4 &&
    rawBuffer.subarray(0, 4).toString('ascii') === 'RIFF'
  )) {
    return rawBuffer;
  }

  const rateMatch = String(mimeType).match(/rate=(\d+)/i);
  const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = rawBuffer.length;

  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20);  // Audio format 1 = PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, rawBuffer]);
}
