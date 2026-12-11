// Draws the three "layers" that lift off the board (schema, API, UI) into canvas textures,
// so they stay crisp and need no image downloads.
import * as THREE from 'three';

const W = 1024;
const H = 640;
const C = {
  bg: 'rgba(13,16,21,0.985)',
  line: 'rgba(255,255,255,0.10)',
  ink: '#e8ecf1',
  muted: '#9aa3b2',
  dim: '#5f6878',
  accent: '#2ee6c5',
  signal: '#8b9cff',
  ice: '#ffd36e',
};
const MONO = '"JetBrains Mono", ui-monospace, monospace';
const SANS = '"Mona Sans", system-ui, sans-serif';

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function frame(ctx: CanvasRenderingContext2D, title: string, tag: string, color: string) {
  ctx.clearRect(0, 0, W, H);
  rr(ctx, 6, 6, W - 12, H - 12, 28);
  ctx.fillStyle = C.bg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.85;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.font = `600 26px ${MONO}`;
  ctx.fillText(tag, 48, 66);
  ctx.fillStyle = C.muted;
  ctx.font = `500 26px ${MONO}`;
  ctx.fillText(title, 48 + ctx.measureText(tag).width + 18, 66);
  ctx.fillStyle = C.line;
  ctx.fillRect(48, 92, W - 96, 2);
}

function schema(ctx: CanvasRenderingContext2D) {
  frame(ctx, 'models/', '01 SCHEMA', C.ice);
  const box = (x: number, y: number, name: string, fields: [string, string][]) => {
    const h = 64 + fields.length * 40;
    rr(ctx, x, y, 400, h, 16);
    ctx.fillStyle = 'rgba(255,211,110,0.06)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,211,110,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.font = `700 30px ${MONO}`;
    ctx.fillText(name, x + 24, y + 44);
    ctx.font = `400 24px ${MONO}`;
    fields.forEach(([k, t], i) => {
      ctx.fillStyle = C.muted;
      ctx.fillText(k, x + 24, y + 92 + i * 40);
      ctx.fillStyle = C.signal;
      ctx.fillText(t, x + 230, y + 92 + i * 40);
    });
    return h;
  };
  box(48, 130, 'User', [['_id', 'ObjectId'], ['email', 'String'], ['role', 'Enum'], ['wallet', 'Ref']]);
  box(576, 130, 'Offer', [['merchant', 'Ref<User>'], ['title', 'String'], ['banner', 'Cloudinary'], ['expires', 'Date']]);
  box(576, 418, 'Payment', [['gateway', "'esewa'"], ['amount', 'Number']]);
  ctx.strokeStyle = C.ice;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(448, 210);
  ctx.lineTo(576, 210);
  ctx.moveTo(448, 290);
  ctx.bezierCurveTo(510, 290, 510, 470, 576, 470);
  ctx.stroke();
  ctx.setLineDash([]);
}

function api(ctx: CanvasRenderingContext2D) {
  frame(ctx, 'routes/index.ts', '02 API', C.signal);
  const rows: [string, string, string, string][] = [
    ['POST', '/api/auth/login', '200', '38ms'],
    ['GET', '/api/offers?city=itahari', '200', '24ms'],
    ['PATCH', '/api/offers/:id', '204', '31ms'],
    ['POST', '/api/payments/esewa', '201', '112ms'],
    ['WS', 'relief:report.created', 'emit', 'live'],
  ];
  const colors: Record<string, string> = { GET: C.accent, POST: C.signal, PATCH: C.ice, WS: '#ff8ad8' };
  rows.forEach(([m, path, code, ms], i) => {
    const y = 140 + i * 92;
    rr(ctx, 48, y, W - 96, 70, 14);
    ctx.fillStyle = 'rgba(139,156,255,0.05)';
    ctx.fill();
    rr(ctx, 66, y + 16, 110, 38, 10);
    ctx.fillStyle = colors[m];
    ctx.globalAlpha = 0.18;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = colors[m];
    ctx.font = `700 24px ${MONO}`;
    ctx.fillText(m, 80, y + 44);
    ctx.fillStyle = C.ink;
    ctx.font = `400 26px ${MONO}`;
    ctx.fillText(path, 200, y + 45);
    ctx.fillStyle = code === 'emit' ? '#ff8ad8' : C.accent;
    ctx.fillText(code, W - 250, y + 45);
    ctx.fillStyle = C.dim;
    ctx.fillText(ms, W - 150, y + 45);
  });
}

function ui(ctx: CanvasRenderingContext2D) {
  frame(ctx, 'OfferCard.tsx', '03 UI', C.accent);
  // Two product cards and a dashboard strip.
  for (let i = 0; i < 2; i++) {
    const x = 48 + i * 300;
    rr(ctx, x, 128, 276, 360, 20);
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fill();
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 2;
    ctx.stroke();
    const g = ctx.createLinearGradient(x, 128, x + 276, 300);
    g.addColorStop(0, i ? 'rgba(139,156,255,0.55)' : 'rgba(46,230,197,0.55)');
    g.addColorStop(1, 'rgba(255,211,110,0.35)');
    rr(ctx, x + 16, 144, 244, 150, 14);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.fillStyle = C.ink;
    ctx.font = `700 28px ${SANS}`;
    ctx.fillText(i ? 'Café 20% off' : 'Gym, 1 month', x + 20, 340);
    ctx.fillStyle = C.muted;
    ctx.font = `400 22px ${SANS}`;
    ctx.fillText('Verified · Itahari', x + 20, 376);
    rr(ctx, x + 20, 410, 236, 56, 28);
    ctx.fillStyle = i ? 'rgba(255,255,255,0.08)' : C.accent;
    ctx.fill();
    ctx.fillStyle = i ? C.ink : '#04110e';
    ctx.font = `700 22px ${SANS}`;
    ctx.fillText('Claim offer', x + 78, 446);
  }
  // Mini chart
  const x0 = 676;
  ctx.fillStyle = C.muted;
  ctx.font = `500 22px ${MONO}`;
  ctx.fillText('claims / day', x0, 150);
  const bars = [0.35, 0.5, 0.42, 0.7, 0.62, 0.88, 0.76];
  bars.forEach((b, i) => {
    rr(ctx, x0 + i * 42, 470 - b * 280, 28, b * 280, 6);
    ctx.fillStyle = i === 5 ? C.accent : 'rgba(46,230,197,0.28)';
    ctx.fill();
  });
  ctx.fillStyle = C.line;
  ctx.fillRect(x0, 478, 296, 2);
  ctx.fillStyle = C.dim;
  ctx.font = `400 20px ${MONO}`;
  ctx.fillText('mon            sun', x0, 520);
  ctx.fillStyle = C.ink;
  ctx.font = `700 26px ${SANS}`;
  ctx.fillText('Merchant dashboard', 48, 560);
}

export function chipLabelTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0b0d10';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 6;
  ctx.strokeRect(40, 40, 432, 432);
  ctx.fillStyle = 'rgba(46,230,197,0.9)';
  ctx.beginPath();
  ctx.arc(90, 90, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9d1dc';
  ctx.font = `800 74px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('PR-01', 256, 250);
  ctx.fillStyle = '#5f6878';
  ctx.font = `500 34px ${MONO}`;
  ctx.fillText('MERN · IoT', 256, 320);
  ctx.fillText('NP 2026', 256, 370);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function panelTextures(): THREE.CanvasTexture[] {
  return [schema, api, ui].map((draw) => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    draw(c.getContext('2d')!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  });
}

export const PANEL_ASPECT = W / H;
