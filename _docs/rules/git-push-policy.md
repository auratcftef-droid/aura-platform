# Git Push & Deployment Rules

To maintaining a stable Production environment, the following rules MUST be followed:

## 1. Submodule-First Development
- All code changes for the Student App, Admin App, Manager App, or Backend must be committed and pushed to their **respective sub-repositories first**.
- Do NOT push to the root `aura-platform` repository for every change.

## 2. Controlled Production Deployments
- Pushing to the root `aura-platform` repository triggers a **Vercel Production Deployment**.
- Pushing to the root repo should ONLY be done when:
    1. A development cycle is complete.
    2. Sub-apps have been verified.
    3. Explicit permission is granted by the user to "Update Production".

## 3. Targeted Deployment Flow
1. **Preview (Development):**
    - Developer pushes code to the **sub-repository** (e.g., `student-app`).
    - Vercel must be configured to trigger a **Preview Build** specifically for that repo push.
    - *Goal:* Verify the feature works in isolation before touching the main platform.
2. **Production:**
    - Once the Preview is verified, the developer (or manager) updates the submodule pointer in the **root repository** (`aura-platform`).
    - Pushing this pointer update to the root repo triggers the **Vercel Production Build**.
    - *Result:* Absolute stability, as only tested code reaches the main URL.
