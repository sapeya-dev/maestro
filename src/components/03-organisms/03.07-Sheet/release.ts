/** Positive offset and velocity point toward close. Velocity is px per ms. */
export function shouldClose(offset: number, velocity: number, size: number) {
  const projected = offset + velocity * 180;
  return projected > Math.max(72, size * 0.35);
}

/** Pulling past the open edge resists. Pushing toward close does not. */
export function resisted(delta: number) {
  return delta < 0 ? delta * 0.35 : delta;
}

/** `null` means fling shut. Otherwise the snap point to settle on, in px. */
export function settle(offset: number, velocity: number, size: number, snaps: number[]) {
  if (shouldClose(offset, velocity, size)) return null;
  const points = snaps.length > 0 ? snaps : [0];
  return points.reduce((best, snap) => (Math.abs(snap - offset) < Math.abs(best - offset) ? snap : best));
}

export function releaseVelocity(samples: Array<{ at: number; t: number }>) {
  const last = samples[samples.length - 1];
  if (!last) return 0;
  const prev = [...samples].reverse().find((sample) => last.t - sample.t >= 40) ?? samples[0];
  if (!prev || prev === last || last.t - prev.t < 16) return 0;
  return (last.at - prev.at) / (last.t - prev.t);
}
