# CompliAI Project

This is a full-stack monorepo built using `pnpm` workspaces. It contains the following main services:
- **`compliai`**: A React/Vite frontend application (located in `artifacts/compliai`).
- **`api-server`**: An Express/Node.js backend API (located in `artifacts/api-server`).

## Local Development

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed, and [pnpm](https://pnpm.io/installation) configured.

### Setup
From the root of the repository, install all dependencies for all workspaces:
```bash
pnpm install
```

### Running the Services
To run the frontend:
```bash
pnpm --filter @workspace/compliai dev
```

To run the backend API server:
```bash
pnpm --filter @workspace/api-server dev
```
*(Note: The backend may require a MongoDB connection string. Check `.env` requirements in `artifacts/api-server` if applicable.)*

---

## Deployment Guide

### Deploying the Frontend (Vercel)

Vercel provides excellent support for Vite apps inside pnpm monorepos.

1. Create an account on [Vercel](https://vercel.com/) if you don't have one.
2. Push this repository to GitHub, GitLab, or Bitbucket.
3. In Vercel, click **Add New... > Project**.
4. Import your Git repository.
5. In the **Configure Project** section:
   - **Framework Preset**: Should automatically detect `Vite`.
   - **Root Directory**: Click "Edit" and select `artifacts/compliai`.
6. Click **Deploy**. Vercel will automatically install dependencies at the monorepo root and build the `compliai` project.

Once deployed, grab the Vercel URL (e.g., `https://compliai-foo.vercel.app`) to use as the frontend origin in your backend CORS settings if needed.

### Deploying the Backend (Render)

Render is great for Node.js backends and natively supports pnpm workspaces via a `render.yaml` Blueprint.

1. Create an account on [Render](https://render.com/).
2. Push this repository to your Git provider.
3. In Render dashboard, click **New > Blueprint**.
4. Connect the Git repository.
5. Render will detect the `render.yaml` file at the root of the project and automatically configure the `compliai-api-server` web service.
6. Click **Apply**.
7. **Important**: Go to the **Environment** tab of your deployed `compliai-api-server` service on Render, and provide the `MONGODB_URI` environment variable so the backend can connect to your database.

Once the backend is live, update your frontend environment variables on Vercel to point to your new Render backend URL!
