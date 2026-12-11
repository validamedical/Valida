// Renders a scene file into an MP4, a WebM and a poster image.
//
// One-time setup:  npm install --prefix tools/hero-video
// Full render:     node tools/hero-video/render.mjs                 (scene.html -> public/videos/valida-hero.*)
// Photo version:   node tools/hero-video/render.mjs --scene scene-photo.html --out-dir tools/hero-video/preview
// Review frames:   node tools/hero-video/render.mjs --stills 2,7,12 [--scene scene-photo.html]
// Options:         --scene <file in tools/hero-video>, --out-dir <dir>, --name <base file name>
//
// Uses an installed Microsoft Edge or Google Chrome. Set BROWSER_PATH to use another Chromium browser.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import ffmpegPath from "ffmpeg-static";

const FPS = 30;
const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const option = (flag, fallback) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : fallback);
const sceneFile = option("--scene", "scene.html");
const outDir = path.resolve(option("--out-dir", path.resolve(here, "../../public/videos")));
const baseName = option("--name", "valida-hero");
const stillsAt = args.includes("--stills") ? args[args.indexOf("--stills") + 1].split(",").map(Number) : null;

const candidates = [
  process.env.BROWSER_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].filter(Boolean);
const executablePath = candidates.find((p) => existsSync(p));
if (!executablePath) throw new Error("No Chromium browser found. Set BROWSER_PATH.");

const browser = await chromium.launch({ executablePath });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(pathToFileURL(path.join(here, sceneFile)).href);
await page.evaluate(() => window.ready);
const DURATION = await page.evaluate(() => window.DURATION ?? 30);
// Warm up: the first paint of the large blurred background differs slightly, which would break the loop.
for (const t of [1, DURATION * 0.3, DURATION * 0.6, 0]) {
  await page.evaluate((time) => window.render(time), t);
  await page.screenshot({ type: "jpeg", quality: 50 });
}
const frame = async (t, options) => {
  await page.evaluate((time) => window.render(time), t);
  return page.screenshot(options);
};

try {
  if (stillsAt) {
    const dir = path.join(here, "stills");
    await mkdir(dir, { recursive: true });
    for (const t of stillsAt) await frame(t, { type: "jpeg", quality: 90, path: path.join(dir, `t${String(t).replace(".", "_")}.jpg`) });
    console.log(`Saved ${stillsAt.length} stills to ${dir}`);
  } else {
    await mkdir(outDir, { recursive: true });
    const mp4 = path.join(outDir, `${baseName}.mp4`);
    const webm = path.join(outDir, `${baseName}.webm`);
    const ffmpeg = spawn(ffmpegPath, [
      "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
      "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart", mp4,
      "-an", "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "36", "-row-mt", "1", "-deadline", "good", "-cpu-used", "4", "-pix_fmt", "yuv420p", webm,
    ], { stdio: ["pipe", "inherit", "inherit"] });
    const total = FPS * DURATION;
    for (let i = 0; i < total; i++) {
      const buffer = await frame(i / FPS, { type: "jpeg", quality: 95 });
      if (!ffmpeg.stdin.write(buffer)) await once(ffmpeg.stdin, "drain");
      if (i % (FPS * 3) === 0) console.log(`frame ${i}/${total}`);
    }
    ffmpeg.stdin.end();
    const [code] = await once(ffmpeg, "exit");
    if (code !== 0) throw new Error(`ffmpeg exited with code ${code}`);
    await frame(0, { type: "jpeg", quality: 88, path: path.join(outDir, `${baseName}-poster.jpg`) });
    console.log(`Wrote ${mp4}, ${webm} and the poster image`);
  }
  if (errors.length) console.error("Page errors:\n" + errors.join("\n"));
} finally {
  await browser.close();
}
