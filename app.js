(() => {
  const drawer = document.getElementById('authDrawer');
  const overlay = document.getElementById('overlay');
  const close = document.getElementById('closeDrawer');
  const authForm = document.getElementById('authForm');
  const title = document.getElementById('authTitle');
  const description = document.getElementById('authDescription');
  let authMode = 'login';
  let pendingAction = null;

  function openAuth(action = null) {
    pendingAction = action;
    drawer.classList.add('open');
    overlay.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeAuth() {
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  function setAuthMode(mode) {
    authMode = mode;
    document.querySelectorAll('[data-auth-tab]').forEach(b => b.classList.toggle('selected', b.dataset.authTab === mode));
    title.textContent = mode === 'signup' ? 'looserを、はじめよう。' : '続きは、あなたのアカウントで。';
    description.textContent = mode === 'signup' ? 'アカウントを作成して、自分だけの空間をつくろう。' : 'ログインまたは新規登録して、looserをもっと楽しもう。';
    authForm.querySelector('button[type="submit"]').textContent = mode === 'signup' ? 'アカウントを作成' : 'ログイン';
  }
  document.addEventListener('click', e => {
    const authTrigger = e.target.closest('[data-auth-action]');
    if (authTrigger) { e.preventDefault(); openAuth(authTrigger.dataset.authAction); return; }
    const nav = e.target.closest('[data-page]');
    if (nav && nav.dataset.auth === 'true') { e.preventDefault(); openAuth(nav.dataset.page); return; }
    const go = e.target.closest('[data-go]');
    if (go) location.hash = go.dataset.go;
  });
  document.getElementById('topLogin').addEventListener('click', () => openAuth());
  document.getElementById('profileMini').addEventListener('click', () => openAuth());
  close.addEventListener('click', closeAuth);
  overlay.addEventListener('click', closeAuth);
  document.querySelectorAll('[data-auth-tab]').forEach(b => b.addEventListener('click', () => setAuthMode(b.dataset.authTab)));
  authForm.addEventListener('submit', e => {
    e.preventDefault();
    alert('これはデモ画面です。実際の認証機能はまだ接続されていません。');
  });
  document.getElementById('passkeyButton').addEventListener('click', () => alert('パスキー認証は今後実装する予定です。'));
  const pageNames = {home:'ホーム',explore:'見つける',notifications:'通知',messages:'メッセージ',friends:'フレンド',stories:'ストーリー',videos:'動画',ai:'AI studio',profile:'プロフィール',settings:'設定',about:'looserについて'};
  function updateRoute() {
    const page = (location.hash || '#home').slice(1);
    document.getElementById('topbarTitle').textContent = pageNames[page] || 'looser';
    document.querySelectorAll('.nav-item[data-page]').forEach(a => a.classList.toggle('active', a.dataset.page === page));
  }
  window.addEventListener('hashchange', updateRoute);
  updateRoute();

  // Theme and navigation layout are saved locally for this prototype.
  const savedTheme = localStorage.getItem('looser-theme');
  if (savedTheme === 'dark') document.body.classList.add('dark');
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAuth(); });
})();