# Shabnam Venue — changes & deploy log

Is file ka maqsad: **local**, **GitHub**, aur **VPS** par kya push / deploy hua — uska record.

---

## Rules (team / AI)

| Action | Kab karna hai |
|--------|----------------|
| **Code edit (Mac / local)** | Jab user kahe |
| **`git push` → GitHub** | Sirf jab user explicitly bole (e.g. “github push karo”) |
| **VPS deploy** (`git pull`, build, `pm2 restart`) | Sirf jab user explicitly bole (e.g. “vps deploy karo”) |

Push ya deploy ke baad is file ko **update karna zaroori** (neeche wale sections).

---

## Quick reference

| Jagah | URL / path |
|-------|------------|
| **Live site** | https://softsmark.online |
| **GitHub** | https://github.com/hassanarifallah9-ship-it/shabnamvenue |
| **VPS app path** | `/var/www/shabnam-venue` |
| **API (PM2)** | `shabnam-api` → port `4000` |
| **DB** | MySQL `shabnam_venue` |

---

## Last push — GitHub

| Field | Value |
|-------|--------|
| **Date** | 2026-12-28 |
| **Branch** | `main` |
| **Commit** | `fb8e589` |
| **Message** | Contact page unique wedding hero image |
| **Summary** | New `contact-hero-wedding.jpeg` (Unsplash); contact hero no longer shares About `about-hero-bg.jpeg`. |

**Pehla full app commit:** `3b9d3d6` — Initial Shabnam Venue app

---

## Last deploy — VPS

| Field | Value |
|-------|--------|
| **Date** | 2026-12-28 |
| **Commit on server** | `db5b65f` (matches `origin/main`) |
| **Steps done** | `git pull origin main` → `npm --prefix client run build` (enquire/contact/venue public UI) |
| **Live** | https://softsmark.online |

**Note:** `shabnam` MySQL user password manual login kabhi `.env` se mismatch ho sakta hai; root se `mysql shabnam_venue` se tables verify ho chuki hain. App `.env` ke `DATABASE_URL` se chal rahi hai.

---

## Pending — local only (not on GitHub / not on VPS)

| Date added | Description |
|------------|-------------|
| _(empty after push — update Last deploy when VPS pull done)_ |

---

## History log (newest first)

Jab bhi GitHub push ya VPS deploy ho, ek nayi line yahan add karo.

```
2026-12-28 | GITHUB | Push fb8e589 — contact page unique wedding hero image
2026-12-28 | VPS    | Pull + client build @ db5b65f — enquire/contact/venue live
2026-12-28 | GITHUB | Push db5b65f / 11e6445 — enquire/contact/venue public UI
2026-12-24 | VPS    | Pull + client build @ 7be29ce — invoices + booking modal live
2026-12-24 | GITHUB | Push 7be29ce / 85d8a15 — admin UI + changes.md log
2026-12-22 | VPS    | Deploy live @ 2d0ab45 — PM2 + Nginx + SSL
2026-12-22 | GITHUB | Push 2d0ab45 — TS build fixes for production
2026-12-22 | GITHUB | Push 3b9d3d6 — initial app to shabnamvenue repo
```

---

## VPS deploy checklist (jab user bole)

```bash
cd /var/www/shabnam-venue
git pull origin main
cd server && npm run build && npm run prisma:migrate:deploy && cd ..
npm --prefix client run build
pm2 restart shabnam-api
```

Agar sirf env / server change ho aur client same ho: client build skip kar sakte ho (agent user se confirm kare).

## GitHub push checklist (jab user bole)

```bash
cd "/Applications/XAMPP/xamppfiles/htdocs/shabnam event"
git status
git add -A
git commit -m "..."
git push origin main
```

Phir `changes.md` mein **Last push — GitHub** aur agar VPS bhi hua to **Last deploy — VPS** update karo.