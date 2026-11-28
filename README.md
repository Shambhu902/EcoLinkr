# EcoLinkr — Complete Microservices & Next.js Platform

EcoLinkr is an enterprise circular economy platform engineered to transform electronic waste management. It connects e-waste collectors with accredited, certified recyclers through real-time algorithmic valuation, competitive bidding, cryptographic QR custody handover verification, and comprehensive administrative governance.

---

## Architecture Overview

```
                      ┌──────────────────────────────────────┐
                      │    Next.js Frontend (Port 3001)      │
                      │  React · TypeScript · Tailwind CSS   │
                      └──────────────────┬───────────────────┘
                                         │  (All API calls via Gateway)
                                         ▼
                      ┌──────────────────────────────────────┐
                      │      API Gateway (Port 4000)         │
                      │  Rate Limiting · JWT Auth · Logging  │
                      └─┬────────────┬─────────────┬───────┬─┘
                        │            │             │       │
       /api/auth/* ─────┘            │             │       └───── /api/ai/*
       ▼                             ▼             ▼              ▼
┌──────────────┐     ┌──────────────┐  ┌──────────────┐   ┌──────────────┐
│ Auth Service │     │Catalog Serv. │  │Marketplace S.│   │  AI Service  │
│ (Port 3000)  │     │ (Port 6000)  │  │ (Port 7000)  │   │ (Port 5000)  │
│  TypeScript  │     │ Express / JS │  │ Express / JS │   │ Express / JS │
└──────┬───────┘     └──────┬───────┘  └──────┬───────┘   └──────────────┘
       │                    │                 │
       ▼                    ▼                 ▼
 ecolinkr_auth      ecolinkr_catalog   ecolinkr_market
 (MongoDB 27017)    (MongoDB 27017)    (MongoDB 27017)
```

---

## Service Endpoints & Ports

| Service | Port | Database | Primary Gateway Route | Key Capabilities |
|---|---|---|---|---|
| **API Gateway** | `4000` | — | `/api/*` | JWT propagation, rate limiting, CORS, service proxying, unified health check (`/health`) |
| **Auth Service** | `3000` | `ecolinkr_auth` | `/api/auth/*` | Collector & Recycler registration, login/logout, JWT, role authorization, profiles, recycler accreditation |
| **Catalog Service** | `6000` | `ecolinkr_catalog` | `/api/catalog/*` | E-waste taxonomy, hazard classes, safety protocols, condition multipliers, valuation engine, price history |
| **Marketplace Service** | `7000` | `ecolinkr_marketplace` | `/api/marketplace/*` | Listings CRUD, recycler offers, custody transactions, cryptographic QR token generation & geofenced verification |
| **AI Service** | `5000` | — | `/api/ai/*` | Image/hint classification, price estimation, offer fairness benchmark scoring, handover risk audit |
| **Next.js Frontend** | `3001` | — | `http://localhost:3001` | Role-based Collector, Recycler, and Admin dashboards, interactive marketplace, dynamic valuation engine |

---

## UI Design System Tokens

The application strictly implements the required palette with borderless, minimalist cards:

| Token | Hex | Usage |
|---|---|---|
| **Midnight Black** | `#0B0B0C` | Primary background, root canvas, dark surface elements |
| **Pure White** | `#FFFFFF` | Primary headings, prominent labels, high contrast text |
| **Lime Green** | `#C6F432` | Primary brand accent, active state highlights, CTA buttons, metrics |
| **Bisque** | `#F5E6CC` | Secondary warm accents, pricing notes, alerts, badges |
| **Dark Cyan** | `#006B70` | Structural accents, deep badges, avatar indicators, trust icons |

- **Strict UI Requirements**:
  - No visible borders: cards utilize subtle elevation and background contrast (`#121214` over `#0B0B0C`).
  - No blue color palette.
  - Borderless inputs with subtle lime glow on focus.
  - Clean typography and spacious responsive layouts.

---

## Demo Accounts & Personas

The system automatically seeds initial accounts for instant 1-click evaluation:

| Role | Email | Password | Access & Dashboard |
|---|---|---|---|
| **Collector** | `collector@ecolinkr.com` | `Collector@123` | `/dashboard/collector` — Inventory, incoming offers, QR handover |
| **Recycler** | `recycler@ecolinkr.com` | `Recycler@123` | `/dashboard/recycler` — Marketplace bids, QR custody scanner, pricing rules |
| **Admin** | `admin@ecolinkr.com` | `AdminPassword@2026` | `/dashboard/admin` — Recycler accreditation, user management, price adjustments |

*Note: Public registration for the `ADMIN` role is forbidden. Admins are bootstrapped via seed or protected secret endpoints.*

---

## Quickstart & Commands

### 1. Prerequisites
- Node.js (v18+)
- MongoDB running on `127.0.0.1:27017`

### 2. Start All Backend Microservices (Single Command)
Run from the repository root:
```bash
npm start
# OR
npm run backend
# OR
./run-backend.sh
```
This single command automatically starts all 5 microservices in one process tree with live color-coded logs:
- **Auth Service** on port `3000`
- **Catalog Service** on port `6000`
- **Marketplace Service** on port `7000`
- **AI Service** on port `5000`
- **API Gateway** on port `4000`

### 3. Start Frontend Application
In another terminal:
```bash
npm run frontend
# Or build and run production server:
npm run frontend:build
npm run frontend:start
```
Open **[http://localhost:3001](http://localhost:3001)** in your browser.

---

## Key Backend APIs

### Auth Service (`/api/auth`)
- `POST /register`: Register Collector or Recycler (Admin registration blocked)
- `POST /login`: Authenticate and issue JWT token
- `GET /me`: Authenticated user profile
- `PUT /profile`: Update profile, address, payment method, recycler parameters
- `GET /users`: (Admin) List all users with filtering
- `PUT /recyclers/:id/verify`: (Admin) Approve, reject, or suspend recycler accreditation
- `GET /recyclers/nearby`: Geospatial nearby verified recyclers
- `GET /stats`: Administrative user count statistics

### Catalog Service (`/api/catalog`)
- `GET /categories`: Full e-waste categories and subcategories
- `GET /materials`: Filtered list of materials with hazard levels and specifications
- `GET /materials/:id`: Deep specs and recent price history
- `POST /valuation`: Computes `Estimated Value = Weight × Applicable Price Per Unit`
- `GET /pricing`: Published baseline rates across condition grades
- `PUT /pricing/:materialId`: (Admin) Update base rate and log reason to audit history
- `POST /pricing/recycler-override`: Set recycler-specific custom purchase rates

### Marketplace Service (`/api/marketplace`)
- `POST /listings`: Create e-waste batch listing
- `GET /listings`: Browse, filter, and search active listings
- `GET /listings/:id`: Detailed view including received bids
- `POST /offers`: Recycler submits purchase offer
- `POST /offers/:id/accept`: Collector accepts offer (initiates transaction & generates QR)
- `GET /transactions/:id`: Inspect transaction timeline, verification state & QR image
- `POST /transactions/:id/verify-qr`: Recycler scans/validates collector's QR token
- `POST /transactions/:id/handover`: Collector & recycler submit GPS evidence
- `POST /transactions/:id/confirm`: Recycler logs actual measured weight and settlement
- `PUT /transactions/:id/complete`: Finalizes custody transfer and generates digital certificate

### AI Service (`/api/ai`)
- `POST /classify-image`: Category and condition inference with safety advisory
- `POST /estimate`: Algorithmic price range calculation
- `POST /fairness`: Evaluates offer relative to catalog benchmark
- `POST /risk-score`: Handover risk scoring (GPS separation, photo proof, weight tolerance)
- `POST /insights`: Environmental impact and material recovery projections
