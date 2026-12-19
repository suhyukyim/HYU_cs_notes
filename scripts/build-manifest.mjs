// node scripts/build-manifest.mjs
// content/ 와 private/ 를 훑어서 목록 파일 두 개를 만든다.
//   manifest.json        공개분만 (git에 올라감)
//   manifest.local.json  공개 + 비공개 (.gitignore, 내 컴퓨터에서만)
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const warnings = [];

function parseFrontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: text };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    let [, key, value] = kv;
    value = value.trim();
    if (value.startsWith('[') && value.endsWith(']')) {
      value = value.slice(1, -1).split(',').map(s => s.trim()).filter(Boolean);
    } else if (/^-?\d+(\.\d+)?$/.test(value)) {
      value = Number(value);
    } else {
      value = value.replace(/^["']|["']$/g, '');
    }
    data[key] = value;
  }
  return { data, body: text.slice(m[0].length) };
}

function plainText(md) {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/[#*_`>|$\\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const dirs = p => (existsSync(p) ? readdirSync(p).filter(n => statSync(join(p, n)).isDirectory()) : []);
const mdFiles = p => (existsSync(p) ? readdirSync(p).filter(n => n.endsWith('.md')) : []);

function readNotes(base, sem, course, area) {
  const dir = join(ROOT, base, sem, course, 'notes');
  return mdFiles(dir).map(file => {
    const { data, body } = parseFrontMatter(readFileSync(join(dir, file), 'utf8'));
    const id = file.replace(/\.md$/, '');
    const visibility = area === 'private' ? 'private' : (data.visibility || 'private');
    if (area === 'content' && visibility !== 'public') {
      warnings.push(`content/${sem}/${course}/notes/${file}: visibility가 public이 아님 → private/ 로 옮기세요 (공개 저장소에 그대로 올라갑니다)`);
    }
    return {
      id,
      title: data.title || id,
      label: data.label || id,
      type: data.type || '정리본',
      order: data.order ?? 999,
      tags: data.tags || [],
      summary: data.summary || '',
      visibility,
      path: `${base}/${sem}/${course}/notes/${file}`,
      assetBase: `private/${sem}/${course}/notes/`,
      text: plainText(body).slice(0, 4000),
    };
  });
}

function build(includePrivate) {
  const semesters = dirs(join(ROOT, 'content')).sort().reverse().map(sem => {
    const semMeta = JSON.parse(readFileSync(join(ROOT, 'content', sem, 'semester.json'), 'utf8'));
    const courses = dirs(join(ROOT, 'content', sem)).map(course => {
      const metaPath = join(ROOT, 'content', sem, course, 'course.json');
      if (!existsSync(metaPath)) return null;
      const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
      let notes = readNotes('content', sem, course, 'content').filter(n => n.visibility === 'public');
      if (includePrivate) notes = notes.concat(readNotes('private', sem, course, 'private'));
      notes.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
      return { ...meta, notes };
    }).filter(Boolean).sort((a, b) => a.order - b.order);
    return { ...semMeta, courses };
  });
  return { local: includePrivate, semesters };
}

writeFileSync(join(ROOT, 'manifest.json'), JSON.stringify(build(false)) + '\n');
writeFileSync(join(ROOT, 'manifest.local.json'), JSON.stringify(build(true)) + '\n');

const count = m => m.semesters.flatMap(s => s.courses).reduce((n, c) => n + c.notes.length, 0);
console.log(`manifest.json        공개 노트 ${count(build(false))}개`);
console.log(`manifest.local.json  전체 노트 ${count(build(true))}개`);
for (const w of new Set(warnings)) console.warn('경고:', w);
