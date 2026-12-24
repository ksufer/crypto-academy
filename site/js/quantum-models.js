// 角度均指线偏振平面里的物理角度，单位为度。
export function projection(sourceAngle, axisAngle) {
  const amplitude = Math.cos((sourceAngle - axisAngle) * Math.PI / 180);
  return amplitude * amplitude;
}

export function bellDistribution(alpha, beta) {
  const equal = projection(alpha, beta);
  return [equal / 2, (1 - equal) / 2, (1 - equal) / 2, equal / 2];
}

export function opticalLink(distance, intensity, efficiency) {
  const transmission = 10 ** (-0.2 * distance / 10);
  const efficiencyTotal = transmission * efficiency;
  const clicks = 1_000_000 * -Math.expm1(-intensity * efficiencyTotal);
  return { transmission, efficiencyTotal, clicks };
}

// Tomamichel 等，补充材料式 (S3)–(S4)。本课采用固定的预算分配和理想单光子源。
export function finiteBlock({ n = 2100, k = 2000, errors = 8, exponent = 40 } = {}) {
  const tolerance = 0.005;
  const observed = errors / k;
  const margin = Math.sqrt((1 / n + 1 / k) * (1 + 1 / k) * exponent * Math.LN2);
  const phase = Math.min(0.5, tolerance + margin);
  const entropy = -phase * Math.log2(phase) - (1 - phase) * Math.log2(1 - phase);
  const bound = n * (1 - entropy);
  const accepted = observed <= tolerance;
  const length = accepted ? Math.max(0, Math.floor(bound - 120 - 32 - 80)) : 0;
  return { observed, margin, phase, bound, accepted, length, net: length - 64 };
}
