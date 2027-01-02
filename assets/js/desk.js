// HTML is the source of navigation and reading. Only discovery needs the index.
(() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => document.querySelectorAll(selector);
  const root = document.documentElement;
  const indexURL = document.currentScript.dataset.index;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const toggle = $('#theme-toggle');
  const editionToggle = $('#edition-toggle');
  const lamp = $('#lamp');
  let themeTimer;
  const EDITIONS = ['roof', 'desk', 'proof'];
  const EDITION_LABELS = { roof: '天台', desk: '水彩', proof: '校样' };
  function remember() {
    try { return localStorage.getItem('pref-theme'); } catch { return null; }
  }
  function rememberEdition() {
    try {
      const q = new URLSearchParams(location.search).get('edition');
      if (EDITIONS.includes(q)) return q;
      const saved = localStorage.getItem('pref-edition');
      return EDITIONS.includes(saved) ? saved : null;
    } catch { return null; }
  }
  function syncThemeColor() {
    const themeColor = $('meta[name="theme-color"]');
    if (themeColor) themeColor.content = getComputedStyle(root).getPropertyValue('--paper').trim() || themeColor.content;
  }
  function setEdition(choice) {
    const ed = EDITIONS.includes(choice) ? choice : 'roof';
    root.dataset.edition = ed;
    if (editionToggle) {
      editionToggle.setAttribute('aria-label', `切换版式：当前${EDITION_LABELS[ed]}（可切换天台、水彩或校样）`);
    }
    syncThemeColor();
  }
  function switchEdition(target) {
    const cur = EDITIONS.includes(root.dataset.edition) ? root.dataset.edition : 'roof';
    const next = EDITIONS.includes(target) ? target : EDITIONS[(EDITIONS.indexOf(cur) + 1) % EDITIONS.length];
    if (next === cur) return;
    const apply = () => {
      setEdition(next);
      try { localStorage.setItem('pref-edition', next); } catch {}
    };
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(apply);
    } else {
      apply();
    }
  }
  function setTheme(choice) {
    const dark = choice === 'dark' || (choice !== 'light' && media.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    syncThemeColor();
    toggle.setAttribute('aria-label', dark ? '切换到白天' : '切换到夜晚');
    if (lamp) {
      const label = dark ? '关灯，切换到白天' : '开灯，切换到夜晚';
      lamp.setAttribute('aria-label', label);
      lamp.querySelector('.tip').textContent = dark ? '关灯' : '开灯';
    }
  }
  function changeTheme() {
    document.body.classList.add('changing');
    clearTimeout(themeTimer);
    themeTimer = setTimeout(() => document.body.classList.remove('changing'), 450);
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem('pref-theme', root.dataset.theme); } catch {}
  }
  setEdition(rememberEdition() || root.dataset.edition);
  setTheme(remember());
  media.addEventListener('change', () => { if (!remember()) setTheme(); });
  window.addEventListener('storage', e => {
    if (e.key === 'pref-theme') setTheme(e.newValue);
    if (e.key === 'pref-edition' && e.newValue) setEdition(e.newValue);
  });
  toggle.addEventListener('click', changeTheme);
  editionToggle?.addEventListener('click', e => {
    const pick = e.target.closest?.('[data-ed]')?.dataset.ed;
    if (pick && pick !== root.dataset.edition) switchEdition(pick);
    else switchEdition();
  });
  $$('[data-set-edition]').forEach(btn => btn.addEventListener('click', () => switchEdition(btn.dataset.setEdition)));
  lamp?.addEventListener('click', changeTheme);

  let loading;
  function library() {
    if (!loading) {
      loading = fetch(indexURL).then(response => {
        if (!response.ok) throw new Error('Index unavailable');
        return response.json();
      }).catch(error => { loading = null; throw error; });
    }
    return loading;
  }
  function node(tag, value, cls) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value) el.textContent = value;
    return el;
  }
  function meta(entry) {
    const line = node('div', '', 'meta');
    if (entry.serial) line.append(node('span', 'NO. ' + entry.serial, 'proof-only entry-serial'));
    const date = node('time', entry.date.replaceAll('-', '.'));
    date.dateTime = entry.date;
    line.append(date, node('span', entry.label, 'cat ' + entry.cat));
    return line;
  }
  function animate(el) {
    el.classList.remove('float-in');
    requestAnimationFrame(() => el.classList.add('float-in'));
  }
  // Draw without replacement. At the start of each round, avoid the previous pick.
  function deck(eligible) {
    let bag = [];
    let previous;
    return items => {
      if (!bag.length) bag = items.filter(eligible);
      if (!bag.length) return;
      let i = Math.floor(Math.random() * bag.length);
      if (bag.length > 1 && bag[i] === previous) i = (i + 1) % bag.length;
      previous = bag.splice(i, 1)[0];
      return previous;
    };
  }
  const slip = $('#slip');
  const another = $('#another');
  if (slip && another) {
    const nextNote = deck(item => item.note);
    another.addEventListener('click', async () => {
      another.disabled = true;
      slip.querySelector('.retry')?.remove();
      try {
        const items = await library();
        let entry = nextNote(items);
        if (entry && entry.note === slip.querySelector('blockquote').textContent) entry = nextNote(items);
        if (!entry) return;
        slip.querySelector('blockquote').textContent = entry.note;
        slip.querySelector('.by').textContent = '— ' + entry.by;
        const link = slip.querySelector('a');
        link.href = entry.url;
        link.textContent = '读原文《' + entry.title + '》';
        animate(slip);
      } catch {
        slip.querySelector('.by').after(node('small', '边批暂时没取到，请再试一次。', 'retry'));
      } finally {
        another.disabled = false;
      }
    });
  }

  const fishing = $('#catch-dialog');
  const caught = $('#caught');
  const read = $('#open-catch');
  const again = $('#again');
  const draw = deck(item => item.url !== document.body.dataset.page);
  async function fish() {
    if (again.disabled) return;
    again.disabled = true;
    read.hidden = true;
    caught.textContent = '正在捞…';
    if (!fishing.open) fishing.showModal();
    try {
      const entry = draw(await library());
      if (!entry) {
        caught.textContent = '暂时没有其他文章。';
        return;
      }
      caught.replaceChildren(meta(entry), node('h3', entry.title), node('p', entry.summary));
      read.href = entry.url;
      read.hidden = false;
      animate(caught);
    } catch {
      caught.textContent = '没捞到，请再试一次。';
    } finally {
      again.disabled = false;
    }
  }
  $$('[data-fish], #again').forEach(button => button.addEventListener('click', fish));

  // Mechanical archive riffle drawer on the Proof broadsheet masthead.
  const riffleBtn = $('#riffle-trigger');
  const riffleNext = $('#riffle-next');
  const riffleClose = $('#riffle-close');
  const riffleSlip = $('#riffle-slip');
  const riffleCode = $('#riffle-code');
  if (riffleBtn && riffleSlip && riffleCode) {
    const idleRange = riffleCode.textContent;
    const riffleDraw = deck(item => item.url !== document.body.dataset.page);
    let riffling = false;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    async function runRiffle() {
      if (riffling) return;
      riffling = true;
      riffleBtn.disabled = true;
      if (riffleNext) riffleNext.disabled = true;
      try {
        const items = await library();
        const entry = riffleDraw(items);
        if (!entry) return;
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches && items.length > 2) {
          const delays = [26, 30, 36, 44, 54];
          for (const d of delays) {
            const sample = items[Math.floor(Math.random() * items.length)];
            riffleCode.textContent = 'NO. ' + (sample.serial || '---') + ' ···';
            await wait(d);
          }
        }
        riffleCode.textContent = 'NO. ' + (entry.serial || '---') + ' / ' + entry.date.slice(5).replace('-', '.');
        $('#riffle-stamp').textContent = 'PROOF SLIP · NO. ' + (entry.serial || '---') + ' · ' + entry.date.replaceAll('-', '.') + ' · ' + entry.label;
        const link = $('#riffle-title');
        link.href = entry.url;
        link.textContent = entry.title;
        $('#riffle-summary').textContent = entry.summary || '';
        const noteWrap = $('#riffle-note-wrap');
        if (entry.note) {
          noteWrap.hidden = false;
          $('#riffle-note').textContent = entry.note;
          $('#riffle-by').textContent = '— ' + entry.by;
        } else {
          noteWrap.hidden = true;
        }
        riffleSlip.hidden = false;
        riffleBtn.setAttribute('aria-expanded', 'true');
        animate(riffleSlip);
      } catch {
        riffleCode.textContent = 'INDEX ERR';
      } finally {
        riffling = false;
        riffleBtn.disabled = false;
        if (riffleNext) riffleNext.disabled = false;
      }
    }
    riffleBtn.addEventListener('click', runRiffle);
    riffleNext?.addEventListener('click', runRiffle);
    riffleClose?.addEventListener('click', () => {
      riffleSlip.hidden = true;
      riffleBtn.setAttribute('aria-expanded', 'false');
      riffleCode.textContent = idleRange;
    });
  }

  const finder = $('#finder');
  const input = $('#query');
  const count = $('#find-count');
  const results = $('#results');
  let catalogue;
  function showMatch(target, value, term, clip) {
    const i = value.toLowerCase().indexOf(term);
    if (i < 0 || !term) {
      target.textContent = value;
      return;
    }
    const start = clip ? Math.max(i - 24, 0) : 0;
    const end = clip ? i + term.length + 54 : value.length;
    target.append((start ? '…' : '') + value.slice(start, i),
      node('mark', value.slice(i, i + term.length)),
      value.slice(i + term.length, end) + (end < value.length ? '…' : ''));
  }
  function search() {
    if (!catalogue) return;
    const term = input.value.trim().toLowerCase();
    const matches = [];
    for (const item of catalogue) {
      const fields = [item.title, item.label + ' ' + item.date, item.text, item.note + ' ' + item.by];
      const rank = fields.findIndex(value => value.toLowerCase().includes(term));
      if (rank !== -1) matches.push({item, rank, excerpt: fields[rank]});
    }
    matches.sort((a, b) => a.rank - b.rank);
    const fragment = document.createDocumentFragment();
    for (const {item, rank, excerpt} of term ? matches : matches.slice(0, 6)) {
      const row = node('article', '', 'find-hit');
      const title = node('h3');
      const link = node('a');
      link.href = item.url;
      showMatch(link, item.title, term);
      title.append(link);
      row.append(meta(item), title);
      if (term && rank >= 2) {
        const snippet = node('p');
        showMatch(snippet, excerpt, term, true);
        if (rank === 3) snippet.prepend('AI 边批 · ');
        row.append(snippet);
      }
      fragment.append(row);
    }
    count.textContent = !term ? '最近写下的' : matches.length ? '找到 ' + matches.length + ' 篇' : '没找到，换个词试试。';
    results.replaceChildren(fragment);
    results.scrollTop = 0;
  }
  async function openSearch() {
    if (!finder.open) finder.showModal();
    input.focus();
    input.select();
    if (!catalogue) {
      count.textContent = '正在翻找…';
      try { catalogue = await library(); }
      catch { count.textContent = '暂时打不开索引，请稍后重新打开搜索。'; return; }
    }
    search();
  }
  $$('#search-button, [data-search]').forEach(button => button.addEventListener('click', openSearch));
  input.addEventListener('input', search);
  input.addEventListener('keydown', e => {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter') results.querySelector('a')?.click();
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      results.querySelector('a')?.focus();
    }
  });
  results.addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const row = e.target.closest('.find-hit');
    if (e.key === 'ArrowDown') row?.nextElementSibling?.querySelector('a').focus();
    else (row?.previousElementSibling?.querySelector('a') || input).focus();
  });

  $$('dialog').forEach(dialog => {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
    });
  });
  document.addEventListener('keydown', e => {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
    if (e.altKey && !e.repeat && (e.key.toLowerCase() === 't' || e.code === 'KeyT')) {
      e.preventDefault();
      changeTheme();
    } else if (e.altKey && !e.repeat && (e.key.toLowerCase() === 'e' || e.code === 'KeyE')) {
      e.preventDefault();
      switchEdition();
    } else if (e.key === '/' && !e.altKey && !$('dialog[open]') &&
      !e.target.closest?.('input, textarea, [contenteditable]')) {
      e.preventDefault();
      openSearch();
    }
  });
  document.addEventListener('pointerdown', () => root.dataset.click = '', {once:true});
  window.addEventListener('pageshow', e => {
    if (e.persisted) {
      $$('dialog[open]').forEach(dialog => dialog.close());
      setEdition(rememberEdition() || root.dataset.edition);
      setTheme(remember());
    }
  });

  const filter = $('[data-filter]');
  if (filter) {
    const key = filter.dataset.filter;
    const rows = key === 'cat' ? $$('.index-row') : $$('.entry');
    const buttons = Array.from(filter.querySelectorAll('button'));
    function apply(button) {
      const values = button.value.split(' ');
      let total = 0;
      buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
      rows.forEach(row => {
        row.hidden = !!button.value && !values.includes(row.dataset[key]);
        if (!row.hidden) total++;
      });
      $$('.archive-jump a').forEach(link => {
        const month = document.getElementById(link.hash.slice(1));
        month.hidden = link.hidden = !month.querySelector('.index-row:not([hidden])');
      });
      $('#visible-count').textContent = total;
      $('#empty-filter').hidden = total > 0;
    }
    function restore() {
      const value = new URLSearchParams(location.search).get(key);
      apply(buttons.find(b => b.value === value) || buttons[0]);
    }
    buttons.forEach(button => button.addEventListener('click', () => {
      apply(button);
      const url = new URL(location.href);
      if (button.value) url.searchParams.set(key, button.value);
      else url.searchParams.delete(key);
      url.hash = '';
      if (location.protocol !== 'file:') history.replaceState(null, '', url);
    }));
    restore();
    window.addEventListener('popstate', restore);
  }
  $('.contents nav')?.addEventListener('click', e => {
    if (e.target.closest('a')) $('.contents').open = false;
  });
  if (document.body.hasAttribute('data-copy') && navigator.clipboard) {
    $$('.prose pre > code').forEach(code => {
      const copy = node('button', '复制', 'copy-snippet');
      copy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(code.textContent);
          copy.textContent = '已复制';
        } catch { copy.textContent = '请手动复制'; }
        setTimeout(() => { copy.textContent = '复制'; }, 1800);
      });
      code.before(copy);
    });
  }
  const back = $('#backtop');
  const updateBack = () => { back.hidden = window.scrollY < 640; };
  back.addEventListener('click', () => {
    window.scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    $('.brand').focus({preventScroll: true});
  });
  updateBack();
  window.addEventListener('scroll', updateBack, {passive:true});
})();
