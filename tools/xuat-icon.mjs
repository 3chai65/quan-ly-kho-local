/* Xuất icon app từ MỘT nguồn (path khối lập phương trong favicon.svg): nền navy đặc, hình trắng cách mép ~10%, không bo góc (hệ điều hành tự bo).
   Cần Microsoft Edge (headless) để vẽ. Dùng: node tools/xuat-icon.mjs [thư mục ra Tauri icons-src]. Ra: src/icons/icon-{192,512}.png, icon-maskable-*, apple-touch-icon.png (180), icon-1024.png, favicon.svg. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(import.meta.dirname, '..'), OUT = path.join(ROOT, 'src', 'icons');
const BG = '#142844';
const D = fs.readFileSync(path.join(OUT, 'favicon.svg'), 'utf8').match(/<path fill="#fff" d="([^"]+)"/)[1];
const svg = (scale, round) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><rect width="1024" height="1024"${round ? ' rx="228"' : ''} fill="${BG}"/><g transform="translate(512 512) scale(${scale}) translate(-511.4 -512.4)"><path fill="#fff" d="${D}"/></g></svg>`;
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
if (!EDGE) throw new Error('không thấy Edge');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'icon-'));
function png(scale, size, out) {
  const html = path.join(tmp, 'i.html'), shot = path.join(tmp, 'o.png');
  fs.writeFileSync(html, `<!doctype html><meta charset=utf-8><style>html,body{margin:0;background:${BG}}svg{display:block;width:${size}px;height:${size}px}</style>${svg(scale, false).replace('width="1024" height="1024"', '')}`);
  execFileSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--window-size=${size},${size}`, `--screenshot=${shot}`, pathToFileURL(html).href], { stdio: 'ignore' });
  fs.copyFileSync(shot, out);
}
const S = 0.9, SM = 0.76; /* S: hình ≈ 73×79% khung; SM: bản maskable (vùng an toàn 80%) */
for (const [f, sc, sz] of [['icon-1024.png', S, 1024], ['icon-512.png', S, 512], ['icon-192.png', S, 192], ['apple-touch-icon.png', S, 180], ['icon-maskable-512.png', SM, 512], ['icon-maskable-192.png', SM, 192]]) png(sc, sz, path.join(OUT, f));
fs.writeFileSync(path.join(OUT, 'favicon.svg'), svg(0.6, true).replace(/ width="1024" height="1024"/, ''));
if (process.argv[2]) fs.copyFileSync(path.join(OUT, 'icon-1024.png'), path.join(process.argv[2], 'icon-1024.png'));
fs.rmSync(tmp, { recursive: true, force: true });
