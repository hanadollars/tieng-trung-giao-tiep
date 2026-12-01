// Xuất mọi văn bản cần tạo giọng đọc ra JSON (stdout).
// Dùng bởi tools/gen_audio.py:  node tools/export_texts.js
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const core = require(path.join(ROOT, 'js', 'core.js'));
const appSrc = fs.readFileSync(path.join(ROOT, 'js', 'app.js'), 'utf8');

const grab = (re, name) => {
  const m = re.exec(appSrc);
  if (!m) throw new Error('Không tìm thấy ' + name + ' trong app.js');
  return Function('"use strict";return (' + m[1] + ')')();
};

const zh = new Set();          // giọng mặc định (Xiaoxiao)
const add = s => { s = String(s || '').trim(); if (/[一-鿿]/.test(s)) zh.add(s); };

core.ALL.forEach(s => add(s.hz));
core.ALLW.forEach(w => add(w.hz));
Object.keys(core.CHARMAP).forEach(add);

// Hội thoại: mỗi câu theo giọng của vai
const roles = { child: new Set(), man: new Set() };
const ROLE_OF = e => {
  if (/👦|👧|🧒/.test(e)) return 'child';
  if (/👨|🤵|👮|🧑‍🌾|🧑‍⚕️/.test(e)) return 'man';
  return 'woman';
};
const dialogRoles = {};
core.DIALOGS.forEach(d => {
  dialogRoles[d.id] = {};
  for (const k in d.sp) dialogRoles[d.id][k] = ROLE_OF(d.sp[k][1]);
  d.lines.forEach(l => {
    add(l.hz);
    const r = dialogRoles[d.id][l.sp];
    if (r !== 'woman') roles[r].add(l.hz.trim());
  });
});

// Câu khen tiếng Trung
grab(/const PRAISE=(\[[\s\S]*?\]);/, 'PRAISE').forEach(p => add(p[0]));
// Câu chào, thử giọng
['你好！欢迎回来！', '你好！我们一起学中文吧！'].forEach(add);
// Màn hình Phiên âm: thanh điệu + ví dụ thanh mẫu / vận mẫu
const tones = /const tones=(\[\[[\s\S]*?\]\]);/.exec(appSrc);
if (tones) Function('return ' + tones[1])().forEach(t => add(t[0]));
for (const m of appSrc.matchAll(/W2\('([^']+)'\)/g)) m[1].split('|').forEach(x => add(x.split(' ')[1]));
// Toán: "X加Y等于几？" và đáp án "X加Y等于Z"
const NZ = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
NZ.forEach(add);
for (let a = 1; a <= 9; a++) for (let b = 1; b <= 10 - a; b++) { add(`${NZ[a]}加${NZ[b]}等于几？`); add(`${NZ[a]}加${NZ[b]}等于${NZ[a + b]}`); }
for (let a = 2; a <= 10; a++) for (let b = 1; b <= a - 1; b++) { add(`${NZ[a]}减${NZ[b]}等于几？`); add(`${NZ[a]}减${NZ[b]}等于${NZ[a - b]}`); }

// Câu khen tiếng Việt
const vi = grab(/const VIP=(\{[\s\S]*?\});/, 'VIP');

process.stdout.write(JSON.stringify({
  zh: [...zh],
  child: [...roles.child],
  man: [...roles.man],
  vi: [...new Set(Object.values(vi).flat())],
}));
