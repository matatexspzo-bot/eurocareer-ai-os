# EUROCAREER — Work in Europe. Live in Europe. Connect Now.

## Brand
- **Logo:** `assets/logo-8k.png` (7680×7680 enhanced 8K) • `assets/logo.png` (web, used in app) • `assets/logo-transparent.png` • `assets/favicon.png`
- **Theme:** ZENTRO style (exact IG reference post DZFZP-aj4CX) — outer grey #DEDEDE, sky hero #577EB0→#92A6C0 with clouds, lime #B5DC66 accents, elegant serif headlines, white rounded cards. New template set in `instagram-templates-zentro/` (1080×1354); previous blue/red set retained in `instagram-templates/`.
- **Email:** eurocareerhub@proton.me
- **Address:** Generała Władysława Andersa 2, 11-700 Mrągowo, Poland
- **Instagram templates:** `instagram-templates/` — 6 posts (1080×1080) + 1 Story (1080×1920) in blue/red theme + `CAPTIONS.md`. Regenerate: `python3 tools/make_instagram_templates.py`
- **WhatsApp:** +48 729 450 193
- **Instagram:** [@eurocareer2016](https://www.instagram.com/eurocareer2016) • **Facebook:** [Eurocareer](https://www.facebook.com/share/1EVtU3VxWH/) • **Google:** [Business profile](https://share.google/J38VIJsJKNV3tMjpx)
- **Main countries:** All Schengen & European countries (Germany, Poland, Netherlands, France, Italy, Spain, Portugal, Croatia, Ireland, Austria, Belgium, Sweden, Czechia, Hungary, Greece, Romania + Schengen visits)

A complete, **free-to-run** company operating system for a visa consultancy:
AI executive leadership, department managers & core staff, day-to-day tasks,
client CRM, suppliers, WhatsApp & email centers, finance, legal knowledge
base, and a social-media marketing engine.

> **₹0 AI credits needed.** The app ships with a built-in agent engine
> (rule + template intelligence in JavaScript). Optionally plug a **free**
> Gemini or Groq API key in Settings for model-powered replies — agents
> automatically fall back to the built-in engine if the free tier is busy.

## AI Team Included

**Executive leadership (C-suite)**
- CEO — Aarav Mehta · CFO — Priya Shah · COO — Rohan Patel
- CTO/CIO — Kabir Singh · CMO — Ananya Desai
- CLO (Legal) — Adv. Nikita Rao · CHRO/CPO — Vikram Joshi

**Departments:** Operations · Sales & Counseling · Visa Processing ·
Marketing & Social Media · Finance · Legal & Compliance · IT/Support &
Customer Success — 7 managers + 12 specialist staff agents.

## Features

| Module | What it does |
|---|---|
| CEO Dashboard | KPIs, revenue chart, country pipeline, board briefs, ask-any-executive |
| Tasks & Daily Ops | Kanban board, assign to named AI staff, auto-create tasks from clients |
| Clients CRM | Add/search/filter clients, stages Lead→Delivered, fee tracking, CSV export |
| Suppliers | Universities, VFS, airlines, forex, medical, IELTS partners + commissions |
| WhatsApp Center | Chat simulator with keyword AI counselor drafts, message templates (welcome/fees/docs/appointment/approved), **real WhatsApp via free wa.me links** |
| Email Center | AI drafts (welcome, checklist, fee reminder, status, approval, refusal, offer) + send via mail app (mailto) |
| Marketing & Social | Generator for Instagram/LinkedIn/Facebook/X/YouTube (captions, reel scripts, ad copy, carousels, WhatsApp broadcasts), 7-day calendar, approved post queue, campaigns |
| Finance (CFO) | Income/expense ledger, profit, outstanding-fee chaser, CFO insights |
| Visa Countries | 18 Europe/Schengen destinations: Germany, Poland, Netherlands, France, Italy, Spain, Portugal, Croatia, Ireland, Austria, Belgium, Sweden, Czech Republic, Hungary, Greece, Romania, Schengen Area, UK |
| AI Reports | Daily CEO, weekly, finance, marketing & client reports from live data |
| Settings & Free AI | Company profile, free-AI wiring, Supabase config |

**AI Media Studio:** sidebar → 🎬 AI Media Studio — upload image/video-link/PDF/text, AI recognises & summarises it, then generates a poster PNG, a marketing video and a social caption.

**Import Center:** sidebar → ⬆ Import Center — upload Excel (.xlsx) / CSV / text-PDF to bulk-import clients, suppliers, agents, vacancies, transactions & tasks (preview before anything saves; templates downloadable).

**REAL MODE (v7): no demo data.** The OS starts empty (0 clients/tasks/fees). Data you enter persists in your browser (localStorage) and syncs to Supabase via Settings → Sync to Cloud. Your company/contact/Supabase settings carry over automatically from earlier versions.

## Run Locally (Free)

```bash
cd eurocareer-ai-os
python3 -m http.server 8000 --bind 0.0.0.0
# open http://localhost:8000
```

Or just open `index.html` in a browser (server recommended for clean paths).

## Supabase (Free Cloud Database)

1. Open your Supabase project → **SQL Editor** → New query.
2. Paste & run `supabase-schema.sql` (creates `visa_os_*` tables; safe alongside existing projects).
3. In app **Settings → Supabase**, paste Project URL + publishable/anon key.
4. Next step (developer): point the JS data layer at Supabase REST/JS client. Schema & RLS policies are ready.

## Free AI Keys (Optional, 2 minutes, no card)

- **Google Gemini:** aistudio.google.com → Get API key
- **Groq:** console.groq.com → API Keys → Create key
- Paste in **Settings → Free AI** → Save → Test. Keys stay only in your browser.

## WhatsApp & Social Automation — Honest Roadmap

These platforms **require your own developer apps & permissions** (Meta/LinkedIn/Google) — no legitimate tool can post for you without them:

1. **WhatsApp Business Platform (Meta):** developers.facebook.com → create app → add WhatsApp → get permanent token + phone number → connect webhook to receive/send. Free tier has conversation limits; beyond that Meta charges per conversation.
2. **Meta (Instagram/Facebook) posting:** Meta app with `instagram_content_publish` + Page permissions, reviewed by Meta.
3. **LinkedIn:** developer app with `w_member_social` / Page posting scopes.
4. **Gmail sending:** Gmail → App Password → SMTP credentials → connect in Settings later.

Until then the app gives you the **free 90%**: drafted messages, one-tap `wa.me`/`mailto:` open, copy-ready posts, calendar & queue.

## Deploy Free on Vercel

```bash
# Option A: drag the eurocareer-ai-os folder into vercel.com/new
# Option B: vercel deploy
```

`vercel.json` is included (static site, no build step).

## Disclaimer

AI agents are assistants. Always verify live embassy rules, fees and
client documents before filing. Indicative funds/timelines in the knowledge
base must be re-checked per case.


## 🆕 AI Company OS Upgrade (v5)
No longer just a CRM — a full company operating system with **human-supervised AI**:

- **8 executives** with targets, permissions & approval gates: CEO, CFO, COO, CTO/CIO, CMO, CLO, CHRO + **CPO (Product)**
- **10 departments** (Sales, Client Service, Visa Ops, Recruitment, Finance, Marketing, Advertising, Procurement, HR, Admin) — managers + 25+ operational agents who actually take tasks
- **16-stage visa pipeline**: New Enquiry → Lead Qualification → Consultation → Agreement → Initial Payment → Documents Requested/Received/Verification → Employer Matching → Preparation → Submitted → Biometrics → Decision → Collection → Completed, with multiple applications per candidate
- **Candidate profiles**: EC- IDs, source/agent/priority, education/experience, installments + receipt names, document uploads (file names), **unified timeline** (WhatsApp + tasks + payments + stages)
- **Employers & Vacancies board** with candidate matching, partner scores & agreement-expiry alerts
- **Finance**: installments ledger, agent commissions, refunds, P&L, outstanding chasers
- **Owner Approvals Queue**: AI drafts/prepares, owner approves sensitive actions (expenses ≥₹50k auto-escalate)
- **AI Control Tower**: BI forecast, risk, QC audits, research, customer success, knowledge-base SOPs, procurement, document intelligence, training, strategy, notifications, HR productivity, meeting minutes
- **Owner commands**: “Show pending payments”, “Urgent applications”, “Biggest problems today”, “Partners for Romania”…
- **Security**: role/permission matrix, approval toggles, audit log. Free stack: built-in engine now; Ollama (local) / Gemini-Groq free tiers optional; n8n + PostgreSQL/Supabase roadmap in Settings.

Workflow: WhatsApp enquiry → AI classification → lead created → qualification → checklist + installments → employer matching → filing → approval gates → CEO report. No duplicate entry.
