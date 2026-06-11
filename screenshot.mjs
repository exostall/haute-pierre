import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const screenshotDir = path.join(__dirname, 'temporary screenshots');

if (!fs.existsSync(screenshotDir)) {
  fs.mkdirSync(screenshotDir, { recursive: true });
}

function nextFilename(label) {
  const files = fs.readdirSync(screenshotDir);
  const nums = files
    .map(f => {
      const m = f.match(/^screenshot-(\d+)/);
      return m ? parseInt(m[1], 10) : 0;
    });
  const n = nums.length ? Math.max(...nums) + 1 : 1;
  return label
    ? `screenshot-${n}-${label}.png`
    : `screenshot-${n}.png`;
}

const url = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] || '';

const browser = await puppeteer.launch({
  executablePath: 'C:/Users/Exost/.cache/puppeteer/chrome/win64-149.0.7827.22/chrome-win64/chrome.exe',
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
await new Promise(r => setTimeout(r, 800));

// Scroll through the page to trigger all IntersectionObserver reveal animations
await page.evaluate(async () => {
  await new Promise(resolve => {
    const distance = 400;
    const timer = setInterval(() => {
      window.scrollBy(0, distance);
      if (window.scrollY + window.innerHeight >= document.body.scrollHeight) {
        clearInterval(timer);
        window.scrollTo(0, 0);
        resolve();
      }
    }, 80);
  });
});
await new Promise(r => setTimeout(r, 900));

const filename = nextFilename(label);
const filepath = path.join(screenshotDir, filename);
await page.screenshot({ path: filepath, fullPage: true });
console.log(`Screenshot saved: temporary screenshots/${filename}`);

await browser.close();
