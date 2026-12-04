/* Infographic 막대그래프 (2026-12-04): 막대 위 값 표시, 격자선·세로축 없음, 0 기준 */
(() => {
const esc = v => String(v).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
window.igSvg = function igSvg(c, big) {
  const d = ((c.ser[0] || {d: []}).d || []).map(v => v == null || !isFinite(Number(v)) ? null : Number(v)), n = d.length, w = big ? 640 : 300, h = big ? 340 : 150, pt = big ? 44 : 24, pb = big ? 40 : 22, px = 12;
  const vv = d.filter(v => v != null), mx = Math.max(0, ...vv) || 1, mn = Math.min(0, ...vv), rg = (mx - mn) || 1, H = h - pt - pb, Y = v => pt + H * (mx - v) / rg, slot = (w - px * 2) / n, bw = Math.min(big ? 56 : 28, slot * 0.6), fs = big ? (n > 8 ? 16 : 22) : (n > 6 ? 9 : 12), ls = big ? (n > 8 ? 15 : 18) : 10;
  const dec = Math.min(2, Math.max(0, ...vv.map(v => (String(v).split('.')[1] || '').length))), dp = c.dp != null ? c.dp : dec, igNum = v => v == null ? '–' : Number(v).toLocaleString('ko-KR', {minimumFractionDigits: dp, maximumFractionDigits: dp});
  let s = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(c.title || '')}">`;
  s += `<line x1="${px}" x2="${w - px}" y1="${Y(0)}" y2="${Y(0)}" stroke="rgba(255,255,255,.35)"/>`;
  d.forEach((v, i) => { const x = px + slot * i + (slot - bw) / 2, cx = x + bw / 2;
    if (v != null) { const y0 = Y(Math.max(0, v)), y1 = Y(Math.min(0, v)); s += `<rect x="${x.toFixed(1)}" y="${y0.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, y1 - y0).toFixed(1)}" rx="3" fill="#5FB3FF"/>`;
      s += `<text x="${cx.toFixed(1)}" y="${(v >= 0 ? y0 - 6 : y1 + fs + 2).toFixed(1)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#F2F7FF">${esc(igNum(v))}</text>`; }
    else s += `<text x="${cx.toFixed(1)}" y="${(Y(0) - 6).toFixed(1)}" text-anchor="middle" font-size="${fs}" fill="#93AEDB">–</text>`;
    s += `<text x="${cx.toFixed(1)}" y="${h - 8}" text-anchor="middle" font-size="${ls}" fill="#CFE0FA">${esc(c.lab[i])}</text>`; });
  return s + '</svg>';
}
})();
