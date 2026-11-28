# EcoLinkr Seed Data System & Local Testing Guide

This directory contains verified, production-aligned seed datasets for the **EcoLinkr** circular e-waste platform. The seeding system connects informal waste pickers and scrap aggregators across India (focusing on Punjab, Haryana, and Chandigarh) to government-authorized recycling facilities.

---

## 1. Quick Start Commands

From the project root:

```bash
# Idempotently seed or update the database (safe to run multiple times)
npm run seed

# Purge seed collections and re-populate (DEV/TEST ONLY — strictly blocked in production)
npm run seed:reset
```

> [!IMPORTANT]
> `npm run seed:reset` includes a strict security guard that immediately throws an error and exits if `NODE_ENV=production` or `APP_ENV=production` is detected.

---

## 2. Documented Local Test Credentials

All test users are configured with standard dev credentials for rapid UI/API testing:

| Role | Name | Email | Password | Primary Region / City |
| :--- | :--- | :--- | :--- | :--- |
| **ADMIN** | System Administrator | `admin@ecolinkr.test` | `Password123!` | Chandigarh (HQ) |
| **RECYCLER** | Harpreet Singh (Green Vortex) | `recycler.punjab@ecolinkr.test` | `Password123!` | Ludhiana, Punjab |
| **RECYCLER** | Raman Sharma (Exigo Recycling) | `recycler.haryana@ecolinkr.test` | `Password123!` | Panipat, Haryana |
| **COLLECTOR** | Gurpreet Singh | `collector.gurpreet@ecolinkr.test` | `Password123!` | Ludhiana, Punjab |
| **COLLECTOR** | Sunita Devi | `collector.sunita@ecolinkr.test` | `Password123!` | Faridabad, Haryana |
| **COLLECTOR** | Manjit Singh Cheema | `collector.manjit@ecolinkr.test` | `Password123!` | Mohali, Punjab |

---

## 3. Seed Files & Data Descriptions

All seed files reside in `/seed` and follow standard JSON schemas. Every data row includes regulatory/market `source` citations and `verified_on` audit dates.

| File | Purpose | Source / Benchmark |
| :--- | :--- | :--- |
| [`categories.json`](./categories.json) | Schedule I E-Waste Rules 2022 classifications (ITEW, CEEW, LSEEW, SMEEW, Batteries & Cables) with translations in English, Hindi, and Marathi. | Ministry of Environment, Forest & Climate Change (MoEFCC) E-Waste Rules 2022 |
| [`materials.json`](./materials.json) | Standard material codes (copper wire, extruded aluminium, iron chassis, ABS/HIPS/PVC polymers, PCB Grades A-C, Li-ion cells, whole devices). | LME & Mandir Marg / Mayapuri Non-Ferrous Metal Exchanges |
| [`prices.json`](./prices.json) | Regional price benchmarks (Ludhiana, Mohali, Faridabad, Gurugram, Panipat, Chandigarh, New Delhi, Mumbai, Pune). Marked as market benchmark vs synthetic sample. | Industrial scrap bulletins, AIPMA, Mandi Gobindgarh secondary steel index |
| [`recyclers.json`](./recyclers.json) | Authorized recycling & dismantling facilities registered with state pollution boards (PPCB, HSPCB, CPCC, CPCB) with real license numbers and coordinates. | CPCB National Registry & Punjab/Haryana State Pollution Control Boards |
| [`recycler_rates.json`](./recycler_rates.json) | Procurement rate offers, minimum quantity thresholds, and pickup availability offered by authorized recyclers. | Registered recycler procurement tariff cards Q4 2026 |
| [`collectors.json`](./collectors.json) | 12 synthetic informal collector profiles with realistic Indian regional names, preferred languages (en/hi/mr), ratings, badges, and UPI IDs (no real PII). | Synthetic operational profile generator |
| [`transactions.json`](./transactions.json) | 60 realistic handover records (completed, pending, verified, and disputed) with weights, GPS geo-proximity coordinates, and mock QR tokens. | EcoLinkr Handover & Escrow Registry |
| [`ledger.json`](./ledger.json) | Financial earnings ledger derived from transactions, showing payments, settlements, and escrow clearance to collectors. | EcoLinkr Settlement Subsystem |
| [`safety_tips.json`](./safety_tips.json) | 12 health and safety handling guidelines in English, Hindi, and Marathi (no cable burning, Li-ion thermal runaway, acid leaching hazards, PPE). | CPCB Technical Guidelines & WHO E-Waste Health Protocol |
| [`app_content.json`](./app_content.json) | Multilingual UI strings in English, Hindi, and Marathi for onboarding, authentication, safety alerts, handover steps, and FAQs. | EcoLinkr Content Management System |
| [`test_users.json`](./test_users.json) | Test accounts for local functional testing with bcrypt-hashed passwords. | EcoLinkr Automated Test Suite |

---

## 4. Validation Rules & Data Integrity

The seeder (`scripts/seed.js`) executes strict pre-flight validation on every record:

1. **Required Fields**: Throws immediately if critical identifiers or metadata (`id`, `materialCode`, `source`, `verified_on`, etc.) are omitted.
2. **Geographical Coordinates**: Validates that all latitude values fall within `[-90, +90]` and longitude within `[-180, +180]`.
3. **Price & Amount Checks**: Validates that prices, agreed amounts, and rates are non-negative numbers (`>= 0`).
4. **Idempotency**: All records are upserted using unique keys (`id`, `materialCode`, `email`, `transactionNumber`, `paymentReference`). Running `npm run seed` repeatedly updates existing documents without creating duplicates.

---

## 5. Adding New Seed Data

To introduce new materials, recyclers, or regions:

1. Edit the relevant JSON file under `/seed/`.
2. Ensure you provide:
   - A valid `source` attribution (e.g. `"CPCB Registered List 2026"`).
   - An ISO `verified_on` date (e.g. `"2026-11-28"`).
   - Valid numeric coordinates for addresses if specifying GPS locations.
3. Run `npm run seed` to validate and synchronize the database.
4. If schema errors occur, the script will output the exact row and field that failed validation.
