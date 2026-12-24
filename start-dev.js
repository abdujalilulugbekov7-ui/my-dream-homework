const { spawn } = require('node:child_process');
const net = require('node:net');
const fs = require('node:fs');
const path = require('node:path');

const isPortOpen = (port, host = '127.0.0.1') =>
  new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(800);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, host);
  });

const waitForPort = async (port, retries = 25) => {
  for (let i = 0; i < retries; i++) {
    if (await isPortOpen(port)) return true;
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
};

async function main() {
  const children = [];
  const mongoPath = 'C:\\Program Files\\MongoDB\\Server\\8.3\\bin\\mongod.exe';

  const mongoRunning = await isPortOpen(27017);
  if (!mongoRunning && fs.existsSync(mongoPath)) {
    const dbPath = path.join(__dirname, 'backend', 'data', 'db');
    fs.mkdirSync(dbPath, { recursive: true });
    console.log('[MongoDB] Mahalliy MongoDB ishga tushirilmoqda...');
    const mongod = spawn(mongoPath, ['--dbpath', dbPath, '--port', '27017', '--bind_ip', '127.0.0.1'], {
      stdio: 'ignore',
    });
    children.push(mongod);
    await waitForPort(27017);
  }

  console.log('[Backend] Express serveri ishga tushirilmoqda...');
  const backend = spawn(process.execPath, ['--watch', 'server.js'], {
    cwd: path.join(__dirname, 'backend'),
    stdio: 'inherit',
  });
  children.push(backend);

  console.log('[Frontend] Vite React ilovasi ishga tushirilmoqda...');
  const viteBin = path.join(__dirname, 'frontend', 'node_modules', 'vite', 'bin', 'vite.js');
  const frontend = spawn(process.execPath, [viteBin], {
    cwd: path.join(__dirname, 'frontend'),
    stdio: 'inherit',
  });
  children.push(frontend);

  const shutdown = () => {
    for (const child of children) {
      if (!child.killed) child.kill();
    }
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('Ishga tushirishda xatolik:', err);
  process.exit(1);
});
