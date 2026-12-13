import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
const candidates = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto('http://localhost:4175/', { waitUntil: 'networkidle0' }).catch(() => {});
await sleep(3000);
// scroll bench into view
await page.evaluate(() => document.querySelector('.bench-frame')?.scrollIntoView({ block: 'center' }));
await sleep(1500);
await page.screenshot({ path: 'shots/syilva-hero-390-bench.png' });
const info = await page.evaluate(() => {
  const els = [...document.querySelectorAll('.bench button, .bench [data-id], .bench-frame button')].map((e) => {
    const r = e.getBoundingClientRect();
    return { cls: e.className.toString().slice(0, 40), label: e.getAttribute('aria-label'), x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width), h: Math.round(r.height) };
  });
  const tabs = [...document.querySelectorAll('#picker button')].map((e) => e.textContent.trim());
  return { bottleEls: els.slice(0, 12), tabs, kit: document.querySelector('#kitCountNum')?.textContent };
}).catch((e) => ({ err: String(e).slice(0, 120) }));
console.log('bench info:', JSON.stringify(info));
// tap second mood tab
const tab = await page.evaluate(() => {
  const t = document.querySelectorAll('#picker button')[1];
  if (!t) return null;
  t.scrollIntoView({ block: 'center' });
  const r = t.getBoundingClientRect();
  return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), text: t.textContent.trim() };
}).catch(() => null);
console.log('tab:', JSON.stringify(tab));
if (tab) {
  await page.touchscreen.touchStart(tab.x, tab.y);
  await sleep(130);
  await page.touchscreen.touchEnd();
  await sleep(1400);
  await page.screenshot({ path: 'shots/syilva-hero-390-mood.png' });
  const after = await page.evaluate(() => ({
    kit: document.querySelector('#kitCountNum')?.textContent,
    lifted: document.querySelectorAll('.is-lifted').length,
    title3: document.querySelector('#titleLine3')?.textContent,
  })).catch(() => null);
  console.log('after mood tap:', JSON.stringify(after));
}
console.log('errors:', errors.length ? errors : 'none');
await browser.close();
