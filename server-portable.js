/**
 * Better Living Sanitarium - Standalone Portable Offline Server
 * Uses 100% native Node.js modules. Zero downloads, zero npm installs required.
 * Simply run this file to host the built application locally from your USB.
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';

const PORT = 5000; // Portable local port
const DIST_DIR = path.join(process.cwd(), 'dist');

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  // Safe decode of URI
  let filePath = path.join(DIST_DIR, decodeURIComponent(req.url === '/' ? '/index.html' : req.url));
  
  // Prevent directory traversal
  if (!filePath.startsWith(DIST_DIR)) {
    res.statusCode = 403;
    res.end('Access Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // SPA Fallback: serve index.html for unknown routes
      filePath = path.join(DIST_DIR, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
      if (error) {
        res.writeHead(500);
        res.end(`Server Error: ${error.code}`);
      } else {
        res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-cache' });
        res.end(content, 'utf-8');
      }
    });
  });
});

server.listen(PORT, '127.0.0.1', () => {
  const url = `http://localhost:${PORT}`;
  console.log('====================================================');
  console.log('  BETTER LIVING SANITARIUM - OFFLINE PHYSICIAN CONSOLE');
  console.log('====================================================');
  console.log(`Running locally from USB at: ${url}`);
  console.log('Press Ctrl + C to stop the server.');
  console.log('----------------------------------------------------');

  // Automatically open the default browser
  const startCommand = process.platform === 'win32' ? `start ${url}` :
                       process.platform === 'darwin' ? `open ${url}` :
                       `xdg-open ${url}`;
  
  exec(startCommand, (err) => {
    if (err) {
      console.log(`Please manually open your browser and go to: ${url}`);
    }
  });
});
