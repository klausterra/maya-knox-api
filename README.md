# Maya Knox — API

Backend Node/Express no **Google Cloud Run** (`knox-api`).

## Rotas

- `GET /api/health`
- `GET /api/frigate/stats|cameras|events` (proxy Frigate, header interno)
- `POST /api/leads`

## Dev

```bash
cp .env.example .env
npm install
npm run dev
```

## Deploy

```bash
gcloud run deploy knox-api --source . --region us-central1 --project=maya-knox
```

Ver `../docs/GCP-BOOTSTRAP.md`.
