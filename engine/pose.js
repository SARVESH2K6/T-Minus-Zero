export const legalPose = (p) =>
  p &&
  [p.x, p.y, p.z, p.face, p.bag, p.tank, p.swing, p.alt].every(Number.isFinite) &&
  [p.tool, p.pack, p.rocket, p.dim].every((v) => Number.isInteger(v) && v >= 0 && v < 8) &&
  Array.isArray(p.bots) &&
  p.bots.length <= 3 &&
  p.bots.every(
    (a) =>
      Array.isArray(a) &&
      Number.isInteger(a[0]) &&
      a[0] >= 0 &&
      a[0] < 18 &&
      a.slice(1, 4).every(Number.isFinite),
  ) &&
  (!p.flight || [p.flight.x, p.flight.z, p.flight.height].every(Number.isFinite))
