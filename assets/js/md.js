// 마크다운 → HTML. 수식(KaTeX), 코드 하이라이트, 이미지 경로 처리.
import { Marked } from '../vendor/marked.esm.js';
import katex from '../vendor/katex/katex.mjs';
import hljs from '../vendor/hljs/core.min.js';
import sql from '../vendor/hljs/languages/sql.min.js';
import c from '../vendor/hljs/languages/c.min.js';
import cpp from '../vendor/hljs/languages/cpp.min.js';
import python from '../vendor/hljs/languages/python.min.js';
import bash from '../vendor/hljs/languages/bash.min.js';
import plaintext from '../vendor/hljs/languages/plaintext.min.js';

hljs.registerLanguage('sql', sql);
hljs.registerLanguage('c', c);
hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('python', python);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('plaintext', plaintext);

export const escapeHtml = s => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const tex = (src, displayMode) => katex.renderToString(src, { displayMode, throwOnError: false, output: 'html' });

const blockMath = {
  name: 'blockMath', level: 'block',
  start(src) { const i = src.indexOf('$$'); return i < 0 ? undefined : i; },
  tokenizer(src) {
    const m = /^\$\$\s*([\s\S]+?)\s*\$\$[^\S\n]*(?:\n|$)/.exec(src);
    if (m) return { type: 'blockMath', raw: m[0], text: m[1] };
  },
  renderer(t) { return `<div class="math-block">${tex(t.text, true)}</div>`; },
};

const inlineMath = {
  name: 'inlineMath', level: 'inline',
  start(src) { const i = src.indexOf('$'); return i < 0 ? undefined : i; },
  tokenizer(src) {
    const m = /^\$(?!\$)((?:\\.|[^\\\n$])+?)\$(?!\d)/.exec(src);
    if (m) return { type: 'inlineMath', raw: m[0], text: m[1].trim() };
  },
  renderer(t) { return tex(t.text, false); },
};

// 한국어에서 흔한 **강조(괄호)**를, **"인용"**이다 처럼 닫는 ** 앞이 문장부호이고 뒤에 바로 글자가 오면
// CommonMark 규칙상 굵게가 안 닫힌다. 그 경우만 따로 잡아서 굵게 처리한다.
const strongFix = {
  name: 'strongFix', level: 'inline',
  start(src) { const i = src.indexOf('**'); return i < 0 ? undefined : i; },
  tokenizer(src) {
    const m = /^\*\*(?!\s)([^*\n]*?[)\]"'.,:;?!~`’”])\*\*(?=[가-힣A-Za-z0-9])/.exec(src);
    if (m) return { type: 'strongFix', raw: m[0], text: m[1], tokens: this.lexer.inlineTokens(m[1]) };
  },
  renderer(t) { return `<strong>${this.parser.parseInline(t.tokens)}</strong>`; },
};

const isRelative =href => href && !/^([a-z]+:|\/|#)/i.test(href);

// opts: { assetBase, showPrivateAssets }
export function renderMarkdown(source, opts = {}) {
  const md = new Marked({ gfm: true, breaks: false });
  md.use({ extensions: [blockMath, inlineMath, strongFix] });
  md.use({
    renderer: {
      // 노트 안의 <쿼리> 같은 꺾쇠는 태그가 아니라 글자로 보여준다
      html({ text }) { return escapeHtml(text); },
      code({ text, lang }) {
        const language = (lang || '').trim().toLowerCase().split(/\s+/)[0];
        const known = language && hljs.getLanguage(language);
        const body = known ? hljs.highlight(text, { language }).value : escapeHtml(text);
        const label = language ? `<span class="code-lang">${escapeHtml(language.toUpperCase())}</span>` : '';
        return `<figure class="code">${label}<pre><code class="hljs">${body}</code></pre></figure>`;
      },
      image({ href, title, text }) {
        if (isRelative(href)) {
          if (!opts.showPrivateAssets) {
            return '<span class="private-asset" role="note">강의 슬라이드 캡처가 있던 자리예요. 공개본에는 싣지 않았어요.</span>';
          }
          href = (opts.assetBase || '') + href;
        }
        const t = title ? ` title="${escapeHtml(title)}"` : '';
        return `<img src="${escapeHtml(href)}" alt="${escapeHtml(text || '')}"${t} loading="lazy">`;
      },
    },
  });
  return md.parse(source);
}

export function stripFrontMatter(text) {
  return text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
}
