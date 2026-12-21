// SQUID — static site + /api/config. All state lives on Ink; this server holds no funds and no keys.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'client');
const PORT = process.env.PORT || 8400;
const NET = process.env.CHAIN === 'sepolia'
  ? { chainId: 763373, name: 'Ink Sepolia', rpc: 'https://rpc-gel-sepolia.inkonchain.com', explorer: 'https://explorer-sepolia.inkonchain.com' }
  : { chainId: 57073, name: 'Ink', rpc: 'https://rpc-gel.inkonchain.com', explorer: 'https://explorer.inkonchain.com' };

const config = () => ({
  chain: { ...NET, rpc: process.env.RPC_URL || NET.rpc, chainId: Number(process.env.CHAIN_ID || NET.chainId) },
  reserve: process.env.RESERVE_ADDR || '',
  squid: process.env.SQUID_ADDR || '',
  x: process.env.X_URL || 'https://x.com/SquidOnInk',
  github: process.env.GITHUB_URL || 'https://github.com/SquidOnInk/squid',
});

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.ico': 'image/x-icon' };

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/config') {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    return res.end(JSON.stringify(config()));
  }
  let p = url.pathname === '/' ? '/index.html' : url.pathname;
  if (p === '/app') p = '/index.html';
  if (p === '/docs') p = '/docs.html';
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('not found'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(buf);
  });
}).listen(PORT, () => console.log(`SQUID on http://localhost:${PORT} (${NET.name})`));
