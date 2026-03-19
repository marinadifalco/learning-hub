# Digital Learning Hub

App di learning che aggrega automaticamente **3 news al giorno per topic** su: Digital Marketing, E-commerce, Social Media, Google Ads, GA4, CRM & Email Marketing.

---

## Setup completo in 4 step

### STEP 1 — Supabase (database)

1. Vai su [supabase.com](https://supabase.com) → crea un account e un nuovo progetto
2. Apri il pannello **SQL Editor** nel menu laterale
3. Copia e incolla il contenuto di `supabase/schema.sql` ed eseguilo
4. Vai su **Settings → API** e copia:
   - `URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` → `SUPABASE_SERVICE_ROLE_KEY`

### STEP 2 — Variabili d'ambiente locali

```bash
cp .env.local.example .env.local
# Apri .env.local e incolla i valori copiati da Supabase
```

### STEP 3 — GitHub (repository)

```bash
cd ~/digital-learning-hub
git remote add origin https://github.com/TUO_USERNAME/digital-learning-hub.git
git branch -M main
git push -u origin main
```

### STEP 4 — Vercel (deploy)

1. Vai su [vercel.com](https://vercel.com) → **Add New Project** → importa il repo GitHub
2. Aggiungi le **Environment Variables** (stesse di `.env.local`):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `CRON_SECRET` (stringa casuale: `openssl rand -base64 32`)
3. Clicca **Deploy**

Dopo il deploy, apri `https://tuo-dominio.vercel.app/api/scrape` per il primo scraping manuale.

Il cron job girerà automaticamente **ogni giorno alle 07:00 UTC** (09:00 ora italiana).

---

## Struttura progetto

```
digital-learning-hub/
├── app/
│   ├── page.tsx              # Homepage feed giornaliero
│   ├── layout.tsx            # Layout globale
│   └── api/
│       ├── scrape/route.ts   # Endpoint cron (scraping + selezione)
│       ├── articles/route.ts # API articoli del giorno
│       └── topics/route.ts   # API lista topic
├── components/
│   ├── TopicSection.tsx      # Sezione per topic
│   └── ArticleCard.tsx       # Card articolo
├── lib/
│   ├── supabase.ts           # Client Supabase + tipi
│   └── scrapers/
│       ├── rss.ts            # Scraper RSS
│       └── selector.ts       # Selezione 3/giorno/topic
├── supabase/schema.sql       # Schema database
├── vercel.json               # Cron job config
└── .env.local.example        # Template env vars
```

## Aggiungere fonti

Per aggiungere un feed RSS, esegui su Supabase SQL Editor:

```sql
INSERT INTO sources (topic_id, name, url, type)
VALUES (
  (SELECT id FROM topics WHERE slug = 'digital-marketing'),
  'Nome del Blog',
  'https://esempio.com/feed',
  'rss'
);
```

## Sviluppo locale

```bash
npm run dev
```

Apri [http://localhost:3000](http://localhost:3000)
