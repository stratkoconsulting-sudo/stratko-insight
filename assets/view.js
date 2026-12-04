{
const body = document.getElementById('body');
const id = new URLSearchParams(location.search).get('id') || '';
if (!/^[a-z0-9-]+$/.test(id)) {
  body.innerHTML = '<p>리포트를 찾을 수 없습니다.</p>';
} else {
  /* bi- 로 시작하는 리포트는 Business Intelligence 내보내기 파일(data/bi-reports.json)에서 읽음 */
  const load = id.startsWith('bi-')
    ? fetch('../data/bi-reports.json', {cache: 'no-cache'}).then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => { const x = (d.reports || []).find(r => r.id === id); if (!x || !x.md) throw 0; return x.md; })
    : fetch(id + '.md', {cache: 'no-cache'}).then(r => { if (!r.ok) throw 0; return r.text(); });
  load.then(md => {
    /* 보안: 스크립트·이미지·폼·외부 삽입 금지, 링크는 https·mailto·사이트 내부만 */
    body.innerHTML = DOMPurify.sanitize(marked.parse(md), {FORBID_TAGS: ['img', 'svg', 'math', 'style', 'form', 'input', 'button', 'iframe', 'object', 'embed', 'video', 'audio', 'source'], FORBID_ATTR: ['style', 'srcset'], ALLOWED_URI_REGEXP: /^(?:https:|mailto:|#|\.{0,2}\/|[a-z0-9-]+\.html)/i});
    body.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
    const h = body.querySelector('h1');
    if (h) document.title = h.textContent + ' · GLOBAL INSIGHT';
  }).catch(() => { body.innerHTML = '<p>리포트를 찾을 수 없습니다.</p>'; });
}
}
