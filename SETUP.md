# TeamHub — Setup Guide
## Get your app live in ~15 minutes

---

## Step 1 — Create your Supabase database (free)

1. Go to https://supabase.com → "Start for free" → sign in with Google
2. Click **"New project"** → name it `teamhub` → pick any region → set a password → **Create**
3. Wait ~2 minutes for it to spin up
4. Go to **SQL Editor** (left sidebar) and paste this SQL, then click **Run**:

```sql
-- Meetings table
create table meetings (
  id bigint generated always as identity primary key,
  title text not null,
  date date not null,
  time time not null,
  who text default 'all',
  loc text,
  agenda text,
  created_at timestamptz default now()
);

-- Todos table
create table todos (
  id bigint generated always as identity primary key,
  title text not null,
  assign text default 'A',
  due date,
  priority text default 'normal',
  checkpoints jsonb default '[]',
  checked jsonb default '[]',
  created_at timestamptz default now()
);

-- Enable real-time for both tables
alter publication supabase_realtime add table meetings;
alter publication supabase_realtime add table todos;
```

5. Go to **Settings → API** and copy:
   - `Project URL` (looks like https://xxxx.supabase.co)
   - `anon public` key (long string starting with eyJ...)

---

## Step 2 — Set up WhatsApp notifications (Twilio, free trial)

1. Go to https://twilio.com → "Sign up for free"
2. After sign-up, go to **Messaging → Try it out → Send a WhatsApp message**
3. Follow the sandbox setup — all 3 friends send the join code to the sandbox number
4. From the Twilio Console, copy:
   - `Account SID`
   - `Auth Token`
   - Your Twilio WhatsApp sandbox number (like +14155238886)
5. Add your 3 phone numbers (with country code, e.g. +919876543210)

---

## Step 3 — Add your credentials to the app

Open `index.html` and find this section near the top of the `<script>` tag:

```js
// ── CONFIG — fill these in ─────────────────────────────────────
const SUPABASE_URL = 'https://YOUR_PROJECT.supabase.co';
const SUPABASE_KEY = 'YOUR_ANON_KEY';

// Twilio — set up a small serverless function (see Step 4)
const NOTIFY_WEBHOOK = 'https://YOUR_WORKER.workers.dev/notify';
```

---

## Step 4 — WhatsApp notifications via Cloudflare Worker (free)

Twilio cannot be called directly from the browser (CORS). Use a free Cloudflare Worker:

1. Go to https://workers.cloudflare.com → sign up free
2. Click **Create Worker** → paste this code:

```js
export default {
  async fetch(request) {
    if (request.method !== 'POST') return new Response('ok');
    const { message } = await request.json();

    const TWILIO_SID = 'ACxxxx';       // ← your Twilio Account SID
    const TWILIO_TOKEN = 'xxxx';       // ← your Twilio Auth Token
    const FROM = 'whatsapp:+14155238886'; // ← Twilio sandbox number

    // ← Add all 3 phone numbers here
    const PHONES = ['+919XXXXXXXXX', '+919XXXXXXXXX', '+919XXXXXXXXX'];

    const results = await Promise.all(PHONES.map(to =>
      fetch(`https://api.twilio.com/2010-04-01/Accounts/${TWILIO_SID}/Messages.json`, {
        method: 'POST',
        headers: {
          'Authorization': 'Basic ' + btoa(TWILIO_SID + ':' + TWILIO_TOKEN),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({ From: FROM, To: 'whatsapp:' + to, Body: message })
      })
    ));

    return new Response(JSON.stringify({ sent: PHONES.length }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });
  }
}
```

3. Click **Save & Deploy** → copy the worker URL (like https://teamhub-notify.yourname.workers.dev)
4. Paste that URL into `NOTIFY_WEBHOOK` in `index.html`

---

## Step 5 — Deploy the app (Vercel, free)

1. Install Node/npm if you don't have it, or just use the Vercel web UI
2. Put `index.html` in a folder
3. Go to https://vercel.com → "Add new project" → drag & drop the folder
4. Click **Deploy** → you get a link like `https://teamhub-xyz.vercel.app`
5. Share that link with your two co-founders — **that's your shared app!**

---

## How sharing works

- All 3 of you open the same Vercel URL
- Supabase real-time keeps everyone in sync — add a meeting and the others see it instantly
- WhatsApp notification fires automatically when any meeting is added

---

## Total cost: ₹0

| Service | Plan | Cost |
|---------|------|------|
| Supabase | Free tier (500MB, unlimited realtime) | Free |
| Twilio | Free trial ($15 credit, ~1000 WhatsApp msgs) | Free |
| Cloudflare Workers | Free tier (100k requests/day) | Free |
| Vercel | Free tier (hobby) | Free |

---

## Need help?

Message your setup questions — happy to help debug any step!