// Пост-обработка dist/index.html: убираем type="module"/crossorigin,
// чтобы приложение открывалось напрямую по file:// без сервера.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const file = join(process.cwd(), '..', 'editor', 'index.html');
let html = readFileSync(file, 'utf8');
html = html
  .replace(/<script type="module" crossorigin src=/g, '<script defer src=')
  .replace(/<link rel="modulepreload"[^>]*>\s*/g, '');
writeFileSync(file, html);
console.log('editor/index.html patched for file:// protocol');
