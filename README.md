# BANANA BANDWIDTH — Next.js i18n + Live Seed + OIDC CI

## Run
```bash
npm i
npm run dev
# http://localhost:3000 → redirects to /en or /mn
```

## Live RNG control (no redeploy)
- GET current: `curl https://YOUR_HOST/api/seed`
- POST update (needs env `SEED_API_KEY` set on Cloud Run):
```bash
curl -X POST https://YOUR_HOST/api/seed   -H "Authorization: Bearer $SEED_API_KEY"   -H "Content-Type: application/json"   -d '{"seed":"42","entropy":0.45,"length":260}'
```
> This is **ephemeral** per instance. For multi-instance consistency, back with Firestore/Redis later.

## Deploy (Cloud Run or Vercel)
- Cloud Run: container-friendly (`output: 'standalone'`)
- Vercel: works out-of-the-box

## Open Graph
- Update `metadataBase` in `app/layout.tsx` to your live domain.

## OIDC GitHub Actions
A ready-to-use OIDC workflow is included at `.github/workflows/deploy-cloud-run-oidc.yml`.
See `CI-README.md` for setup steps (Workload Identity Federation).
