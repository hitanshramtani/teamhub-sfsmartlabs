# TeamHub 🚀

> A production-grade shared workspace for early-stage startup teams — built as a single HTML file with real-time sync, WhatsApp notifications, and zero monthly cost.

**Built by [Hitansh Ramtani](https://github.com/hitanshramtani)**

---

## What is TeamHub?

TeamHub is a lightweight, self-hosted team command center built for 3-person startup teams who need to move fast without paying for tools. It replaces scattered WhatsApp messages, sticky notes, and spreadsheets with one shared link your whole team opens in any browser.

No apps to install. No subscriptions. Just open the link, enter the access code, and you're in.

---

## Features

### 📅 Meetings
- Schedule meetings with date, time, location, and agenda
- Selectively invite team members with a checkbox picker
- **WhatsApp notification** sent to all invited members instantly on creation
- **🔔 Remind team** button — one tap sends a reminder to all phones right now
- Edit or delete meetings, all synced in real time

### ✅ Todos
- Create tasks with up to 5 checkpoints
- Assign to individual members or all team
- Priority levels (Normal / Urgent)
- Per-member filter — click any name to see only their tasks
- Tasks assigned to "All team" appear under every member's filter
- Progress bar per task showing checkpoint completion %
- Checkbox state synced live across all devices

### 📌 Key Notes
- Shared notes with tags, filtering by tag
- Pin important notes to the Dashboard
- Full edit support

### 📝 Meeting Reports
- Document what was discussed, decisions made, and action items
- Attach an image (uploaded to Cloudinary CDN or stored as base64)
- Link reports to specific meetings
- Click any image to view full size

### 📊 Work Report
- Auto-generated progress report per team member
- Shows active tasks, completed tasks, and **full history** — tasks removed from todos still count toward completion %
- Completion % = `(active done + all-time history) / (active tasks + all-time history)`
- Download as HTML (printable to PDF)
- Filter by All time / This week / This month

### 🗓 Calendar
- Monthly view of all meetings
- Green dot indicator on days with events
- Navigate between months

### 🔒 Access Code Auth
- Simple shared password gate — anyone without the code can't access the app
- Auth persists in `localStorage` using a hashed token so team members stay logged in
- Lock button to manually log out
- Change the code anytime in `config.js`

### 👥 Team Management
- Edit member names and phone numbers directly in the app
- Add or remove team members dynamically — supports any team size
- Each member gets a unique colour used across the whole app
- Changes saved to `localStorage` and reflected everywhere instantly

### 🔔 WhatsApp Notifications (Twilio)
- All meeting and reminder notifications sent via WhatsApp
- Cloudflare Worker handles CORS and Twilio API calls
- **Cron-based sandbox keep-alive** — Worker pings sandbox every 18 hours to prevent Twilio session expiry
- One-click "Re-join sandbox" button in Debug tab for manual recovery


### 🔧 Debug Panel
- Live log of all operations (Supabase, WhatsApp, Cloudinary)
- Status cards for each integration with test buttons
- One-click WhatsApp test and sandbox re-join

---

## Tech Stack

| Layer | Technology | Cost |
|-------|-----------|------|
| Frontend | Vanilla HTML/CSS/JS (single file) | Free |
| Database + Realtime | [Supabase](https://supabase.com) | Free tier |
| WhatsApp Notifications | [Twilio](https://twilio.com) + [Cloudflare Workers](https://workers.cloudflare.com) | Free (sandbox) |
| Image Uploads | [Cloudinary](https://cloudinary.com) | Free tier |
| Hosting | [Vercel](https://vercel.com) | Free |
| Cron (keep-alive) | Cloudflare Cron Triggers | Free |

**Total monthly cost: ₹0**

---

## Project Structure

```
teamhub/
├── index.html       # The entire app — all HTML, CSS, and JS in one file
├── config.js        # All credentials and team config
└── worker.js        # Cloudflare Worker — handles WhatsApp + cron keep-alive
```

---

## Setup Guide

### 1. Supabase (Database)

1. Create a free project at [supabase.com](https://supabase.com)
2. Run this SQL in the SQL Editor:

```sql
create table meetings (
  id bigint generated always as identity primary key,
  title text not null, date date not null, time time not null,
  who text default 'all', loc text, agenda text,
  created_at timestamptz default now()
);

create table todos (
  id bigint generated always as identity primary key,
  title text not null, assign text default 'A', due date,
  priority text default 'normal', checkpoints jsonb default '[]',
  checked jsonb default '[]', created_at timestamptz default now()
);

create table notes (
  id bigint generated always as identity primary key,
  title text not null, body text default '',
  tags jsonb default '[]', pinned boolean default false,
  created_at timestamptz default now()
);

create table reports (
  id bigint generated always as identity primary key,
  title text not null, date date,
  meeting_id bigint references meetings(id) on delete set null,
  attendees text, discussed text, decisions text, actions text, img_url text,
  created_at timestamptz default now()
);

-- Enable RLS with open access
alter table meetings enable row level security;
alter table todos enable row level security;
alter table notes enable row level security;
alter table reports enable row level security;

create policy "team" on meetings for all using (true) with check (true);
create policy "team" on todos for all using (true) with check (true);
create policy "team" on notes for all using (true) with check (true);
create policy "team" on reports for all using (true) with check (true);

alter publication supabase_realtime add table meetings;
alter publication supabase_realtime add table todos;
alter publication supabase_realtime add table notes;
alter publication supabase_realtime add table reports;
```

3. Copy your **Project URL** and **anon public key** from Settings → API

### 2. Cloudflare Worker (WhatsApp)

1. Sign up at [workers.cloudflare.com](https://workers.cloudflare.com)
2. Create a new Worker, paste `worker.js`, and fill in your Twilio credentials
3. Deploy, copy the worker URL
4. **Enable cron** — go to your worker → Triggers tab → Add Cron Trigger → enter `0 */18 * * *`

### 3. Twilio WhatsApp Sandbox

1. Sign up at [twilio.com](https://twilio.com) (free $15 trial credit)
2. Go to Messaging → Try it out → Send a WhatsApp message
3. Each team member sends the join code once to activate their session
4. Copy your Account SID, Auth Token, and sandbox number into `worker.js`

### 4. Fill in config.js

```js
window.TEAMHUB_CONFIG = {
  ACCESS_CODE: 'your-team-password',
  SUPABASE_URL: 'https://xxxx.supabase.co',
  SUPABASE_KEY: 'your-anon-key',
  NOTIFY_WEBHOOK: 'https://your-worker.workers.dev',
  TEAM: [
    { id:'A', name:'Your Name', phone:'+91XXXXXXXXXX', color:'#7fff6e', bg:'#1a2e1a' },
    { id:'B', name:'Friend B',  phone:'+91XXXXXXXXXX', color:'#6e9fff', bg:'#1a1a2e' },
    { id:'C', name:'Friend C',  phone:'+91XXXXXXXXXX', color:'#ff9f6e', bg:'#2e1a1a' },
  ]
};
```

### 5. Deploy to Netlify

1. Go to [vercel.com/drop](https://vercel.com/)
2. Drag both `index.html` and `config.js` onto the page
3. Share the generated link with your team

---

## Security Notes

- `config.js` contains credentials — **never commit it to a public GitHub repo**
- Add `config.js` to `.gitignore` if you push this to version control
- The access code is hashed before storing in localStorage — the raw password is never saved
- Supabase RLS is enabled on all tables

---

## Roadmap / Ideas

- [ ] Push notifications (browser-native)
- [ ] Team chat / comments on tasks
- [ ] File attachments on todos
- [ ] Auto-WhatsApp reminder 30 mins before meetings
- [ ] Goals / OKRs tab with quarterly tracking
- [ ] Public read-only status page for investors
- [ ] Migrate from Twilio sandbox to production WhatsApp Business number

---

## License

MIT — build on it, ship it, make it yours.

---

*Built with ❤️ by [Hitansh Ramtani](https://github.com/hitanshramtani)*