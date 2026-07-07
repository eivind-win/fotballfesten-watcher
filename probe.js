const { chromium } = require('playwright');

const urls = [
  'https://www.fotballfesten.no/',
  'https://www.fotballfesten.no/home-3-1',
  'https://www.fotballfesten.no/billetter',
  'https://www.fotballfesten.no/tickets',
  'https://www.fotballfesten.no/events',
  'https://www.fotballfesten.no/arrangement',
  'https://www.fotballfesten.no/kamper',
  'https://www.fotballfesten.no/matches',
  'https://www.fotballfesten.no/frogner',
  'https://www.fotballfesten.no/frogner-stadion',
  'https://www.fotballfesten.no/kvartfinale',
  'https://www.fotballfesten.no/quarter-final',
  'https://www.fotballfesten.no/england',
  'https://www.fotballfesten.no/program',
  'https://www.fotballfesten.no/schedule',
  'https://www.fotballfesten.no/venues',
  'https://www.fotballfesten.no/steder',
  'https://www.fotballfesten.no/oslo',
  'https://www.fotballfesten.no/shop',
  'https://www.fotballfesten.no/buy',
  'https://www.fotballfesten.no/kjop',
  'https://www.fotballfesten.no/info',
  'https://www.fotballfesten.no/about',
  'https://www.fotballfesten.no/om-oss',
  'https://www.fotballfesten.no/kontakt',
  'https://www.fotballfesten.no/news',
  'https://www.fotballfesten.no/nyheter',
  'https://www.fotballfesten.no/locations',
  'https://www.fotballfesten.no/arenaer',
  'https://www.fotballfesten.no/fan-zone',
  'https://www.fotballfesten.no/fanzone',
  'https://www.fotballfesten.no/public-viewing',
];

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  for (const url of urls) {
    try {
      const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 10000 });
      const status = resp.status();
      const title = await page.title();
      const bodyText = await page.textContent('body');
      const snippet = bodyText.substring(0, 300).replace(/\s+/g, ' ').trim();
      console.log('\n--- ' + url + ' ---');
      console.log('Status: ' + status + ' | Title: ' + title);
      console.log('Preview: ' + snippet);
    } catch (e) {
      console.log('\n--- ' + url + ' ---');
      console.log('ERROR: ' + e.message.split('\n')[0]);
    }
  }

  await browser.close();
})();
