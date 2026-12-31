# SupplySphere-AI

[![STOCK, with a nearly finished toilet roll as the O](images/cover-2027.jpg)](https://piku020505.github.io/SupplySphere-AI/)

**Live:** [piku020505.github.io/SupplySphere-AI](https://piku020505.github.io/SupplySphere-AI/) shows how many simulated orders are still late once you forgive a few hours. The full dashboard is at [/dashboard.html](https://piku020505.github.io/SupplySphere-AI/dashboard.html).

**Freight & Supply Chain Control Desk** — an executive analytics dashboard
covering procurement, manufacturing, inventory, warehousing, transportation,
sales, customer analytics, and AI-generated recommendations, built over a
simulated FMCG supply-chain dataset (10 factories, 30 warehouses,
100 suppliers, 500 customers, 1,000 SKUs, 50k sales orders, 20k purchase
orders, 100k shipments).

![Executive dashboard](docs/screenshots/executive-dashboard.png)

---

## What's in the box

| Layer | What it does |
|---|---|
| **Frontend** (`dashboard.html`, `css/`, `js/`) | A single-page, no-build-step dashboard. Chart.js for charts, hand-rolled SVG for the "ink-stamp" health gauge, CSV/XLSX/PDF export, and a rule-based AI chat assistant that answers questions over the loaded dataset. |
| **Backend** (`backend/`) | A small Flask API that serves the same dataset (`data/processed_data.json`) plus a couple of endpoints that recompute KPIs and supplier/customer scorecards live from `data/supply_chain.csv`, and a `/api/predict/late-delivery` endpoint backed by the trained model in `ml/`. |
| **ML** (`ml/`) | A GradientBoostingClassifier that predicts whether a sales order will be delivered late, trained on order size, price, customer type, and product category. |
| **Data** (`data/`) | `processed_data.json` (the pre-aggregated payload the frontend embeds and renders directly — zero-config demo), `supply_chain.csv` (50k-row raw sales-order extract used by the backend/ML layers), and `config.json` (theme + KPI target config). |

---

## Quick start — just the dashboard (no backend needed)

The frontend embeds `data/processed_data.json` directly in `dashboard.html`,
so it runs standalone with **no build step and no server-side dependency**.

```bash
cd SupplySphere-AI
python -m http.server 8000
# then open http://localhost:8000/dashboard.html
```

(Opening `dashboard.html` straight from the filesystem also mostly works, but
some browsers block the Chart.js/XLSX/jsPDF CDN scripts or local `fetch`
calls under the `file://` protocol — a local server avoids that.)

## Full stack — frontend + live API + ML predictions

```bash
# 1. Install Python deps (backend + ml)
pip install -r requirements.txt

# 2. Train the late-delivery model (writes ml/saved_model.pkl)
python ml/train_model.py

# 3. Start the API
python backend/app.py
# -> http://localhost:5000

# 4. In a second terminal, serve the frontend
python -m http.server 8000
# -> http://localhost:8000/dashboard.html
```

The static frontend renders entirely from its embedded dataset by default —
it does **not** call `backend/app.py` out of the box. The backend is there
for anyone who wants to wire the frontend up to live endpoints (or build
their own client against `/api/*`), and to back the ML prediction demo.

### API reference

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Service + data-file health check |
| GET | `/api/dashboard` | Full pre-computed dashboard payload |
| GET | `/api/dashboard/<section>` | One top-level section, e.g. `/api/dashboard/sales` |
| GET | `/api/analytics/kpis` | Headline KPIs, recomputed live from `supply_chain.csv` |
| GET | `/api/analytics/suppliers` | On-time/spend scorecard, recomputed live |
| POST | `/api/predict/late-delivery` | `{ordered_quantity, unit_price_usd, customer_type, product_category}` → late-delivery probability |

---

## Project structure

```
SupplySphere-AI/
├── index.html              # Project page
├── dashboard.html          # Main dashboard shell + embedded dataset
├── css/
│   ├── style.css            # Core "Ops Desk / Manifest" design system
│   ├── dashboard.css        # Dashboard-specific overrides
│   └── responsive.css       # Mobile breakpoints
├── js/
│   ├── app.js                # DATA load, Chart.js defaults, nav, search, ticker
│   ├── charts.js              # SVG helpers (health stamp) + initCharts()
│   ├── dashboard.js           # Builds every page's HTML into #pages
│   ├── filters.js             # Global region/time filter bar + scenarios
│   ├── export.js              # CSV / XLSX / PDF export
│   └── chatbot.js             # Rule-based AI chat assistant
├── data/
│   ├── supply_chain.csv       # Raw 50k-row sales-order extract
│   ├── processed_data.json    # Pre-aggregated dashboard payload
│   └── config.json            # Theme + KPI target configuration
├── backend/
│   ├── app.py                 # Flask app / API routes
│   ├── analytics.py           # Live KPI & scorecard recomputation
│   ├── prediction.py          # Loads saved_model.pkl, serves predictions
│   └── requirements.txt
├── ml/
│   ├── train_model.py         # Trains the late-delivery classifier
│   ├── predict.py             # CLI scorer (no server needed)
│   └── saved_model.pkl        # Trained sklearn Pipeline (GradientBoosting)
├── assets/
│   ├── images/
│   └── icons/
├── docs/
│   └── screenshots/
├── README.md
└── requirements.txt
```

## Script load order (important if you edit `dashboard.html`)

`js/filters.js` defines `SCENARIOS` and `js/charts.js` defines the
`svgGauge()` helper — both are referenced while `js/dashboard.js` builds
page HTML, so they must load **before** it. `initCharts()` (defined at
the bottom of `charts.js`) must run **after** `dashboard.js`, since it
looks up `<canvas>` elements that `dashboard.js` creates. The working
order, as wired up in `dashboard.html`, is:

```
app.js → filters.js → chatbot.js → export.js → charts.js → dashboard.js → initCharts()
```

## Notes on the data

- `data/processed_data.json` is a point-in-time aggregation (see its
  `meta.generated` / `meta.date_range` fields) — it does not update itself.
  It's what the frontend renders directly, for a fast, dependency-free demo.
- `data/supply_chain.csv` is the raw extract the backend/ML layers work
  from; the CO₂ estimates, benchmark figures, and a couple of other fields
  in `processed_data.json` are documented in-line (`data_note` /
  `methodology` keys) as illustrative rather than measured, since the
  source dataset doesn't include that telemetry.
