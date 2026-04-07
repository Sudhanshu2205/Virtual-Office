export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function normalizeVector(vector) {
  const magnitude = Math.hypot(vector.x, vector.y);

  if (magnitude === 0) {
    return { x: 0, y: 0 };
  }

  return {
    x: vector.x / magnitude,
    y: vector.y / magnitude
  };
}

export function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

export function hexToNumber(color) {
  return Number.parseInt(String(color).replace("#", ""), 16);
}

