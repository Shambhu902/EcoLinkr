const { spawn, execSync } = require('child_process');
const path = require('path');
const http = require('http');

// Ensure ports are clear before starting
try {
  execSync('fuser -k 3000/tcp 4000/tcp 5000/tcp 6000/tcp 7000/tcp 8000/tcp 2>/dev/null || true');
} catch (e) {}

const rootDir = path.resolve(__dirname, '..');

const services = [
  {
    name: 'AUTH',
    port: 3000,
    cwd: path.join(rootDir, 'backend/auth'),
    command: 'npx',
    args: ['tsx', 'server.ts'],
    color: '\x1b[36m', // Cyan
  },
  {
    name: 'CATALOG',
    port: 6000,
    cwd: path.join(rootDir, 'backend/catalog'),
    command: 'node',
    args: ['server.js'],
    color: '\x1b[32m', // Green
  },
  {
    name: 'MARKETPLACE',
    port: 7000,
    cwd: path.join(rootDir, 'backend/marketplace'),
    command: 'node',
    args: ['server.js'],
    color: '\x1b[33m', // Yellow
  },
  {
    name: 'AI',
    port: 5000,
    cwd: path.join(rootDir, 'backend/ai'),
    command: 'node',
    args: ['server.js'],
    color: '\x1b[35m', // Magenta
  },
  {
    name: 'MAPS',
    port: 8000,
    cwd: path.join(rootDir, 'backend/maps'),
    command: 'node',
    args: ['server.js'],
    color: '\x1b[31m', // Red
  },
  {
    name: 'GATEWAY',
    port: 4000,
    cwd: path.join(rootDir, 'backend/gateway'),
    command: 'node',
    args: ['server.js'],
    color: '\x1b[34m', // Blue
    delay: 1500, // Starts shortly after downstream services
  },
];

const processes = [];
const resetColor = '\x1b[0m';
const bold = '\x1b[1m';

function log(svcName, color, message, isError = false) {
  const lines = message.toString().trim().split('\n');
  lines.forEach((line) => {
    if (line.trim().length > 0) {
      if (isError) {
        console.error(`${color}[${svcName}]${resetColor} ${line}`);
      } else {
        console.log(`${color}[${svcName}]${resetColor} ${line}`);
      }
    }
  });
}

function startService(svc) {
  const child = spawn(svc.command, svc.args, {
    cwd: svc.cwd,
    env: { ...process.env, PORT: svc.port },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  child.stdout.on('data', (data) => log(svc.name, svc.color, data));
  child.stderr.on('data', (data) => log(svc.name, svc.color, data, true));

  child.on('close', (code) => {
    if (code !== 0 && code !== null) {
      log(svc.name, svc.color, `Process exited with code ${code}`, true);
    }
  });

  processes.push({ name: svc.name, proc: child });
}

console.log(`${bold}\n🌱 EcoLinkr — Starting Backend Microservices Ecosystem...${resetColor}\n`);

// Start downstream services first, then Gateway
services.forEach((svc) => {
  if (svc.delay) {
    setTimeout(() => {
      startService(svc);
      setTimeout(verifyReadiness, 2000);
    }, svc.delay);
  } else {
    startService(svc);
  }
});

function verifyReadiness() {
  const req = http.get('http://localhost:4000/health', (res) => {
    let raw = '';
    res.on('data', (c) => (raw += c));
    res.on('end', () => {
      try {
        const data = JSON.parse(raw);
        console.log(`\n${bold}\x1b[32m✔ All EcoLinkr backend microservices are up and running!${resetColor}`);
        console.log(`  ${bold}API Gateway:${resetColor}       http://localhost:4000/api`);
        console.log(`  ${bold}Gateway Health:${resetColor}    http://localhost:4000/health`);
        console.log(`  ${bold}Auth Service:${resetColor}      http://localhost:3000`);
        console.log(`  ${bold}Catalog Service:${resetColor}   http://localhost:6000`);
        console.log(`  ${bold}Marketplace:${resetColor}       http://localhost:7000`);
        console.log(`  ${bold}Maps Service:${resetColor}      http://localhost:8000`);
        console.log(`  ${bold}AI Service:${resetColor}        http://localhost:5000\n`);
      } catch (e) {}
    });
  });
  req.on('error', () => {
    // Retry in 1s if gateway is still initializing
    setTimeout(verifyReadiness, 1000);
  });
}

function cleanup() {
  console.log(`\n${bold}Stopping all EcoLinkr microservices...${resetColor}`);
  processes.forEach(({ name, proc }) => {
    try {
      proc.kill('SIGTERM');
    } catch (e) {}
  });
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
process.on('exit', cleanup);
