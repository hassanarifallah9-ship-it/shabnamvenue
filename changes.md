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
| **Date** | 2026-12-22 |
| **Branch** | `main` |
| **Commit** | `2d0ab45` |
| **Message** | Fix production TypeScript build errors for deploy |
| **Summary** | Production `tsc` fixes: server (payment booking id, unused PDF helper, staff controller); client (enquire grid types, unused imports, booking form props). |

**Pehla full app commit:** `3b9d3d6` — Initial Shabnam Venue app

---

## Last deploy — VPS

| Field | Value |
|-------|--------|
| **Date** | 2026-12-22 |
| **Commit on server** | `2d0ab45` (same as GitHub above) |
| **Steps done** | `git clone` → `server/.env` → `npm install` (server + client) → `prisma migrate deploy` → `prisma:seed` → `build` (server + client) → PM2 `shabnam-api` → Nginx `shabnam-venue` → Certbot SSL `softsmark.online` + `www` |
| **Live** | https://softsmark.online |

**Note:** `shabnam` MySQL user password manual login kabhi `.env` se mismatch ho sakta hai; root se `mysql shabnam_venue` se tables verify ho chuki hain. App `.env` ke `DATABASE_URL` se chal rahi hai.

---

## Pending — local only (not on GitHub / not on VPS)

| Date added | Description |
|------------|-------------|
| _(empty — see Last push / Last deploy after deploy)_ |

---

## History log (newest first)

Jab bhi GitHub push ya VPS deploy ho, ek nayi line yahan add karo.

```
2026-12-24 | LOCAL  | changes.md added — tracking file for push/deploy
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