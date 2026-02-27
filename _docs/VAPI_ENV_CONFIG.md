# VAPI Environment Configuration

## Required Environment Variables for .env file

Add these to your `frontend/backend/.env` file:

```bash
# ============================================
# VAPI CONFIGURATION
# ============================================

# VAPI API Key (from VAPI dashboard)
VAPI_API_KEY=your-vapi-api-key-here

# VAPI Public Key (for frontend Web SDK)
VAPI_PUBLIC_KEY=your-vapi-public-key-here

# Model Provider: 'openai', 'azure', 'mistral', or 'anthropic'
# Set to 'mistral' since you configured Mistral in VAPI dashboard
VAPI_MODEL_PROVIDER=mistral

# Mistral Model Name (if using Mistral)
# Common options: 'mistral-small-latest', 'mistral-medium-latest', 'mistral-large-latest'
MISTRAL_MODEL=mistral-small-latest

# Backend URL for VAPI function calls (server URL)
# For local development:
BACKEND_URL=http://localhost:3001

# For production, use your actual backend URL:
# BACKEND_URL=https://your-backend-domain.com

# VAPI Server URL Secret (for authenticating function calls)
# This should match what you set in VAPI dashboard
VAPI_SERVER_URL_SECRET=your-secret-key-here

# Enable/Disable tools (function calling)
# Set to 'false' if Mistral doesn't support tools in your VAPI setup
# Set to 'true' or leave unset if Mistral supports tools
VAPI_ENABLE_TOOLS=true
```

## Server URL Format

The VAPI server URL is automatically constructed as:
```
${BACKEND_URL}/api/voice-simulation/vapi-function-call
```

**Example:**
- Local: `http://localhost:3001/api/voice-simulation/vapi-function-call`
- Production: `https://your-backend-domain.com/api/voice-simulation/vapi-function-call`

## Important Notes

1. **Mistral Configuration**: Since you've set Mistral in VAPI dashboard, make sure:
   - `VAPI_MODEL_PROVIDER=mistral`
   - `MISTRAL_MODEL` matches the model you configured in VAPI dashboard

2. **Tools Support**: Mistral may or may not support function calling in VAPI. If you get 400 errors:
   - Try setting `VAPI_ENABLE_TOOLS=false` to disable tools
   - Or check VAPI documentation for Mistral tool support

3. **Server URL**: 
   - Must be publicly accessible (not localhost) for production
   - VAPI needs to reach this URL for function calls
   - Use ngrok or similar for local testing: `ngrok http 3001`

4. **Server URL Secret**: 
   - Set this in both `.env` and VAPI dashboard
   - Used to authenticate function call requests from VAPI

## Quick Setup Checklist

- [ ] Set `VAPI_MODEL_PROVIDER=mistral`
- [ ] Set `MISTRAL_MODEL` to match VAPI dashboard
- [ ] Set `BACKEND_URL` (localhost for dev, production URL for prod)
- [ ] Set `VAPI_SERVER_URL_SECRET` (same in .env and VAPI dashboard)
- [ ] Set `VAPI_API_KEY` from VAPI dashboard
- [ ] Set `VAPI_PUBLIC_KEY` from VAPI dashboard
- [ ] Test with `VAPI_ENABLE_TOOLS=true` first, then `false` if needed

