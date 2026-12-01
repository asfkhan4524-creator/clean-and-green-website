# Deploy Clean & Green Malakand on Hostinger

## 1. Buy the plan

1. Open [Hostinger Next.js hosting](https://www.hostinger.com/web-apps-hosting/nextjs-hosting)
2. Choose **Cloud Startup** (4 vCPU / 4 GB RAM) — not Single/Premium WordPress plans
3. Prefer **12 months** if you want flexibility before renewal
4. Claim the free domain for 1 year (or connect a domain you already own)
5. Complete checkout and open **hPanel**

## 2. Create the managed MySQL database

1. In hPanel go to **Databases** → **Management** (or **Remote MySQL** / managed DB from the Web App wizard)
2. Create database + user (note host, port, name, user, password)
3. Connection URL format:

```env
DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/DATABASE_NAME"
```

URL-encode special characters in the password if needed.

## 3. Deploy from GitHub

1. hPanel → **Websites** → **Add Website** → **Node.js Apps**
2. **Import Git Repository** → authorize GitHub
3. Select `asfkhan4524-creator/clean-and-green-website`, branch `main`
4. Build settings:

| Field | Value |
| --- | --- |
| Application type | `next` |
| Node.js version | `20` or `22` |
| Build script | `build` |
| Output directory | `.next` |
| Entry file | (leave empty) |

5. Environment variables (hPanel → Environment variables):

```env
DATABASE_URL=mysql://USER:PASSWORD@HOST:3306/DATABASE_NAME
AUTH_SECRET=paste-a-long-random-secret-here
NEXT_PUBLIC_APP_URL=https://YOUR-DOMAIN
NODE_ENV=production
```

6. Click **Deploy**

The `build` script runs `prisma generate`, `prisma db push` (creates tables), then `next build`.

## 4. Domain + SSL

1. hPanel → Domains → point the site to this Node.js app
2. If DNS is external: set **A record** to Hostinger’s IP (shown in hPanel) or follow their CNAME instructions
3. Wait for SSL (Let’s Encrypt) to issue — usually automatic

## 5. Seed demo data (once)

After the first successful deploy, run seed from hPanel terminal / Node.js console if available, or temporarily add a one-off admin action. Preferred:

```bash
npx tsx prisma/seed.ts
```

Then sign in as `superadmin@gcm.org.pk` / `Admin@123` and **change the password immediately**. Disable or demote other demo accounts for real production use.

## 6. Local development after MySQL switch

```bash
docker compose up -d
cp .env.example .env
npm install
npm run db:push
npm run db:seed
npm run dev
```
