# Fotballfesten Watcher

Monitors [fotballfesten.no](https://www.fotballfesten.no) for changes related to Frogner Stadion. Sends an SMS alert via Twilio when something happens.

## Setup

### 1. Install dependencies

```bash
npm install
npx playwright install chromium
```

### 2. Create a Twilio account (free trial)

1. Go to [twilio.com/try-twilio](https://www.twilio.com/try-twilio) and create an account
2. Verify your phone number (you'll receive an SMS code)
3. You'll get free trial credits (~$15). Use them to **buy a phone number**:
   - Go to [Phone Numbers → Buy a Number](https://console.twilio.com/us1/develop/phone-numbers/manage/search)
   - Pick a **US number** with SMS capability (trial accounts only support US numbers, costs ~$1/month from your trial credits)
   - This number is the **sender** — it's where the SMS notifications come from
4. In the Twilio console, note down:
   - **Account SID** (starts with `AC...`)
   - **Auth Token**
   - **Your purchased Twilio phone number** (e.g. `+1234567890`)

### 3. Verify recipient numbers (trial account only)

On a free Twilio trial account, you can only send SMS to verified numbers:

1. Go to [Twilio Console → Verified Caller IDs](https://console.twilio.com/us1/develop/phone-numbers/manage/verified)
2. Click **Add a new Caller ID**
3. Enter the phone number (with country code, e.g. `+4799999999`)
4. Confirm with the SMS code you receive

Repeat for everyone who should receive alerts.

### 4. Create a `.env` file

Create a file called `.env` in the project folder:

```bash
TWILIO_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_TOKEN=your_auth_token_here
TWILIO_FROM=+1234567890
```

- `TWILIO_SID` — Account SID from the Twilio console
- `TWILIO_TOKEN` — Auth Token from the Twilio console
- `TWILIO_FROM` — Your Twilio phone number (sender number)

> ⚠️ The `.env` file is in `.gitignore` and will NOT be uploaded to GitHub.

### 5. Add your phone number to the code

Open `watch.js` and change the `SMS_TO` variable to your verified number:

```js
const SMS_TO = '+47XXXXXXXX';
```

### 6. Run the watcher

Single run:

```bash
node watch.js
```

Continuous loop (checks every 30 seconds):

```bash
bash run-loop.sh
```

## What does it check?

- Whether the "Frogner Stadion" button reappears on the front page
- Whether the text "frogner" or "frogner stadion" is mentioned on the front page
- Whether new pages exist at `/home-3-2`, `/home-3-3`, `/frogner-stadion`, `/frogner`

When a change is detected you get:

- 🔔 macOS notification
- 📱 SMS to your number
