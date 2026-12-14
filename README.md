# CodeXa Agency — Official Contact & Connect Platform

Production full-stack Contact & Connect platform for **CodeXa Agency** (Artificial Intelligence, Software Development, Cybersecurity, and Technology Services).

## Architecture Overview

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons.
- **Typography & Palette**: Orbitron, Inter, JetBrains Mono on Void `#050505` / Ink `#070707` / Card `#111111` with Crimson `#D90429` and Neon Red `#FF1E3C`.
- **Database**: Prisma ORM (`prisma/schema.prisma`) with SQLite (`file:./codexa.db`) by default — configurable to PostgreSQL / Supabase via `DATABASE_URL`.
- **Private Attachment Vault**: Files are validated (extension, MIME type, magic-byte signature, max MB) and stored outside `public/` in `PRIVATE_UPLOAD_DIR` (`./private-uploads`), downloadable only by authenticated staff through `/api/admin/attachments/[id]`.
- **Email Service**: Nodemailer SMTP integration (`src/lib/email.ts`). When SMTP credentials are not configured in `.env`, deliveries are logged in `EmailLog` as `SKIPPED_UNCONFIGURED` without simulating fake email delivery.

## Setup & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (`.env` is pre-created from `.env.example` for local use):
   - Update `SESSION_SECRET`, `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD`.
   - Optionally set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` for real email dispatch.
   - Optionally set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` for Cloudflare Turnstile CAPTCHA (otherwise the built-in HMAC-signed verification challenge is active).
3. Sync database schema:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
4. Start the application:
   ```bash
   npm run dev
   ```

## Key Routes

- `/` — Official single-page Contact & Connect experience
- `/track` — Customer Enquiry Tracking Portal (Reference ID + Email verification)
- `/admin` — Role-based Admin Dashboard (Overview, All/New Enquiries, Assignments, Departments, Staff, Email Logs, Attachments, Analytics, CSV Export, Audit Logs, Settings)
- `/privacy-policy`, `/terms`, `/refund-policy`, `/security-policy`, `/responsible-disclosure`, `/system-status`

## Department Email Routing Rules

- **Active Verified Official Addresses**: `ashu@codxa-agency.online`, `contact@codxa-agency.online`, `internship@codxa-agency.online`, `support@codxa-agency.online`, `security@codxa-agency.online`.
- **Internal Sender**: `notifications@codxa-agency.online` (omitted from public directory).
- **Proposed Departments**: `hr@`, `partners@`, `billing@`, `careers@`, `projects@`, `store@`, `developers@`, `legal@` `@codxa-agency.online` are marked `isVerified = false` and automatically route to `contact@codxa-agency.online` until configured and verified in Admin -> Departments.
