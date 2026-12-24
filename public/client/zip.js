// zip.js: packs pictures into one file. They are already small, so nothing is squeezed.
export function zip(files) {
  const crc = d => { let c = -1; for (const b of d) { c ^= b; for (let i = 0; i < 8; i++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; };
  const out = [], list = []; let at = 0;
  for (const [name, data] of files) {
    const n = new TextEncoder().encode(name), info = new DataView(new ArrayBuffer(26)); info.setUint16(0, 20, true); info.setUint16(2, 2048, true); info.setUint16(8, 33, true);
    info.setUint32(10, crc(data), true); info.setUint32(14, data.length, true); info.setUint32(18, data.length, true); info.setUint16(22, n.length, true);
    const mark = t => new Uint8Array([80, 75, ...t]), where = new DataView(new ArrayBuffer(14)); where.setUint32(10, at, true);
    out.push(mark([3, 4]), info, n, data); list.push(mark([1, 2]), new Uint8Array([20, 0]), info, where, n); at += 30 + n.length + data.length;
  }
  const size = list.reduce((t, p) => t + p.byteLength, 0), end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, at, true);
  return new Blob([...out, ...list, end], { type: 'application/zip' });
}
