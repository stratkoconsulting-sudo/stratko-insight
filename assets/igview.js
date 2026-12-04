{
const body = document.getElementById('body');
const esc = v => String(v).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const id = new URLSearchParams(location.search).get('id') || '';
const none = () => { body.innerHTML = '<p>인포그래픽을 찾을 수 없습니다.</p>'; };
if (!/^bi-ix-[a-z0-9-]+$/.test(id)) none();
else fetch('../data/bi-infographics.json', {cache: 'no-cache'}).then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => {
  const x = (d.items || []).find(r => r.id === id); if (!x || !x.chart) throw 0;
  const c = x.chart;
  body.innerHTML = `<h1>${esc(x.title)}</h1><p class="igsrc">${esc(x.category)}${x.date ? ' · ' + esc(x.date) : ''}</p><div class="igbig">${window.igSvg(Object.assign({title: x.title}, c), true)}</div><p class="igsrc">${esc(c.sub)}${c.unit ? ' · 단위 ' + esc(c.unit) : ''}</p><p class="igsrc">출처: ${esc(c.src)}</p>`;
  document.title = x.title + ' · GLOBAL INSIGHT';
}).catch(none);
}
