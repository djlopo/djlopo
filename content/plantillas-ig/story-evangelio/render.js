const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args:['--no-sandbox'] });
  const p = await b.newPage({ viewport:{width:1080,height:1920}, deviceScaleFactor:2 });
  await p.goto('file://' + process.cwd() + '/story.html');
  await p.waitForTimeout(300);
  await p.screenshot({ path: 'story-hoy.png' });
  await b.close();
})();
