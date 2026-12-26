# 🚀 Deploy Eurocareer AI OS — GitHub + Vercel (Free)

Status at build time (26 Dec 2026): Git repo committed locally (`main`, 38 files).
Vercel connector token is **limited-scope** (`limited:true` — create_project/list_projects
denied), and Arena has no GitHub connector — so publishing takes ~2 minutes in your
browser. Pick Path A (recommended) or Path B.

---

## Path A — GitHub (source of truth) → Vercel Import ⭐

### 1. Create the GitHub repo
1. Go to https://github.com/new
2. Repository name: `eurocareer-ai-os` → Public → **Create repository**

### 2a. Upload with Git (if you have Git on your PC)
Inside this project folder:
```bash
git remote add origin https://github.com/YOUR-USERNAME/eurocareer-ai-os.git
git push -u origin main
```
(When asked for a password, paste a GitHub Personal Access Token: Settings → Developer settings → Tokens → classic → `repo` scope.)

### 2b. Upload in browser (no terminal)
1. Download `eurocareer-ai-os-github.zip` (this folder, workspace root)
2. Unzip it → on your new GitHub repo page click **uploading an existing file**
3. Drag ALL extracted files/folders in → Commit changes

### 3. Deploy on Vercel from GitHub
1. https://vercel.com/new → **Continue with GitHub** → Import `eurocareer-ai-os`
2. Framework: **Other** (preset already in `vercel.json`) → **Deploy**
3. Done — you get `https://eurocareer-ai-os.vercel.app` (or similar)
4. Every future `git push` auto-deploys ✨

---

## Path B — Vercel Direct (no GitHub needed)
1. https://vercel.com/new → drag **`eurocareer-ai-os-deploy.zip`** onto the page
2. Deploy → live URL in ~30 seconds
(No auto-deploy on updates — re-drag the zip to update.)

---

## Path C — Fix the Vercel token (then agent deploys for you)
Vercel → Settings → Tokens → create/edit token with **Project + Deployment write**
scopes, reconnect it in Arena, then say **"deploy"** — the agent runs
`create_project` + `create_deployment` via the connector.

---

## After deploy (2 min)
1. Open your live URL → Settings → **☁️ Sync to Cloud** (Supabase EUROCAREER HUB OS
   `pqhtqggnokmgejkvlhmb` is already wired with the publishable key — ₹0 free tier)
2. Add env vars in Vercel if you connect WhatsApp API later:
   `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`
   (webhook: `https://YOUR-DOMAIN/api/whatsapp-webhook.js` — see `WHATSAPP_SETUP.md`)
3. Optional free AI keys in Settings (Gemini/Groq) — app works fully without them

## Local preview (instant, no deploy)
```bash
python3 -m http.server 8000 --bind 0.0.0.0
# open http://localhost:8000
```
