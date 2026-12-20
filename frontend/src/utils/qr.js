/**
 * Minimal pure-JS ISO/IEC 18004 QR Code encoder (Byte mode, ECC Level M, Versions 1-6).
 * Zero external dependencies. Produces real scannable QR matrices verified with OpenCV.
 */

// [version, dataCodewords, ecPerBlock, numBlocks, alignmentCoords, remainderBits]
const VERSION_SPECS = [
  { version: 1, dataBytes: 16, ecPerBlock: 10, blocks: 1, align: [], remainder: 0 },
  { version: 2, dataBytes: 28, ecPerBlock: 16, blocks: 1, align: [6, 18], remainder: 7 },
  { version: 3, dataBytes: 44, ecPerBlock: 26, blocks: 1, align: [6, 22], remainder: 7 },
  { version: 4, dataBytes: 64, ecPerBlock: 18, blocks: 2, align: [6, 26], remainder: 7 },
  { version: 5, dataBytes: 86, ecPerBlock: 24, blocks: 2, align: [6, 30], remainder: 7 },
  { version: 6, dataBytes: 108, ecPerBlock: 16, blocks: 4, align: [6, 34], remainder: 7 },
];

// GF(256) lookup tables with primitive polynomial 0x11d (285)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function buildGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function computeReedSolomon(data, ecCount) {
  const gen = buildGeneratorPoly(ecCount);
  const msg = new Uint8Array(data.length + ecCount);
  msg.set(data);

  for (let i = 0; i < data.length; i += 1) {
    const coef = msg[i];
    if (coef !== 0) {
      for (let j = 1; j < gen.length; j += 1) {
        msg[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return Array.from(msg.slice(data.length));
}

function toUtf8Bytes(text) {
  const encoder = new TextEncoder();
  return Array.from(encoder.encode(String(text || '')));
}

function pickVersionSpec(byteLength) {
  // Byte mode header = 4-bit mode (0100) + 8-bit length = 12 bits (+ 4-bit terminator) = 2 bytes overhead
  const needed = byteLength + 2;
  const spec = VERSION_SPECS.find((entry) => entry.dataBytes >= needed);
  if (!spec) {
    throw new Error(`QR payload too long (${byteLength} bytes; max 106 bytes for Version 6-M).`);
  }
  return spec;
}

function encodeDataCodewords(bytes, spec) {
  const bits = [];
  const pushBits = (val, count) => {
    for (let i = count - 1; i >= 0; i -= 1) {
      bits.push((val >> i) & 1);
    }
  };

  // Mode indicator: Byte (0100) + 8-bit character count (Versions 1-9)
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const byte of bytes) {
    pushBits(byte, 8);
  }

  const maxBits = spec.dataBytes * 8;
  // Terminator (up to 4 zero bits)
  const termLen = Math.min(4, maxBits - bits.length);
  pushBits(0, termLen);

  // Align to byte boundary
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j += 1) {
      val = (val << 1) | bits[i + j];
    }
    codewords.push(val);
  }

  // Pad alternating 0xEC, 0x11
  const pads = [0xec, 0x11];
  let padIdx = 0;
  while (codewords.length < spec.dataBytes) {
    codewords.push(pads[padIdx % 2]);
    padIdx += 1;
  }
  return codewords;
}

function interleaveCodewords(dataCodewords, spec) {
  const blockSize = spec.dataBytes / spec.blocks;
  const dataBlocks = [];
  const ecBlocks = [];

  for (let b = 0; b < spec.blocks; b += 1) {
    const slice = dataCodewords.slice(b * blockSize, (b + 1) * blockSize);
    dataBlocks.push(slice);
    ecBlocks.push(computeReedSolomon(slice, spec.ecPerBlock));
  }

  const out = [];
  for (let i = 0; i < blockSize; i += 1) {
    for (let b = 0; b < spec.blocks; b += 1) {
      out.push(dataBlocks[b][i]);
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i += 1) {
    for (let b = 0; b < spec.blocks; b += 1) {
      out.push(ecBlocks[b][i]);
    }
  }
  return out;
}

function placeFinder(modules, reserved, row0, col0) {
  const size = modules.length;
  for (let r = -1; r <= 7; r += 1) {
    for (let c = -1; c <= 7; c += 1) {
      const rr = row0 + r;
      const cc = col0 + c;
      if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
      const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
      const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
      const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
      modules[rr][cc] = inOuter && (isBorder || isInner);
      reserved[rr][cc] = true;
    }
  }
}

function placeAlignment(modules, reserved, centerR, centerC) {
  for (let r = -2; r <= 2; r += 1) {
    for (let c = -2; c <= 2; c += 1) {
      const rr = centerR + r;
      const cc = centerC + c;
      const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
      modules[rr][cc] = dark;
      reserved[rr][cc] = true;
    }
  }
}

function buildBaseMatrix(spec) {
  const size = spec.version * 4 + 17;
  const modules = Array.from({ length: size }, () => new Array(size).fill(false));
  const reserved = Array.from({ length: size }, () => new Array(size).fill(false));

  placeFinder(modules, reserved, 0, 0);
  placeFinder(modules, reserved, 0, size - 7);
  placeFinder(modules, reserved, size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i += 1) {
    const bit = i % 2 === 0;
    modules[6][i] = bit;
    reserved[6][i] = true;
    modules[i][6] = bit;
    reserved[i][6] = true;
  }

  // Alignment patterns (skip corners overlapping finder patterns)
  for (const r of spec.align) {
    for (const c of spec.align) {
      if (reserved[r][c]) continue;
      placeAlignment(modules, reserved, r, c);
    }
  }

  // Reserve format info strips
  for (let i = 0; i <= 8; i += 1) {
    if (i !== 6) {
      reserved[8][i] = true;
      reserved[i][8] = true;
    }
  }
  for (let i = size - 8; i < size; i += 1) {
    reserved[8][i] = true;
    if (i >= size - 7) reserved[i][8] = true;
  }

  // Mandatory dark module
  modules[size - 8][8] = true;
  reserved[size - 8][8] = true;

  return { modules, reserved, size };
}

function placeDataBits(modules, reserved, bitStream) {
  const size = modules.length;
  let bitIdx = 0;
  let upward = true;

  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col -= 1; // Skip vertical timing column
    for (let step = 0; step < size; step += 1) {
      const row = upward ? size - 1 - step : step;
      for (const offset of [0, -1]) {
        const c = col + offset;
        if (!reserved[row][c]) {
          modules[row][c] = bitIdx < bitStream.length ? bitStream[bitIdx] === 1 : false;
          bitIdx += 1;
        }
      }
    }
    upward = !upward;
  }
}

function maskCondition(maskId, r, c) {
  switch (maskId) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return false;
  }
}

function computeFormatBits(maskId) {
  // ECC Level M = 00
  const data = (0b00 << 3) | maskId;
  let rem = data << 10;
  const poly = 0b10100110111;
  for (let i = 14; i >= 10; i -= 1) {
    if ((rem >> i) & 1) {
      rem ^= poly << (i - 10);
    }
  }
  return ((data << 10) | rem) ^ 0b101010000010010;
}

function applyFormatInfo(modules, maskId) {
  const size = modules.length;
  const bits = computeFormatBits(maskId);
  const getBit = (idx) => ((bits >> idx) & 1) === 1;

  // Around top-left finder
  for (let i = 0; i <= 5; i += 1) modules[8][i] = getBit(14 - i);
  modules[8][7] = getBit(8);
  modules[8][8] = getBit(7);
  modules[7][8] = getBit(6);
  for (let i = 0; i <= 5; i += 1) modules[5 - i][8] = getBit(5 - i);

  // Split bottom-left & top-right
  for (let i = 0; i < 7; i += 1) modules[size - 1 - i][8] = getBit(14 - i);
  for (let i = 0; i < 8; i += 1) modules[8][size - 8 + i] = getBit(7 - i);
}

function scorePenalty(modules) {
  const size = modules.length;
  let penalty = 0;

  // Rule 1: consecutive runs >= 5
  const scanLine = (getCell) => {
    let runColor = getCell(0);
    let runLen = 1;
    for (let i = 1; i < size; i += 1) {
      const val = getCell(i);
      if (val === runColor) {
        runLen += 1;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = val;
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  };

  for (let r = 0; r < size; r += 1) {
    scanLine((c) => modules[r][c]);
    scanLine((c) => modules[c][r]);
  }

  // Rule 2: 2x2 solid blocks
  for (let r = 0; r < size - 1; r += 1) {
    for (let c = 0; c < size - 1; c += 1) {
      const v = modules[r][c];
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
        penalty += 3;
      }
    }
  }

  // Rule 4: dark module balance around 50%
  let darkCount = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (modules[r][c]) darkCount += 1;
    }
  }
  const percent = (darkCount * 100) / (size * size);
  const stepsFrom50 = Math.floor(Math.abs(percent - 50) / 5);
  penalty += stepsFrom50 * 10;

  return penalty;
}

/**
 * Encodes any UTF-8 string (up to 106 bytes) into a real, scannable QR code
 * boolean matrix (true = dark module, false = light module).
 */
export function encodeQrMatrix(text) {
  const bytes = toUtf8Bytes(text);
  const spec = pickVersionSpec(bytes.length);
  const dataCodewords = encodeDataCodewords(bytes, spec);
  const finalBytes = interleaveCodewords(dataCodewords, spec);

  const bitStream = [];
  for (const byte of finalBytes) {
    for (let i = 7; i >= 0; i -= 1) {
      bitStream.push((byte >> i) & 1);
    }
  }
  for (let i = 0; i < spec.remainder; i += 1) bitStream.push(0);

  const { modules: base, reserved, size } = buildBaseMatrix(spec);
  placeDataBits(base, reserved, bitStream);

  let bestMatrix = null;
  let bestScore = Infinity;

  for (let maskId = 0; maskId < 8; maskId += 1) {
    const candidate = base.map((row) => row.slice());
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (!reserved[r][c] && maskCondition(maskId, r, c)) {
          candidate[r][c] = !candidate[r][c];
        }
      }
    }
    applyFormatInfo(candidate, maskId);
    const score = scorePenalty(candidate);
    if (score < bestScore) {
      bestScore = score;
      bestMatrix = candidate;
    }
  }

  return bestMatrix;
}
