# CompliAI

[![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![pnpm](https://img.shields.io/badge/pnpm-F69220?style=flat-square&logo=pnpm&logoColor=white)](https://pnpm.io/)

CompliAI is an AI-powered compliance checking platform that automates the verification of digital assets and workflows against established regulatory and organizational standards. By integrating machine learning with a scalable full-stack architecture, it ensures reliable and efficient compliance workflows.

---

## Table of Contents
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Local Development](#local-development)
- [Deployment](#deployment)

---

## Architecture

The CompliAI platform leverages a modern monorepo architecture managed via `pnpm` workspaces, enabling seamless dependency management and scalable service isolation. 

- **Frontend (`compliai`)**: A high-performance, responsive single-page application built with React and Vite.
- **Backend API (`api-server`)**: A robust Node.js/Express server that acts as the primary gateway, handling business logic, user state, and routing.
- **Compliance Engine (`compliance-service`)**: A specialized Python service utilizing machine learning models to perform complex compliance analysis and constraint verification.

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

Ensure you have the following software installed on your machine:
- [Node.js](https://nodejs.org/) (v18.x or higher)
- [Python](https://www.python.org/) (v3.11 or higher)
- [pnpm](https://pnpm.io/installation) package manager

### Installation

1. Clone the repository to your local environment.
2. Install all dependencies across the entire monorepo from the root directory:

```bash
pnpm install
```

### Local Development

You can run individual services using the provided workspace scripts.

**Start the Frontend Client:**
```bash
pnpm --filter @workspace/compliai dev
```
*The frontend will typically be accessible at `http://localhost:5173`.*

**Start the Backend API Server:**
```bash
pnpm --filter @workspace/api-server dev
```
*Note: Ensure the `.env` file within the `api-server` directory is configured properly (e.g., configuring `MONGODB_URI` and any necessary API keys).*

---

## Deployment

### Frontend (Vercel)
The frontend application is optimized for deployment on Vercel. 
1. Import the repository in your Vercel dashboard.
2. Set the **Framework Preset** to `Vite`.
3. Set the **Root Directory** to `artifacts/compliai`.
4. Deploy.

### Backend (Render)
The backend API is configured for deployment via Render using the provided Blueprint.
1. Connect the repository in your Render dashboard via **New > Blueprint**.
2. Render will automatically detect the `render.yaml` file in the root directory.
3. Configure your environment variables (e.g., `MONGODB_URI`) securely within the Render dashboard prior to finalizing the deployment.

---

*Copyright © 2024 CompliAI. All rights reserved.*
