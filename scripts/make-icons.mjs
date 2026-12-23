import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const t = Buffer.from(type);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}

function png(size, paint) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = paint(x, y, size);
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; raw[o + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function inCircle(x, y, cx, cy, r) {
  const dx = x - cx, dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

function paintIcon(maskable) {
  return (x, y, size) => {
    const pad = maskable ? size * 0.12 : 0;
    const nx = (x - pad) / (size - pad * 2);
    const ny = (y - pad) / (size - pad * 2);
    if (nx < 0 || ny < 0 || nx > 1 || ny > 1) return [232, 100, 27, 255];
    const bg = [232, 100, 27, 255];
    const cream = [251, 246, 234, 255];
    const teal = [15, 143, 120, 255];
    const cx = 0.5, cy = 0.5;
    if (inCircle(nx, ny, cx, cy, 0.38) && !inCircle(nx, ny, cx, cy, 0.30)) return cream;
    const ang = Math.atan2(ny - cy, nx - cx);
    const start = -Math.PI / 2;
    const sweep = Math.PI * 1.45;
    let d = ang - start;
    while (d < 0) d += Math.PI * 2;
    if (d <= sweep && inCircle(nx, ny, cx, cy, 0.38) && !inCircle(nx, ny, cx, cy, 0.30)) return teal;
    // check mark
    const px = nx, py = ny;
    const onCheck =
      (px > 0.30 && px < 0.46 && Math.abs(py - (0.52 + (px - 0.30) * 0.9)) < 0.045) ||
      (px > 0.44 && px < 0.72 && Math.abs(py - (0.66 - (px - 0.44) * 0.95)) < 0.045);
    if (onCheck) return cream;
    return bg;
  };
}

const outDir = resolve("public/icons");
mkdirSync(outDir, { recursive: true });
writeFileSync(resolve(outDir, "icon-192.png"), png(192, paintIcon(false)));
writeFileSync(resolve(outDir, "icon-512.png"), png(512, paintIcon(false)));
writeFileSync(resolve(outDir, "icon-maskable-512.png"), png(512, paintIcon(true)));
writeFileSync(resolve("public/favicon.png"), png(192, paintIcon(false)));
console.log("icons written");
