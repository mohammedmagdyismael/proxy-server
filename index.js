/**
 * Self-Built Proxy Server for Twilio
 * 
 * This proxy server runs on a cloud service (Railway/Render) and forwards:
 * - HTTP webhooks to your local server
 * - WebSocket connections to your local server
 * 
 * No external tunneling tools needed - just your own code!
 */

const express = require('express');
const http = require('http');
const { WebSocketServer, WebSocket } = require('ws');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 3001;

// Your local server URLs (you'll update these)
const LOCAL_HTTP_URL = process.env.LOCAL_HTTP_URL || 'http://localhost:3000';
const LOCAL_WS_URL = process.env.LOCAL_WS_URL || 'ws://localhost:8080';

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`[Proxy] ${req.method} ${req.path} - ${new Date().toISOString()}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Proxy HTTP webhooks to local server
app.use('/api/twilio', createProxyMiddleware({
  target: LOCAL_HTTP_URL,
  changeOrigin: true,
  ws: false, // WebSocket handled separately
  logLevel: 'debug',
  onProxyReq: (proxyReq, req, res) => {
    console.log(`[Proxy] Forwarding ${req.method} ${req.path} to ${LOCAL_HTTP_URL}`);
  },
  onError: (err, req, res) => {
    console.error(`[Proxy] Error forwarding to local server:`, err.message);
    res.status(502).json({ error: 'Local server unreachable', message: err.message });
  }
}));

// Create HTTP server for WebSocket upgrade
const server = http.createServer(app);

// WebSocket proxy server
const wss = new WebSocketServer({ 
  server,
  path: '/ws'
});

wss.on('connection', (clientWs, req) => {
  console.log(`[Proxy] WebSocket connection received from ${req.socket.remoteAddress}`);
  
  // Connect to local WebSocket server
  const localWs = new WebSocket(LOCAL_WS_URL + (req.url || ''));
  
  localWs.on('open', () => {
    console.log(`[Proxy] Connected to local WebSocket server`);
    
    // Forward messages from client to local
    clientWs.on('message', (data) => {
      if (localWs.readyState === WebSocket.OPEN) {
        localWs.send(data);
      }
    });
    
    // Forward messages from local to client
    localWs.on('message', (data) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(data);
      }
    });
  });
  
  localWs.on('error', (error) => {
    console.error(`[Proxy] Local WebSocket error:`, error);
    clientWs.close(1011, 'Local server connection failed');
  });
  
  localWs.on('close', (code, reason) => {
    console.log(`[Proxy] Local WebSocket closed: ${code} ${reason}`);
    clientWs.close(code, reason);
  });
  
  clientWs.on('close', () => {
    console.log(`[Proxy] Client WebSocket closed`);
    localWs.close();
  });
  
  clientWs.on('error', (error) => {
    console.error(`[Proxy] Client WebSocket error:`, error);
    localWs.close();
  });
});

// Start server
server.listen(PORT, () => {
  console.log(`🚀 Proxy server running on port ${PORT}`);
  console.log(`📡 Forwarding HTTP to: ${LOCAL_HTTP_URL}`);
  console.log(`📡 Forwarding WebSocket to: ${LOCAL_WS_URL}`);
  console.log(`\n⚠️  Update your .env:`);
  console.log(`   TWILIO_WEBHOOK_BASE_URL=https://your-proxy-url.railway.app`);
  console.log(`   TWILIO_WEBSOCKET_URL=wss://your-proxy-url.railway.app/ws`);
});

