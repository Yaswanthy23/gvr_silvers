# GVR Gold & Silver

Luxury Gold & Silver jewellery showcase catalogue built with **Next.js App Router (TypeScript)**, **Tailwind CSS v4**, **Amazon DynamoDB (single-table `gvr-catalogue`)**, **Amazon S3**, **AWS SDK v3**, and **Zod**, ready to deploy on **AWS Amplify Hosting** with zero separately hosted backend servers.

## Features
- Official GVR Gold & Silver logo (`public/images/gvr-logo.jpg`) used across website & admin dashboard.
- Deep royal maroon, champagne ivory, and antique gold visual theme inspired by the heritage template.
- **Gold & Silver** landing tabs, dynamic categories, album-based collections, and individual design pages.
- **Direct browser-to-S3 bulk uploader** (max 50 images/batch, concurrency 4, live progress, automatic + manual retry, client-side WebP thumbnails).
- **WhatsApp enquiries**, **individual image/design sharing**, **album sharing**, and **Open Graph** image previews.
- **Single-admin authentication** via `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` (scrypt), and `AUTH_SECRET` (HMAC-SHA256 HTTP-only cookie).
- **No e-commerce**, cart, checkout, payments, RDS, SQLite, Prisma, Redis, EC2, API Gateway, or Cognito.

## Quick Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Generate Admin Password Hash & Auth Secret**
   ```bash
   npm run hash-password -- "YourStrongAdminPassword"
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. **Create Single DynamoDB Table (`gvr-catalogue`)**
   ```bash
   npm run db:create-table
   npm run db:seed
   ```

4. **Configure S3 Bucket**
   - Apply CORS rules from `infra/s3-cors.json` (update allowed origin with your Amplify domain).
   - Apply lifecycle rules from `infra/s3-lifecycle.json` for cost optimization.
   - Allow public read on `catalogue/*` and `site/*` (or front with an optional CDN later by swapping `NEXT_PUBLIC_MEDIA_BASE_URL`).

5. **Configure AWS Amplify Hosting**
   - Connect this repository in AWS Amplify Hosting (`amplify.yml` is already included).
   - Attach `infra/iam-amplify-policy.json` (least-privilege DynamoDB + S3) to the **Amplify SSR Compute Role**.
   - Set environment variables from `.env.example` in **Amplify → App settings → Environment variables**.

## Hero Craftsmanship Video (AWS S3)
The two-column homepage hero serves an optimised 10–20s silent looping Andhra Pradesh artisan craftsmanship video from AWS S3 (`site/hero/video/`), never bundled inside Next.js.

- Upload via **Admin Dashboard → Homepage → Two-Column Artisan Hero**, or set `NEXT_PUBLIC_HERO_VIDEO_MP4_URL` / `NEXT_PUBLIC_HERO_VIDEO_WEBM_URL`.
- Static fallback poster image lives at `public/images/artisan-poster.jpg` and displays immediately while the video lazy-loads (also shown when `prefers-reduced-motion` or mobile data-saver is active).
- Recommended FFmpeg compression before uploading (target ≤ 6–10 MB, fast-start web streaming):
  ```bash
  # MP4 (H.264, muted, faststart)
  ffmpeg -i source.mov -an -t 16 -vf "scale=1280:-2" -c:v libx264 -crf 24 -preset slow -movflags +faststart andhra-artisan.mp4
  # WebM (VP9, muted)
  ffmpeg -i source.mov -an -t 16 -vf "scale=1280:-2" -c:v libvpx-vp9 -crf 33 -b:v 0 andhra-artisan.webm
  ```

## Verification Commands
```bash
npm run typecheck
npm test
npm run build
```

