/* 회원 전용 열람 (2026-12-04) — 간단 가입창 방식
   - 이메일과 개인정보 수집·이용 동의를 받으면 이 브라우저에 가입 표시를 저장하고 자료를 보여 줌.
   - SK_GATE.form(구글 폼 formResponse 주소)과 entry(이메일 질문 entry.N)를 채우면 가입 이메일이 구글 폼으로 전송됨. 비어 있으면 전송하지 않음.
   - 정적 사이트라 보안 잠금은 아님(데이터 파일 주소를 직접 열면 볼 수 있음). */
const SK_GATE = {form: '', entry: ''};
(() => {
  const KEY = 'sk_member_v1';
  const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  const isMember = () => !!(get() && get().email);
  const esc = v => String(v).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const root = document.documentElement;
  const sync = () => root.classList.toggle('member', isMember());
  sync();
  const html = `<div class="gate" role="region" aria-labelledby="gt"><div class="gate-in">
    <span class="kick">MEMBERS ONLY</span>
    <h2 id="gt">회원 가입 후 열람할 수 있습니다</h2>
    <p>리포트·Company·Country 자료는 무료 회원에게 공개합니다. 이메일만 입력하면 바로 볼 수 있습니다.</p>
    <form class="gate-f">
      <input type="email" name="email" placeholder="이메일 주소" aria-label="이메일 주소" required autocomplete="email">
      <label class="gate-c"><input type="checkbox" name="ok" required> <span>[필수] 개인정보 수집·이용에 동의합니다. 수집 항목: 이메일 주소 · 목적: 회원 확인과 자료 안내 · 보관: 탈퇴 요청 시까지. <a href="${location.pathname.includes('/reports/') ? '../' : ''}about.html#privacy">자세히</a></span></label>
      <button class="btn" type="submit">가입하고 열람하기</button>
      <p class="msg" aria-live="polite"></p>
    </form></div></div>`;
  function mount() {
    document.querySelectorAll('[data-gate-slot]').forEach(s => { if (!s.querySelector('.gate')) s.innerHTML = html; });
    document.querySelectorAll('.gate-f').forEach(f => f.addEventListener('submit', async e => {
      e.preventDefault();
      const email = f.email.value.trim(), msg = f.querySelector('.msg');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = '이메일 주소를 확인해 주세요.'; return; }
      if (!f.ok.checked) { msg.textContent = '개인정보 수집·이용에 동의해 주세요.'; return; }
      if (SK_GATE.form && SK_GATE.entry) {
        try { await fetch(SK_GATE.form, {method: 'POST', mode: 'no-cors', body: new URLSearchParams({[SK_GATE.entry]: email})}); } catch (err) {}
      }
      try { localStorage.setItem(KEY, JSON.stringify({email, at: new Date().toISOString()})); } catch (err) {}
      sync();
      document.dispatchEvent(new Event('sk-member'));
      const t = document.querySelector('[data-gate]');
      if (t) t.scrollIntoView({behavior: 'smooth'});
    }));
    document.querySelectorAll('[data-gate-out]').forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      try { localStorage.removeItem(KEY); } catch (err) {}
      sync(); location.reload();
    }));
    const who = document.querySelector('[data-gate-who]');
    if (who) who.innerHTML = isMember() ? `${esc(get().email)} · <a href="#" data-gate-out>가입 정보 삭제</a>` : '';
    who && who.querySelector('[data-gate-out]')?.addEventListener('click', e => { e.preventDefault(); try { localStorage.removeItem(KEY); } catch (err) {} location.reload(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  document.addEventListener('sk-member', () => { const who = document.querySelector('[data-gate-who]'); if (who) mount(); });
  /* 비회원이 회원 전용 구역 링크를 누르면 가입창으로 */
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a || isMember()) return;
    const h = a.getAttribute('href'); const id = h.slice(h.indexOf('#') + 1); const t = id && document.getElementById(id);
    if (t && t.hasAttribute('data-gate')) { e.preventDefault(); document.querySelector('[data-gate-slot]')?.scrollIntoView({behavior: 'smooth'}); }
  });
  /* 비회원이 검색하면 가입창으로 */
  document.addEventListener('submit', e => { if (!isMember() && e.target.id === 'q') { e.preventDefault(); e.stopImmediatePropagation(); document.querySelector('[data-gate-slot]')?.scrollIntoView({behavior: 'smooth'}); } }, true);
})();
