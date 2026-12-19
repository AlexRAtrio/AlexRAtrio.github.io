// Build the PDFs: node build.js (needs Playwright and Chrome/Chromium).
// Writes ../assets/pdf/cv-variants/*.pdf from cv.html and cv-plain.html.
const path = require('path');
const { chromium } = require('playwright');
const out = path.join(__dirname, '..', 'assets', 'pdf', 'cv-variants');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  for (const [src, pdf] of [['cv.html', 'AlexRAtrio_CV_terminal_satellite.pdf'], ['cv-plain.html', 'AlexRAtrio_CV_terminal_plain.pdf']]) {
    const p = await b.newPage();
    await p.goto('file://' + path.join(__dirname, src));
    await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: path.join(out, pdf), format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true, outline: true });
  }
  await b.close();
})();
