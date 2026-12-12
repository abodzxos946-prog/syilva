import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
for (const [w, mobile] of [[1440, false], [390, true]]) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: mobile ? 740 : 900, isMobile: mobile, hasTouch: mobile });
  await page.goto('http://127.0.0.1:4175/', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 3500));
  await page.evaluate(() => window.scrollTo(0, 3000));
  await new Promise((r) => setTimeout(r, 1600));
  const before = Math.round(await page.evaluate(() => window.scrollY));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await new Promise((r) => setTimeout(r, 4500));
  const after = Math.round(await page.evaluate(() => window.scrollY));
  console.log(`${mobile ? '390' : '1440'}: before=${before} afterReload=${after}`);
  await page.close();
}
await browser.close();
