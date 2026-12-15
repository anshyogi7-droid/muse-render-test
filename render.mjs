import puppeteer from 'puppeteer';
import { mkdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const FPS = 24, SECONDS = 5, FRAMES = FPS * SECONDS;
await mkdir('frames', { recursive: true });
const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 720, height: 1280, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(path.resolve('index.html')).href, { waitUntil: 'networkidle0', timeout: 120000 });
await page.waitForFunction('window.ready === true', { timeout: 60000 });
for (let i = 0; i < FRAMES; i++) {
  await page.evaluate((t) => window.renderFrame(t), i / FPS);
  await page.screenshot({ path: `frames/frame-${String(i).padStart(4,'0')}.png` });
}
await browser.close();
const ff = spawnSync('ffmpeg', ['-y','-framerate',String(FPS),'-i','frames/frame-%04d.png','-c:v','libx264','-pix_fmt','yuv420p','-r',String(FPS),'github-test-5s.mp4'], { stdio: 'inherit' });
if (ff.status !== 0) process.exit(ff.status ?? 1);
console.log('DONE github-test-5s.mp4');
