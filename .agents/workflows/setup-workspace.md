---
description: This workflow provides a step-by-step guide for setting up the NEXORA workspace when cloning the codebase onto a new device. Following this ensures the custom CLI (`nexora`), the Studio, and all dependencies are initialized correctly.
---

# Setup Workspace on a New Device

This workflow provides a step-by-step guide for setting up the NEXORA workspace when cloning the codebase onto a new device. Following this ensures the custom CLI (`nexora`), the Studio, and all dependencies are initialized correctly.

## Prerequisites
Ensure the following are installed on the new machine:
- **Git**
- **Node.js** (v18+)
- **pnpm** (`npm install -g pnpm`)
- **.NET 10 SDK**
- **Docker Desktop** (optional, for running external services)

## Step 1: Clone the Repository
Clone the codebase to your local machine:
```bash
git clone <repository-url> NEXORA
cd NEXORA
```

## Step 2: Allow PowerShell Script Execution (Windows Only)
To allow the execution of globally installed npm binaries (like the `nexora` CLI) in PowerShell, run this command as Administrator:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## Step 3: Build and Link the CLI
Initialize the `nexora` CLI so it's available globally across your system. This tool manages everything in the workspace.
```bash
cd tools/nexora-cli
npm install
npm run build
npm link
```
*Note: The CLI is branded as `nexora` and should now be available from anywhere by typing `nexora` in your terminal. Ensure you run all `nexora` commands from the root directory of the project.*

## Step 4: Install Dependencies & Setup
Navigate back to the root of the project and use the newly installed CLI to restore all backend and frontend dependencies:
```bash
cd ../../
nexora restore
```
*This command runs `dotnet restore` for the backend and `pnpm install` for the frontend automatically.*

## Step 5: Start the Developer Studio
Launch the visual developer dashboard to easily manage your databases, start your servers, and run commands. The CLI will automatically install the Studio's dependencies (`tools/nexora-studio`) the first time it runs:
```bash
nexora studio --dev
```
*This will open the Studio in your browser where you can execute commands like `Start All` or manage database migrations visually.*