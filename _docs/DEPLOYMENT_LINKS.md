# AURA.CA Platform - Deployment Links

## GitHub Repository
**Repository URL:** https://github.com/ngonpericles-ui/tcf-tef.git

**Description:** Main repository containing the complete AURA.CA platform source code (frontend and backend).

---

## Frontend Deployment (Vercel)

**Status:** ✅ Configured (vercel.json present)

**Production URL:** [To be added after deployment]
- Example format: `https://aura-ca.vercel.app` or `https://tcf-tef.vercel.app`

**Vercel Project:** [To be added]
- Dashboard: https://vercel.com/dashboard

**Deployment Configuration:**
- Framework: Next.js
- Build Command: `npm run build`
- Install Command: `npm install`
- Region: `iad1` (US East)

---

## Backend Deployment (Render)

**Status:** ✅ Ready for deployment (mentioned in README)

**Production API URL:** [To be added after deployment]
- Example format: `https://aura-ca-backend.onrender.com` or `https://tcf-tef-api.onrender.com`

**Render Service:** [To be added]
- Dashboard: https://dashboard.render.com

**Environment Variables Required:**
- DATABASE_URL
- JWT_SECRET
- FRONTEND_URL
- BACKEND_URL
- API Keys (Gemini, OpenAI, VAPI, etc.)

---

## Notes for Thesis Documentation

When updating Chapter 4 or Appendices, use the following format:

### Production Environment:
- **Frontend Application:** Deployed on Vercel at [Vercel URL]
- **Backend API:** Deployed on Render at [Render URL]
- **Source Code Repository:** Available on GitHub at https://github.com/ngonpericles-ui/tcf-tef.git

### Access:
- **Live Platform:** [Vercel URL]
- **API Endpoints:** [Render URL]/api
- **API Documentation:** [Render URL]/api/docs
- **Repository:** https://github.com/ngonpericles-ui/tcf-tef.git

---

## To Update After Deployment:

1. **Get Vercel URL:**
   - Go to https://vercel.com/dashboard
   - Find your project
   - Copy the production URL

2. **Get Render URL:**
   - Go to https://dashboard.render.com
   - Find your web service
   - Copy the production URL

3. **Update this file** with the actual URLs

4. **Update Chapter 4** in your thesis with the deployment links

---

**Last Updated:** [Date when deployment links are added]

