# GrowEasy AI CSV Importer

An AI-powered CRM lead importer that accepts any CSV format — Facebook Lead exports, Google Ads exports, Excel sheets, real estate CRM data, or hand-crafted spreadsheets — and maps them to GrowEasy CRM fields using Claude AI.

**Position Applied For:** Software Developer Intern

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Backend | Node.js, Express, Multer |
| AI | Anthropic Claude Haiku (`claude-haiku-4-5-20251001`) |
| CSV Parsing | `csv-parse` |
| Deployment | Vercel (frontend) + Railway/Render (backend) |

---

## Features

- **Drag & Drop upload** — with file picker fallback
- **CSV Preview** — scrollable table with sticky headers, shows raw data before any AI processing
- **AI Extraction** — Claude intelligently maps any column names to CRM fields; no hardcoded column matching
- **Batch processing** — rows sent in batches of 20 to stay within token limits
- **Retry mechanism** — failed batches are retried up to 3 times with exponential backoff
- **Strict validation** — enforces allowed `crm_status` and `data_source` enum values
- **Multi-value handling** — extra emails/phones appended to `crm_note`
- **Skip logic** — records with no email AND no mobile are skipped and reported separately
- **Results display** — tabbed view for imported vs. skipped, with JSON export
- **Dark mode** — full dark UI by default
- **Docker support** — docker-compose for one-command local setup

---

## Setup

### Prerequisites

- Node.js 18+
- An Anthropic API key ([get one here](https://console.anthropic.com))

### 1. Clone & install

```bash
git clone <your-repo-url>
cd groweasy

# Backend
cd backend
cp .env.example .env
# Add your ANTHROPIC_API_KEY to .env
npm install

# Frontend
cd ../frontend
cp .env.example .env
npm install
```

### 2. Configure environment

**backend/.env**
```
ANTHROPIC_API_KEY=sk-ant-...
PORT=4000
FRONTEND_URL=http://localhost:3000
```

**frontend/.env**
```
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### 3. Run

```bash
# Terminal 1 — backend
cd backend
npm run dev

# Terminal 2 — frontend
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Docker Setup

```bash
cp .env.example .env
# Edit .env and add ANTHROPIC_API_KEY

docker-compose up --build
```

Both services start automatically. Frontend on port 3000, backend on port 4000.

---

## API Reference

### `POST /api/preview`

Upload a CSV file for parsing and preview. **No AI processing.**

- **Content-Type:** `multipart/form-data`
- **Body:** `file` — CSV file (max 10MB)

**Response:**
```json
{
  "filename": "leads.csv",
  "total_rows": 150,
  "headers": ["Full Name", "Email Address", "Phone", "Status"],
  "preview_rows": [...],
  "all_rows": [...]
}
```

### `POST /api/import`

Run AI extraction on pre-parsed rows.

- **Content-Type:** `application/json`
- **Body:** `{ "rows": [...] }`

**Response:**
```json
{
  "total_input": 150,
  "total_imported": 143,
  "total_skipped": 7,
  "records": [...],
  "skipped_records": [...]
}
```

---

## AI Design Decisions

### Prompt Engineering Strategy

The system prompt is structured to handle real-world messy data:

1. **Fuzzy column matching** — instead of exact string matching, the prompt lists aliases for each field so Claude can recognize `full_name`, `fname + lname`, `contact_name`, `Name`, etc.

2. **Country code extraction** — Claude strips country codes from phone numbers and infers them from the country field when not present.

3. **Enum enforcement** — `crm_status` and `data_source` values are post-processed in code (not just prompt) to guarantee only allowed values appear.

4. **crm_note aggregation** — extra emails, phones, remarks, and unmappable data are funneled into `crm_note` so nothing is lost.

5. **Skip logic** — rows with neither email nor mobile are explicitly skipped with a reason, not silently dropped.

### Batch Size

20 rows per batch. Chosen to balance:
- Token efficiency (fewer API calls)
- Response reliability (smaller payload = better JSON parsing)
- Context budget (leaving room for the system prompt)

---

## CRM Fields Extracted

| Field | Description |
|-------|-------------|
| `created_at` | Lead creation date (JS-parseable) |
| `name` | Full name |
| `email` | Primary email |
| `country_code` | E.g. `+91`, `+1` |
| `mobile_without_country_code` | Digits only |
| `company` | Company/org name |
| `city` | City |
| `state` | State/province |
| `country` | Country |
| `lead_owner` | Assigned owner email/name |
| `crm_status` | One of 4 allowed values |
| `crm_note` | Notes, extras, overflow |
| `data_source` | One of 5 allowed values |
| `possession_time` | Property possession date |
| `description` | Additional description |

---

## Project Structure

```
groweasy/
├── backend/
│   ├── src/
│   │   ├── index.js           # Express app entry
│   │   ├── routes/
│   │   │   └── import.js      # /api/preview and /api/import
│   │   ├── services/
│   │   │   └── aiExtractor.js # Claude integration, batching, retry
│   │   └── utils/
│   │       └── csvParser.js   # CSV parsing, chunking
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx       # Main orchestrator
│   │   │   └── globals.css
│   │   ├── components/
│   │   │   ├── UploadStep.tsx
│   │   │   ├── PreviewStep.tsx
│   │   │   ├── ImportingStep.tsx
│   │   │   ├── ResultsStep.tsx
│   │   │   ├── StepIndicator.tsx
│   │   │   ├── DataTable.tsx
│   │   │   └── StatusBadge.tsx
│   │   ├── lib/
│   │   │   └── api.ts
│   │   └── types/
│   │       └── index.ts
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```
