import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { storyAt, shotAt, sceneLength, LIVE, END } from './public/timeline.js';
const film = JSON.parse(readFileSync(new URL('scenes.json', import.meta.url))), { scenes } = film;
const total = scenes.reduce((n, s) => n + sceneLength(s), 0);

test('exactly one screen plays at any moment, in order, and the loop repeats', () => {
  const launch = total - 15; // the real rocket flies between the last two scenes
  for (let t = 0; t < total; t += 0.5) {
    const now = t < launch ? t : t + LIVE;
    const playing = scenes.map((_, i) => i + 1).filter(seq => storyAt(now, seq, scenes).phase === 'play');
    assert.deepEqual(playing, [Math.floor(t / 15) + 1]);
  }
  for (const seq of [1, 3, scenes.length]) {
    assert.deepEqual(storyAt(launch + 1, seq, scenes), { index: seq - 1, phase: 'live', local: 1 });
    assert.equal(storyAt(total + LIVE + 1, seq, scenes).phase, 'end');
  }
  assert.deepEqual(storyAt(total + LIVE + END + 1, 1, scenes), { index: 0, phase: 'play', local: 1 });
  assert.equal(storyAt(1, scenes.length + 1, scenes).phase, 'play');
});
test('every scene is 15 seconds, with a speaker and a line inside each shot', () => {
  for (const s of scenes) {
    assert.equal(sceneLength(s), 15);
    for (const shot of s.shots) assert.ok(shot.who && shot.line && shot.at < shot.seconds, shot.line);
  }
  assert.equal(shotAt(scenes[0], 5).line, scenes[0].shots[1].line);
});
