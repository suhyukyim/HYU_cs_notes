import { renderMarkdown, stripFrontMatter, escapeHtml as h } from './md.js';

const app = document.getElementById('app');
const courseNav = document.querySelector('.course-nav');

let manifest = null;

async function loadManifest() {
  // 내 컴퓨터에서는 manifest.local.json(비공개 포함)이 있고, 배포본에는 없다.
  for (const file of ['manifest.local.json', 'manifest.json']) {
    try {
      const res = await fetch(file, { cache: 'no-cache' });
      if (res.ok) return await res.json();
    } catch { /* 다음 후보 */ }
  }
  throw new Error('목록 파일(manifest.json)을 읽지 못했어요. scripts/build-manifest.mjs를 실행했는지 확인하세요.');
}

/* ---------- 데이터 헬퍼 ---------- */

const semesterOf = id => manifest.semesters.find(s => s.id === id);
const courseOf = (sem, slug) => semesterOf(sem)?.courses.find(c => c.slug === slug);

// 흐름(flow)에 적힌 순서대로 노트를 묶는다. 흐름에 없는 노트는 '기타'로.
function partsOf(course) {
  const byId = new Map(course.notes.map(n => [n.id, n]));
  const used = new Set();
  const parts = (course.flow || []).map(p => {
    const notes = p.notes.map(id => byId.get(id)).filter(Boolean);
    notes.forEach(n => used.add(n.id));
    return { ...p, notes };
  }).filter(p => p.notes.length);
  const rest = course.notes.filter(n => !used.has(n.id));
  if (rest.length) parts.push({ title: '기타', question: '', notes: rest, next: '' });
  return parts;
}
const orderedNotes = course => partsOf(course).flatMap(p => p.notes);

const noteHref = (sem, course, note) => `#/${sem}/${course.slug}/${note.id}`;
const courseHref = (sem, course) => `#/${sem}/${course.slug}`;
const colorStyle = course => `style="--c:${h(course.color || '#3457C8')}"`;

/* ---------- 화면 ---------- */

function renderNav(sem, current) {
  const s = semesterOf(sem) || manifest.semesters[0];
  courseNav.innerHTML = s.courses.map(c => `
    <a href="${courseHref(s.id, c)}" ${colorStyle(c)} class="${c.slug === current ? 'is-current' : ''}${c.status !== 'ready' ? ' is-draft' : ''}"
       ${c.slug === current ? 'aria-current="page"' : ''}>${h(c.short)}</a>`).join('');
}

function trackHtml(sem, course) {
  if (course.status !== 'ready' || !course.notes.length) {
    return `<div class="track is-draft" aria-hidden="true"><span class="track-draft">정리 중</span></div>`;
  }
  return `<ol class="track" aria-label="${h(course.title)} 강의 흐름">${partsOf(course).map(p => `
      <li class="seg" style="flex-grow:${p.notes.length};--n:${p.notes.length}">
        <ol class="stops">${p.notes.map(n => `
          <li><a class="stop" href="${noteHref(sem, course, n)}" title="${h(n.label)} ${h(n.title)}"><span class="visually-hidden">${h(n.label)} ${h(n.title)}</span></a></li>`).join('')}
        </ol>
        <span class="seg-name">${h(p.title)}</span>
      </li>`).join('')}
    </ol>`;
}

function viewHome() {
  const sem = manifest.semesters[0];
  renderNav(sem.id, null);
  document.title = '임수혁의 학기 노트';
  const total = sem.courses.reduce((n, c) => n + c.notes.length, 0);
  app.innerHTML = `
    <section class="intro">
      <h1>임수혁</h1>
      <p>한양대학교 컴퓨터소프트웨어학부에서 로보틱스와 자율 시스템을 공부합니다.
         학기마다 들은 과목을 제 말로 다시 정리하고, 강의가 어떤 순서로 이어지는지 보이게 모아 둡니다.</p>
    </section>
    <section class="semester" aria-labelledby="sem-${h(sem.id)}">
      <div class="semester-head">
        <h2 id="sem-${h(sem.id)}">${h(sem.title)}</h2>
        <p>${h(sem.note)} 지금까지 ${total}편.</p>
      </div>
      <div class="lines">
        ${sem.courses.map(c => `
          <article class="line ${c.status !== 'ready' ? 'is-draft' : ''}" ${colorStyle(c)}>
            <div class="line-head">
              <h3><a href="${courseHref(sem.id, c)}">${h(c.title)}</a></h3>
              <span class="line-count">${c.status === 'ready' ? `정리 ${c.notes.length}편` : '정리 중'}</span>
            </div>
            <p class="line-summary">${h(c.summary)}</p>
            ${trackHtml(sem.id, c)}
          </article>`).join('')}
      </div>
    </section>`;
}

function viewCourse(semId, slug) {
  const course = courseOf(semId, slug);
  if (!course) return viewNotFound();
  const sem = semesterOf(semId);
  renderNav(semId, slug);
  document.title = `${course.title} | 임수혁의 학기 노트`;

  const head = `
    <header class="course-head">
      <a class="crumb" href="#/">${h(sem.title)}</a>
      <h1>${h(course.title)}</h1>
      <p class="lede">${h(course.summary)}</p>
    </header>`;

  if (course.status !== 'ready' || !course.notes.length) {
    app.innerHTML = `<div class="course" ${colorStyle(course)}>${head}
      <p class="empty">아직 노트를 옮기는 중인 과목이에요. 정리가 끝나는 대로 강의 흐름과 함께 올라옵니다.</p></div>`;
    return;
  }

  const parts = partsOf(course);
  app.innerHTML = `
    <div class="course" ${colorStyle(course)}>
      ${head}
      <ol class="route">
        ${parts.map((p, i) => `
          <li class="part">
            <div class="part-head">
              <h2><span class="part-no">${i + 1}</span>${h(p.title)}</h2>
              ${p.question ? `<p class="part-q">${h(p.question)}</p>` : ''}
            </div>
            <ol class="stations">
              ${p.notes.map(n => `
                <li>
                  <a class="station" href="${noteHref(semId, course, n)}">
                    <span class="st-label">${h(n.label)}</span>
                    <span class="st-title">${h(n.title)}</span>
                    <span class="st-sum">${h(n.summary)}</span>
                  </a>
                </li>`).join('')}
            </ol>
            ${p.next ? `<p class="transfer ${i === parts.length - 1 ? 'is-end' : ''}">${h(p.next)}</p>` : ''}
          </li>`).join('')}
      </ol>
    </div>`;
}

async function viewNote(semId, slug, noteId) {
  const course = courseOf(semId, slug);
  const note = course?.notes.find(n => n.id === noteId);
  if (!note) return viewNotFound();
  renderNav(semId, slug);
  document.title = `${note.title} | ${course.title}`;

  const parts = partsOf(course);
  const part = parts.find(p => p.notes.includes(note));
  const seq = orderedNotes(course);
  const idx = seq.indexOf(note);
  const prev = seq[idx - 1];
  const next = seq[idx + 1];

  app.innerHTML = `
    <div class="note-layout" ${colorStyle(course)}>
      <nav class="note-route" aria-label="${h(course.title)} 노트 목록">
        <a class="note-route-course" href="${courseHref(semId, course)}">${h(course.title)}</a>
        ${parts.map(p => `
          <div class="mini-part">
            <span class="mini-part-name">${h(p.title)}</span>
            <ol>${p.notes.map(n => `
              <li><a href="${noteHref(semId, course, n)}" class="${n === note ? 'is-here' : ''}" ${n === note ? 'aria-current="page"' : ''}>
                <span class="mini-label">${h(n.label)}</span> ${h(n.title)}</a></li>`).join('')}
            </ol>
          </div>`).join('')}
      </nav>
      <article class="note">
        <header class="note-head">
          <p class="crumb"><a href="${courseHref(semId, course)}">${h(course.title)}</a>${part ? ` <span aria-hidden="true">/</span> ${h(part.title)}` : ''}</p>
          <h1>${h(note.title)}</h1>
          <p class="note-meta"><span class="note-label">${h(note.label)}</span>${note.tags.map(t => `<span class="tag">${h(t)}</span>`).join('')}</p>
        </header>
        <div class="prose" id="prose"><p class="loading">노트를 불러오는 중…</p></div>
        <nav class="pager" aria-label="이전 다음 노트">
          ${prev ? `<a class="pager-prev" href="${noteHref(semId, course, prev)}"><span>이전</span>${h(prev.label)} ${h(prev.title)}</a>` : '<span></span>'}
          ${next ? `<a class="pager-next" href="${noteHref(semId, course, next)}"><span>다음</span>${h(next.label)} ${h(next.title)}</a>` : ''}
        </nav>
      </article>
      <aside class="toc" aria-label="이 노트의 차례"></aside>
    </div>`;

  const prose = document.getElementById('prose');
  try {
    const res = await fetch(note.path, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`${note.path}을(를) 찾지 못했어요 (${res.status}).`);
    const text = stripFrontMatter(await res.text());
    prose.innerHTML = renderMarkdown(text, { assetBase: note.assetBase, showPrivateAssets: manifest.local });
  } catch (err) {
    prose.innerHTML = `<p class="error">${h(err.message)}</p>`;
    return;
  }

  prose.querySelectorAll('table').forEach(t => {
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    t.replaceWith(wrap);
    wrap.appendChild(t);
  });
  prose.querySelectorAll('img').forEach(img => img.addEventListener('error', () => {
    const span = document.createElement('span');
    span.className = 'private-asset';
    span.textContent = `그림을 불러오지 못했어요: ${img.getAttribute('src')}`;
    img.replaceWith(span);
  }));

  // "조교가 짚은 것", "헷갈렸던 것" 섹션은 상자로 묶는다
  const CALLOUTS = [['조교', 'callout-ta'], ['교수님', 'callout-ta'], ['헷갈렸던', 'callout-confuse']];
  [...prose.querySelectorAll(':scope > h2')].forEach(h2 => {
    const kind = CALLOUTS.find(([word]) => h2.textContent.trim().startsWith(word));
    if (!kind) return;
    const box = document.createElement('section');
    box.className = `callout ${kind[1]}`;
    h2.before(box);
    let el = h2;
    while (el && !(el !== h2 && el.tagName === 'H2')) {
      const next = el.nextElementSibling;
      box.appendChild(el);
      el = next;
    }
  });

  const heads = [...prose.querySelectorAll('h2, h3')];
  heads.forEach((el, i) => { el.id = `s-${i + 1}`; });
  const toc = app.querySelector('.toc');
  if (heads.length >= 2) {
    toc.innerHTML = `<p class="toc-title">차례</p><ol>${heads.map(el =>
      `<li class="toc-${el.tagName.toLowerCase()}"><a href="#${location.hash.slice(1)}" data-target="${el.id}">${h(el.textContent.trim())}</a></li>`).join('')}</ol>`;
    toc.addEventListener('click', e => {
      const a = e.target.closest('a[data-target]');
      if (!a) return;
      e.preventDefault();
      const target = document.getElementById(a.dataset.target);
      target.setAttribute('tabindex', '-1');
      target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      target.focus({ preventScroll: true });
    });
  }
}

function viewNotFound() {
  renderNav(manifest.semesters[0].id, null);
  document.title = '찾을 수 없는 페이지 | 임수혁의 학기 노트';
  app.innerHTML = `<section class="notfound"><h1>없는 페이지예요</h1>
    <p>주소가 바뀌었거나 아직 공개하지 않은 노트일 수 있어요.</p><p><a href="#/">처음 화면으로 가기</a></p></section>`;
}

/* ---------- 라우터 ---------- */

let firstRender = true;
async function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  if (parts.length === 0) viewHome();
  else if (parts.length === 2) viewCourse(parts[0], parts[1]);
  else if (parts.length === 3) await viewNote(parts[0], parts[1], parts[2]);
  else viewNotFound();
  window.scrollTo(0, 0);
  if (!firstRender) app.focus({ preventScroll: true });
  firstRender = false;
}

(async () => {
  try {
    manifest = await loadManifest();
  } catch (err) {
    app.innerHTML = `<p class="error">${h(err.message)}</p>`;
    return;
  }
  window.addEventListener('hashchange', route);
  route();
})();
