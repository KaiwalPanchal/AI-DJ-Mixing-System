import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

test('real analysis, recovery and two audible previews', async ({ page }) => {
  const start = Date.now();
  page.on('pageerror', error => console.error(error.message));
  page.on('requestfailed', request => console.log(request.url(), request.failure()));
  await page.goto('/');
  await expect(page.locator('#recipe-select option', { hasText: 'Echo Out' })).toHaveCount(1);
  async function load(deck: string, name: string) {
    const path = 'data/cache/probes/' + name + '.wav';
    const id = createHash('sha256').update(readFileSync(path)).digest('hex').slice(0, 16);
    const analysis = page.waitForResponse(r => r.url().endsWith('/api/tracks/' + id + '/analysis'), { timeout: 90000 });
    await page.locator('#file-' + deck).setInputFiles(path);
    const response = await analysis;
    expect(response.ok()).toBeTruthy();
    const track = await response.json();
    console.log(name, track.bpm, Date.now() - start, 'ms elapsed');
    if (name === 'silent') expect(track.bpm).toBe(0);
    else {
      expect(track.bpm).toBeGreaterThan(0);
      expect(track.beat_times.length).toBeGreaterThan(32);
    }
  }
  const match = () => page.waitForResponse(r => r.url().endsWith('/api/match'), { timeout: 90000 });
  await load('a', 'silent');
  const firstMatch = match();
  await load('b', 'in');
  expect((await (await firstMatch).json()).candidates).toEqual([]);
  const effect = page.locator('#recipe-select');
  const manual = page.locator('#manual-preview-btn');
  await effect.selectOption('Echo Out');
  await manual.click();
  await expect(page.locator('#status')).toHaveText('Error: Deck A has no beat. Reload.');
  await expect(page.locator('#master-bpm')).toHaveText('--.--');
  await page.locator('#status').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500); // Leave the recovery message visible in the recording.
  await page.screenshot({ path: 'test-results/recovery.png' });
  await effect.selectOption('');
  const recovered = match();
  await load('a', 'out');
  const { candidates } = await (await recovered).json();
  console.log('ranked', candidates);
  expect(candidates.map(c => c.recipe).sort()).toEqual(['Bass Swap', 'Echo Out', 'Hard Cut']);
  expect(candidates[0].recipe).toBe('Bass Swap');
  expect(candidates[0].score).toBeGreaterThan(candidates[1].score);
  expect(candidates[1].score).toBeGreaterThanOrEqual(candidates[2].score);
  await expect(page.locator('#master-bpm')).not.toHaveText('--.--');
  await expect(page.locator('#time-a')).toContainText('0:48');
  await page.screenshot({ path: 'test-results/recovered.png' });
  const cards = page.locator('#candidates .candidate-card');
  await expect(cards).toHaveCount(3);
  await expect(cards.first()).toContainText(candidates[0].explanation);
  await cards.first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  async function audition(button: typeof manual, recipe: string) {
    const response = page.waitForResponse(r => r.url().endsWith('/api/preview'));
    await button.click();
    const data = await (await response).json();
    expect(data.recipe).toBe(recipe);
    console.log(recipe, data.render_time_seconds, 's', data.a_time, data.b_time);
    const audio = page.locator('#preview-audio');
    await expect(audio).toHaveAttribute('src', data.audio_url);
    await audio.scrollIntoViewIfNeeded();
    await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeGreaterThan(1);
    const samples = await audio.evaluate(async (a: HTMLAudioElement) => {
      const context = new AudioContext();
      const buffer = await context.decodeAudioData(await (await fetch(a.src)).arrayBuffer());
      await context.close();
      return Array.from(buffer.getChannelData(0).filter((_, i) => i % 200 === 0));
    });
    expect(samples.length).toBeGreaterThan(3000);
    expect(Math.max(...samples.map(Math.abs))).toBeGreaterThan(.01);
    return { samples, cues: [data.a_time, data.b_time] };
  }
  const { samples: first, cues } = await audition(cards.first(), candidates[0].recipe);
  const other = 'Echo Out';
  await effect.selectOption(other);
  const { samples: second, cues: changed } = await audition(manual, other);
  expect(changed).toEqual(cues);
  expect(first.length).toBe(second.length);
  const rms = Math.sqrt(first.reduce((sum, v, i) => sum + (v-second[i])**2, 0) / first.length);
  console.log('sampled RMS difference', rms);
  expect(rms).toBeGreaterThan(.005);
});
