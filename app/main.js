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
let progress = { fav: [], stars: {}, sheets: {}, sound: true };
const key = 'ye-islands-1';
try {
  const saved = JSON.parse(localStorage.getItem(key) || '{}');
  for (const field of ['sound', 'voice']) if (typeof saved[field] === 'boolean') progress[field] = saved[field];
  if (Array.isArray(saved.fav)) progress.fav = [...new Set(saved.fav.filter(byId))];
  for (const c of catalog) {
    if (saved.stars?.[c.id]) progress.stars[c.id] = 1;
    const sheet = saved.sheets?.[c.id];
    const length = lessons[c.id].rounds.length * lessons[c.id].rounds[0].length;
    if (Number.isInteger(sheet) && sheet > 0 && sheet < 2 ** length) progress.sheets[c.id] = sheet;
  }
  if (Object.hasOwn(friends, saved.friend)) progress.friend = saved.friend;
  if (validQuestion(saved.resume)) progress.resume = saved.resume;
  if (Array.isArray(saved.review)) progress.review = saved.review;
} catch {}
progress.voice ??= progress.sound;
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
  // 讲解开始时弱化提示音，避免盖住开头的数字。
  if (reading || (page === 'game' && progress.voice)) volume *= 0.35;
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
  records;
let question, completed, learning;
const rounds = () => lessons[playing.id].rounds;
const steps = () => rounds().length;
const size = () => rounds()[0].length;
const total = () => steps() * size();
const keyOf = (r = roundIndex, q = question) => r * size() + q;
const current = () => rounds()[roundIndex][question];
const passed = (n) => !!(completed & (1 << n));
function pending(after = -1) {
  for (let offset = 1; offset <= total(); offset++) {
    const n = (after + offset) % total();
    if (!passed(n)) return n;
  }
  return -1;
}
function nextIndex() {
  if (phase === 'demo') return keyOf() + 1 < total() ? keyOf() + 1 : -1;
  return pending(keyOf());
}
const known = (id) => (hasStar(id) ? icon('star', 18, '#ffd04d') : '');
function header() {
  $('#top').classList.toggle('playing', page === 'game');
  $('#top').innerHTML = `<div class="topIn">
    <a class="brand" href="#home">${logo}<strong>叶老师<span>趣味数学</span></strong></a>
    <nav>${[
      ['home', 'game', '游戏大厅'],
      ['map', 'map', '知识地图'],
      ['fav', 'heart', '我的收藏'],
    ]
      .map(
        ([p, i, t]) =>
          `<a href="#${p}" aria-label="${t}" title="${t}" class="${page === p ? 'active' : ''}">${icon(i, 21)}${t}</a>`,
      )
      .join('')}</nav>
    <div class="utility">${button('progress', `<svg width="23" height="24" viewBox="0 0 26 27">${star(13, 12, 11)}</svg><span>${count()} <small>/ 50</small></span>`, 'points', '我的探险星星')}
    ${tool('sound', progress.sound ? 'note' : 'noteOff', progress.sound ? '关闭音效' : '打开音效')}${document.fullscreenEnabled ? tool('full', document.fullscreenElement ? 'exit' : 'full', document.fullscreenElement ? '退出全屏' : '全屏显示') : ''}</div>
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
function matchingGames() {
  const q = filter.term.trim().toLowerCase();
  return games.filter(
    (c) =>
      (!filter.grade || c.grade === filter.grade) &&
      (!filter.area || filter.area === c.area) &&
      (page !== 'fav' || favorite(c.id)) &&
      [c.id, c.title, c.area, c.topic, topic(c), lessons[c.id].goal].join(' ').toLowerCase().includes(q),
  );
}
function filterGames() {
  const list = matchingGames();
  welcomeChoice(list);
  $('#list').innerHTML = list.length
    ? list.map(card).join('')
    : `<div class="empty">${icon(page === 'fav' ? 'heart' : 'search', 36)}<h2>${page === 'fav' && !progress.fav.length ? '点爱心收藏游戏' : '没有找到匹配的游戏'}</h2>${button('clear', page === 'fav' ? '回游戏大厅' : '清除筛选', 'primary')}</div>`;
}
function library() {
  main.innerHTML =
    (page === 'home'
      ? `<section class="hero">${heroArt()}<div class="welcome"><h1>数学探险岛</h1><p>50 款游戏 · 608 道练习</p>
    <div class="welcomeButtons">${button('start', icon('play', 21) + '开始探险', 'start')}${friendPicker()}</div></div></section>`
      : `<section class="pageTitle">${icon('heart', 32, '#fe8b80')}<h1>我的收藏</h1><span>${progress.fav.length} 个游戏</span></section>`) +
    `<section class="filters"><div class="pills">${grades.map((name, i) => button('grade/' + i, name, filter.grade === i ? 'selected' : '', '', 'aria-pressed="' + (filter.grade === i) + '"')).join('')}</div>
    <div class="searchTools"><label class="select">${icon('filter', 17)}<select id="area" aria-label="按领域筛选"><option value="">全部领域</option>${areas.map((a) => '<option>' + a + '</option>').join('')}</select>${icon('down', 15)}</label>
    <label class="search">${icon('search', 19)}<input id="term" type="search" placeholder="搜索游戏或知识点" aria-label="搜索游戏或知识点"></label></div></section>
    <div id="review"></div><section id="list" aria-label="游戏列表"></section><footer>叶老师趣味数学　·　数学探险岛</footer>`;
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
  main.innerHTML = `<section class="pageTitle">${icon('map', 33)}<h1>知识地图</h1><span>点击查看关联知识</span></section>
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
  stopReading();
  dialog.innerHTML = `<div class="popHead"><h2 id="dialogTitle">${title}</h2>${tool('close', 'close', '关闭')}</div>${body}`;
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
    ${teacher ? '<p class="info">每题都自己操作并检查通过，就能点亮星星。</p>' + button('demo', icon('play') + '演示本题', 'primary') : '<a class="primary" href="#' + c.id + '">进入游戏 ' + icon('go') + '</a>'}`,
  );
}
let frames = [],
  replaying = false;
function replay() {
  if (replaying) return;
  if (frames.length < 2) return;
  stopReading();
  cancelChip();
  const bar = document.createElement('div');
  bar.className = 'replayTools';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', '操作回放');
  bar.innerHTML =
    tool('backFrame', 'left', '前一步') +
    tool('playFrames', 'play', '播放') +
    tool('forwardFrame', 'right', '后一步') +
    '<output></output>' +
    tool('endReplay', 'close', '结束回放');
  $('.stageFoot').append(bar);
  $('.gameShell').classList.add('replaying');
  const locked = [...document.querySelectorAll('#board, #controls, #partner, .levelNav, [data-do="teacher"]')];
  locked.forEach((node) => {
    node.inert = true;
  });
  replaying = { bar, locked, last: values, pos: 0, paused: reduced() };
  showPartner();
  replayFrame(0);
  $('[data-do="playFrames"]').focus({ preventScroll: true });
}
function replayFrame(n, pause = false) {
  const state = replaying;
  if (!state) return;
  clearTimeout(state.timer);
  const before = values;
  const end = frames.length - 1;
  if (pause) state.paused = true;
  state.pos = clamp(n, 0, end);
  values = frames[state.pos];
  draw(before);
  $('#controls').innerHTML = current().controls.map(control).join('');
  $('[data-do="backFrame"]').disabled = !state.pos;
  $('[data-do="forwardFrame"]').disabled = state.pos === end;
  const toggle = $('[data-do="playFrames"]');
  toggle.innerHTML = icon(state.paused ? 'play' : 'pause', 20);
  toggle.title = state.paused ? (state.pos === end ? '从头播放' : '继续播放') : '暂停回放';
  toggle.setAttribute('aria-label', toggle.title);
  state.bar.querySelector('output').textContent = state.pos + ' / ' + end;
  if (!state.paused)
    state.timer = setTimeout(
      () => {
        if (state !== replaying) return;
        if (state.pos === end) endReplay();
        else replayFrame(state.pos + 1);
      },
      clamp(4800 / frames.length, 430, 1250),
    );
}
function endReplay(restore = true) {
  if (!replaying) return;
  const state = replaying;
  clearTimeout(state.timer);
  replaying = false;
  values = state.last;
  if (!restore) return;
  state.bar.remove();
  state.locked.forEach((node) => {
    node.inert = false;
  });
  $('.gameShell').classList.remove('replaying');
  draw();
  update();
  $('[data-do="replay"]').focus({ preventScroll: true });
}

function record() {
  if (!replaying) records[keyOf()] = { values, phase, frames, feedback, learning };
}
function goTo(n, practice = false) {
  if (n < 0 || n >= total() || replaying) return;
  record();
  startRound(Math.floor(n / size()), n % size(), practice && records[n]?.phase === 'demo');
}
function jumpRound(i) {
  const set = rounds()[i];
  if (!set) return;
  const first = set.findIndex((_, q) => !passed(keyOf(i, q)));
  goTo(keyOf(i, Math.max(first, 0)));
}
function startRound(i, q = 0, clear = false) {
  stopReading();
  cancelChip();
  pointerDrag = null;
  roundIndex = i;
  question = q;
  const sawDemo = records[keyOf()]?.phase === 'demo';
  if (clear) delete records[keyOf()];
  const rec = records[keyOf()];
  phase = rec?.phase ?? 'play';
  feedback = rec?.feedback ?? '';
  learning = rec?.learning ?? { assisted: !!sawDemo, checked: null, roundDone: false };
  values = rec?.values ?? initial(current());
  frames = rec?.frames ?? [structuredClone(values)];
  replaying = false;
  const t = current();
  main.innerHTML = `<section class="game${reviewing ? ' reviewing' : ''}" data-grade="${playing.grade}">
   <div class="gameHead">${tool('leave', 'back', '返回游戏大厅')}
   <div class="gameName"><h1>${playing.title}</h1></div>
   <div class="gameTools">${voiceSwitch()}${heart(playing.id, 'inside')}${tool('teacher', 'book', '教学卡')}</div></div>
   <div class="gameShell">
   <section class="stage">
    <div class="level">
     <span>${reviewing ? icon('flower', 16) + '回想一题' : icon('flag', 16) + ' 第 ' + (i + 1) + '/' + steps() + ' 关'}</span><strong>${t.name}</strong>
     <div class="levelNav">${button('prev', icon('left'), 'tool', '上一关', i ? '' : 'disabled')}${button('advance', icon('right'), 'tool', '下一关', i + 1 < steps() ? '' : 'disabled')}</div>
    </div>
    <div class="questionText"><h2 tabindex="-1">${t.prompt}</h2>${readButton('prompt')}</div>
    <div class="frame">${stageLandscape()}<div id="board"></div></div>
    <div class="stageFoot"><div id="questions" role="group" aria-label="本关练习"></div>
    <div class="playTools">${tool('undo', 'undo', '撤销一步')}${tool('retry', 'reset', '重做本题')}${tool('replay', 'replay', '回放操作')}</div></div>
   </section>
   <aside class="workbench">
    <button type="button" class="partner" id="partner" data-do="greet"></button>
    <div id="controls"></div>
    <section id="feedback" role="status" aria-live="polite" aria-atomic="true"></section>
    <div id="actions"></div>
   </aside></div>
   </section>`;
  draw();
  update();
  readAloud('prompt');
}
function questionBar() {
  if (reviewing) {
    $('#questions').innerHTML = `<span>第 ${roundIndex + 1} 关 · 第 ${question + 1} 题</span>`;
    return;
  }
  $('#questions').innerHTML =
    `<span>题</span>` +
    rounds()
      [roundIndex].map((_, q) => {
        const n = keyOf(roundIndex, q),
          done = passed(n),
          active = q === question;
        const label = `第 ${q + 1} 题${done ? '，已完成' : ''}`;
        return button(
          'question/' + q,
          q + 1 + (done ? icon('tick', 14) : ''),
          'qbtn' + (done ? ' done' : '') + (active ? ' current' : ''),
          label,
          'aria-pressed="' + active + '"',
        );
      })
      .join('');
}
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function draw(from = null) {
  const board = $('#board'),
    oldPositions = new Map(),
    previous = board.firstElementChild;
  board
    .querySelectorAll('[data-move]')
    .forEach((n) => oldPositions.set(n.dataset.move, n.getAttribute('transform')));
  const focus = document.activeElement?.closest('[data-touch],[data-stack]');
  if (chip?.ghost) oldPositions.set(chip.source.dataset.move, chip.ghost.getAttribute('transform'));
  cancelChip();
  const drag = phase === 'play' && interaction();
  const showSolution = phase !== 'play' && (!replaying || verify(current(), values));
  const html = current().draw(values, showSolution, from) + (drag ? drag.zones.map((z) => z.shape).join('') : '');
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
  if (phase !== 'play')
    board.querySelectorAll('[data-touch]').forEach((el) => {
      el.removeAttribute('tabindex');
      el.removeAttribute('role');
      el.classList.remove('hit');
    });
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
  if (focus && phase === 'play')
    board
      .querySelector(
        focus.hasAttribute('data-stack')
          ? '[data-stack="' + focus.dataset.stack + '"]'
          : focus.dataset.key
            ? '[data-key="' + focus.dataset.key + '"]'
            : '[data-touch="' + focus.dataset.touch + '"][data-value="' + focus.dataset.value + '"]',
      )
      ?.focus({ preventScroll: true });
}

function control(c, i) {
  const v = values[i];
  if (current().axes) return coordinateControls(v);
  if (c.type === 'touch') return '';
  const several = current().controls.length > 1;
  const done = several && confirmedStep(i);
  const cue = !replaying && feedback && stepForCue() === i && !done;
  const classes = ['control'];
  if (cue) classes.push('guided');
  if (done) classes.push('confirmed');
  if (playing.id === 'D03' && c.type === 'action') classes.push('chipButtons');
  if (playing.id === 'N13' && c.type === 'multi') classes.push('factorButtons');
  const attrs = `class="${classes.join(' ')}" data-index="${i}"`;
  const label = c.label ? `<b>${several ? stepTag(i) : ''}${c.label}</b>` : '';
  if (c.type === 'step')
    return `<div ${attrs}>${label}<div role="group" aria-label="${c.label}" class="stepper">
 ${button('step/' + i + '/-1', icon('minus', 24), '', '减少' + c.label, v <= c.min ? 'disabled' : '')}
 <output aria-label="${c.label}">${v}${c.unit}</output>
 ${button('step/' + i + '/1', icon('plus', 24), '', '增加' + c.label, v >= c.max ? 'disabled' : '')}</div></div>`;
  return `<div ${attrs}>${label}<div class="options" role="group" aria-label="${c.label || current().name}">
  ${c.items
    .map((item, j) => {
      const on = c.type === 'multi' ? (v >> j) & 1 : c.type === 'pick' && v === j;
      const face = c.symbols?.[j];
      const trial = c.type === 'action' && playing.id === 'D06';
      const disabled = trial && (j === 2 ? !v.length : v.length === c.goal.length);
      const attrs = c.type === 'action' ? (disabled ? 'disabled' : '') : 'aria-pressed="' + !!on + '"';
      return button(
        'pick/' + i + '/' + j,
        face ? icon(face, 27) : item,
        (on ? 'on ' : '') + (face ? 'pictogram' : ''),
        face ? item : '',
        attrs,
      );
    })
    .join('')}</div></div>`;
}
function update() {
  const t = current(),
    solved = phase !== 'play',
    active = document.activeElement?.dataset.do;
  questionBar();
  showPartner();
  $('#controls').innerHTML = solved ? '' : t.controls.map(control).join('');
  $('[data-do="undo"]').disabled = !canUndo();
  $('[data-do="replay"]').disabled = frames.length < 2;
  feedbackView();
  const next = nextIndex(),
    finishNow = next === -1,
    changeRound = !finishNow && Math.floor(next / size()) !== roundIndex;
  const missed = finishNow && pending() !== -1;
  const label = missed ? '看进度' : finishNow ? '完成' : changeRound ? '下一关' : '下一题';
  $('#actions').innerHTML = solved
    ? (phase === 'demo' ? button('retry', icon('pencil') + '自己试', 'primary') : '') +
      button(
        'next',
        label + icon(missed ? 'flag' : finishNow ? 'award' : changeRound ? 'next' : 'go'),
        phase === 'demo' ? 'secondary' : 'primary',
      )
    : practiceActions();
  if (reviewing && solved) {
    $('#actions').innerHTML =
      phase === 'demo'
        ? button('retry', icon('pencil') + '自己试', 'primary')
        : button('retry', icon('reset'), 'secondary', '再练一次') +
          button('leave', icon('back') + '回大厅', 'primary');
  }
  if (active)
    main
      .querySelector(solved && active === 'check' ? '#actions .primary' : '[data-do="' + active + '"]')
      ?.focus({ preventScroll: true });
}
function change(i, v, absolute = false) {
  if (phase !== 'play' || replaying) return;
  const c = current().controls[i],
    before = structuredClone(values);
  if (c.type === 'multi' || c.toggle) values[i] ^= 1 << v;
  else if (c.type === 'action') {
    values[i] = c.change(values[i], v);
    if (playing.id === 'D06' && !values[i].length) values[1] = current().controls[1].start;
  } else if (c.type === 'step') {
    if (Array.isArray(v)) values.splice(i, v.length, ...v);
    else values[i] = clamp(fmt(absolute ? v : values[i] + v * c.step), c.min, c.max);
  } else values[i] = v;
  if (values.every((value, j) => sameAnswer(value, before[j]))) return;
  // 一次拖动只占一个撤销位置。经过的多个格子都能实时看到，但松手后只记最终落点。
  if (pointerDrag?.recorded) frames.pop();
  if (pointerDrag) pointerDrag.recorded = true;
  frames.push(structuredClone(values));
  if (frames.length > 240) frames.splice(1, 1);
  adjust(before);
  if (!pointerDrag) bouncePartner();
  chime([430 + i * 70 + (typeof values[i] === 'number' ? (values[i] % 8) * 32 : 0)], 0.026);
}
function adjust(before) {
  if (reading?.target === 'feedback') stopReading();
  if (feedback && feedback !== 'hint') feedback = 'guide';
  draw(before);
  update();
}
function canUndo() {
  if (phase !== 'play' || frames.length < 2 || replaying) return false;
  // 可以改判断，但不能通过撤销选择性地丢弃实验数据。
  return playing.id !== 'D06' || roundIndex !== 1 || !values[0].length || sameAnswer(values[0], frames.at(-2)[0]);
}
function undo() {
  if (!canUndo() || pointerDrag) return;
  cancelChip();
  const before = values;
  frames.pop();
  values = structuredClone(frames.at(-1));
  adjust(before);
}
function restartQuestion() {
  if (replaying) return;
  const before = values;
  if (phase === 'play') {
    stopReading();
    cancelChip();
    values = initial(current());
    if (!frames.length || values.some((v, i) => !sameAnswer(v, before[i]))) frames.push(structuredClone(values));
    if (frames.length > 240) frames.splice(1, 1);
    feedback = '';
    learning.checked = null;
    adjust(before);
    readAloud('prompt');
  } else {
    record();
    startRound(roundIndex, question, true);
  }
}
function verify(t, v) {
  return t.check ? t.check(v) : t.controls.every((c, i) => v[i] === c.goal);
}
function check() {
  if (phase !== 'play' || replaying) return;
  if (verify(current(), values)) {
    const firstPass = !passed(keyOf());
    phase = 'solved';
    feedback = '';
    completed |= 1 << keyOf();
    learning.roundDone = firstPass && rounds()[roundIndex].every((_, q) => passed(keyOf(roundIndex, q)));
    progress.sheets[playing.id] = (progress.sheets[playing.id] || 0) | completed;
    planReview();
    if (!reviewing && pending() === -1) {
      progress.stars[playing.id] = 1;
      if (progress.resume?.id === playing.id) delete progress.resume;
      header();
    } else bookmark();
    save();
    chime([523, 659, 784]);
    draw();
    update();
    bouncePartner(true);
    if (learning.roundDone) celebrate();
  } else {
    feedback = feedbackKind(current(), values);
    learning.checked = structuredClone(values);
    if (feedback === 'miss') learning.assisted = true;
    update();
  }
  showResult();
}
function hint() {
  if (phase !== 'play' || replaying) return;
  if (feedback) {
    if (reading?.target === 'feedback') stopReading();
    feedback = '';
    update();
    return;
  }
  learning.assisted = true;
  feedback = 'hint';
  update();
  showResult();
}
function showResult() {
  readAloud('feedback');
  if ($('#actions').getBoundingClientRect().bottom > innerHeight)
    $('#feedback').scrollIntoView({ block: 'center', behavior: reduced() ? 'instant' : 'smooth' });
}
// 轻触时的光点绘制在画布外层，重绘题目不会抹掉它们，也不会挡住下一次点击。
function spark(e) {
  if (reduced()) return;
  const box = $('.frame'),
    bounds = box.getBoundingClientRect();
  const glow = document.createElement('i');
  glow.className = 'tapSpark';
  glow.style.left = e.clientX - bounds.left + 'px';
  glow.style.top = e.clientY - bounds.top + 'px';
  glow.innerHTML = `<svg viewBox="-36 -36 72 72" width="72" height="72">${dot(0, 0, 22, 'none', 'stroke="#fff" stroke-width="2.5"') + gleam(18, -18, 10, '#ffbf2d') + gleam(-22, 7, 9, '#ffd644') + gleam(9, 21, 6, '#29bd9a')}</svg>`;
  box.append(glow);
  glow.animate(
    [
      { transform: 'scale(.28)' },
      { opacity: 1, offset: 0.34 },
      { transform: 'scale(1.17) rotate(18deg)', opacity: 0 },
    ],
    { duration: 450, easing: 'ease-out' },
  ).onfinish = () => glow.remove();
}
function celebrate() {
  const box = $('#partner');
  if (reduced()) return;
  rep(12, (i) => {
    const flake = document.createElement('i');
    flake.className = 'confetti';
    flake.style.background = paints[i % 6];
    flake.style.left = 3 + ((i * 43) % 94) + '%';
    box.append(flake);
    flake.animate(
      [
        { transform: 'translate(0,-10px) rotate(0)' },
        {
          transform: 'translate(' + (i % 2 ? 24 : -24) + 'px,' + box.clientHeight + 'px) rotate(300deg)',
          opacity: 0,
        },
      ],
      { duration: 950 + (i % 3) * 240, delay: i * 19, fill: 'both' },
    ).onfinish = () => flake.remove();
  });
}

function finish() {
  const missed = pending() !== -1;
  const c = playing,
    next =
      followers(c.id).find((x) => !hasStar(x.id) && x.grade === c.grade) ||
      catalog.find((x) => x.grade === c.grade && !hasStar(x.id) && x.id !== c.id) ||
      followers(c.id).find((x) => !hasStar(x.id)) ||
      games.find((x) => !hasStar(x.id) && x.id !== c.id) ||
      games[(games.indexOf(c) + 1) % games.length];
  if (!missed) chime([523, 659, 784, 1046]);
  pop(
    missed ? '还有 ' + (total() - bits(completed)) + ' 题' : '获得星星！',
    `<div class="win">${missed ? icon('pencil', 46) : '<svg width="96" height="102" viewBox="0 0 96 102">' + star(48, 46, 41) + '</svg>'}
  <h2>${c.title}　${bits(completed)} / ${total()}</h2></div>
  ${missed ? button('independent', '继续练习' + icon('go'), 'primary') : `<a href="#${next.id}" class="primary">${next.title} ${icon('go')}</a>`}
  <div class="pair">${missed ? '' : button('again', icon('reset') + '再玩一次', 'secondary')}${button('leave', icon('back') + '大厅', 'secondary')}</div>`,
  );
  if (!missed) readAloud('award');
}
function resetLesson(again = false, review = null) {
  records = [];
  reviewing = Boolean(review);
  completed = again ? 0 : progress.sheets[playing.id] || 0;
  const n = review ? review.n : again ? 0 : restorePractice();
  if (n === -1) completed = 0;
  const first = Math.max(0, n);
  startRound(Math.floor(first / size()), first % size());
}
let returnPage = 'home',
  scrollPos = 0;
function route() {
  endReplay(false);
  pausePractice();
  stopReading();
  dialog.close();
  const id = location.hash.slice(1),
    review = reviewRoute(id),
    c = byId(review ? review.id : id);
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
    resetLesson(false, review);
  } else if (page === 'map') knowledge();
  else library();
  window.scrollTo(0, prev === 'game' && page === returnPage ? scrollPos : 0);
  main.focus({ preventScroll: true });
}
document.addEventListener('click', (e) => {
  const hitEl = e.target.closest('[data-touch]'),
    btn = e.target.closest('[data-do]');
  const pile = e.target.closest('[data-stack]');
  if (pile) {
    tapStack(pile);
    return;
  }
  if (hitEl) {
    if (phase !== 'play' || replaying) return;
    if (e.detail) spark(e);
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
    case 'read':
      readAloud(a, true);
      break;
    case 'voice':
      progress.voice = !progress.voice;
      save();
      btn.outerHTML = voiceSwitch();
      if (progress.voice) readAloud(!replaying && $('#feedback .explain') ? 'feedback' : 'prompt');
      else stopReading();
      toast(progress.voice ? 'qinqin 自动朗读已开启' : '已切换为点读');
      break;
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
    case 'friends':
      chooseFriend();
      break;
    case 'take':
      progress.friend = a;
      save();
      dialog.close();
      $('.pickFriend').outerHTML = friendPicker();
      $('.pickFriend').focus({ preventScroll: true });
      chime([659, 784]);
      break;
    case 'greet':
      greet();
      break;
    case 'start': {
      const next = recommendedGame(matchingGames());
      if (next) location.hash = next.id;
      break;
    }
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
        `<p>每款游戏一颗星，已点亮 ${count()} / 50 颗。</p>${[1, 2, 3]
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
      stopReading();
      dialog.close();
      break;
    case 'teacher':
      info(playing, true);
      break;
    case 'step':
    case 'pick':
      change(+a, +b);
      break;
    case 'axis': {
      const point = values[0];
      const col = point % 10;
      if (current().axes && (+a === 0 || col)) change(0, +a === 0 ? point - col + Number(b) : 10 * b + col, true);
      break;
    }
    case 'hint':
      hint();
      break;
    case 'example':
    case 'sample':
      openExample(Number(a || 0));
      break;
    case 'check':
      check();
      break;
    case 'demo': {
      dialog.close();
      feedback = '';
      learning.assisted = true;
      learning.checked = null;
      phase = 'demo';
      const before = values;
      values = current().controls.map((c) => structuredClone(c.goal));
      frames.push(values);
      draw(before);
      update();
      showResult();
      break;
    }

    case 'question':
      if (+a !== question) goTo(keyOf(roundIndex, +a));
      break;
    case 'prev':
      jumpRound(roundIndex - 1);
      break;
    case 'advance':
      jumpRound(roundIndex + 1);
      break;
    case 'next': {
      if (phase === 'play') break;
      const n = nextIndex();
      if (n === -1) finish();
      else {
        goTo(n, phase === 'solved');
        window.scrollTo(0, 0);
      }
      break;
    }
    case 'retry':
      restartQuestion();
      break;
    case 'undo':
      undo();
      break;
    case 'again':
      dialog.close();
      resetLesson(true);
      break;
    case 'independent':
      dialog.close();
      goTo(pending(), true);
      break;
    case 'replay':
      replay();
      break;
    case 'backFrame':
    case 'forwardFrame':
      replayFrame(replaying.pos + (cmd === 'backFrame' ? -1 : 1), true);
      break;
    case 'playFrames':
      replaying.paused = !replaying.paused;
      replayFrame(!replaying.paused && replaying.pos === frames.length - 1 ? 0 : replaying.pos);
      break;
    case 'endReplay':
      endReplay();
      break;
    case 'leave':
      dialog.close();
      location.hash = returnPage;
      break;
  }
});
document.addEventListener('keydown', (e) => {
  if (replaying && !dialog.open && e.key === 'Escape') {
    endReplay();
    return;
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-touch],[data-stack]')) {
    e.preventDefault();
    e.target.closest('[data-touch],[data-stack]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (replaying) replayFrame(replaying.pos, true);
    pausePractice();
    stopReading();
  } else if (page === 'home') welcomeChoice(matchingGames());
});
window.addEventListener('pagehide', pausePractice);
window.addEventListener('pagehide', stopReading);
dialog.addEventListener('cancel', stopReading);
dialog.addEventListener('close', () => {
  if (!dialog.open) dialog.replaceChildren();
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
  const oldKeys = new Set([...previous.querySelectorAll('[data-arrive]')].map((el) => el.dataset.arrive));
  svg.querySelectorAll('[data-arrive]').forEach((el) => {
    if (oldKeys.has(el.dataset.arrive)) return;
    el.animate(
      [
        { transform: 'translateY(-28px) scale(.7)', opacity: 0 },
        { transform: 'translateY(3px) scale(1.06,.92)', opacity: 1, offset: 0.72 },
        { transform: 'none' },
      ],
      { duration: 365, delay: +el.dataset.delay, easing: 'ease-out', fill: 'backwards' },
    );
  });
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
      const stick = previous.querySelector('[data-move="rod' + j + '"]')?.cloneNode(true);
      if (!stick) continue;
      svg.append(stick);
      stick.animate(
        [
          { transform: 'translate(' + (383 + 30 * j) + 'px,107px)' },
          { transform: 'translate(' + (54 + current().tens * 58 + j * 4) + 'px,135px)', opacity: 1, offset: 0.86 },
          { transform: 'translate(' + (54 + current().tens * 58 + j * 4) + 'px,135px)', opacity: 0 },
        ],
        { duration: 650, delay: j * 24, fill: 'both', easing: 'ease-in-out' },
      ).onfinish = () => stick.remove();
    }
    svg
      .querySelector('[data-move="bundle' + current().tens + '"]')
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

// 移多补少。拖动只搬动顶端的筹码，放到另一堆才写入操作记录。
// 键盘和两次点按走同一条转移路径。
let chip = null;
function moveChip(from, to) {
  const index = chipRoutes.findIndex(([a, b]) => a === from && b === to);
  if (index >= 0 && values[0][from] > 0 && values[0][to] < 10) change(0, index);
}
function tapStack(pile) {
  if (phase !== 'play' || replaying) return;
  const marked = $('[data-stack][aria-pressed="true"]');
  const i = +pile.dataset.stack;
  if (marked) {
    marked.setAttribute('aria-pressed', 'false');
    moveChip(+marked.dataset.stack, i);
  } else if (values[0][i]) {
    pile.setAttribute('aria-pressed', 'true');
    chime([570]);
  }
}
function startChip(e, pile) {
  const i = +pile.dataset.stack;
  if (!values[0][i]) return;
  chip = { pile, pointer: e.pointerId, x: e.clientX, y: e.clientY };
}
function dragChip(e) {
  if (!chip || chip.pointer !== e.pointerId || replaying || phase !== 'play') return;
  if (!chip.pile.isConnected) {
    cancelChip();
    return;
  }
  const { pile } = chip;
  if (!chip.ghost) {
    if (Math.hypot(e.clientX - chip.x, e.clientY - chip.y) < 6) return;
    $('#board').setPointerCapture(e.pointerId);
    $('[data-stack][aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
    const token = pile.querySelectorAll('[data-move]');
    chip.source = token[token.length - 1];
    chip.source.style.opacity = 0.24;
    chip.ghost = chip.source.cloneNode(true);
    chip.ghost.removeAttribute('data-move');
    chip.ghost.style.cssText = 'pointer-events:none;opacity:1';
    $('#board>svg').append(chip.ghost);
    pile.setAttribute('aria-pressed', 'true');
  }
  const { x, y } = positionOnBoard(e);
  chip.ghost.setAttribute('transform', `translate(${x} ${y - 8})`);
}
function cancelChip() {
  if (chip?.ghost) {
    chip.ghost.remove();
    chip.source.style.opacity = '';
    chip.pile.setAttribute('aria-pressed', 'false');
  }
  chip = null;
}

// 拖动、点按、键盘和按钮共用同一份状态。
function interaction() {
  return current().zones ? current() : null;
}
let pointerDrag = null;
function positionOnBoard(e) {
  return new DOMPoint(e.clientX, e.clientY).matrixTransform($('#board>svg').getScreenCTM().inverse());
}
function movePiece(e) {
  const d = pointerDrag;
  if (!d || e.pointerId !== d.pointer || !d.board.isConnected || replaying || phase !== 'play') return;
  const { x, y } = positionOnBoard(e),
    { i } = d.zone;
  // 同时调整横边和竖边时，按一次操作记录，回放时保持形状同步。
  const next = d.zone.read(x, y, values[i]);
  const steps = (Array.isArray(next) ? next : [next + d.offset]).map((n, j) => {
    const c = current().controls[i + j];
    return clamp(c.min + Math.round((n - c.min) / c.step) * c.step, c.min, c.max);
  });
  if (steps.some((v, j) => v !== values[i + j])) change(i, steps, true);
}
document.addEventListener('pointerdown', (e) => {
  const pile = e.target.closest('[data-stack]');
  if (pile && e.isPrimary && e.button === 0 && !replaying && phase === 'play') {
    startChip(e, pile);
    return;
  }
  const target = e.target.closest('[data-drag]');
  if (!target || !e.isPrimary || e.button !== 0 || phase !== 'play' || replaying) return;
  const board = $('#board'),
    i = +target.dataset.drag;
  const z = interaction().zones.find((z) => z.i === i);
  const { x, y } = positionOnBoard(e);
  let offset = 0;
  if (
    (playing.id === 'N16' && roundIndex === 1 && i === 0) ||
    (playing.id === 'G02' && roundIndex === 2) ||
    playing.id === 'P09'
  ) {
    const delta = values[i] - z.read(x, y, values[i]);
    if (Math.abs(delta) < (playing.id === 'G02' ? 3 : 1)) offset = delta;
  }
  spark(e);
  pointerDrag = { zone: z, pointer: e.pointerId, board, offset };
  board.setPointerCapture(e.pointerId);
  movePiece(e);
  if (z.mode === 'tap') pointerDrag = null;
});
document.addEventListener('pointermove', movePiece);
document.addEventListener('pointermove', dragChip);
for (const evt of ['pointerup', 'pointercancel', 'lostpointercapture'])
  document.addEventListener(evt, (e) => {
    // 触屏先隐式捕获到按下的图形。拖动转交给画板时，图形的失去捕获事件不表示松手。
    if (evt === 'lostpointercapture' && e.target !== $('#board')) return;
    if (pointerDrag?.pointer === e.pointerId) pointerDrag = null;
    if (chip?.pointer === e.pointerId) {
      const active = chip;
      if (evt === 'pointerup' && active.ghost) {
        const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-stack]');
        if (target) moveChip(+active.pile.dataset.stack, +target.dataset.stack);
      }
      cancelChip();
    }
  });
route();
