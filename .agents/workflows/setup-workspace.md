---
description: This workflow provides a step-by-step guide for setting up the SCRIPE workspace when cloning the codebase onto a new device. Following this ensures the custom CLI (`scripe`), the Studio, and all dependencies are initialized correctly.
---

# Setup Workspace on a New Device

This workflow provides a step-by-step guide for setting up the SCRIPE workspace when cloning the codebase onto a new device. Following this ensures the custom CLI (`scripe`) and all dependencies are initialized correctly.

## Prerequisites
Ensure the following are installed on the new machine:
- **Git**
- **Node.js** (v20+)
- **pnpm** (`npm install -g pnpm`)
- **.NET 10 SDK**
- **Docker Desktop** (optional, for running external services)

## Step 1: Clone the Repository
Clone the codebase to your local machine:
```bash
git clone --recurse-submodules https://github.com/seifmoustafa/SCRIPE.git
cd SCRIPE
```

## Step 2: Allow PowerShell Script Execution (Windows Only)
To allow the execution of globally installed npm binaries (like the `scripe` CLI) in PowerShell, run this command:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## Step 3: Initialize the SCRIPE CLI
The `scripe` CLI is the core tool for managing the platform. Run the following single command from the **project root** — it automatically installs dependencies, compiles TypeScript to JavaScript, and registers the `scripe` command globally on your machine:

```bash
node tools/setup.js
```

> **Why this works on every device without conflicts:**
> The compiled CLI build files (`tools/scripe-cli/dist/`) are **not tracked by Git** — every developer builds the CLI locally from the TypeScript source. This means no merge conflicts and no stale compiled code ever gets shared across machines.

## Step 4: Restart Your Terminal
**Important:** Restart your terminal (close and open a new PowerShell/terminal window) to ensure the newly linked `scripe` command is recognized in your system `$PATH`.

Verify it works:
```bash
scripe -h
```

## Step 5: Install All Project Dependencies
Navigate to the project root and use the CLI to restore all backend (`dotnet restore`) and frontend (`pnpm install`) packages automatically:

```bash
scripe install
```
*(Alternatively, you can run `scripe restore`)*

## Step 6: Initialize Environment Configuration
Generate your local `.env` and `appsettings.Development.json` files from their templates:

```bash
scripe env init
```

## Step 7: Apply Database Migrations (Optional)
If your database is empty or not yet set up, apply the latest Entity Framework migrations using the CLI:

```bash
scripe db update --all
```

## Step 8: Start Development Servers
You are now ready to launch the entire full-stack environment!

```bash
scripe dev all
```
This will concurrently start the Next.js frontend and the .NET backend API.

## Step 9: Launch SCRIPE Studio (Visual Dashboard)
SCRIPE comes with a visual developer dashboard. The `scripe studio` command is highly intelligent — on the very first run, it will automatically detect if its own `node_modules` and compiled files are missing and will **automatically install its own dependencies and build itself**.

```bash
# Launch the dashboard in development mode
scripe studio --dev

# Or launch the production build
scripe studio
```