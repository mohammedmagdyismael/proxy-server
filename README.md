# Self-Built Twilio Proxy Server

This is YOUR proxy server - no external tools like ngrok or localtunnel needed!

## How It Works

1. **Deploy this proxy to Railway/Render** (free tier)
2. **Proxy receives requests from Twilio** (public URL)
3. **Proxy forwards to your local server** (localhost:3000, :8080)
4. **You control all the code** - it's YOUR proxy!

## Quick Start

### Option 1: Deploy to Railway (Easiest)

1. **Install Railway CLI:**
   ```bash
   npm i -g @railway/cli
   ```

2. **Login:**
   ```bash
   railway login
   ```

3. **Deploy:**
   ```bash
   cd proxy-server
   railway init
   railway up
   ```

4. **Get your URL:**
   ```bash
   railway domain
   ```

### Option 2: Deploy to Render

1. **Create account:** https://render.com
2. **New Web Service**
3. **Connect GitHub repo** or upload files
4. **Set environment variables:**
   - `LOCAL_HTTP_URL=http://your-local-ip:3000` (or use a tunnel for this)
   - `LOCAL_WS_URL=ws://your-local-ip:8080`

### Option 3: Use a VPS

1. **Deploy to your VPS:**
   ```bash
   scp -r proxy-server user@your-vps:/home/user/
   ssh user@your-vps
   cd proxy-server
   npm install
   npm start
   ```

2. **Use your VPS domain/IP**

## Configuration

Set environment variables:

- `LOCAL_HTTP_URL` - Your local HTTP server (default: `http://localhost:3000`)
- `LOCAL_WS_URL` - Your local WebSocket server (default: `ws://localhost:8080`)
- `PORT` - Proxy server port (default: 3001)

## Update Your .env

After deployment, update your main project `.env`:

```env
TWILIO_WEBHOOK_BASE_URL=https://your-proxy-url.railway.app
TWILIO_WEBSOCKET_URL=wss://your-proxy-url.railway.app/ws
```

## How to Connect Local Server to Proxy

### Option A: Use a Simple Tunnel for Local → Proxy

You still need a way for the proxy to reach your local server. Options:

1. **Use a simple reverse SSH tunnel:**
   ```bash
   ssh -R 3000:localhost:3000 user@your-proxy-server
   ```

2. **Use a lightweight tunnel** (only for local → proxy, not public):
   - Much simpler than full public tunnel
   - Only needs to reach your proxy server

### Option B: Run Proxy Locally (If on Same Network)

If your local server and proxy can be on the same network:
- No tunnel needed!
- Proxy can connect directly to `localhost:3000`

### Option C: Use Tailscale/ZeroTier (VPN)

- Create a private network
- Proxy and local server on same network
- No public tunnels needed!

## Benefits

✅ **No external tools** - Just your code  
✅ **Full control** - Add logging, auth, etc.  
✅ **Free** - Railway/Render free tiers  
✅ **Reliable** - Your own infrastructure  
✅ **Customizable** - Modify as needed  

## Troubleshooting

### Proxy can't reach local server

- Check `LOCAL_HTTP_URL` and `LOCAL_WS_URL` environment variables
- Ensure local server is running
- Check firewall settings
- Use a VPN (Tailscale) or simple tunnel for local → proxy connection

### WebSocket not working

- Check WebSocket path: `/ws`
- Verify `LOCAL_WS_URL` is correct
- Check proxy logs for errors

