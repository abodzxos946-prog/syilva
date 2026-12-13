import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
const candidates = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'];
const executablePath = candidates.find((p) => existsSync(p));
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function scenario(label, w, h, mobile) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
  await page.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
  await page.goto('http://localhost:4175/', { waitUntil: 'networkidle0' }).catch(() => {});
  await sleep(3500);
  await page.screenshot({ path: `shots/syilva-hero-${label}-1.png` });
  const st = await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const r = (el) => el ? (() => { const b = el.getBoundingClientRect(); return { t: Math.round(b.top), b: Math.round(b.bottom), l: Math.round(b.left), r: Math.round(b.right), w: Math.round(b.width), h: Math.round(b.height) }; })() : null;
    const masks = [...document.querySelectorAll('.mask-inner')].map((e) => ({
      text: e.textContent, transform: getComputedStyle(e).transform, vis: getComputedStyle(e).visibility,
    }));
    const bottles = [...document.querySelectorAll('.bench-bottle, .bottle-card, [data-bottle]')].slice(0, 12).map((e) => r(e));
    const canvas = q('#lightCanvas');
    return {
      y: Math.round(window.scrollY),
      splash: !!q('#splash'),
      nosplash: document.documentElement.hasAttribute('data-nosplash'),
      title: r(q('.hero-title')), sub: r(q('#heroSub')), ctas: r(q('.hero-ctas')),
      canvas: canvas ? { ready: canvas.dataset.ready, w: canvas.width, h: canvas.height, rect: r(canvas) } : null,
      bench: r(q('.bench-frame')), bottles: bottles.length, bottle0: bottles[0] || null,
      picker: r(q('#picker')), kit: r(q('#kitDock')),
      masks,
      heroH: q('#hero')?.offsetHeight,
      docOverflowX: document.scrollingElement.scrollWidth - innerWidth,
    };
  }).catch((e) => ({ err: String(e).slice(0, 120) }));
  console.log(label, JSON.stringify(st));
  // try mood tab tap (first picker tab)
  const tapped = await page.evaluate(() => {
    const t = document.querySelector('#picker button, #picker [role="radio"], #picker > *');
    if (!t) return 'no-picker-item';
    const r = t.getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), text: t.textContent.trim().slice(0, 30) };
  }).catch(() => null);
  console.log(label, 'picker tap target:', JSON.stringify(tapped));
  if (tapped && tapped.x) {
    await page.touchscreen.touchStart(tapped.x, tapped.y).catch(() => {});
    await sleep(120);
    await page.touchscreen.touchEnd().catch(() => {});
    await sleep(1200);
    await page.screenshot({ path: `shots/syilva-hero-${label}-2-mood.png` });
    const kit = await page.evaluate(() => ({
      count: document.querySelector('#kitCountNum')?.textContent,
      lifted: document.querySelectorAll('.is-lifted, .lifted').length,
    })).catch(() => null);
    console.log(label, 'after mood tap kit:', JSON.stringify(kit));
  }
  console.log(label, 'errors:', errors.length ? errors : 'none');
  await page.close();
}
await scenario('390', 390, 844, true);
await scenario('1440', 1440, 900, false);
await browser.close();
