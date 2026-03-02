# Ultimate Vercel Monorepo Setup Guide (Dev/Prod Split)

Because you are using **4 distinct GitHub Repositories** (3 submodules + 1 root), and you want a strict rule where:
1. Pushing to a frontend repo = **Preview/Dev Build**
2. Pushing to the root repo = **Production Build**

You cannot do this with just 4 Vercel projects. Vercel can only deploy *one website per project*. Because your root repository ultimately deploys 3 **different websites** to production, you must create **6 Vercel Projects in total**:

- **3 DEV Projects:** Connected to the 3 frontend repositories.
- **3 PROD Projects:** Connected to the 1 root repository.

Here is the exact step-by-step guide to set this up from scratch.

---

## Part 1: First, Delete the Old Projects
To start perfectly clean as you requested:
1. Go to your Vercel Dashboard.
2. Go to `aura-student-platform`, go to Settings -> General -> Scroll to bottom, click **Delete**.
3. Repeat for `aura-admin-platform` and `aura-manager-platform`.

---

## Part 2: Setup the 3 DEV Projects (Preview)
These projects connect directly to the sub-repositories. Because these sub-repos do not have the `packages/core` folder inside them natively, we use a special Build Command to download the core packages during the build.

### 1. Student Dev
1. In Vercel, click **Add New** -> **Project**.
2. Import `auratcf_student_frontend`.
3. Name it: **`aura-student-dev`**
4. Framework Preset: **Next.js**
5. **Build and Output Settings overrides:**
   - Build Command: `git clone https://github.com/auratcftef-droid/aura-platform.git temp_root && cp -r temp_root/packages . && npm install && npm run build`
   - Output Directory: `.next`
6. Click **Deploy**.

### 2. Admin Dev
1. Import `auratcf_admin_frontend`.
2. Name it: **`aura-admin-dev`**
3. Framework Preset: **Next.js**
4. **Build and Output Settings overrides:**
   - Build Command: `git clone https://github.com/auratcftef-droid/aura-platform.git temp_root && cp -r temp_root/packages . && npm install && npm run build`
   - Output Directory: `.next`
5. Click **Deploy**.

### 3. Manager Dev
1. Import `auratcf_manager_frontend`.
2. Name it: **`aura-manager-dev`**
3. Framework Preset: **Next.js**
4. **Build and Output Settings overrides:**
   - Build Command: `git clone https://github.com/auratcftef-droid/aura-platform.git temp_root && cp -r temp_root/packages . && npm install && npm run build`
   - Output Directory: `.next`
5. Click **Deploy**.

> **Result:** Now, anytime you push to `auratcf_student_frontend`, ONLY the `aura-student-dev` project will build!

---

## Part 3: Setup the 3 PROD Projects (Live)
These projects connect to the ROOT repository. This is where your Production domains will live.

### *Prerequisite for PROD*
Make sure you have a GitHub Personal Access Token (PAT).
1. Go to GitHub -> Settings -> Developer Settings -> Personal Access Tokens (Classic).
2. Generate new token, select `repo` scope. Copy the `ghp_...` token.

### 1. Student Prod
1. In Vercel, click **Add New** -> **Project**.
2. Import **`aura-platform`** (The Root Repo).
3. **Important: Leave Root Directory as `./`**
4. Name it: **`aura-student-prod`**
5. Framework Preset: **Next.js**
6. **Build and Output Settings overrides:**
   - Build Command: `cd student-app && npm run build`
   - Output Directory: `student-app/.next`
7. **Environment Variables:**
   - Key: `GITHUB_TOKEN` | Value: `ghp_...` (Your GitHub PAT)
8. Click **Deploy**.

### 2. Admin Prod
1. Import **`aura-platform`** (The Root Repo).
2. Name it: **`aura-admin-prod`**
3. Framework Preset: **Next.js**
4. **Build and Output Settings overrides:**
   - Build Command: `cd admin-app && npm run build`
   - Output Directory: `admin-app/.next`
5. **Environment Variables:**
   - Key: `GITHUB_TOKEN` | Value: `ghp_...`
6. Click **Deploy**.

### 3. Manager Prod
1. Import **`aura-platform`** (The Root Repo).
2. Name it: **`aura-manager-prod`**
3. Framework Preset: **Next.js**
4. **Build and Output Settings overrides:**
   - Build Command: `cd manager-app && npm run build`
   - Output Directory: `manager-app/.next`
5. **Environment Variables:**
   - Key: `GITHUB_TOKEN` | Value: `ghp_...`
6. Click **Deploy**.

> **Result:** Now, Vercel Production will ONLY update when you explicitly push the pointer update to the `aura-platform` repository!
