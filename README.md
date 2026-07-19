<div align="center">
  <h1>CompliAI</h1>
  <p><strong>Your AI-Powered Compliance Co-Pilot</strong></p>
  <p>
    <a href="https://reactjs.org/"><img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" /></a>
    <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" /></a>
    <a href="https://www.python.org/"><img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python" /></a>
    <a href="https://pnpm.io/"><img src="https://img.shields.io/badge/pnpm-F69220?style=for-the-badge&logo=pnpm&logoColor=white" alt="pnpm" /></a>
  </p>
</div>

---

## 🌟 Overview

**CompliAI** is an advanced full-stack monorepo designed to automate and streamline compliance checking using artificial intelligence. By leveraging a modern tech stack and powerful machine learning models, it ensures that your data, workflows, and policies remain compliant with the latest industry standards.

![CompliAI Screenshot](screenshots/seller-suite.jpg)

## 🏗️ Architecture

This repository is built using `pnpm` workspaces for modularity and easy scaling. It consists of three primary services:

- 🎨 **`compliai`**: A lightning-fast React/Vite frontend application providing an intuitive UI (located in `artifacts/compliai`).
- ⚡ **`api-server`**: A robust Express/Node.js backend API routing traffic and managing state (located in `artifacts/api-server`).
- 🧠 **`compliance-service`**: An intelligent Python service utilizing machine learning models to analyze and verify compliance constraints (located in `artifacts/compliance-service`).

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18+)
- [Python 3.11+](https://www.python.org/)
- [pnpm](https://pnpm.io/installation)

### 🛠️ Setup

1. Clone the repository and navigate to the project root.
2. Install all dependencies across all workspaces seamlessly:

```bash
pnpm install
```

### 🏃‍♂️ Running the Services Locally

You can spin up the individual services using our monorepo scripts:

**1. Start the Frontend Application:**
```bash
pnpm --filter @workspace/compliai dev
```

**2. Start the Backend API Server:**
```bash
pnpm --filter @workspace/api-server dev
```
*(Note: Ensure your `.env` variables, including `MONGODB_URI`, are correctly configured in `artifacts/api-server`.)*

---

## 🌍 Deployment Guide

### 🌐 Deploying the Frontend (Vercel)

Vercel provides excellent out-of-the-box support for Vite apps inside pnpm monorepos.

1. Connect your GitHub repository to [Vercel](https://vercel.com/).
2. Click **Add New... > Project** and import `CompliAI`.
3. In the **Configure Project** section:
   - **Framework Preset**: Should automatically detect `Vite`.
   - **Root Directory**: Click "Edit" and select `artifacts/compliai`.
4. Click **Deploy**. Vercel will build and host your frontend beautifully.

### ⚙️ Deploying the Backend (Render)

Render natively supports our pnpm workspaces via the provided `render.yaml` Blueprint.

1. Create an account on [Render](https://render.com/).
2. In the Render dashboard, click **New > Blueprint** and connect this repository.
3. Render will automatically detect the `render.yaml` file and configure the `compliai-api-server` service.
4. Go to the **Environment** tab of your deployed service and provide the `MONGODB_URI` environment variable.

---

<div align="center">
  <p>Built with ❤️ by the CompliAI Team</p>
</div>
