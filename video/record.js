/* Records explainer.html to a WebM, one exact frame at a time.
   Usage:
     node video/record.js                 -> video/pitch-your-friend.webm
     node video/record.js stills 2 8 14   -> video/stills/t-2.png, t-8.png, ...
   Needs Playwright (borrowed from ~/Projects/agent) and its bundled ffmpeg. */
const path = require("path");
const fs = require("fs");
const os = require("os");
const { spawn } = require("child_process");
const { chromium } = require(path.join(os.homedir(), "Projects/agent/node_modules/playwright"));

const FPS = 30;
const SECONDS = 40;
const PAGE = "file://" + path.join(__dirname, "explainer.html");
const FFMPEG = path.join(os.homedir(), "Library/Caches/ms-playwright/ffmpeg-1011/ffmpeg-mac");
// The headless Chrome already on this Mac, so nothing new needs downloading.
const CHROME = path.join(os.homedir(), "Library/Caches/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-mac-arm64/chrome-headless-shell");

async function open() {
  const browser = await chromium.launch({ executablePath: CHROME });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto(PAGE, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.seek(0));
  return { browser, page };
}

async function stills(times) {
  const { browser, page } = await open();
  fs.mkdirSync(path.join(__dirname, "stills"), { recursive: true });
  for (const t of times) {
    await page.evaluate((ms) => window.seek(ms), t * 1000);
    await page.screenshot({ path: path.join(__dirname, "stills", "t-" + t + ".png") });
  }
  await browser.close();
}

async function video() {
  const { browser, page } = await open();
  const out = path.join(__dirname, "pitch-your-friend.webm");
  const ffmpeg = spawn(FFMPEG, ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", String(FPS), "-i", "pipe:0",
    "-c:v", "libvpx", "-b:v", "8M", "-crf", "6", "-qmin", "0", "-qmax", "20", "-auto-alt-ref", "0", "-deadline", "good", out], { stdio: ["pipe", "inherit", "inherit"] });
  const total = FPS * SECONDS;
  for (let frame = 0; frame < total; frame++) {
    await page.evaluate((ms) => window.seek(ms), (frame * 1000) / FPS);
    const jpeg = await page.screenshot({ type: "jpeg", quality: 92 });
    if (!ffmpeg.stdin.write(jpeg)) await new Promise((resolve) => ffmpeg.stdin.once("drain", resolve));
    if (frame % 90 === 0) process.stdout.write("frame " + frame + "/" + total + "\n");
  }
  ffmpeg.stdin.end();
  await new Promise((resolve) => ffmpeg.on("close", resolve));
  await browser.close();
  console.log("saved " + out);
}

const [mode, ...rest] = process.argv.slice(2);
(mode === "stills" ? stills(rest.map(Number)) : video()).catch((error) => { console.error(error); process.exit(1); });
