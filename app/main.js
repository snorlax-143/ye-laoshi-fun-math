const $ = (s) => document.querySelector(s);
const main = $('#main'),
  dialog = $('#dialog');
const grades = ['全部游戏', '1–2 年级', '3–4 年级', '5–6 年级'];
const areas = [...new Set(catalog.map((c) => c.area))];
const byId = (id) => catalog.find((c) => c.id === id);
const followers = (id) => catalog.filter((c) => c.pre.includes(id));
const labelMap = {
  G04: '周长与面积',
  N16: '异分母分数加减',
  P03: '时、分、秒',
  D06: '可能性大小',
  N03: '进位与退位',
  G10: '数对与位置',
  N04: '乘法与除法',
  G08: '表面积与体积',
  N01: '点数与顺序',
  G06: '多边形的面积',
  D03: '平均数',
  P02: '人民币与找零',
  N17: '分数乘除法',
  G05: '平移、旋转与对称',
  P01: '用算式讲故事',
  G03: '角与图形分类',
  P10: '面积与预算',
  P11: '数据比较',
  P12: '统计与优化',
  P07: '测量与调查',
  D05: '统计图的选择',
};
const topic = (c) => labelMap[c.id] || c.topic;
let progress = { fav: [], stars: {}, sound: true };
const key = 'ye-islands-1';
try {
  Object.assign(progress, JSON.parse(localStorage.getItem(key) || '{}'));
} catch {}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(progress));
  } catch {
    toast('当前窗口只能在本次游戏中保留进度');
  }
}
const hasStar = (id) => !!progress.stars[id];
const count = () => catalog.filter((g) => hasStar(g.id)).length;
const favorite = (id) => progress.fav.includes(id);
let audioCtx;
function chime(notes = [530], volume = 0.04) {
  if (!progress.sound || !window.AudioContext) return;
  try {
    audioCtx ??= new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    notes.forEach((f, i) => {
      const ts = audioCtx.currentTime + i * 0.103,
        osc = audioCtx.createOscillator(),
        vol = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      vol.gain.setValueAtTime(0.0001, ts);
      vol.gain.exponentialRampToValueAtTime(volume, ts + 0.012);
      vol.gain.exponentialRampToValueAtTime(0.0001, ts + 0.35);
      osc.connect(vol).connect(audioCtx.destination);
      osc.start(ts);
      osc.stop(ts + 0.4);
    });
  } catch {}
}
let noticeTimer;
function toast(t) {
  const n = $('#notice');
  clearTimeout(noticeTimer);
  n.textContent = t;
  n.className = 'show';
  noticeTimer = setTimeout(() => (n.className = ''), 2100);
}
function button(act, content, cls = '', name = '', attrs = '') {
  return `<button type="button" data-do="${act}" class="${cls}" ${name ? 'aria-label="' + name + '" title="' + name + '"' : ''} ${attrs}>${content}</button>`;
}
const tool = (act, ico, name) => button(act, icon(ico, 21), 'tool', name);
let page,
  filter = { grade: 0, area: '', term: '' },
  playing,
  roundIndex,
  values,
  phase,
  feedback,
  records,
  demoSet;
const current = () => lessons[playing.id].tasks[roundIndex];
const steps = () => lessons[playing.id].tasks.length;
const known = (id) => (hasStar(id) ? icon('star', 18, '#ffd04d') : '');
function header() {
  $('#top').innerHTML = `<div class="topIn">
    <a class="brand" href="#home">${logo}<strong>叶老师<span>趣味数学</span></strong></a>
    <nav>${[
      ['home', 'game', '游戏大厅'],
      ['map', 'map', '知识地图'],
      ['fav', 'heart', '我的收藏'],
    ]
      .map(([p, i, t]) => `<a href="#${p}" class="${page === p ? 'active' : ''}">${icon(i, 21)}${t}</a>`)
      .join('')}</nav>
    <div class="utility">${button('progress', `<svg width="23" height="24" viewBox="0 0 26 27">${star(13, 12, 11)}</svg><span>${count()} <small>/ 50</small></span>`, 'points', '我的探险星星')}
    ${tool('sound', progress.sound ? 'sound' : 'mute', progress.sound ? '关闭音效' : '打开音效')}${document.fullscreenEnabled ? tool('full', document.fullscreenElement ? 'exit' : 'full', document.fullscreenElement ? '退出全屏' : '全屏显示') : ''}</div>
    </div>`;
}
function heart(id, cls = '') {
  return button(
    'fav/' + id,
    icon('heart', 20, favorite(id) ? 'currentColor' : 'none'),
    'heart ' + cls + (favorite(id) ? ' liked' : ''),
    favorite(id) ? '取消收藏' : '收藏游戏',
    'aria-pressed="' + favorite(id) + '"',
  );
}
function card(c) {
  return `<article class="card"><a class="entry" href="#${c.id}"><div class="coverBox">${thumbnail(c.id)}
    <span class="grade">${grades[c.grade]}</span>${hasStar(c.id) ? '<span class="finished">' + known(c.id) + '已完成</span>' : ''}</div>
    <div class="cardFoot"><div><h2>${c.title}</h2><span>${topic(c)}</span></div><i>${icon('play', 19)}</i></div></a>${heart(c.id)}</article>`;
}
function filterGames() {
  const q = filter.term.trim().toLowerCase();
  const list = games.filter(
    (c) =>
      (!filter.grade || c.grade === filter.grade) &&
      (!filter.area || filter.area === c.area) &&
      (page !== 'fav' || favorite(c.id)) &&
      [c.id, c.title, c.area, c.topic, topic(c), lessons[c.id].goal].join(' ').toLowerCase().includes(q),
  );
  $('#list').innerHTML = list.length
    ? list.map(card).join('')
    : `<div class="empty">${icon(page === 'fav' ? 'heart' : 'search', 36)}<h2>${page === 'fav' && !progress.fav.length ? '点游戏卡片上的爱心，就能在这里找到它。' : '没有找到匹配的游戏'}</h2>${button('clear', page === 'fav' ? '回游戏大厅' : '清除筛选', 'primary')}</div>`;
}
function library() {
  main.innerHTML =
    (page === 'home'
      ? `<section class="hero">${heroArt()}<div class="welcome"><h1>数学探险岛</h1><p>50 个趣味小游戏，玩懂小学数学</p>
    ${button('start', icon('play', 21) + '开始探险', 'start')}</div></section>`
      : `<section class="pageTitle">${icon('heart', 32, '#fe8b80')}<h1>我的收藏</h1><span>${progress.fav.length} 个游戏</span></section>`) +
    `<section class="filters"><div class="pills">${grades.map((name, i) => button('grade/' + i, name, filter.grade === i ? 'selected' : '', '', 'aria-pressed="' + (filter.grade === i) + '"')).join('')}</div>
    <div class="searchTools"><label class="select">${icon('filter', 17)}<select id="area" aria-label="按领域筛选"><option value="">全部领域</option>${areas.map((a) => '<option>' + a + '</option>').join('')}</select>${icon('down', 15)}</label>
    <label class="search">${icon('search', 19)}<input id="term" type="search" placeholder="搜索游戏或知识点" aria-label="搜索游戏或知识点"></label></div></section>
    <section id="list" aria-label="游戏列表"></section><footer>叶老师趣味数学　·　数学探险岛</footer>`;
  $('#area').value = filter.area;
  $('#term').value = filter.term;
  $('#area').onchange = (e) => {
    filter.area = e.target.value;
    filterGames();
  };
  $('#term').oninput = (e) => {
    filter.term = e.target.value;
    filterGames();
  };
  filterGames();
}
function jump(c) {
  return `<a class="jump" href="#${c.id}">${known(c.id)}${c.title}${icon('right', 16)}</a>`;
}
function mapItem(c) {
  return button(
    'node/' + c.id,
    `<span>${c.id}　${c.title} ${known(c.id)}</span><small>${topic(c)}</small>`,
    'node',
  );
}
function knowledge() {
  main.innerHTML = `<section class="pageTitle">${icon('map', 33)}<h1>知识地图</h1><span>按学段选一个知识点，查看先学什么、还能学什么。</span></section>
   <div class="mapgrid">${areas
     .map(
       (a, i) => `<section style="--tint:${[mint, blue, plum, coral][i]}"><h2>${a}</h2>
   ${[1, 2, 3]
     .map(
       (n) =>
         `<h3>${grades[n]}</h3>${catalog
           .filter((c) => c.grade === n && c.area === a)
           .map(mapItem)
           .join('')}`,
     )
     .join('')}</section>`,
     )
     .join('')}</div>`;
}
function pop(title, body) {
  dialog.innerHTML = `<div class="popHead"><h2>${title}</h2>${tool('close', 'close', '关闭')}</div>${body}`;
  if (!dialog.open) dialog.showModal();
}
function info(c, teacher = false) {
  const next = followers(c.id);
  pop(
    c.title,
    `<p class="subline">${grades[c.grade]}　·　${c.topic}</p>
    <h3>学习目标</h3><p>${lessons[c.id].goal}</p>
    ${teacher ? '<h3>课后说一说</h3><p>' + c.evidence + '。</p><h3>配套教具</h3><p>' + c.kit + '</p>' : ''}
    ${c.pre.length ? '<h3>先学这些</h3><div class="jumpList">' + c.pre.map((x) => jump(byId(x))).join('') + '</div>' : ''}
    ${next.length ? '<h3>接着可以学</h3><div class="jumpList">' + next.map(jump).join('') + '</div>' : ''}
    ${teacher ? '<p class="info">演示会展示本关的正确操作和讲解。自己重试通过，才能赢得星星。</p>' + button('demo', icon('play') + '演示本关', 'primary') : '<a class="primary" href="#' + c.id + '">进入游戏 ' + icon('go') + '</a>'}`,
  );
}
function initial(t) {
  return t.controls.map((c) => structuredClone(c.start));
}
let frames = [],
  replaying = false;
function replay() {
  if (replaying) return;
  if (frames.length < 2) {
    toast('动手操作后，就可以回放这一步了');
    return;
  }
  const board = $('#board'),
    last = values;
  const sequence = frames.filter((v, i) => i % Math.ceil(frames.length / 12) === 0 || i === frames.length - 1);
  let j = 0;
  replaying = true;
  $('.gameShell').inert = true;
  const tick = () => {
    if (!board.isConnected) return;
    if (j >= sequence.length) {
      values = last;
      replaying = false;
      $('.gameShell').inert = false;
      draw();
      update();
      return;
    }
    const before = values;
    values = sequence[j++];
    draw(j > 1 ? before : null);
    update();
    setTimeout(tick, Math.max(300, 2600 / sequence.length));
  };
  tick();
}
function startRound(i, restore = false) {
  roundIndex = i;
  phase = 'play';
  feedback = '';
  values = restore && records[i] ? structuredClone(records[i]) : initial(current());
  frames = [structuredClone(values)];
  replaying = false;
  const t = current();
  main.innerHTML = `<section class="game">
    <div class="gameHead">${button('leave', icon('back') + '返回', 'quiet')}<span class="sep"></span>
      <div class="gameName"><h1>${playing.title}</h1><p>${grades[playing.grade]} · ${topic(playing)}</p></div>
      <div class="gameTools">${heart(playing.id, 'inside')}${button('teacher', icon('book') + '教学卡', 'quiet')}</div>
    </div>
    <div class="gameShell"><section class="stage">
      <div class="level"><span>第 ${i + 1} / ${steps()} 关</span><strong>${t.name}</strong><div class="segments">${rep(steps(), (j) => '<i class="' + (j < i ? 'passed' : j === i ? 'now' : '') + '"></i>')}</div></div>
      <h2>${t.prompt}</h2><div class="frame" style="--tint:${palettes[themeNum(playing.id)][1]}">${stageLandscape()}<div id="board"></div></div>
      <div class="stageFoot">${button('prev', icon('back', 17) + '上一关', 'textBtn', '', i ? '' : 'disabled')}${button('retry', icon('reset', 18) + '重新试试', 'textBtn')}${button('replay', icon('play', 16) + '回放操作', 'textBtn')}</div>
    </section><aside class="workbench"><div id="guide"></div><div id="controls"></div>
      <section id="feedback" role="status" aria-live="polite"></section><div id="actions"></div></aside></div>
    <div class="goal">${icon('compass', 21)}<b>动手做</b><span>配套教具 · ${playing.kit}</span>${playing.pre.length ? button('teacher', '查看相关知识' + icon('right', 16), 'related') : ''}</div>
    </section>`;
  draw();
  update();
}
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function draw(from = null) {
  const board = $('#board'),
    oldPositions = new Map(),
    previous = board.firstElementChild;
  board
    .querySelectorAll('[data-move]')
    .forEach((n) => oldPositions.set(n.dataset.move, n.getAttribute('transform')));
  const focus = document.activeElement?.closest('[data-touch]');
  const drag = phase === 'play' && dragTools[playing.id]?.[roundIndex];
  const html =
    current().draw(values, phase !== 'play', from) + (drag ? drag.zones.map((z) => z.shape).join('') : '');
  if (from && board.lastScene === html) return;
  board.lastScene = html;
  if (playing.id === 'D03' && roundIndex === 0 && from) {
    const excess = [];
    from[0].forEach((n, col) => {
      for (let i = n - 1; i >= values[0][col]; i--) excess.push(oldPositions.get('token' + col + '-' + i));
    });
    values[0].forEach((n, col) => {
      for (let i = from[0][col]; i < n; i++) oldPositions.set('token' + col + '-' + i, excess.shift());
    });
  }
  board.innerHTML = `<svg viewBox="0 0 720 332" role="group" aria-label="${current().name}操作区">${html}</svg>`;
  if (!reduced()) {
    animateScene(previous, board, from);
    board.querySelectorAll('[data-move]').forEach((n) => {
      const old = oldPositions.get(n.dataset.move);
      if (old && old !== n.getAttribute('transform')) {
        n.animate(
          [old, n.getAttribute('transform')].map((s) => ({
            transform: s.replace(/(-?[\d.]+) (-?[\d.]+)/, '$1px,$2px'),
          })),
          { duration: 420, easing: 'cubic-bezier(.2,.85,.35,1)' },
        );
      }
    });
  }
  if (focus)
    board
      .querySelector('[data-touch="' + focus.dataset.touch + '"][data-value="' + focus.dataset.value + '"]')
      ?.focus({ preventScroll: true });
}
function control(c, i) {
  const v = values[i];
  if (c.type === 'touch') return `<p class="touchLabel">${icon('compass')}${c.label}</p>`;
  if (c.type === 'step')
    return `<div class="control"><b>${c.label}</b>
    <div class="stepper">${button('step/' + i + '/-1', icon('minus'), '', '减少' + c.label, v <= c.min ? 'disabled' : '')}<output>${v}${c.unit}</output>${button('step/' + i + '/1', icon('plus'), '', '增加' + c.label, v >= c.max ? 'disabled' : '')}</div>
    ${c.max - c.min >= 8 * c.step ? `<input type="range" aria-label="${c.label}" data-range="${i}" min="${c.min}" max="${c.max}" step="${c.step}" value="${v}">` : ''}</div>`;
  return `<div class="control"><b>${c.label}</b><div class="options">
  ${c.items
    .map((item, j) => {
      const on = c.type === 'multi' ? (v >> j) & 1 : c.type === 'pick' && v === j;
      return button(
        'pick/' + i + '/' + j,
        item,
        on ? 'on' : '',
        '',
        c.type === 'action' ? '' : 'aria-pressed="' + !!on + '"',
      );
    })
    .join('')}</div></div>`;
}
function update(keepRange = false) {
  const t = current(),
    solved = phase !== 'play',
    active = document.activeElement?.dataset.do;
  if (!keepRange) {
    const drag = dragTools[playing.id]?.[roundIndex];
    $('#controls').innerHTML = solved
      ? ''
      : (drag ? '<p class="dragTip">' + icon('compass', 17) + drag.text + '</p>' : '') +
        t.controls.map(control).join('');
  } else {
    document.querySelectorAll('[data-range]').forEach((el) => {
      const i = Number(el.dataset.range),
        v = values[i],
        c = t.controls[i],
        box = el.previousElementSibling;
      box.querySelector('output').textContent = v + c.unit;
      box.firstElementChild.disabled = v <= c.min;
      box.lastElementChild.disabled = v >= c.max;
    });
  }
  $('#guide').innerHTML = guide(solved);
  const title = solved
    ? phase === 'demo'
      ? '看懂这一步'
      : '做到了！'
    : feedback === 'miss'
      ? '再观察一下'
      : feedback
        ? '小提示'
        : '想一想';
  let msg = solved ? t.why : feedback ? t.hint : t.question || '先试着操作，观察画面中哪些量变了。';
  if (typeof msg === 'function') msg = msg(values);
  if (feedback === 'miss') msg = diagnosis(playing.id, roundIndex, values) || msg;
  if (phase === 'demo' && playing.id === 'D06' && roundIndex === 1) msg = '这是一组示例记录。' + msg;
  $('#feedback').className = solved ? 'yes' : feedback === 'miss' ? 'miss' : feedback ? 'hint' : 'rest';
  $('#feedback').innerHTML =
    !solved && !feedback ? '' : `<b>${icon(solved ? 'tick' : 'hint', 19)}${title}</b><div>${msg}</div>`;
  $('#actions').innerHTML = solved
    ? (phase === 'demo' ? button('retry', '自己试试', 'secondary') : '') +
      button('next', (roundIndex === steps() - 1 ? '完成游戏' : '下一关') + icon('go'), 'primary')
    : button('hint', icon('hint') + '提示', 'secondary') + button('check', icon('tick') + '检查一下', 'primary');
  if (active) main.querySelector('[data-do="' + active + '"]')?.focus({ preventScroll: true });
}
function change(i, v, absolute = false, range = false) {
  if (phase !== 'play') return;
  const t = current(),
    c = t.controls[i],
    before = structuredClone(values);
  if (c.type === 'multi' || c.toggle) values[i] ^= 1 << v;
  else if (c.type === 'action') values[i] = c.change(values[i], v);
  else if (c.type === 'step') values[i] = clamp(fmt(absolute ? v : values[i] + v * c.step), c.min, c.max);
  else values[i] = v;
  frames.push(structuredClone(values));
  if (frames.length > 240) frames.splice(1, 1);
  records[roundIndex] = structuredClone(values);
  feedback = '';
  draw(before);
  update(range);
  if (!range) chime([430 + i * 70 + (typeof values[i] === 'number' ? (values[i] % 8) * 32 : 0)], 0.026);
}
function verify(t, v) {
  return t.check ? t.check(v) : t.controls.every((c, i) => v[i] === c.goal);
}
function check() {
  if (phase !== 'play') return;
  if (verify(current(), values)) {
    phase = 'solved';
    feedback = '';
    demoSet.delete(roundIndex);
    records[roundIndex] = structuredClone(values);
    chime([523, 659, 784]);
    draw();
    update();
    celebrate();
  } else {
    feedback = 'miss';
    update();
    chime([392, 330], 0.025);
    if (!reduced())
      $('#feedback').animate(
        [{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }],
        { duration: 245 },
      );
  }
  showResult();
}
function showResult() {
  if ($('#actions').getBoundingClientRect().bottom > innerHeight)
    $('#feedback').scrollIntoView({ block: 'center', behavior: reduced() ? 'instant' : 'smooth' });
}
function celebrate() {
  const box = $('.frame');
  if (reduced()) return;
  rep(20, (i) => {
    const flake = document.createElement('i');
    flake.className = 'confetti';
    flake.style.background = paints[i % 6];
    flake.style.left = 3 + ((i * 43) % 94) + '%';
    box.append(flake);
    flake.animate(
      [
        { transform: 'translate(0,-10px) rotate(0)' },
        { transform: 'translate(' + (i % 2 ? 50 : -50) + 'px,440px) rotate(480deg)' },
      ],
      { duration: 950 + (i % 3) * 240, delay: i * 19, fill: 'both' },
    ).onfinish = () => flake.remove();
  });
}
function finish() {
  if (!demoSet.size) {
    progress.stars[playing.id] = 1;
    save();
    header();
    chime([523, 659, 784, 1046]);
  }
  const c = playing,
    next =
      followers(c.id).find((x) => !hasStar(x.id)) ||
      games.find((x) => !hasStar(x.id) && x.id !== c.id) ||
      games[(games.indexOf(c) + 1) % 50];
  pop(
    demoSet.size ? '演示结束' : '赢得探险星星！',
    `<div class="win">${demoSet.size ? icon('book', 48) : '<svg width="96" height="102" viewBox="0 0 96 102">' + star(48, 46, 41) + '</svg>'}<h2>${c.title}</h2>
     <p>${demoSet.size ? '还有 ' + demoSet.size + ' 关使用了演示，独立完成后可以获得星星。' : lessons[c.id].goal}</p></div>
     ${demoSet.size ? button('independent', '从演示关开始练习', 'primary') : `<a href="#${next.id}" class="primary">接着玩 · ${next.title} ${icon('go')}</a>`}
     <div class="pair">${button('again', '再玩一次', 'secondary')}${button('leave', '返回合集', 'secondary')}</div>`,
  );
}
function resetLesson() {
  records = [];
  demoSet = new Set();
  startRound(0);
}
let returnPage = 'home',
  scrollPos = 0;
function route() {
  dialog.close();
  const id = location.hash.slice(1),
    c = byId(id);
  if (c && page !== 'game') {
    returnPage = page || 'home';
    scrollPos = window.scrollY;
  }
  const prev = page;
  page = c ? 'game' : ['map', 'fav'].includes(id) ? id : 'home';
  if (page !== prev && page !== 'game' && prev !== 'game') filter = { grade: 0, area: '', term: '' };
  header();
  document.title = (c ? c.title : '数学探险岛') + ' · 叶老师趣味数学';
  if (c) {
    playing = c;
    resetLesson();
  } else if (page === 'map') knowledge();
  else library();
  window.scrollTo(0, prev === 'game' && page === returnPage ? scrollPos : 0);
  main.focus({ preventScroll: true });
}
document.addEventListener('click', (e) => {
  const hitEl = e.target.closest('[data-touch]'),
    btn = e.target.closest('[data-do]');
  if (hitEl) {
    change(+hitEl.dataset.touch, +hitEl.dataset.value, true);
    return;
  }
  if (e.target.closest('a')) {
    dialog.close();
    return;
  }
  if (!btn || btn.disabled) return;
  const [cmd, a, b] = btn.dataset.do.split('/');
  switch (cmd) {
    case 'sound':
      progress.sound = !progress.sound;
      save();
      header();
      chime([659, 784]);
      toast(progress.sound ? '音效已开启' : '音效已关闭');
      break;
    case 'full':
      (document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      ).catch(() => toast('当前窗口不支持全屏'));
      break;
    case 'grade':
      filter.grade = +a;
      document.querySelectorAll('.pills button').forEach((el, i) => {
        el.classList.toggle('selected', +a === i);
        el.setAttribute('aria-pressed', +a === i);
      });
      filterGames();
      break;
    case 'start':
      location.hash = (games.find((c) => !hasStar(c.id)) || games[0]).id;
      break;
    case 'clear':
      filter = { grade: 0, area: '', term: '' };
      if (page === 'fav') location.hash = 'home';
      else library();
      break;
    case 'node':
      info(byId(a));
      break;
    case 'fav':
      progress.fav = favorite(a) ? progress.fav.filter((x) => x !== a) : [...progress.fav, a];
      save();
      chime([659, 830]);
      toast(favorite(a) ? '已加入收藏' : '已取消收藏');
      if (page === 'fav') filterGames();
      else btn.outerHTML = heart(a, page === 'game' ? 'inside' : '');
      break;
    case 'progress':
      pop(
        '我的探险星星',
        `<p>完成一款游戏的所有关卡，就能收集一颗星。已点亮 ${count()} / 50 颗。</p>${[1, 2, 3]
          .map(
            (n) =>
              '<h3>' +
              grades[n] +
              '</h3><div class="jumpList">' +
              catalog
                .filter((c) => c.grade === n)
                .map(jump)
                .join('') +
              '</div>',
          )
          .join('')}`,
      );
      break;
    case 'close':
      dialog.close();
      break;
    case 'teacher':
      info(playing, true);
      break;
    case 'step':
    case 'pick':
      change(+a, +b);
      break;
    case 'hint':
      feedback = 'hint';
      update();
      showResult();
      break;
    case 'check':
      check();
      break;
    case 'demo': {
      dialog.close();
      demoSet.add(roundIndex);
      phase = 'demo';
      const before = values;
      values = current().controls.map((c) => structuredClone(c.goal));
      frames.push(values);
      draw(before);
      update();
      showResult();
      break;
    }
    case 'prev':
      if (roundIndex > 0) startRound(roundIndex - 1, true);
      break;
    case 'next':
      if (phase === 'play') break;
      if (roundIndex < steps() - 1) {
        startRound(roundIndex + 1);
        window.scrollTo(0, 0);
      } else finish();
      break;
    case 'retry':
      startRound(roundIndex);
      records[roundIndex] = null;
      break;
    case 'again':
      dialog.close();
      resetLesson();
      break;
    case 'independent':
      dialog.close();
      startRound(Math.min(...demoSet));
      break;
    case 'replay':
      replay();
      break;
    case 'leave':
      dialog.close();
      location.hash = returnPage;
      break;
  }
});
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-touch]')) {
    e.preventDefault();
    e.target.closest('[data-touch]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
});
document.addEventListener('input', (e) => {
  if (e.target.matches('[data-range]')) change(+e.target.dataset.range, +e.target.value, true, true);
});
document.addEventListener('fullscreenchange', header);
window.addEventListener('hashchange', route);
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

function stageLandscape() {
  const theme = themeNum(playing.id),
    [top, , base] = palettes[theme];
  return `<svg class="landscape" viewBox="0 0 740 382" preserveAspectRatio="none" aria-hidden="true">
    <defs>${grad('stageSky', [top, '#faffff', '#fff8d9'])}<radialGradient id="studio"><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient></defs>
    ${rect(0, 0, 740, 382, 'url(#stageSky)') + cloud(7, 89, 0.87) + cloud(675, 78, 0.65) + cloud(625, 87, 0.48) + dot(696, 42, 24, '#fffaad')}
    ${path('M0 302Q45 260 97 309T258 313Q313 224 365 289T546 281Q655 221 740 286V382H0Z', base)}
    ${path('M0 314Q75 273 168 332T393 329T618 343Q704 293 740 317V382H0Z', '#2ab292')}
    ${pine(27, 335, 1.4) + pine(58, 333, 0.85) + pine(710, 329, 1.7) + pine(679, 336, 1)}
    ${path('M0 343Q72 317 158 355Q277 374 427 350Q616 315 740 351V382H0Z', '#a3d159')}
    ${el(370, 181, 455, 322, 'url(#studio)')}</svg>`;
}
function guide(solved) {
  const text = solved
    ? phase === 'demo'
      ? '这是示例，换你来试试。'
      : roundIndex === steps() - 1
        ? '最后一关也完成了！'
        : '看懂原因，再去下一关。'
    : lessons[playing.id].goal;
  return `<div class="buddy"><svg viewBox="-55 -94 110 150" width="61" height="82" aria-hidden="true">${dot(0, 0, 53, '#c2eceb') + rabbit() + path('M-28 32Q0 42 30 30L26 44Q2 53-25 45Z', rose)}</svg><span>${text}</span></div>`;
}
function animateScene(previous, board, from) {
  const svg = board.firstElementChild;
  if (!previous) {
    svg.animate(
      [
        { opacity: 0.2, transform: 'translateY(10px) scale(.935)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 590, easing: 'cubic-bezier(.18,.86,.28,1)' },
    );
    return;
  }
  if (!from && phase === 'solved') {
    svg.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.024)', offset: 0.45 }, { transform: 'scale(1)' }],
      { duration: 680, easing: 'ease-in-out' },
    );
  }
  if (!from) return;
  const id = playing.id;
  // 只转动指针或滚轮，刻度始终固定。
  board.querySelectorAll('[data-turn]').forEach((n) => {
    const old = previous.querySelector('[data-turn="' + n.dataset.turn + '"]');
    if (!old) return;
    const before = +old.dataset.angle,
      now = +n.dataset.angle;
    if (now !== before)
      n.animate([{ transform: 'rotate(' + before + 'deg)' }, { transform: 'rotate(' + now + 'deg)' }], {
        duration: 420,
        easing: 'cubic-bezier(.2,.85,.35,1)',
      });
  });
  const a = previous.querySelectorAll('rect,ellipse,text,path'),
    b = svg.querySelectorAll('rect,ellipse,text,path');
  if (a.length === b.length) {
    b.forEach((el, i) => {
      const old = a[i];
      if (el.nodeName !== old.nodeName || el.closest('[data-move],[data-turn]')) return;
      if (el.nodeName === 'text' && el.textContent !== old.textContent) {
        el.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 270 });
      } else if (old.getAttribute('fill') !== el.getAttribute('fill')) {
        const color = old.getAttribute('fill');
        if (color !== 'none') el.animate([{ fill: color }, { fill: el.getAttribute('fill') }], { duration: 350 });
      }
    });
  }
  // 纸带从原来的端点伸缩，分格保持不变。
  if (['N10', 'N11', 'N15', 'N16', 'N17', 'N18', 'G11', 'D04'].includes(id)) {
    svg.querySelectorAll('rect').forEach((el) => {
      if (![leaf, sky, sun].includes(el.getAttribute('fill'))) return;
      const x = el.getAttribute('x'),
        y = el.getAttribute('y');
      const old = previous.querySelector(
        'rect[x="' + x + '"][y="' + y + '"][fill="' + el.getAttribute('fill') + '"]',
      );
      const w = old?.width.baseVal.value || 0;
      if (w === el.width.baseVal.value) return;
      el.style.transformBox = 'fill-box';
      el.style.transformOrigin = 'left center';
      el.animate(
        [{ transform: 'scaleX(' + w / (el.width.baseVal.value || 1) + ')' }, { transform: 'scaleX(1)' }],
        { duration: 330, easing: 'ease-out' },
      );
    });
  }
  if (id === 'N03' && roundIndex === 1 && from[0] === 0 && values[0] === 1) {
    for (let j = 0; j < 10; j++) {
      const stick = previous.querySelector('[data-move="rod' + j + '"]').cloneNode(true);
      svg.append(stick);
      stick.animate(
        [
          { transform: 'translate(' + (383 + 30 * j) + 'px,107px)' },
          { transform: 'translate(' + (250 + j * 4) + 'px,135px)', opacity: 1, offset: 0.86 },
          { transform: 'translate(' + (250 + j * 4) + 'px,135px)', opacity: 0 },
        ],
        { duration: 650, delay: j * 24, fill: 'both', easing: 'ease-in-out' },
      ).onfinish = () => stick.remove();
    }
    svg
      .querySelector('[data-move="bundle3"]')
      .animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 640, fill: 'both' });
  }
  if (id === 'D06' && roundIndex === 1 && from[0].length < values[0].length) {
    const ball = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    ball.innerHTML = globe(0, 0, 22, values[0].at(-1) ? paints[3] : paints[2]);
    svg.append(ball);
    ball.animate(
      [
        { transform: 'translate(164px,117px)', opacity: 0 },
        { transform: 'translate(164px,48px)', opacity: 1, offset: 0.4 },
        { transform: 'translate(164px,48px)', opacity: 1, offset: 0.7 },
        { transform: 'translate(164px,117px)', opacity: 0 },
      ],
      { duration: 850, easing: 'ease-in-out' },
    ).onfinish = () => ball.remove();
  }
}

// 拖动、点按、键盘和按钮共用同一份状态。
function zone(i, x, y, w, h, read, mode = 'ew') {
  return {
    i,
    read,
    shape: rect(
      x,
      y,
      w,
      h,
      'transparent',
      0,
      `data-drag="${i}" style="touch-action:none;cursor:${mode === 'grab' ? 'grab' : mode === 'tap' ? 'pointer' : mode + '-resize'}" aria-hidden="true"`,
    ),
  };
}
const band = (n, y, i = 0) => zone(i, 91, y - 9, 618, 67, (x) => Math.round(((x - 118) * n) / 560));

const paintRows = (x, y, cols, rows, w, h) => ({
  text: '在方格上点选或拖动涂色',
  zones: [
    zone(
      0,
      x - 6,
      y - 9,
      w + 12,
      h + 18,
      (u, v) =>
        clamp(Math.floor(((u - x) * cols) / w) + 1, 1, cols) +
        cols * clamp(Math.floor(((v - y) * rows) / h), 0, rows - 1),
    ),
  ],
});
function clockDial(offset = 0) {
  return {
    text: '沿钟面拖动，或点钟面上的数字',
    zones: [
      zone(
        0,
        132,
        20,
        274,
        274,
        (x, y, old) => {
          let min = ((Math.atan2(x - 269, 157 - y) * 30) / Math.PI + 120 - offset) % 60;
          if (min < 2.5 && old > 45) min = 60;
          return min;
        },
        'grab',
      ),
    ],
  };
}
const tenGrid = paintRows(337, 37, 10, 10, 260, 260);
const dragTools = {
  N03: {
    1: { text: '点散棒捆好，点整捆拆开', zones: [zone(0, 30, 58, 660, 201, (x) => (x > 347 ? 1 : 0), 'grab')] },
  },
  N09: { 1: { text: '左右拖动分界线', zones: [zone(0, 54, 62, 612, 193, (x) => (x - 66) / 24.5)] } },
  N10: {
    0: { text: '在上方纸带点选或拖动', zones: [zone(0, 60, 70, 597, 76, (x) => (x - 72) / 57.6)] },
    1: { text: '拖动绿色纸带的终点', zones: [band(10, 174)] },
  },
  N11: {
    0: { text: '直接在蓝色轨道上涂色', zones: [band(7, 205)] },
    1: { text: '直接在下方纸带上涂色', zones: [band(8, 176)] },
  },
  N15: { 0: { text: '拖动绿色纸带的终点', zones: [band(4, 169)] } },
  N16: {
    1: {
      text: '拖动黄条，再涂满同样长的绿条',
      zones: [zone(0, 98, 65, 602, 80, (x) => ((x - 118) * 6) / 560 - 1), band(6, 179, 1)],
    },
    2: {
      text: '上面从右往左剪，下面从左往右涂',
      zones: [zone(0, 98, 70, 602, 80, (x) => 9 - ((x - 118) * 12) / 560), band(12, 183, 1)],
    },
  },
  N17: {
    0: { text: '拖动蓝框右侧', zones: [zone(0, 221, 61, 278, 207, (x) => Math.ceil((x - 222) / 69))] },
    1: { text: '在蓝框里上下拖动', zones: [zone(0, 221, 61, 207, 207, (x, y) => Math.ceil((y - 61) / 69), 'ns')] },
    2: { text: '在下方纸带上涂色', zones: [band(8, 177)] },
  },
  N18: {
    0: { text: '在下方纸带上涂色', zones: [band(12, 171)] },
    1: { text: '在格子上点选整包', zones: [zone(0, 96, 70, 530, 69, (x) => Math.ceil((x - 96) / 132))] },
  },
  G02: { 2: { text: '左右拖动铅笔', zones: [zone(0, 52, 91, 616, 80, (x) => (x - 72) / 48 - 3)] } },
  G03: {
    0: {
      text: '拖动橙色边或点量角器',
      zones: [zone(0, 107, 25, 508, 231, (x, y) => (Math.atan2(256 - y, x - 360) * 180) / Math.PI, 'grab')],
    },
  },
  G04: {
    1: {
      text: '直接点花坛，或向下拖动铺草',
      zones: [zone(0, 148, 69, 274, 186, (x, y) => Math.ceil((y - 70) / 45), 'ns')],
    },
    3: paintRows(252, 56, 10, 10, 220, 220),
  },
  G06: { 0: { text: '把左边的三角形拖到右边', zones: [zone(0, 165, 92, 353, 128, (x) => (x > 341 ? 1 : 0))] } },
  G07: { 0: { text: '沿着水平线拖动圆', zones: [zone(0, 44, 84, 600, 163, (x) => (x - 122) / (35 * Math.PI))] } },
  G08: {
    2: {
      text: '在积木上向上拖动加层',
      zones: [zone(0, 260, 55, 204, 216, (x, y) => Math.ceil((264 - y) / 44), 'ns')],
    },
  },
  G09: {
    1: {
      text: '点圆锥形杯添水，点圆柱倒回',
      zones: [zone(0, 99, 51, 504, 214, (x, y, old) => (x < 355 ? old + 1 : old - 1), 'tap')],
    },
  },
  D02: { 1: { text: '拖动蓝色直条的顶端', zones: [zone(0, 305, 40, 120, 208, (x, y) => (244 - y) / 37, 'ns')] } },
  D04: { 0: tenGrid, 1: tenGrid, 3: tenGrid },
  P03: { 0: clockDial(), 1: clockDial(), 2: clockDial(45) },
  P08: { 2: { text: '上下拖动电梯', zones: [zone(0, 185, 28, 485, 275, (x, y) => ((155 - y) * 3) / 55, 'ns')] } },
  P09: {
    1: { text: '左右拖动房子', zones: [zone(0, 88, 96, 406, 158, (x) => (x - 94) / 48)] },
    2: { text: '左右拖动房子', zones: [zone(0, 88, 96, 406, 158, (x) => (x - 94) / 48)] },
  },
};
let pointerDrag = null;
function positionOnBoard(e) {
  return new DOMPoint(e.clientX, e.clientY).matrixTransform($('#board>svg').getScreenCTM().inverse());
}
function movePiece(e) {
  const d = pointerDrag;
  if (!d || e.pointerId !== d.pointer || !d.board.isConnected || replaying || phase !== 'play') return;
  const { x, y } = positionOnBoard(e),
    { i } = d.zone,
    c = current().controls[i];
  const next = d.zone.read(x, y, values[i]) + d.offset;
  const v = clamp(c.min + Math.round((next - c.min) / c.step) * c.step, c.min, c.max);
  if (values[i] !== v) change(i, v, true);
}
document.addEventListener('pointerdown', (e) => {
  const target = e.target.closest('[data-drag]');
  if (!target || !e.isPrimary || e.button !== 0 || phase !== 'play' || replaying) return;
  const board = $('#board'),
    i = +target.dataset.drag;
  const z = dragTools[playing.id][roundIndex].zones.find((z) => z.i === i);
  const { x, y } = positionOnBoard(e);
  let offset = 0;
  if ((playing.id === 'N16' && roundIndex === 1 && i === 0) || (playing.id === 'G02' && roundIndex === 2)) {
    const delta = values[i] - z.read(x, y, values[i]);
    if (Math.abs(delta) < (playing.id === 'G02' ? 3 : 1)) offset = delta;
  }
  pointerDrag = { zone: z, pointer: e.pointerId, board, offset };
  board.setPointerCapture(e.pointerId);
  movePiece(e);
  if (playing.id === 'G09') pointerDrag = null;
});
document.addEventListener('pointermove', movePiece);
for (const evt of ['pointerup', 'pointercancel', 'lostpointercapture'])
  document.addEventListener(evt, (e) => {
    if (pointerDrag?.pointer === e.pointerId) pointerDrag = null;
  });
route();

// 针对常见错误说出图中还没对齐的地方，保留学生当前的操作。
function diagnosis(id, index, [a, b]) {
  const t = lessons[id].tasks[index];
  const c = t.controls[0];
  if (c.toggle && a !== c.goal) {
    const extra = bits(a & ~c.goal),
      missing = bits(c.goal & ~a);
    if (extra) return '选中的物品里，有 ' + extra + ' 件不符合条件。再看一眼这次的分类标准。';
    if (id === 'G04') return '还有 ' + missing + ' 条边没装围栏。沿着花坛走一圈，看看哪里有缺口。';
    if (id === 'G08')
      return '你选了 ' + bits(a) + ' 个面。还有 ' + missing + ' 个面符合要求，再数一数每个面的方格。';
    if (id === 'N01') return '已经点亮 ' + bits(a) + ' 盏。还有 ' + missing + ' 盏灰色的灯。';
    return '还有 ' + missing + ' 件符合条件。' + t.hint;
  }
  if (id === 'N01' && a && index > 0)
    return (
      '你选的灯在左起第 ' + a + ' 盏。' + (index === 1 ? '先数数左边有没有 6 盏。' : '注意这次从右边开始数。')
    );
  if (id === 'N03' && index === 0)
    return a < 15
      ? '你数了 ' + a + ' 根。第一排有 8 根，第二排有 7 根，把两排都算上。'
      : '只数个位的散棒。别把左边整捆的小棒也加进来。';
  if (id === 'N04') {
    const total = index === 2 ? 18 : 12,
      delta = total - a * [3, 4, 3][index];
    return delta > 0
      ? '还有 ' + delta + ' 个点心没摆上桌。' + t.hint
      : '现在比订单多了 ' + -delta + ' 个。' + t.hint;
  }
  if (id === 'N07' && index === 1 && a === 14) return '14 箱只能装下 84 件。题目要求全部运走，剩下 1 件怎么办？';
  if (id === 'N08' && index === 2 && a === 0)
    return '每盒都装好了。现在把两盒里的 12 个蓝糖和 4 个黄糖分别加起来。';
  if (id === 'N09' && index === 2 && a === 0) return '4 是黄色区域的列数。每列还有 7 格，格数需要再做一步乘法。';
  if (id === 'N11' && index === 2)
    return a !== 5
      ? '看十分位一列，2 个十分之一加 3 个十分之一。'
      : '十分位对齐了。再看百分位，0 个百分之一加 5 个百分之一。';
  if (id === 'N13' && c.type === 'multi')
    return a & ~c.goal
      ? '看看选中的摆法，最后一行有没有落单的橙红色小球？'
      : '还有没选中的长方形。检查每行的数量是不是完全一样。';
  if (id === 'N14' && index < 2) {
    const f = index ? [4, 6] : [6, 8];
    const miss = f.filter((n) => a % n);
    return miss.length
      ? '第 ' +
          a +
          ' 分钟，还没有等到每 ' +
          miss.join(' 分钟和每 ') +
          ' 分钟一班的车同时发车。看黄色框里的两行圆点。'
      : '两个点确实对齐了。再看前面有没有更早的重合点。';
  }
  if (id === 'N16' && index === 0 && a >= 0)
    return [
      '3 格能分出三分之一，但半条的终点在一格中间。试试 2 的倍数。',
      '4 格能平分成两份，三分之一的终点却对不齐。试试 3 的倍数。',
      '5 格既不能平分成两份，也不能平分成三份。找 2 和 3 共同的倍数。',
    ][a];
  if (id === 'N16' && index === 1)
    return a > 3
      ? '蓝条和黄条之间还空着一格。把黄条往左移。'
      : a < 3
        ? '黄条盖住了蓝条。把它往右移到两条正好相接的位置。'
        : '两条已经接好。让下方绿条从 0 涂到黄条末端。';
  if (id === 'N16' && index === 2 && a === 2)
    return '剪下的长度对了。数一数没被红色盖住的蓝格，把下面的绿条调成相同的长度。';
  if (id === 'N20') return '红色现在有 ' + a + ' 滴，蓝色有 ' + (c.max - a) + ' 滴。' + t.hint;
  if (id === 'G02' && index === 1 && a === 9) return '9 是终点的读数。铅笔从 2 开始，要把前面的两格去掉。';
  if (id === 'G04' && index === 2)
    return '现在用了 20 米围栏，面积是 ' + a * (10 - a) + ' 平方米。试着让两条相邻边的长度更接近。';
  if (id === 'G06' && index > 0 && a === 2)
    return '黄色和绿色合起来是 ' + (index === 2 ? 40 : 24) + '。两块一样大，求绿色一块还要做什么？';
  if (id === 'G08' && index === 1 && a === 63) return '六个面都涂好了。每种颜色原来都有两面，别只加一次。';
  if (id === 'G10' && a === Number(String(c.goal).split('').reverse().join('')))
    return '行和列调换了。第一个数决定左右位置，第二个数决定上下位置。';
  if (id === 'D03' && index === 0)
    return '现在最多的一列有 ' + Math.max(...a) + ' 枚，最少的有 ' + Math.min(...a) + ' 枚。试着从高处搬到低处。';
  if (id === 'P03' && index === 2 && a === 25) return '走的时间对了。看右侧的数字时钟，注意已经跨过了 4 时整。';
  if (id === 'P11' && index === 1 && a === 1)
    return '小叶投中的球数更多，但也投了更多次。比较投中次数占各自出手次数的比例。';
  return '';
}
