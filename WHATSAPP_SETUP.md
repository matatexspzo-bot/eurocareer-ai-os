# Connect WhatsApp, Social & Email — One-Time Setup (Your Login Only)

Everything in the Eurocareer AI OS already works **free today** (wa.me links, mail drafts, templates, queue export). These steps unlock *direct* automation. Each needs your personal Meta/Google login once — an agent must never ask for your password.

## A. WhatsApp Business API (Meta) — ~15 min
1. Go to **developers.facebook.com** → Log in → **My Apps → Create App** → type **Business**.
2. In the app: **Add product → WhatsApp → Set up**.
3. **API Setup:** copy the test Phone Number ID +temporary token. Add your real business number **+48 729 450 193** (Meta sends OTP to that WhatsApp).
4. Deploy this project to Vercel (see README) → webhook URL becomes:
   `https://YOUR-DOMAIN.vercel.app/api/whatsapp-webhook`
5. In Meta app → WhatsApp → Configuration → **Webhook**: paste URL + Verify token (invent one, e.g. `eurocareer-verify-2026`) → Subscribe to `messages`.
6. Vercel → Project → Settings → Environment Variables: `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_TOKEN` (permanent token: Users → System Users → Add → assign app + `whatsapp_business_messaging` → Generate token), `WHATSAPP_PHONE_ID`.
7. Send a test WhatsApp to the test number → check Vercel Function logs. Meta charges per conversation beyond free tier limits — keep templates approved in WhatsApp Manager.

Until then: use **AI OS → WhatsApp Center → Open in WhatsApp** (free, works now).

## B. Instagram / Facebook Auto-Posting — ~20 min + Meta review
**Free route (today):** Marketing tab → export post queue → **business.facebook.com → Content → Scheduled** → upload `instagram-templates/*.png` with captions from `CAPTIONS.md`.

**API route:** Meta app (same app as above) → add **Instagram Graph API** + **Facebook Login** → connect your FB Page + IG professional account (@eurocareer2016) → request permissions `instagram_content_publish`, `pages_manage_posts` → App Review. LinkedIn: **linkedin.com/developers/apps** → create app → `w_member_social` / Page posting scopes.

## C. Gmail Sending — ~5 min
Google Account (eurocareerhub@proton.me or Gmail) → Security → 2-Step Verification ON → **App Passwords** → create “Eurocareer AI OS” → use SMTP `smtp.gmail.com:587` with that app password in your backend env. In-app now: Email Center → *Send via Mail App* (free).

## D. Local AI (Ollama) — ₹0 forever
1. Install **ollama.com** on your PC → `ollama run llama3.2`
2. AI OS → **Settings → Free AI → Ollama** → Save → Test. Works when the app runs on your computer; on a public host, browsers may block localhost — then keep **Built-in Engine** (also ₹0) or a free Gemini/Groq key.

## E. Supabase Cloud (already wired in app)
App defaults now contain your project URL + publishable key. If *Sync to Cloud* errors:
1. Supabase dashboard → your project → **SQL Editor → New query**
2. Paste all of `supabase-schema.sql` → **Run** (creates `visa_os_*` tables incl. snapshots)
3. Back in AI OS Settings → **☁️ Sync to Cloud** ✓

## F. Vercel Deploy (if token permission error appears)
Token needs Project + Deployment write scopes. Fix: vercel.com → **Settings → Tokens** → create token with account/project access → update the Arena Vercel connector. Then: **Add New → Project → Upload** this folder (no build command; `vercel.json` included) → Deploy. Your live URL then replaces the preview URL in the WhatsApp webhook.
