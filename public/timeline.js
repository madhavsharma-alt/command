// Pure functions of shared time, so every screen agrees without talking to the others.
export const LIVE = 30; // seconds for the real rocket launch and conveyor, just before the last scene
export const END = 10; // seconds of "Merry Christmas" on every screen before the story starts again
export const sceneLength = s => s.shots.reduce((n, x) => n + x.seconds, 0);
export const mod = (a, b) => ((a % b) + b) % b;

// seq is 1-based. Extra screens beyond the scene count repeat the story from scene 1.
export function storyAt(t, seq, scenes) {
  const lengths = scenes.map(sceneLength);
  const total = lengths.reduce((a, b) => a + b, 0);
  const index = (seq - 1) % scenes.length;
  const last = scenes.length - 1, launch = total - lengths[last];
  const start = lengths.slice(0, index).reduce((a, b) => a + b, 0) + (index === last ? LIVE : 0);
  t = mod(t, total + LIVE + END);
  if (t >= total + LIVE) return { index, phase: 'end', local: t - total - LIVE };
  if (t >= launch && t < launch + LIVE) return { index, phase: 'live', local: t - launch };
  const local = t - start;
  return { index, local, phase: local < 0 ? 'wait' : local < lengths[index] ? 'play' : 'done' };
}

export function shotAt(scene, local) {
  for (const shot of scene.shots) if ((local -= shot.seconds) < 0) return shot;
  return scene.shots.at(-1);
}
