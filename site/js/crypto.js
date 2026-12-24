/**
 * crypto.js — 纯 JS SHA-256（离线可用，不依赖 HTTPS subtle）+ BigInt 现代密码学核心数论算法库
 */

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x, n) {
  return (x >>> n) | (x << (32 - n));
}

export function sha256Hex(str) {
  const bytes = new TextEncoder().encode(str);
  const bitLen = bytes.length * 8;
  const padLen = ((bytes.length + 9 + 63) >> 6) << 6;
  const buf = new Uint8Array(padLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(padLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);

  for (let off = 0; off < padLen; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => v.toString(16).padStart(8, "0"))
    .join("");
}

export function normalizeAnswer(raw) {
  return String(raw ?? "").trim().replace(/\s+/g, " ");
}

export function verifyAnswerHash(raw, expectedSha256, caseInsensitive = false) {
  let text = normalizeAnswer(raw);
  if (caseInsensitive) text = text.toLowerCase();
  return sha256Hex(text) === expectedSha256;
}

/* ── BigInt 数论运算库（供交互实验台与后续课程复用） ── */

export function absBig(n) {
  return n < 0n ? -n : n;
}

export function modBig(a, m) {
  const r = a % m;
  return r < 0n ? r + absBig(m) : r;
}

/**
 * 扩展欧几里得算法（带每一步迭代快照，用于教学与讲课可视化）
 * 返回 { g, x, y, steps }，满足 a*x + b*y = g (g >= 0)
 */
export function egcdTrace(aInput, bInput) {
  const a0 = BigInt(aInput);
  const b0 = BigInt(bInput);
  let oldR = a0, r = b0;
  let oldS = 1n, s = 0n;
  let oldT = 0n, t = 1n;

  const steps = [
    { step: 0, q: null, r: oldR, s: oldS, t: oldT, note: "初始行 r₀ = a" },
    { step: 1, q: null, r, s, t, note: "初始行 r₁ = b" },
  ];

  let idx = 2;
  while (r !== 0n) {
    // 欧几里得带余除法
    const q = oldR / r;
    const nextR = oldR - q * r;
    const nextS = oldS - q * s;
    const nextT = oldT - q * t;
    steps.push({
      step: idx++,
      q,
      r: nextR,
      s: nextS,
      t: nextT,
      note: `${oldR} = (${q})×${r} + ${nextR}`,
    });
    oldR = r; r = nextR;
    oldS = s; s = nextS;
    oldT = t; t = nextT;
  }

  let g = oldR, x = oldS, y = oldT;
  if (g < 0n) {
    g = -g; x = -x; y = -y;
  }
  return { a: a0, b: b0, g, x, y, steps };
}

/**
 * 模逆元计算：求 a^-1 mod m
 */
export function modInverse(aInput, mInput) {
  const m = BigInt(mInput);
  if (m <= 1n) {
    return { ok: false, reason: "模数 m 必须大于 1。" };
  }
  const a = modBig(BigInt(aInput), m);
  const trace = egcdTrace(a, m);
  if (trace.g !== 1n) {
    return {
      ok: false,
      gcd: trace.g,
      trace,
      reason: `gcd(${aInput}, ${mInput}) = ${trace.g} ≠ 1，两者不互素，模逆元不存在。`,
    };
  }
  const inv = modBig(trace.x, m);
  return { ok: true, a, m, inv, gcd: 1n, trace };
}

/**
 * 一般线性同余方程求解：a*x ≡ b (mod m)
 * 返回 { ok, gcd, count, step, base, solutions, truncated, reason }
 */
export function solveLinearCongruence(aInput, bInput, mInput, maxList = 32) {
  const m = BigInt(mInput);
  if (m <= 1n) {
    return { ok: false, reason: "模数 m 必须大于 1。" };
  }
  const a = modBig(BigInt(aInput), m);
  const b = modBig(BigInt(bInput), m);
  const trace = egcdTrace(a, m);
  const d = trace.g;
  if (b % d !== 0n) {
    return {
      ok: false,
      gcd: d,
      reason: `gcd(${aInput}, ${mInput}) = ${d}，但 ${d} 不能整除 ${bInput}（余 ${b % d}），方程无整数解。`,
    };
  }
  const a1 = a / d;
  const b1 = b / d;
  const m1 = m / d;
  // 当 d === m（如 7x ≡ 0 (mod 7)）时，约化模数 m1 === 1，所有余数均满足同余
  const x0 = m1 === 1n ? 0n : modBig(modInverse(a1, m1).inv * b1, m1);
  const limit = d < BigInt(maxList) ? Number(d) : maxList;
  const solutions = [];
  for (let k = 0; k < limit; k++) {
    solutions.push(x0 + BigInt(k) * m1);
  }
  return {
    ok: true,
    a,
    b,
    m,
    gcd: d,
    count: d,
    step: m1,
    base: x0,
    solutions,
    truncated: d > BigInt(maxList),
  };
}
