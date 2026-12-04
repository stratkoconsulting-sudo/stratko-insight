{
const $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const fmt = n => n.toLocaleString('ko-KR');
const sign = r => (r > 0 ? '+' : '') + r.toFixed(1) + '%';

let C = [], K = [], R = [], sel = 'kr', cf = '', kf = '', sec = '전체', tot = 1, rcat = '전체', rlim = 12;
const pc = c => Math.round(c.gdp * 1e6 / c.pop);

function drawHero(year) {
  if (!$('bars')) { if ($('strips')) $('strips').innerHTML = C.length ? [[C.length + '개국', 'Country 수록 국가'], [K.length + '개사', 'Company 수록 기업'], [R.length + '건', '공개 리포트']].map(s => `<div class="strip"><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div>`).join('') : ''; return; }
  const max = Math.max(...C.map(c => c.gdp));
  $('gdpYear').textContent = year + '년 · 조 달러';
  $('bars').innerHTML = C.map(c => `<div class="bar${c.id === 'kr' ? ' hl' : ''}"><span>${esc(c.name)}</span><span class="t"><i style="width:${(c.gdp / max * 100).toFixed(1)}%"></i></span><span class="v">${c.gdp.toFixed(2)}</span></div>`).join('');
  const kr = C.find(c => c.id === 'kr');
  const strips = [[C.length + '개국', 'Country 수록 국가'], [K.length + '개사', 'Company 수록 기업']];
  if (kr) strips.push([(kr.gdp / tot * 100).toFixed(1) + '%', C.length + '개국 GDP 중 한국 비중']);
  $('strips').innerHTML = strips.map(s => `<div class="strip"><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div>`).join('');
}

function drawC() {
  const list = C.filter(c => !cf || c.name.includes(cf));
  $('ctab').innerHTML = list.length ? list.map(c => `<tr tabindex="0" data-k="${esc(c.id)}" aria-selected="${c.id === sel}"><td>${esc(c.name)}</td><td class="n">${c.gdp.toFixed(2)}</td><td class="n${c.growth < 0 ? ' neg' : ''}">${sign(c.growth)}</td><td class="n hide-s">${fmt(c.pop)}</td><td class="n">${fmt(pc(c))}</td></tr>`).join('') : '<tr><td colspan="5">검색 결과가 없습니다.</td></tr>';
  const c = C.find(x => x.id === sel) || C[0];
  if (!c) return;
  $('cdet').innerHTML = `<h3>${esc(c.name)}</h3><div class="big">$${c.gdp.toFixed(2)}조</div><span class="src">명목 GDP</span><dl><dt>실질성장률</dt><dd class="${c.growth < 0 ? 'neg' : ''}">${sign(c.growth)}</dd><dt>인구</dt><dd>${fmt(c.pop)}백만 명</dd><dt>1인당 GDP</dt><dd>$${fmt(pc(c))}</dd><dt>${C.length}개국 내 비중</dt><dd>${(c.gdp / tot * 100).toFixed(1)}%</dd><dt>주력 산업</dt><dd style="white-space:normal">${esc(c.industries)}</dd></dl><p>${esc(c.note)}</p>`;
}

function drawK() {
  const S = ['전체', ...new Set(K.map(k => k.sector))];
  $('chips').innerHTML = S.map(s => `<button class="chip" type="button" aria-pressed="${s === sec}" data-s="${esc(s)}">${esc(s)}</button>`).join('');
  const list = K.filter(k => (sec === '전체' || k.sector === sec) && (!kf || k.name.toLowerCase().includes(kf)));
  $('cos').innerHTML = list.length ? list.map(k => `<article class="card"><h3>${esc(k.name)}</h3><span class="meta">${esc(k.country)} · ${esc(k.sector)}</span><span class="rev">${esc(k.revenue)}</span><span class="rl">매출 · ${esc(k.fy)}</span></article>`).join('') : '<div class="empty">조건에 맞는 기업이 없습니다.</div>';
}

/* 리포트: data/reports.json(직접 쓴 리포트) + data/bi-reports.json(Business Intelligence 내보내기 — 기업 분석·뉴스 분석) */
const rGroup = r => /뉴스/.test(r.category) ? '뉴스 분석' : /Company 분석/.test(r.category) ? '기업 분석' : '리포트';
function drawR() {
  const G = ['전체', ...['리포트', '기업 분석', '뉴스 분석'].filter(g => R.some(r => rGroup(r) === g))];
  $('rchips').innerHTML = G.length > 2 ? G.map(g => `<button class="chip" type="button" aria-pressed="${g === rcat}" data-rc="${esc(g)}">${esc(g)} <small>${g === '전체' ? R.length : R.filter(r => rGroup(r) === g).length}</small></button>`).join('') : '';
  const list = R.filter(r => rcat === '전체' || rGroup(r) === rcat);
  $('rmore').hidden = list.length <= rlim;
  $('rmore').textContent = `더 보기 (${list.length - rlim}개 남음)`;
  $('reps').innerHTML = list.slice(0, rlim).map(r => {
    const pub = r.status === 'published';
    const inner = `<span class="meta">${esc(r.category)}${pub && r.date ? ' · ' + esc(r.date) : ''}</span><h3>${esc(r.title)}</h3><p>${esc(r.summary)}</p><span class="pill">${pub ? '무료 공개 · 읽기' : '발행 예정 · 무료'}</span>`;
    return pub ? `<a class="card" href="reports/view.html?id=${encodeURIComponent(r.id)}">${inner}</a>` : `<article class="card">${inner}</article>`;
  }).join('');
}

/* Infographic: data/bi-infographics.json (Business Intelligence '사이트 게시' 표시 그래프) — 막대 위 값 표시, 격자선 없음 */
let IG = [];
function drawI() {
  const el = $('igs'); if (!el) return;
  el.innerHTML = IG.length ? IG.map(x => `<a class="card ig" href="reports/infographic.html?id=${encodeURIComponent(x.id)}"><span class="meta">${esc(x.category)}${x.date ? ' · ' + esc(x.date) : ''}</span><h3>${esc(x.title)}</h3><div class="igc">${window.igSvg(Object.assign({title: x.title}, x.chart), false)}</div><span class="rl">${esc(x.chart.sub)} · 출처 ${esc(x.chart.src)}</span></a>`).join('') : '<div class="empty">인포그래픽을 준비 중입니다.</div>';
}

function pick(e) { const r = e.target.closest('tr[data-k]'); if (!r) return; sel = r.dataset.k; drawC(); }
$('ctab').addEventListener('click', pick);
$('ctab').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
$('chips').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; sec = b.dataset.s; drawK(); });
$('rchips').addEventListener('click', e => { const b = e.target.closest('[data-rc]'); if (!b) return; rcat = b.dataset.rc; rlim = 12; drawR(); });
$('rmore').addEventListener('click', () => { rlim += 12; drawR(); });
$('q').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('qi').value.trim();
  cf = v; kf = v.toLowerCase(); sec = '전체';
  const hitC = C.find(c => v && c.name.includes(v));
  if (hitC) sel = hitC.id;
  drawC(); drawK();
  const hitK = K.some(k => v && k.name.toLowerCase().includes(kf));
  $(hitC || !hitK ? 'country' : 'company').scrollIntoView({behavior: 'smooth'});
});
$('nf').addEventListener('submit', e => { e.preventDefault(); $('nm').textContent = '뉴스레터는 준비 중입니다. 지금 입력하신 주소는 저장되지 않았습니다.'; });

const get = p => fetch(p, {cache: 'no-cache'}).then(r => { if (!r.ok) throw new Error(p); return r.json(); });
const getOpt = p => get(p).catch(() => null);
Promise.all([get('data/countries.json'), get('data/companies.json'), get('data/reports.json'), getOpt('data/bi-reports.json'), getOpt('data/bi-infographics.json')]).then(([cd, kd, rd, bi, ig]) => {
  C = cd.countries; K = kd.companies;
  const pub = rd.reports.filter(r => r.status === 'published'), plan = rd.reports.filter(r => r.status !== 'published');
  const B = bi && Array.isArray(bi.reports) ? bi.reports.filter(r => r && /^bi-[a-z0-9-]+$/.test(r.id)).map(({md, ...r}) => r) : [];
  R = [...pub, ...B].sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))).concat(plan);
  IG = ig && Array.isArray(ig.items) ? ig.items.filter(x => x && /^bi-ix-[a-z0-9-]+$/.test(x.id) && x.chart && Array.isArray(x.chart.lab) && Array.isArray(x.chart.ser) && x.chart.lab.length > 0 && x.chart.lab.length <= 60) : [];
  tot = C.reduce((a, c) => a + c.gdp, 0);
  $('cnote').textContent = `${cd.year}년 기준${cd.status === 'prototype' ? ' 근사치(검증 중)' : ''} · 최종 갱신 ${cd.updated}`;
  drawHero(cd.year); drawC(); drawK(); drawR(); drawI();
  /* 자료가 비어 있을 때 안내 */
  if (!C.length) { if ($('bars')) $('bars').innerHTML = ''; $('strips').innerHTML = ''; $('ctab').innerHTML = '<tr><td colspan="5">자료를 준비 중입니다.</td></tr>'; $('cdet').innerHTML = ''; $('cnote').textContent = ''; }
  if (!K.length) $('cos').innerHTML = '<div class="empty">자료를 준비 중입니다.</div>';
  if (!R.length) $('reps').innerHTML = '<div class="empty">리포트를 준비 중입니다.</div>';
}).catch(() => {
  $('ctab').innerHTML = '<tr><td colspan="5">데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</td></tr>';
});
}
