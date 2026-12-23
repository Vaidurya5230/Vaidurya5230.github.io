/* 圣诞树祝福墙：写入走 Giscus（GitHub Discussions），展示走 GitHub 公开 API 只读拉取 */
(function () {
  'use strict';

  const REPO = 'Vaidurya5230/Vaidurya5230.github.io';
  const REPO_ID = 'R_kgDOTMfsVw';
  const CATEGORY = 'Announcements';
  const CATEGORY_ID = 'DIC_kwDOTMfsV84DNTdu';
  const TERM = '/christmas_tree';
  const CACHE_KEY = 'xmas_wishes_cache_v1';
  const CACHE_TTL = 10 * 60 * 1000;
  const API = 'https://api.github.com/repos/' + REPO;

  const panel = document.querySelector('.panel');
  if (!panel) return;

  /* ---------- 样式 ---------- */
  const style = document.createElement('style');
  style.textContent = [
    '.panel #btnWish { border-color: rgba(255, 209, 102, .55); }',
    '.wish-badge {',
    '  position: fixed; right: 28px; bottom: 26px; z-index: 10;',
    '  font-size: 11px; letter-spacing: .5px; color: rgba(255, 226, 160, .62);',
    '  cursor: pointer; user-select: none; transition: color .2s;',
    '}',
    '.wish-badge:hover { color: #ffe6a3; }',
    '.wish-modal {',
    '  position: fixed; inset: 0; z-index: 50; display: none;',
    '  align-items: center; justify-content: center; padding: 24px;',
    '  background: rgba(3, 9, 22, .72); backdrop-filter: blur(6px);',
    '}',
    '.wish-modal.open { display: flex; }',
    '.wish-box {',
    '  width: min(680px, 100%); max-height: min(86vh, 820px); display: flex; flex-direction: column;',
    '  background: linear-gradient(160deg, rgba(16, 32, 58, .96), rgba(9, 20, 39, .97));',
    '  border: 1px solid rgba(255, 209, 102, .35); border-radius: 16px;',
    '  box-shadow: 0 22px 70px rgba(0, 0, 0, .55); overflow: hidden;',
    '}',
    '.wish-head {',
    '  display: flex; align-items: center; justify-content: space-between;',
    '  padding: 16px 20px; border-bottom: 1px solid rgba(255, 209, 102, .18);',
    '}',
    '.wish-head h2 { margin: 0; font-size: 16px; color: #ffe6a3; letter-spacing: .5px; }',
    '.wish-close {',
    '  background: transparent; border: 1px solid rgba(255, 209, 102, .3);',
    '  color: #ffe6a3; border-radius: 8px; padding: 4px 12px; cursor: pointer; font-size: 13px;',
    '}',
    '.wish-close:hover, .wish-refresh:hover { background: rgba(255, 209, 102, .12); }',
    '.wish-refresh {',
    '  background: transparent; border: 1px solid rgba(255, 209, 102, .3);',
    '  color: #ffe6a3; border-radius: 8px; padding: 4px 10px; cursor: pointer; font-size: 13px;',
    '}',
    '.wish-body { overflow-y: auto; padding: 16px 20px 22px; scrollbar-width: thin; }',
    '.wish-section-title { font-size: 12px; color: rgba(198, 220, 250, .55); margin: 0 0 10px; letter-spacing: .6px; }',
    '.wish-list { display: grid; gap: 10px; margin-bottom: 22px; }',
    '.wish-card {',
    '  display: flex; gap: 10px; align-items: flex-start; padding: 11px 13px;',
    '  background: rgba(255, 255, 255, .045); border: 1px solid rgba(255, 209, 102, .14);',
    '  border-radius: 10px;',
    '}',
    '.wish-card img { width: 30px; height: 30px; border-radius: 50%; flex: none; }',
    '.wish-card-main { min-width: 0; flex: 1; }',
    '.wish-card-meta { font-size: 11px; color: rgba(255, 226, 160, .72); margin-bottom: 4px; }',
    '.wish-card-meta time { color: rgba(198, 220, 250, .4); margin-left: 8px; }',
    '.wish-card-text { font-size: 13px; line-height: 1.65; color: #eaf3ff; white-space: pre-wrap; word-break: break-word; }',
    '.wish-empty { font-size: 13px; color: rgba(198, 220, 250, .55); padding: 8px 2px; }',
    '.wish-divider { height: 1px; background: rgba(255, 209, 102, .18); margin: 18px 0; }',
    '.wish-giscus { background: rgba(0, 0, 0, .18); border-radius: 10px; padding: 10px; }',
    '.wish-float-layer { position: fixed; inset: 0; z-index: 9; pointer-events: none; overflow: hidden; }',
    '.wish-float {',
    '  position: absolute; left: 50%; bottom: -80px; transform: translateX(-50%);',
    '  max-width: min(420px, 82vw); padding: 9px 16px; border-radius: 999px;',
    '  background: rgba(14, 28, 52, .72); border: 1px solid rgba(255, 209, 102, .28);',
    '  color: #ffeec9; font-size: 12px; line-height: 1.5; text-align: center;',
    '  box-shadow: 0 6px 24px rgba(0, 0, 0, .3); white-space: nowrap; overflow: hidden;',
    '  text-overflow: ellipsis; animation: wishFloat 11s linear forwards;',
    '}',
    '@keyframes wishFloat {',
    '  0%   { bottom: -60px; opacity: 0; }',
    '  10%  { opacity: .85; }',
    '  85%  { opacity: .85; }',
    '  100% { bottom: 108%; opacity: 0; }',
    '}',
    '.wish-note-layer {',
    '  position: fixed; inset: 0; z-index: 60; display: none;',
    '  align-items: center; justify-content: center; padding: 24px;',
    '  background: rgba(3, 9, 22, .58); backdrop-filter: blur(4px);',
    '}',
    '.wish-note-layer.open { display: flex; }',
    '.wish-note {',
    '  width: min(430px, 100%); border-radius: 16px; overflow: hidden;',
    '  background: linear-gradient(150deg, rgba(38, 32, 20, .97), rgba(14, 26, 45, .98));',
    '  border: 1px solid rgba(255, 209, 102, .55);',
    '  box-shadow: 0 18px 60px rgba(0, 0, 0, .6), 0 0 40px rgba(255, 209, 102, .12);',
    '  animation: wishNoteIn .32s cubic-bezier(.2, .9, .3, 1.2);',
    '}',
    '@keyframes wishNoteIn {',
    '  from { opacity: 0; transform: translateY(18px) scale(.92) rotate(-2deg); }',
    '  to   { opacity: 1; transform: translateY(0) scale(1) rotate(0); }',
    '}',
    '.wish-note-head {',
    '  display: flex; align-items: center; justify-content: space-between;',
    '  padding: 13px 18px; border-bottom: 1px solid rgba(255, 209, 102, .22);',
    '  font-size: 14px; color: #ffe6a3; letter-spacing: .5px;',
    '}',
    '.wish-note-close {',
    '  background: transparent; border: none; color: rgba(255, 226, 160, .75);',
    '  cursor: pointer; font-size: 16px;',
    '}',
    '.wish-note-body { padding: 22px 20px 18px; min-height: 110px; display: flex; align-items: center; }',
    '.wish-note-card { width: 100%; }',
    '.wish-note-card .wish-card { background: rgba(255, 209, 102, .06); border-color: rgba(255, 209, 102, .22); }',
    '.wish-note-card .wish-card-text { font-size: 15px; line-height: 1.8; color: #fff4d8; }',
    '.wish-note-foot {',
    '  display: flex; gap: 8px; justify-content: space-between; flex-wrap: wrap;',
    '  padding: 12px 18px 16px; border-top: 1px solid rgba(255, 209, 102, .15);',
    '}',
    '.wish-note-foot button {',
    '  background: rgba(255, 209, 102, .1); border: 1px solid rgba(255, 209, 102, .35);',
    '  color: #ffe6a3; border-radius: 999px; padding: 6px 13px; font-size: 12px; cursor: pointer;',
    '}',
    '.wish-note-foot button:hover { background: rgba(255, 209, 102, .22); }'
  ].join('\n');
  document.head.appendChild(style);

  /* ---------- 按钮与弹窗 ---------- */
  const btn = document.createElement('button');
  btn.id = 'btnWish';
  btn.title = '查看祝福 / 写下留言';
  btn.textContent = '💌 祝福墙';
  panel.appendChild(btn);

  const badge = document.createElement('div');
  badge.className = 'wish-badge';
  badge.textContent = '💌 加载祝福中…';
  document.body.appendChild(badge);

  const modal = document.createElement('div');
  modal.className = 'wish-modal';
  modal.innerHTML = [
    '<div class="wish-box">',
    '  <div class="wish-head"><h2>💌 圣诞祝福墙</h2><div><button class="wish-refresh" type="button" title="刷新祝福">↻ 刷新</button> <button class="wish-close" type="button">关闭 ✕</button></div></div>',
    '  <div class="wish-body">',
    '    <p class="wish-section-title">收到的祝福</p>',
    '    <div class="wish-list"></div>',
    '    <div class="wish-divider"></div>',
    '    <p class="wish-section-title">写下你的祝福</p>',
    '    <div class="wish-giscus"></div>',
    '  </div>',
    '</div>'
  ].join('\n');
  document.body.appendChild(modal);

  const listEl = modal.querySelector('.wish-list');
  const giscusEl = modal.querySelector('.wish-giscus');
  const floatLayer = document.createElement('div');
  floatLayer.className = 'wish-float-layer';
  document.body.appendChild(floatLayer);

  // 单个铃铛 / 礼物盒拆开的留言卡
  const noteLayer = document.createElement('div');
  noteLayer.className = 'wish-note-layer';
  noteLayer.innerHTML = [
    '<div class="wish-note">',
    '  <div class="wish-note-head"><span>🔔 拆开一条祝福</span><button class="wish-note-close" type="button" title="关闭">✕</button></div>',
    '  <div class="wish-note-body"></div>',
    '  <div class="wish-note-foot">',
    '    <div><button type="button" data-step="-1">← 上一条</button> <button type="button" data-step="1">下一条 →</button></div>',
    '    <button type="button" class="wish-note-wall">💌 全部祝福 / 写留言</button>',
    '  </div>',
    '</div>'
  ].join('\n');
  document.body.appendChild(noteLayer);
  const noteBody = noteLayer.querySelector('.wish-note-body');

  let wishes = [];
  let floatTimer = null;
  let floatIndex = 0;
  let giscusLoaded = false;
  let noteIndex = 0;

  function openModal() {
    modal.classList.add('open');
    if (!giscusLoaded) loadGiscus();
  }
  function closeModal() {
    modal.classList.remove('open');
  }
  function closeNote() {
    noteLayer.classList.remove('open');
  }
  function renderNote() {
    noteBody.textContent = '';
    const w = wishes[noteIndex];
    if (!w) {
      const p = document.createElement('p');
      p.className = 'wish-empty';
      p.textContent = '这个铃铛还没有挂上留言喵~ 等有人写下祝福，它就会变大发亮 ✨';
      noteBody.appendChild(p);
      return;
    }
    const wrap = document.createElement('div');
    wrap.className = 'wish-note-card';
    wrap.appendChild(createWishCard(w));
    noteBody.appendChild(wrap);
  }
  function openNote(index) {
    noteIndex = Math.max(0, Math.min(Number(index) || 0, Math.max(0, wishes.length - 1)));
    renderNote();
    noteLayer.classList.add('open');
  }
  function stepNote(delta) {
    if (!wishes.length) { closeNote(); openModal(); return; }
    noteIndex = (noteIndex + delta + wishes.length) % wishes.length;
    renderNote();
  }

  btn.addEventListener('click', openModal);
  badge.addEventListener('click', openModal);
  modal.querySelector('.wish-close').addEventListener('click', closeModal);
  modal.querySelector('.wish-refresh').addEventListener('click', function () { loadWishes(true); });
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });
  noteLayer.querySelector('.wish-note-close').addEventListener('click', closeNote);
  noteLayer.addEventListener('click', function (e) {
    if (e.target === noteLayer) closeNote();
  });
  noteLayer.querySelector('.wish-note-wall').addEventListener('click', function () {
    closeNote();
    openModal();
  });
  noteLayer.querySelectorAll('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () { stepNote(Number(b.getAttribute('data-step'))); });
  });
  window.addEventListener('xmas:open-wish', function (e) {
    openNote(e.detail && e.detail.index);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); closeNote(); }
    if (!noteLayer.classList.contains('open')) return;
    if (e.key === 'ArrowLeft') stepNote(-1);
    if (e.key === 'ArrowRight') stepNote(1);
  });

  /* ---------- Giscus 评论区 ---------- */
  function loadGiscus() {
    giscusLoaded = true;
    if (location.protocol === 'file:') {
      const tip = document.createElement('p');
      tip.className = 'wish-empty';
      tip.textContent = '留言功能需要在线上页面使用，本地双击打开时无法加载评论框喵~';
      giscusEl.appendChild(tip);
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://giscus.app/client.js';
    s.setAttribute('data-repo', REPO);
    s.setAttribute('data-repo-id', REPO_ID);
    s.setAttribute('data-category', CATEGORY);
    s.setAttribute('data-category-id', CATEGORY_ID);
    s.setAttribute('data-mapping', 'specific');
    s.setAttribute('data-term', TERM);
    s.setAttribute('data-reactions-enabled', '1');
    s.setAttribute('data-emit-metadata', '0');
    s.setAttribute('data-input-position', 'top');
    s.setAttribute('data-theme', 'dark');
    s.setAttribute('data-lang', 'zh-CN');
    s.setAttribute('crossorigin', 'anonymous');
    s.async = true;
    giscusEl.appendChild(s);
  }

  /* ---------- 文字清洗（纯文本输出，防 XSS） ---------- */
  function cleanText(body) {
    return String(body || '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '[图片]')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>/g, '')
      .trim();
  }

  function createWishCard(w) {
    const card = document.createElement('div');
    card.className = 'wish-card';
    if (w.avatar) {
      const img = document.createElement('img');
      img.src = w.avatar;
      img.alt = w.user;
      img.loading = 'lazy';
      card.appendChild(img);
    }
    const main = document.createElement('div');
    main.className = 'wish-card-main';
    const meta = document.createElement('div');
    meta.className = 'wish-card-meta';
    meta.appendChild(document.createTextNode(w.user));
    const time = document.createElement('time');
    time.textContent = w.date;
    meta.appendChild(time);
    const text = document.createElement('div');
    text.className = 'wish-card-text';
    text.textContent = w.text;
    main.appendChild(meta);
    main.appendChild(text);
    card.appendChild(main);
    return card;
  }

  function renderWishes(items) {
    listEl.textContent = '';
    window.dispatchEvent(new CustomEvent('xmas:wishes-updated', { detail: { count: items.length } }));
    if (!items.length) {
      const p = document.createElement('p');
      p.className = 'wish-empty';
      p.textContent = '还没有祝福喵~ 点下面的评论框留下第一句吧 ✨';
      listEl.appendChild(p);
      badge.textContent = '💌 等第一句祝福';
      return;
    }
    badge.textContent = '💌 已有 ' + items.length + ' 条祝福 · 点击查看';
    items.forEach(function (w) {
      listEl.appendChild(createWishCard(w));
    });
  }

  function formatDate(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  /* ---------- 飘过的祝福 ---------- */
  function spawnFloat() {
    if (!wishes.length || document.hidden || modal.classList.contains('open')) return;
    if (floatLayer.children.length >= 4) return;
    const w = wishes[floatIndex % wishes.length];
    floatIndex++;
    const el = document.createElement('div');
    el.className = 'wish-float';
    el.textContent = '❄ ' + w.user + '：' + w.text;
    el.style.left = (46 + Math.random() * 8) + '%';
    floatLayer.appendChild(el);
    el.addEventListener('animationend', function () { el.remove(); });
  }

  function startFloats() {
    if (floatTimer || !wishes.length) return;
    floatTimer = setInterval(spawnFloat, 5000);
    setTimeout(spawnFloat, 2000);
  }

  /* ---------- GitHub 公开 API 只读拉取 ---------- */
  function apiGet(url) {
    return fetch(url, {
      headers: { Accept: 'application/vnd.github+json' }
    }).then(function (r) {
      if (!r.ok) throw new Error('GitHub API ' + r.status);
      return r.json();
    });
  }

  function loadWishes(force) {
    if (!force) {
      try {
        const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
        if (cached && Date.now() - cached.ts < CACHE_TTL) {
          wishes = cached.items || [];
          renderWishes(wishes);
          startFloats();
          return;
        }
      } catch (e) { /* 忽略损坏的缓存 */ }
    }

    apiGet(API + '/discussions?per_page=100')
      .then(function (discussions) {
        if (!Array.isArray(discussions)) throw new Error('unexpected response');
        const target = discussions.find(function (d) { return d.title === TERM; });
        if (!target) {
          wishes = [];
          renderWishes([]);
          return [];
        }
        return apiGet(API + '/discussions/' + target.number + '/comments?per_page=100')
          .then(function (comments) {
            if (!Array.isArray(comments)) throw new Error('unexpected response');
            wishes = comments.map(function (c) {
              return {
                user: (c.user && c.user.login) || '匿名访客',
                avatar: (c.user && c.user.avatar_url) || '',
                text: cleanText(c.body),
                date: formatDate(c.created_at)
              };
            }).filter(function (w) { return w.text.length > 0; }).reverse();
            renderWishes(wishes);
            startFloats();
            try {
              localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), items: wishes }));
            } catch (e) { /* 存储不可用时忽略 */ }
            return wishes;
          });
      })
      .catch(function () {
        wishes = [];
        renderWishes([]);
        badge.textContent = '💌 祝福加载失败 · 点击重试';
        badge.title = '可能是 GitHub API 限流（每小时 60 次），稍后重试';
      });
  }

  badge.addEventListener('dblclick', function () { loadWishes(true); });
  loadWishes(false);
})();
