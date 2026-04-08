# Neara Commerce Worker

Cloudflare Worker that powers the Day-1 direct-download launch flow.

## Routes

- `POST /api/checkout/session`
- `GET /api/download/session?session_id=...`
- `GET /api/download/file?token=...`
- `POST /api/billing/portal`

## Required secrets

- `STRIPE_SECRET_KEY`
- `STRIPE_PRICE_ID_MONTHLY`
- `DOWNLOAD_URL_SIGNING_SECRET`

## Required vars / bindings

- `SITE_ORIGIN`
- `SUPPORT_EMAIL`
- `APP_DOWNLOAD_OBJECT_KEY`
- `DOWNLOAD_BUCKET` R2 binding

## Launch values

- `STRIPE_PRICE_ID_MONTHLY=price_1TJn91FouhFzxVEhoWdYpTTA`
- planned R2 bucket name: `neara-downloads`
- planned download object key: `releases/neara-mac-latest.zip`

## Local development

```bash
cd commerce-worker
npm install
cp .dev.vars.example .dev.vars
npm run dev
```
