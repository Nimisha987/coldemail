# proofreach

Cold outreach to Indian startup founders, built on facts you can check. proofreach ranks founders by what you actually share with them (college, past companies, city), drafts a short email from those real overlaps, schedules the sends, and tracks replies and meetings. Nothing in an email is invented.

## Features

- **Profile onboarding**: add your background manually or from a CV (education, companies, skills, proof of work, what you can offer, graduation year, availability).
- **Founder matching**: 70+ founders ranked by a readable score. Every point comes from a visible fact (same college +40, same past company +30, same city +10, shared skills, shared interests).
- **Founder pages**: career history, education, research brief and suggested angle.
- **Email drafting**: Friendly / Formal / Short tones, a one-line company hook, a unique subject line per startup, and a pre-send check score.
- **Bulk workflow**: select founders, draft all emails, review them one by one, then schedule them across the days and hours you choose.
- **Outbox**: scheduled and sent emails, unschedule, and "send test now".
- **Tracker**: Drafted, Scheduled, Sent, Follow-up, Replied and Meeting columns, follow-up due alerts, notes, and "Check for replies" via IMAP.
- **Meetings**: month calendar and list view, click a day to pick a date, "Add to Google Calendar" link.
- **Test mode**: every send goes to your own inbox. Nothing reaches a founder.

## Tech stack

Next.js 16 (App Router, Turbopack, Cache Components), React, TypeScript, Tailwind CSS 4 plus custom CSS, Nodemailer (SMTP), ImapFlow (reply detection). Data is stored in the browser (`localStorage`); founder and startup data lives in `data/*.json`.

## Getting started

```bash
git clone https://github.com/Nimisha987/proofr-outreach.git
cd proofr-outreach
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000.

## Environment variables

Create `.env.local` in the project root (next to `package.json`):

```env
SMTP_HOST=smtp.gmail.com
SMTP_USER=you@gmail.com
SMTP_PASS=your-16-char-app-password
TEST_RECIPIENT=you@gmail.com
```

Notes:

- For Gmail, `SMTP_PASS` is an **App Password** (Google Account, Security, 2-Step Verification, App passwords), not your normal password.
- "Check for replies" reads your inbox over IMAP. Enable IMAP in Gmail settings and add any IMAP variables used in `app/api/replies/route.ts`.
- Never commit `.env.local`. It is already covered by `.gitignore`.
- On Windows, make sure the file is not saved as `.env.local.txt`.
- After changing env values, restart `npm run dev` (or redeploy on Vercel).

## How it works

1. **Profile**: you add your background. Skills, companies and colleges are matched against the founder database.
2. **People**: founders are ranked by shared facts. Search, filter to overlaps only, or select the top 10.
3. **Messages**: drafts are generated only from shared facts, a company event you added, the one line you typed about the company, and your own proof of work and offers.
4. **Schedule**: emails are spread evenly over the days and hours you pick so they never all go out at once.
5. **Tracker and Meetings**: move leads through the pipeline and book calls.

## Project structure

```
app/
  page.tsx               landing page
  onboarding/            profile setup
  people/                founder list and [id] founder detail
  compose/[id]/          single email editor
  messages/              drafts review, scheduling, outbox
  tracker/               pipeline board
  meetings/              calendar
  api/send/              SMTP send (test mode)
  api/replies/           IMAP reply check
components/              Shell, Brief, Picker
lib/                     data, match, emailTemplate, subject, store, schedule, extract, health
data/                    founders.json, startups.json, details.json
```

## Adding founder details

Edit `data/details.json`. Keys are the founder's exact name from `founders.json`:

```json
{
  "founders": {
    "Founder Name": {
      "education": ["IIT Kanpur"],
      "pastCompanies": ["Google"],
      "eduDetail": ["B.Tech, Computer Science · 2012–2016 · IIT Kanpur"],
      "experience": [
        { "role": "Co-Founder", "org": "Company", "period": "2019 – Present" }
      ]
    }
  }
}
```

Only add facts that are on public profiles. Leave a field empty if you are not sure; the email will simply skip that line.

## Deploy on Vercel

1. Push the repo to GitHub (keep it **private**).
2. Import it on vercel.com. The Next.js framework is detected automatically.
3. Add the same environment variables from `.env.local` in the project settings.
4. Deploy, then test **Send test to me** on a compose page.

Before sharing a public link:

- `/api/send` has no login. Turn on Vercel Deployment Protection, or keep the demo send-disabled.
- `data/*.json` is bundled into the site. Remove personal emails and LinkedIn URLs from any public demo.
- Drafts and tracker data live in each visitor's browser, so they do not sync across devices.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build and type check |
| `npm run start` | Run the production build |

## Roadmap

- Auto follow-ups 3 and 7 days after sending
- Database (Supabase) for multi-device sync
- "Paste profile" import to fill founder details
- Subject A/B options and a spam check
- CSV export and import

## License

Personal project. Add a license before open-sourcing.
