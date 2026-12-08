const STORAGE_KEY = 'after-hours-wheel-v2';
const LIBRARY_KEY = 'after-hours-library-v2';
const PINNED_KEY = 'after-hours-pinned-v3';
const PREVIOUS_PINNED_KEY = 'after-hours-pinned-v2';
const DEFAULT_PINNED_ACTIVITY = '當陪酒員，每次有人喝酒可以喊陪酒員一起喝';
const ACTIVITY_LIBRARY = [
  '獨飲一杯',
  '玩「我有你沒有」（大家伸出 3 根手指，轉到的人說一件自己做過的事，沒做過的人折一指，先折完 3 指的喝）',
  '指定一人喝',
  '左右護法陪喝',
  '在場單身的人喝(地圖砲格，全場目前單身者一起舉杯）',
  '最後舉手的人喝（轉到的人隨時喊「舉手！」，全場反應最慢的喝）',
  '比手畫腳猜電影',
  '不能說「我」直到下一輪，說的話喝一口',
  '玩「逢 7 必過」（從轉到的人開始順時針數數，遇到 7 或 7 的倍數只能拍手，喊出聲音或慢半拍就喝）',
  '玩「黑白猜」（轉到的人挑一位對手單挑，輸的人喝一杯）',
  '單腳站立乾杯：單腳金雞獨立喝完半杯，腳落地再罰半杯。',
  '選人玩剪刀石頭布三戰兩勝',
  '玩「虎克船長」：喊到誰，左右兩邊要立刻做划船動作喊嘿咻嘿咻嘿咻，慢半拍或做錯的人喝。',
  '玩「小姐牌（點名接力）」：轉到的人喊「你喝我不喝」，被點到的人要立刻接「我不喝你喝」，卡詞就喝。',
  '玩「極速同音字」：指定開頭字輪流接詞，3 秒卡住喝一杯。',
  '玩「逛三園」：果園',
  '玩「全場比大小」：大家在手機或心中各選 1～10 同時亮出，數字最大跟最小的人一起喝一杯，撞到數字也喝。',
  '玩「逛三園」：菜園',
  '玩「請你跟我這樣說」：電影名稱',
  '玩「請你跟我這樣說」：便利商店飲料',
  '玩「請你跟我這樣說」：酒名',
  '玩「請你跟我這樣說」：手搖飲名',
  '玩「請你跟我這樣說」：夜市小吃',
  '玩「請你跟我這樣說」：台灣觀光地點',
  '玩「請你跟我這樣說」：藉口大集合（我快到了、明天要上班等）',
  '玩「請你跟我這樣說」：速食的東西',
  '全場玩海帶拳（上、前、左右三組）撞到的喝',
  '玩「請你跟我這樣說」：早餐店賣的東西',
  '全員交換座位一次',
  '玩「請你跟我這樣說」：歌名',
  '玩「廣東炒麵」：廣東炒麵辣',
  '當陪酒員，每次有人喝酒可以喊陪酒員一起喝(要喊"陪酒員~~~" "來~~啦~~~~"',
  '玩「歌詞接龍」：指定一個關鍵字，輪流唱出包含它的歌詞，接不上就喝一口',
  '玩「猜拳淘汰賽」：全員兩兩猜拳，輸的人喝一口',
  '全員舉杯碰杯喊:乾啦~',
  '玩「終極密碼」（轉到的人當莊家設 1～100，大家輪流猜，猜中者喝一杯）',
  '玩「數字炸彈 30」（每人輪流喊 1～3 個連續數字，喊到 30 的人喝一杯）',
  '玩「誰最可能」：抽到者提問，全場指向同一人，票最多的人喝一口',
  '玩「記憶接龍」：依序重複前面詞語並加一個新詞，講錯的人喝一口',
  '玩單手版「五、十、十五」，喊到的以外的人喝'
];
const HOMOPHONE_STARTERS = [
  '大','小','中','多','少','上','下','左','右','前','後','天','地','日','月','山','水','火','木','金',
  '土','東','南','西','北','春','夏','秋','冬','風','雨','雲','花','草','樹','鳥','魚','蟲','人','男',
  '女','老','你','我','他','吃','喝','走','跑','飛','紅','黃','藍','白','黑','青','新','舊','長','短',
  '高','低','快','慢','冷','熱','甜','酸','香','辣','米','麵','茶','酒','車','船','電','手','機','腦',
  '書','歌','舞','笑','哭','說','看','聽','玩','學','愛','家','國','城','路','門','心','口','眼','耳'
];
const SEGMENT_COLORS = ['#164b3d', '#205640', '#174638', '#245a42', '#194c3c', '#225640', '#164536', '#20523f'];
const STEP = 45;
const root = document.querySelector('#root');
let items = loadItems();
let angle = 0;
let spinning = false;
let result = null;
let draft = [];
let spinTimer = null;
let popupTimer = null;

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function shuffled(values) {
  const next = [...values];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function loadItems() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(stored) && stored.length === 8 && stored.every((item) => typeof item === 'string')) return stored;
  } catch { /* Storage may be unavailable; keep this session in memory. */ }
  return shuffled(ACTIVITY_LIBRARY).slice(0, 8);
}

function loadLibrary() {
  try {
    const stored = JSON.parse(localStorage.getItem(LIBRARY_KEY));
    if (Array.isArray(stored) && stored.length === 40 && stored.every((item) => typeof item === 'string')) return stored;
  } catch { /* Storage may be unavailable; use the built-in activity set. */ }
  return [...ACTIVITY_LIBRARY];
}

let library = loadLibrary();
if (library.length !== 40) {
  library = [...ACTIVITY_LIBRARY];
  try { localStorage.setItem(LIBRARY_KEY, JSON.stringify(library)); } catch { /* Memory-only fallback. */ }
}
let pinned = loadPinned();
if (!pinnedItemsPresent()) {
  items = chooseItems();
  saveItems();
}
let draftPinned = new Set();

function saveItems() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* Memory-only fallback. */ }
}

function saveLibrary() {
  try { localStorage.setItem(LIBRARY_KEY, JSON.stringify(library)); } catch { /* Memory-only fallback. */ }
}

function loadPinned() {
  let stored;
  try {
    stored = JSON.parse(localStorage.getItem(PINNED_KEY));
  } catch { /* Storage may be unavailable; migrate defaults in memory. */ }
  if (Array.isArray(stored)) return normalizePinned(stored);

  let previous = [];
  try {
    const saved = JSON.parse(localStorage.getItem(PREVIOUS_PINNED_KEY));
    if (Array.isArray(saved)) previous = saved;
  } catch { /* Ignore malformed legacy pin data. */ }
  const migrated = normalizePinned(previous);
  const defaultIndex = ACTIVITY_LIBRARY.indexOf(DEFAULT_PINNED_ACTIVITY);
  if (defaultIndex >= 0 && migrated.size < 8) migrated.add(defaultIndex);
  try { localStorage.setItem(PINNED_KEY, JSON.stringify([...migrated])); } catch { /* Memory-only fallback. */ }
  return migrated;
}

function normalizePinned(values) {
  const valid = [...new Set(values.filter((index) => Number.isInteger(index) && index >= 0 && index < 40))];
  return new Set(valid.slice(0, 8));
}

function savePinned() {
  try { localStorage.setItem(PINNED_KEY, JSON.stringify([...pinned])); } catch { /* Memory-only fallback. */ }
}

function pinnedItemsPresent() {
  return [...pinned].every((index) => items.includes(library[index]));
}

function chooseItems() {
  const fixedItems = [...pinned].map((index) => library[index]);
  const availableItems = library.filter((_, index) => !pinned.has(index));
  const randomItems = shuffled(availableItems).slice(0, 8 - fixedItems.length);
  return shuffled([...fixedItems, ...randomItems]);
}

function drawNewSet() {
  items = chooseItems();
  result = null;
  saveItems();
  render();
}

function showResultPopup() {
  document.querySelector('.result-popup-backdrop')?.remove();
  const prompt = result?.text.includes('極速同音字')
    ? `<span class="popup-starter-label">本輪開頭字</span><strong class="popup-starter">${escapeHTML(result.starter)}</strong><span class="popup-starter-note">輪流接這個字開頭的詞，3 秒內接不上就喝一杯</span>`
    : '';
  document.body.insertAdjacentHTML('beforeend', `<div class="result-popup-backdrop" data-action="popup-close"><section class="result-popup" role="dialog" aria-modal="true" aria-labelledby="popup-title"><button class="popup-close" data-action="popup-close" aria-label="關閉結果">×</button><span class="popup-eyebrow">今晚抽中</span><h2 id="popup-title">${escapeHTML(result.text)}</h2>${prompt}<button class="popup-confirm" data-action="popup-close">知道了</button></section></div>`);
}

function splitLabel(label) {
  const chars = Array.from(label.trim() || '空白題目');
  const max = chars.length > 10 ? 5 : 4;
  const lines = [];
  for (let i = 0; i < chars.length; i += max) lines.push(chars.slice(i, i + max).join(''));
  return lines.slice(0, 3);
}

function wheelSVG() {
  const slices = items.map((label, index) => {
    const start = (-90 - STEP / 2 + index * STEP) * Math.PI / 180;
    const end = start + STEP * Math.PI / 180;
    const x1 = 250 + 222 * Math.cos(start);
    const y1 = 250 + 222 * Math.sin(start);
    const x2 = 250 + 222 * Math.cos(end);
    const y2 = 250 + 222 * Math.sin(end);
    const middle = -90 + index * STEP;
    const tx = 250 + 151 * Math.cos(middle * Math.PI / 180);
    const ty = 250 + 151 * Math.sin(middle * Math.PI / 180);
    const lines = splitLabel(label);
    const firstLineY = ty - ((lines.length - 1) * 17) / 2 + 5;
    const text = lines.map((line, lineIndex) => `<tspan x="${tx}" dy="${lineIndex === 0 ? 0 : 17}">${escapeHTML(line)}</tspan>`).join('');
    return `<g><path d="M 250 250 L ${x1.toFixed(2)} ${y1.toFixed(2)} A 222 222 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${SEGMENT_COLORS[index]}" stroke="#cda968" stroke-opacity=".78" stroke-width="1.4"/><path d="M 250 250 L ${x1.toFixed(2)} ${y1.toFixed(2)} A 222 222 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="url(#wheel-sheen)"/><text x="${tx}" y="${firstLineY}" text-anchor="middle" font-size="${lines.length > 2 ? 14 : 16}" font-weight="600" letter-spacing="1" fill="#f3e7c8" transform="rotate(${-middle} ${tx} ${ty})">${text}</text></g>`;
  }).join('');
  return `<svg viewBox="0 0 500 500" role="img" aria-label="轉盤題目：${escapeHTML(items.join('、'))}"><defs><radialGradient id="wheel-sheen" cx="32%" cy="23%" r="80%"><stop offset="0%" stop-color="#fff" stop-opacity=".08"/><stop offset="100%" stop-color="#000" stop-opacity=".18"/></radialGradient><filter id="soft-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>${slices}<circle cx="250" cy="250" r="48" fill="#0e231b" stroke="#d5b575" stroke-width="2"/><circle cx="250" cy="250" r="39" fill="none" stroke="#d5b575" stroke-opacity=".36" stroke-width="1"/><path d="M250 216l7.2 22.8L280 246l-22.8 7.2L250 276l-7.2-22.8L220 246l22.8-7.2z" fill="#ddb978" filter="url(#soft-glow)"/><circle cx="250" cy="250" r="5" fill="#f7e8c1"/></svg>`;
}

function resultMarkup() {
  const found = Boolean(result);
  return `<div class="result-card${found ? ' has-result' : ''}" aria-live="polite" aria-atomic="true"><span class="result-mark">${found ? '✧' : '?'}</span><div class="result-copy"><span class="result-label">${found ? `第 ${String(result.index + 1).padStart(2, '0')} 格 · 今晚抽中` : '結果會在這裡揭曉'}</span><strong>${found ? escapeHTML(result.text) : '準備好就轉一圈'}</strong></div>${found ? '<span class="result-stamp">YOUR TURN</span>' : ''}</div>`;
}

function render() {
  const rules = items.map((item, index) => `<div class="rule-row${result?.index === index ? ' rule-hit' : ''}"><span class="rule-index">${String(index + 1).padStart(2, '0')}</span><span class="rule-name">${escapeHTML(item)}</span>${result?.index === index ? '<span class="hit-dot">✧</span>' : '<span class="rule-dash"></span>'}</div>`).join('');
  root.innerHTML = `
    <div class="app-shell"><div class="ambient-glow ambient-one" aria-hidden="true"></div><div class="ambient-glow ambient-two" aria-hidden="true"></div><div class="grain" aria-hidden="true"></div>
      <header class="site-header"><a class="brand" href="#top" aria-label="輪到誰喝首頁"><span class="brand-mark"><span></span></span><span class="brand-copy"><strong>輪到誰喝</strong><small>AFTER HOURS CLUB</small></span></a><div class="header-status"><span class="status-dot"></span>朋友聚會限定 <span class="status-divider">/</span> 免設定，即刻開局</div><div class="header-actions"><button class="header-edit" data-action="edit"><span>☷</span><span>編輯題目</span></button></div></header>
      <main id="top" class="page-content"><section class="intro-row"><div><div class="eyebrow"><span>THE EVENING DECIDER</span><i></i></div><h1>一圈之後，<em>命運揭曉。</em></h1><p class="intro-subtitle">40 種喝酒與派對小遊戲，轉一下抽出今晚挑戰。</p></div><div class="round-note"><span class="round-note-icon">✧</span><span>40 種活動輪替<br><b>每次都能換一組新題目</b></span></div></section>
        <div class="game-layout"><section class="wheel-stage" aria-label="轉盤遊戲"><div class="stage-topline"><span><i class="mini-star">✳</i> 今晚的命運轉盤</span><span class="slot-count">40 <i>／</i> 種活動</span></div><div class="wheel-wrap"><div class="wheel-shell${spinning ? ' is-spinning' : ''}"><div class="wheel-halo" aria-hidden="true"></div><div class="wheel-metal-rim" aria-hidden="true"><div class="wheel-ticks"></div></div><div class="wheel-face" style="transform:rotate(${angle}deg)">${wheelSVG()}</div><div class="wheel-pointer" aria-hidden="true"><span></span></div><div class="wheel-center-caption" aria-hidden="true">SPIN<br><span>TONIGHT</span></div></div></div>
          <div class="spin-control"><button class="spin-button" data-action="spin" ${spinning ? 'disabled' : ''}><span class="spin-button-icon">${spinning ? '⟳' : '♧'}</span><span>${spinning ? '命運轉動中…' : '開始旋轉'}</span>${spinning ? '' : '<span class="spin-arrow">↗</span>'}</button><p>${spinning ? '等它慢慢停下來' : '按下按鈕，看看今晚輪到誰'}</p></div>${resultMarkup()}</section>
          <aside class="side-panel"><div class="side-heading"><div><span class="section-kicker">THE HOUSE RULES</span><h2>今晚的題目</h2></div><button class="edit-link" data-action="edit" aria-label="編輯活動題庫">編輯題庫 <span>↗</span></button></div><p class="side-description">從 40 種活動中隨機挑出 8 格；按下方按鈕即可換一組。</p><div class="rule-list">${rules}</div><div class="side-bottom"><div class="tiny-ornament"><span></span><span></span><span></span></div><p><b>今晚的小提醒</b><br>喝酒適量；任何人都可以選擇跳過，或改喝一口水。</p></div><button class="reset-button" data-action="draw">⟳ 再抽一組活動</button></aside>
        </div><footer class="page-footer"><span>DESIGNED FOR THE TABLE, NOT THE SCOREBOARD</span><span><i></i>今晚玩得盡興，也記得量力而為</span></footer>
      </main></div>`;
}

function openEditor() {
  draft = [...library];
  draftPinned = new Set(pinned);
  document.body.insertAdjacentHTML('beforeend', `<div class="modal-backdrop" role="presentation" data-action="backdrop"><section class="edit-modal" role="dialog" aria-modal="true" aria-labelledby="edit-title"><div class="modal-topline"><span>活動題庫 <i>／</i> 40 ACTIVITIES</span><button class="icon-button" data-action="close" aria-label="關閉編輯器">×</button></div><h2 id="edit-title">編輯 40 種活動</h2><p class="modal-intro">每次抽選會從 40 題中隨機挑出 8 題；釘選題目會固定保留，最多可釘選 8 題。</p><p class="pin-count">${draftPinned.size}/8 題已釘選</p><form id="edit-form"><div class="editor-list">${draft.map((value, index) => `<div class="editor-row"><span class="editor-number">${String(index + 1).padStart(2, '0')}</span><input class="editor-value" data-index="${index}" value="${escapeHTML(value)}" maxlength="100" aria-label="第 ${index + 1} 種活動" placeholder="輸入活動內容"/><label class="pin-option"><input class="pin-checkbox" type="checkbox" data-pin-index="${index}" aria-label="釘選第 ${index + 1} 題" ${draftPinned.has(index) ? 'checked' : ''} ${!draftPinned.has(index) && draftPinned.size >= 8 ? 'disabled' : ''}/><span>釘選</span></label><span class="editor-count">${Array.from(value).length}/100</span></div>`).join('')}</div><div class="modal-actions"><button type="button" class="text-button" data-action="reset-modal">⟲ 恢復預設 40 種活動</button><button type="submit" class="apply-button" ${draft.some((value) => !value.trim()) ? 'disabled' : ''}>✓ 儲存題庫</button></div><p class="input-hint" ${draft.every((value) => value.trim()) ? 'hidden' : ''}>請填寫全部 40 種活動。</p></form></section></div>`);
}

function closeEditor() {
  document.querySelector('.modal-backdrop')?.remove();
}

function resetItems() {
  clearTimeout(spinTimer);
  spinning = false;
  result = null;
  clearTimeout(popupTimer);
  document.querySelector('.result-popup-backdrop')?.remove();
  library = [...ACTIVITY_LIBRARY];
  saveLibrary();
  items = chooseItems();
  saveItems();
  closeEditor();
  render();
}

function spin() {
  if (spinning) return;
  const chosenIndex = Math.floor(Math.random() * items.length);
  const normalized = ((angle % 360) + 360) % 360;
  const target = (360 - chosenIndex * STEP) % 360;
  const alignment = (target - normalized + 360) % 360;
  const fullTurns = 5 + Math.floor(Math.random() * 2);
  spinning = true;
  result = null;
  render();
  const face = document.querySelector('.wheel-face');
  const targetAngle = angle + fullTurns * 360 + alignment;
  face.getBoundingClientRect();
  face.style.transform = `rotate(${targetAngle}deg)`;
  angle = targetAngle;
  spinTimer = window.setTimeout(() => {
    spinning = false;
    const text = items[chosenIndex];
    const starter = text.includes('極速同音字') ? HOMOPHONE_STARTERS[Math.floor(Math.random() * HOMOPHONE_STARTERS.length)] : null;
    result = { index: chosenIndex, text, starter };
    render();
    showResultPopup();
  }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 80 : 4900);
}

root.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'spin') spin();
  if (action === 'edit') openEditor();
  if (action === 'reset') resetItems();
  if (action === 'draw') drawNewSet();
  if (action === 'popup-close') document.querySelector('.result-popup-backdrop')?.remove();
});

document.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'close' || (action === 'backdrop' && event.target === document.querySelector('.modal-backdrop'))) closeEditor();
  if (action === 'popup-close' && (event.target === document.querySelector('.result-popup-backdrop') || event.target.closest('.popup-close, .popup-confirm'))) document.querySelector('.result-popup-backdrop')?.remove();
  if (action === 'reset-modal') {
    library = [...ACTIVITY_LIBRARY];
    saveLibrary();
    items = chooseItems();
    saveItems();
    closeEditor();
    render();
  }
});

document.addEventListener('input', (event) => {
  if (!event.target.matches('.editor-value')) return;
  const index = Number(event.target.dataset.index);
  draft[index] = event.target.value;
  event.target.closest('.editor-row').querySelector('.editor-count').textContent = `${Array.from(event.target.value).length}/100`;
  const hasEmpty = draft.some((value) => !value.trim());
  document.querySelector('.apply-button').disabled = hasEmpty;
  document.querySelector('.input-hint').hidden = !hasEmpty;
});

document.addEventListener('change', (event) => {
  if (!event.target.matches('.pin-checkbox')) return;
  const index = Number(event.target.dataset.pinIndex);
  if (event.target.checked) {
    if (draftPinned.size >= 8) {
      event.target.checked = false;
      return;
    }
    draftPinned.add(index);
  } else {
    draftPinned.delete(index);
  }
  document.querySelectorAll('.pin-checkbox').forEach((checkbox) => {
    checkbox.disabled = !checkbox.checked && draftPinned.size >= 8;
  });
  document.querySelector('.pin-count').textContent = `${draftPinned.size}/8 題已釘選`;
});

document.addEventListener('submit', (event) => {
  if (event.target.id !== 'edit-form') return;
  event.preventDefault();
  if (draft.some((value) => !value.trim())) return;
  library = draft.map((value) => value.trim());
  pinned = new Set(draftPinned);
  saveLibrary();
  savePinned();
  items = chooseItems();
  result = null;
  saveItems();
  closeEditor();
  render();
});

render();
