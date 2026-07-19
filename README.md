# CompliAI-AI-powered compliance for every product listing.

[![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![pnpm](https://img.shields.io/badge/pnpm-F69220?style=flat-square&logo=pnpm&logoColor=white)](https://pnpm.io/)

> **From SKU to shelf-ready. Compliant, localised, and certified — automatically.**

CompliAI is an agentic AI pipeline that turns raw product data into ASCI-compliant, regionally localised e-commerce catalog copy — with a downloadable compliance certificate for every SKU. Built for Indian brands who can't afford to learn compliance rules the hard way.

Upload a product CSV. Get back publish-ready content, violations caught and corrected, and a full audit trail. No agency. No legal review. No guesswork.

---

## Table of Contents
- [How It Works](#how-it-works)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Local Development](#local-development)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)

---

## How It Works

CompliAI runs every product through a four-agent pipeline:

| Agent | Role |
|---|---|
| **Generator** | Writes natural, sales-optimised catalog copy from your product features |
| **Compliance Auditor** | Scans copy against real ASCI guidelines — flags unverified health claims, superlatives, guaranteed results, and more |
| **Auto-Corrector** | Rewrites only the flagged phrases, loops back to the Auditor until the copy is clean |
| **Regional Localiser** | Transcreates approved copy into Hindi, Tamil, and Marathi — not translation, cultural adaptation |

Every run produces a **Compliance Certificate PDF** per SKU: what was generated, what was flagged, which ASCI guideline was violated, what was corrected, and a timestamped PASSED status.

---

## Architecture

CompliAI uses a monorepo architecture managed via `pnpm` workspaces, with three isolated services:

- **Frontend (`compliai`)** — React + Vite SPA. Shows a live pipeline view with each agent's output streaming in real time, compliance flags highlighted as they are caught, and localisation tabs per product.
- **Backend API (`api-server`)** — Node.js + Express. Orchestrates the four-agent call sequence, manages the correction loop, stores audit logs, and generates the compliance certificate PDF via pdfkit.
- **Compliance Engine (`compliance-service`)** — Python microservice. Runs a Scikit-Learn classifier trained on real ASCI complaint rulings for fast, local violation detection before any LLM call is made.

---

## Project Structure

```text
compliai-project/
├── artifacts/
│   ├── compliai/             # React/Vite Frontend Application
│   ├── api-server/           # Express/Node.js Backend API
│   └── compliance-service/   # Python ML Compliance Engine
├── package.json              # Monorepo root configuration
└── pnpm-workspace.yaml       # pnpm workspace mapping
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18.x or higher
- [Python](https://www.python.org/) v3.11 or higher
- [pnpm](https://pnpm.io/installation) package manager

### Installation

Clone the repository and install all dependencies from the monorepo root:

```bash
pnpm install
```

### Local Development

**Start the Frontend:**
```bash
pnpm --filter @workspace/compliai dev
```
Runs at `http://localhost:5173`

**Start the Backend API:**
```bash
pnpm --filter @workspace/api-server dev
```
Runs at `http://localhost:5000` — configure your `.env` before starting (see below).

**Start the Compliance Engine:**
```bash
cd artifacts/compliance-service
pip install -r requirements.txt
python app.py
```
Runs at `http://localhost:8000`

---

## Environment Variables

Create a `.env` file inside `artifacts/api-server/` with the following:

```env
GEMINI_API_KEY=your_gemini_api_key_here
MONGODB_URI=your_mongodb_atlas_connection_string
PORT=5000
```

Get a free Gemini API key at [aistudio.google.com](https://aistudio.google.com).

---

## Deployment

### Frontend — Vercel
1. Import the repository in your Vercel dashboard
2. Set **Framework Preset** to `Vite`
3. Set **Root Directory** to `artifacts/compliai`
4. Add environment variables if needed
5. Deploy

### Backend — Render
1. Connect the repository via **New > Blueprint** in your Render dashboard
2. Render will auto-detect the `render.yaml` in the root directory
3. Add `GEMINI_API_KEY` and `MONGODB_URI` in the Render environment settings
4. Deploy

---

## The Problem We Solve

ASCI received over 8,000 ad complaints in 2023–24. Most violations were not intentional — brands simply did not know the rules. A product listing that says *"removes acne in 7 days"* or *"India's best, guaranteed results"* can trigger a complaint notice, a platform ban, and a public fine. CompliAI catches every violation before it ever goes live, rewrites it to be compliant, and hands the brand a certificate proving they did their due diligence.

---

*Copyright © 2026 CompliAI. All rights reserved.*