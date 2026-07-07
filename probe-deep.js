const { chromium } = require('playwright');

const urls = [
  'https://www.fotballfesten.no/',
  'https://www.fotballfesten.no/home-3-1',
  'https://www.fotballfesten.no/nyheter',
];

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  for (const url of urls) {
    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      const title = await page.title();

      // Get all text content after JS rendering
      const bodyText = await page.evaluate(() => document.body.innerText);
      console.log('\n' + '='.repeat(80));
      console.log('URL: ' + url);
      console.log('Title: ' + title);
      console.log('Content length: ' + bodyText.length);
      console.log('-'.repeat(80));
      console.log(bodyText.substring(0, 2000));
      console.log('='.repeat(80));

      // Also grab all links
      const links = await page.evaluate(() => {
        return [...document.querySelectorAll('a[href]')].map(a => ({
          text: a.innerText.trim().substring(0, 50),
          href: a.href
        })).filter(l => l.text && l.href.includes('fotballfesten'));
      });
      if (links.length > 0) {
        console.log('\nLinker funnet:');
        links.forEach(l => console.log('  ' + l.text + ' -> ' + l.href));
      }
    } catch (e) {
      console.log('\n--- ' + url + ' ERROR: ' + e.message.split('\n')[0]);
    }
  }

  await browser.close();
})();
