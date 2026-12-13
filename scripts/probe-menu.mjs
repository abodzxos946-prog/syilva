import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
const candidates = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)));
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto('http://localhost:4175/', { waitUntil: 'networkidle0' }).catch(() => {});
await sleep(2500);
const box = await page.evaluate(() => { const r = document.querySelector('#menuBtn').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; });
await page.touchscreen.touchStart(box.x, box.y); await sleep(120); await page.touchscreen.touchEnd();
await sleep(700);
const opened = await page.evaluate(() => ({
  hidden: document.querySelector('#mobileMenu').hidden,
  expanded: document.querySelector('#menuBtn').getAttribute('aria-expanded'),
  focused: document.activeElement?.textContent?.trim(),
}));
console.log('after tap:', JSON.stringify(opened));
await page.screenshot({ path: 'shots/syilva-mobile-menu.png' });
await page.keyboard.press('Escape');
await sleep(500);
const closed = await page.evaluate(() => ({
  hidden: document.querySelector('#mobileMenu').hidden,
  expanded: document.querySelector('#menuBtn').getAttribute('aria-expanded'),
  focusBack: document.activeElement?.id,
}));
console.log('after Escape:', JSON.stringify(closed));
console.log('errors:', errors.length ? errors : 'none');
await browser.close();
