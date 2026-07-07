const { chromium } = require('playwright');
const twilio = require('twilio');

const BASE_URL = 'https://www.fotballfesten.no';

// Frogner Stadion-knappen er fjernet fra forsiden (per 6. juli 2026).
// Når den dukker opp igjen, vil vi bli varslet.
const KNOWN_FROGNER_HREF = null; // null = fjernet/ikke synlig

// Nøkkelord å søke etter på en eventuell Frogner-side
const FROGNER_KEYWORDS = [
  'kvartfinale',
  'england',
  'book billetter',
  'kjøp billetter',
  'kampkalender',
];

// Twilio-konfigurasjon (sett som miljøvariabler)
const TWILIO_SID = process.env.TWILIO_SID;
const TWILIO_TOKEN = process.env.TWILIO_TOKEN;
const TWILIO_FROM = process.env.TWILIO_FROM;
const SMS_TO = '+4795033614';

async function sendSMS(message) {
  if (!TWILIO_SID || !TWILIO_TOKEN || !TWILIO_FROM) {
    console.log('⚠️  Twilio ikke konfigurert – hopper over SMS.');
    return;
  }
  const client = twilio(TWILIO_SID, TWILIO_TOKEN);
  await client.messages.create({
    body: message,
    from: TWILIO_FROM,
    to: SMS_TO,
  });
  console.log(`📱 SMS sendt til ${SMS_TO}`);
}

async function notify(message) {
  console.log('\n🚨 ' + message);

  // macOS varsel
  const { execSync } = require('child_process');
  try {
    execSync(`osascript -e 'display notification "${message}" with title "Fotballfesten-watcher"'`);
  } catch (_) { }

  await sendSMS('🚨 ' + message);
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const alerts = [];

  // 1. Sjekk forsiden — har Frogner Stadion-linken endret seg?
  console.log('Sjekker forsiden...');
  await page.goto(BASE_URL + '/', { waitUntil: 'networkidle', timeout: 30000 });

  const frognerLink = await page.evaluate(() => {
    const links = [...document.querySelectorAll('a')];
    const frogner = links.find(a => a.innerText.trim().toUpperCase().includes('FROGNER STADION'));
    return frogner ? new URL(frogner.href).pathname : null;
  });

  console.log(`Frogner Stadion-link peker til: ${frognerLink || 'ikke funnet'}`);

  if (frognerLink) {
    // Knappen er tilbake! Varsle uansett hvilken URL den peker til.
    alerts.push(`Frogner Stadion-knappen er TILBAKE på forsiden! URL: ${BASE_URL}${frognerLink}`);

    // Besøk den nye Frogner-siden og sjekk innhold
    console.log('Besøker Frogner-siden: ' + frognerLink);
    await page.goto(BASE_URL + frognerLink, { waitUntil: 'networkidle', timeout: 30000 });
    const content = (await page.evaluate(() => document.body.innerText)).toLowerCase();

    const found = FROGNER_KEYWORDS.filter(kw => content.includes(kw));
    if (found.length > 0) {
      alerts.push(`Frogner-siden inneholder: ${found.join(', ')}`);
    }
  }

  // 3. Sjekk også om det finnes nye ruter (f.eks. /home-3-2, /frogner-stadion)
  const extraPaths = ['/home-3-2', '/home-3-3', '/frogner-stadion', '/frogner'];
  for (const path of extraPaths) {
    try {
      const resp = await page.goto(BASE_URL + path, { waitUntil: 'domcontentloaded', timeout: 10000 });
      if (resp.status() === 200) {
        const title = await page.title();
        if (!title.includes('404') && !title.match(/^FOTBALLFESTEN$/)) {
          alerts.push(`Ny side funnet: ${BASE_URL}${path} (${title})`);
        }
      }
    } catch (_) { }
  }

  // 4. Søk etter "frogner" / "frogner stadion" i hele forsiden (uavhengig av knapp)
  await page.goto(BASE_URL + '/', { waitUntil: 'networkidle', timeout: 30000 });
  const pageText = (await page.evaluate(() => document.body.innerText)).toLowerCase();
  const frognerMentions = [];
  if (pageText.includes('frogner stadion')) {
    frognerMentions.push('frogner stadion');
  } else if (pageText.includes('frogner')) {
    frognerMentions.push('frogner');
  }
  if (frognerMentions.length > 0 && !frognerLink) {
    alerts.push(`"${frognerMentions.join(', ')}" nevnt på forsiden (uten dedikert knapp)`);
  }

  // Resultat
  if (alerts.length > 0) {
    const msg = 'Fotballfesten oppdatering!\n' + alerts.join('\n');
    await notify(msg);
  } else {
    console.log('\n✅ Ingen endringer. Frogner Stadion-knappen er fortsatt borte fra forsiden.');
  }

  await browser.close();
})();
