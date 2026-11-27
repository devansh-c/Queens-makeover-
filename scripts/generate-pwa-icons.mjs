import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const publicDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(publicDir, { recursive: true });

if (
  fs.existsSync(path.join(publicDir, 'queens-logo.png')) &&
  fs.existsSync(path.join(publicDir, 'pwa-512x512.png')) &&
  fs.existsSync(path.join(publicDir, 'admin-512x512.png'))
) {
  console.log('Official QM logo PWA icons already present in public/.');
  process.exit(0);
}

// CRC32 table for valid PNG chunks
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function renderCrownIconPNG(size, opts) {
  const { bgTop, bgBottom, accent, frame, maskable } = opts;
  const raw = Buffer.alloc(size * (size * 4 + 1));

  // Scale factor keeps icon inside central 72% safe zone when maskable
  const scale = maskable ? 0.68 : 0.84;
  const cx = size / 2;
  const cy = size / 2;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0; // filter None
    const t = y / (size - 1);
    const br = Math.round(bgTop[0] + (bgBottom[0] - bgTop[0]) * t);
    const bg = Math.round(bgTop[1] + (bgBottom[1] - bgTop[1]) * t);
    const bb = Math.round(bgTop[2] + (bgBottom[2] - bgTop[2]) * t);

    for (let x = 0; x < size; x++) {
      const px = rowStart + 1 + x * 4;
      let r = br;
      let g = bg;
      let b = bb;

      // Normalized coords in [-1, 1] adjusted by safe-zone scale
      const nx = (x - cx) / ((size / 2) * scale);
      const ny = (y - cy) / ((size / 2) * scale);
      const dist = Math.hypot(nx, ny);

      // Subtle royal inner border ring
      if (dist > 0.86 && dist < 0.91) {
        r = frame[0];
        g = frame[1];
        b = frame[2];
      }

      // Stylized geometric Royal Crown silhouette in center
      // Base band: ny in [0.22, 0.38], |nx| <= 0.56
      const inBase = ny >= 0.22 && ny <= 0.38 && Math.abs(nx) <= 0.56;
      // Crown body: ny in [-0.30, 0.22]
      let inCrown = false;
      if (ny >= -0.30 && ny <= 0.22 && Math.abs(nx) <= 0.62) {
        // 3 royal peaks at nx = -0.45, 0, +0.45
        const leftPeak = -0.18 + Math.abs(nx + 0.45) * 1.15;
        const centerPeak = -0.34 + Math.abs(nx) * 1.35;
        const rightPeak = -0.18 + Math.abs(nx - 0.45) * 1.15;
        const topEdge = Math.min(leftPeak, centerPeak, rightPeak);
        const sideMax = 0.54 + (0.22 - ny) * 0.14;
        if (ny >= topEdge && Math.abs(nx) <= sideMax) {
          inCrown = true;
        }
      }
      // Crown finial pearls
      const pearlCenter = Math.hypot(nx, ny + 0.42) < 0.075;
      const pearlLeft = Math.hypot(nx + 0.48, ny + 0.26) < 0.065;
      const pearlRight = Math.hypot(nx - 0.48, ny + 0.26) < 0.065;

      if (inBase || inCrown || pearlCenter || pearlLeft || pearlRight) {
        r = accent[0];
        g = accent[1];
        b = accent[2];
      }

      // Center diamond jewel cut-out
      if (Math.abs(nx) + Math.abs(ny - 0.04) < 0.11) {
        r = bgTop[0];
        g = bgTop[1];
        b = bgTop[2];
      }

      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
      raw[px + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const customerPalette = {
  bgTop: [190, 24, 93],      // Royal Pink #BE185D
  bgBottom: [110, 14, 58],   // Deep Wine Pink
  accent: [244, 224, 177],   // Champagne Gold
  frame: [212, 175, 55],     // Brushed Gold
};

const adminPalette = {
  bgTop: [24, 24, 29],       // Deep Onyx #18181D
  bgBottom: [12, 12, 15],    // Pure Onyx #0C0C0F
  accent: [212, 175, 55],    // Brushed Gold #D4AF37
  frame: [190, 24, 93],      // Royal Pink hairline ring
};

const specs = [
  ['pwa-192x192.png', 192, { ...customerPalette, maskable: false }],
  ['pwa-512x512.png', 512, { ...customerPalette, maskable: false }],
  ['pwa-maskable-512x512.png', 512, { ...customerPalette, maskable: true }],
  ['apple-touch-icon.png', 180, { ...customerPalette, maskable: false }],
  ['admin-192x192.png', 192, { ...adminPalette, maskable: false }],
  ['admin-512x512.png', 512, { ...adminPalette, maskable: false }],
  ['admin-maskable-512x512.png', 512, { ...adminPalette, maskable: true }],
  ['admin-apple-touch-icon.png', 180, { ...adminPalette, maskable: false }],
];

for (const [filename, size, opts] of specs) {
  fs.writeFileSync(path.join(publicDir, filename), renderCrownIconPNG(size, opts));
}

const customerSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#BE185D"/><stop offset="100%" stop-color="#6E0E3A"/></linearGradient></defs>
  <rect width="512" height="512" rx="96" fill="url(#bg)"/>
  <circle cx="256" cy="256" r="204" fill="none" stroke="#D4AF37" stroke-width="6" opacity="0.7"/>
  <path d="M128 310 L116 196 L192 246 L256 154 L320 246 L396 196 L384 310 Z" fill="#F4E0B1"/>
  <rect x="132" y="328" width="248" height="34" rx="8" fill="#F4E0B1"/>
  <circle cx="256" cy="134" r="16" fill="#F4E0B1"/>
  <circle cx="116" cy="176" r="13" fill="#F4E0B1"/>
  <circle cx="396" cy="176" r="13" fill="#F4E0B1"/>
  <polygon points="256,232 280,260 256,288 232,260" fill="#BE185D"/>
</svg>`;

const adminSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1C1C22"/><stop offset="100%" stop-color="#0C0C0F"/></linearGradient></defs>
  <rect width="512" height="512" rx="96" fill="url(#bg)"/>
  <circle cx="256" cy="256" r="204" fill="none" stroke="#BE185D" stroke-width="6" opacity="0.85"/>
  <path d="M128 310 L116 196 L192 246 L256 154 L320 246 L396 196 L384 310 Z" fill="#D4AF37"/>
  <rect x="132" y="328" width="248" height="34" rx="8" fill="#D4AF37"/>
  <circle cx="256" cy="134" r="16" fill="#D4AF37"/>
  <circle cx="116" cy="176" r="13" fill="#D4AF37"/>
  <circle cx="396" cy="176" r="13" fill="#D4AF37"/>
  <polygon points="256,232 280,260 256,288 232,260" fill="#121215"/>
</svg>`;

fs.writeFileSync(path.join(publicDir, 'icon.svg'), customerSvg);
fs.writeFileSync(path.join(publicDir, 'admin-icon.svg'), adminSvg);
console.log('Generated all Customer & Admin PWA PNG + SVG icons in public/.');
