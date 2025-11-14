# Deploy Proxy Server - Multiple Options

## Option 1: Deploy to Railway (CLI Method)

### Step 1: Install Railway CLI

**Windows (PowerShell as Admin):**
```powershell
iwr https://railway.app/install.ps1 | iex
```

**Or using npm:**
```bash
npm install -g @railway/cli
```

### Step 2: Login
```bash
railway login
```

### Step 3: Initialize and Deploy
```bash
railway init
railway up
```

### Step 4: Get Your URL
```bash
railway domain
```

---

## Option 2: Deploy to Railway (Web UI - No CLI)

### Step 1: Create Account
Go to https://railway.app and sign up (free)

### Step 2: New Project
1. Click "New Project"
2. Select "Deploy from GitHub repo" OR "Empty Project"

### Step 3: If Empty Project:
1. Click "Add Service" → "GitHub Repo"
2. Select your repo
3. Railway will auto-detect Node.js

### Step 4: Set Environment Variables
In Railway dashboard, go to "Variables" tab:
```
LOCAL_HTTP_URL=http://your-local-ip:3000
LOCAL_WS_URL=ws://your-local-ip:8080
```

### Step 5: Deploy
Railway will auto-deploy. Get your URL from "Settings" → "Domains"

---

## Option 3: Deploy to Render (Easiest - No CLI)

### Step 1: Create Account
Go to https://render.com and sign up (free)

### Step 2: New Web Service
1. Click "New" → "Web Service"
2. Connect your GitHub repo OR upload files

### Step 3: Configure
- **Name:** `twilio-proxy`
- **Environment:** `Node`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Plan:** Free

### Step 4: Set Environment Variables
In "Environment" tab:
```
LOCAL_HTTP_URL=http://your-local-ip:3000
LOCAL_WS_URL=ws://your-local-ip:8080
```

### Step 5: Deploy
Click "Create Web Service" - Render will deploy automatically!

### Step 6: Get Your URL
Your service will have a URL like: `https://twilio-proxy.onrender.com`

---

## Option 4: Deploy to Fly.io (Free Tier)

### Step 1: Install Fly CLI
```bash
# Windows (PowerShell)
iwr https://fly.io/install.ps1 -useb | iex
```

### Step 2: Login
```bash
fly auth login
```

### Step 3: Initialize
```bash
fly launch
```

### Step 4: Deploy
```bash
fly deploy
```

---

## Recommended: Render (Easiest)

Render is the easiest because:
- ✅ No CLI needed
- ✅ Web UI is simple
- ✅ Free tier is generous
- ✅ Auto-deploys from GitHub

Just:
1. Sign up at render.com
2. Connect GitHub repo
3. Set environment variables
4. Deploy!

---

## After Deployment

Update your main project `.env`:
```env
TWILIO_WEBHOOK_BASE_URL=https://your-proxy-url.onrender.com
TWILIO_WEBSOCKET_URL=wss://your-proxy-url.onrender.com/ws
```

---

## Connect Local Server to Proxy

The proxy needs to reach your local server. Options:

### Option A: Use Tailscale (Recommended)
1. Install Tailscale on local machine and cloud server
2. Get Tailscale IP of local machine
3. Set `LOCAL_HTTP_URL=http://100.x.x.x:3000` (Tailscale IP)
4. Set `LOCAL_WS_URL=ws://100.x.x.x:8080`

### Option B: Use SSH Reverse Tunnel
```bash
ssh -R 3000:localhost:3000 -R 8080:localhost:8080 user@your-proxy-server
```

### Option C: Use a Simple Tunnel (Only for Local → Proxy)
Use a lightweight tunnel just to connect local → proxy (not public).

