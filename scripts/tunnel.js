'use strict';

const { spawn, exec } = require('child_process');

const PORT = 8443;

console.log('\n☁️  Đang kết nối Cloudflare Tunnel...');
console.log('   (Tạo đường truyền bảo mật quốc tế, không cần tài khoản)\n');

const cfProc = spawn('cloudflared', ['tunnel', '--url', `http://localhost:${PORT}`], {
  stdio: ['ignore', 'pipe', 'pipe'],
});

let serverProc = null;
let tunnelFound = false;

function onTunnelUrl(tunnelUrl) {
  if (tunnelFound) return;
  tunnelFound = true;

  console.log('═'.repeat(64));
  console.log('  🎮  OPENV CLOUDFLARE TUNNEL ĐÃ SẴN SÀNG!');
  console.log(`  🌐  Link công khai:     ${tunnelUrl}`);
  console.log(`  📱  Link tay cầm:       ${tunnelUrl}/controller`);
  console.log('  🔒  Chứng chỉ SSL:     100% Tin cậy - KHÔNG BAO GIỜ bị "Advanced"!');
  console.log('  📶  Mạng hỗ trợ:        Wi-Fi, 4G, 5G - bất kỳ điện thoại nào cũng vào được');
  console.log('═'.repeat(64) + '\n');

  // Khởi động server Node.js với PUBLIC_URL
  serverProc = spawn('node', ['server.js'], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      HTTP: '1',
      PORT: String(PORT),
      PUBLIC_URL: tunnelUrl,
      NO_OPEN: '1',
    },
    stdio: 'inherit',
  });

  // Tự động mở Chrome trên Mac
  if (process.platform === 'darwin') {
    exec('open -na "Google Chrome" --args'
      + ' --user-data-dir="$HOME/.openv-chrome" --no-first-run --no-default-browser-check'
      + ` --autoplay-policy=no-user-gesture-required --new-window http://localhost:${PORT}/`);
    console.log('  📺 Đã mở màn hình OpenV trên Google Chrome!\n');
  }
}

function handleData(d) {
  const text = d.toString();
  const match = text.match(/https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com/);
  if (match) {
    onTunnelUrl(match[0]);
  }
}

cfProc.stdout.on('data', handleData);
cfProc.stderr.on('data', handleData);

cfProc.on('error', (err) => {
  console.error('❌ Không thể khởi động cloudflared:', err.message);
});

function cleanup() {
  console.log('\n🛑 Đang dừng Tunnel và Server...');
  if (cfProc) try { cfProc.kill(); } catch {}
  if (serverProc) try { serverProc.kill(); } catch {}
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
