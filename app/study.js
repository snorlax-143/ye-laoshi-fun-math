// 只记最近一道未做完的题。离开或隐藏页面时存一次，不把拖动轨迹写入本地存储。
let reviewing = false;
function validQuestion(item) {
  if (!item || !byId(item.id) || !Number.isInteger(item.n)) return false;
  const sets = lessons[item.id].rounds;
  return item.n >= 0 && item.n < sets.length * sets[0].length;
}
function validDraft(t, draft) {
  if (!Array.isArray(draft) || draft.length !== t.controls.length) return false;
  return t.controls.every((c, i) => {
    const v = draft[i];
    if (c.type === 'action') {
      if (!Array.isArray(v)) return false;
      if (c.start.length === 0) return v.length <= c.goal.length && v.every((n) => n === 0 || n === 1);
      return (
        v.length === c.start.length &&
        v.every((n) => Number.isInteger(n) && n >= 0 && n <= 10) &&
        sum(v) === sum(c.start)
      );
    }
    if (!Number.isInteger(v)) return false;
    if (v === c.start) return true;
    if (c.type === 'step') return v >= c.min && v <= c.max && (v - c.min) % c.step === 0;
    if (c.type === 'pick') return v >= 0 && v < c.items.length;
    if (c.type === 'multi') return v >= 0 && v < 2 ** c.items.length;
    if (t.axes && v >= 1 && v <= t.axes[0]) return true;
    const targets = [...t.draw(initial(t), false).matchAll(/data-touch="(\d+)" data-value="(-?\d+)"/g)]
      .filter((m) => +m[1] === i)
      .map((m) => +m[2]);
    if (!c.toggle) return targets.includes(v);
    const mask = targets.reduce((bits, k) => bits | (1 << k), 0);
    return v >= 0 && v <= mask && (v & mask) === v;
  });
}
function bookmark() {
  if (page !== 'game' || reviewing || hasStar(playing.id)) return;
  const n = pending(keyOf() - 1);
  if (n < 0) return;
  const record = n === keyOf() ? { phase, values, learning } : records[n];
  const item = { id: playing.id, n };
  if (record?.phase === 'play') {
    // 回放经过的中间帧不是孩子最后摆好的教具。
    item.values = structuredClone(replaying && n === keyOf() ? replaying.last : record.values);
  }
  if (record?.learning.assisted) item.assisted = true;
  progress.resume = item;
}
function pausePractice() {
  if (page !== 'game' || reviewing) return;
  bookmark();
  save();
}
function restorePractice() {
  const item = progress.resume;
  if (!validQuestion(item) || item.id !== playing.id || passed(item.n) || hasStar(playing.id)) return pending();
  const t = rounds()[Math.floor(item.n / size())][item.n % size()];
  if (validDraft(t, item.values)) {
    const start = initial(t);
    const values = structuredClone(item.values);
    records[item.n] = {
      values,
      frames: [structuredClone(values)],
      learning: { assisted: !!item.assisted, checked: null, roundDone: false },
    };
    if (values.some((v, i) => !sameAnswer(v, start[i]))) records[item.n].frames.unshift(start);
  } else if (item.assisted) {
    records[item.n] = { learning: { assisted: true, checked: null, roundDone: false } };
  }
  return item.n;
}

// 同一关最多留一道回想题。没有期限、连胜次数或扣分；同日连点不会反复出题。
function reviewList() {
  return Array.isArray(progress.review)
    ? progress.review.filter(
        (e) => validQuestion(e) && Number.isFinite(e.due) && progress.sheets[e.id] & (1 << e.n),
      )
    : [];
}
function planReview() {
  const id = playing.id,
    n = keyOf();
  const old = reviewList();
  if (!learning.assisted) {
    progress.review = old.filter((e) => e.id !== id || e.n !== n || e.due > Date.now());
    return;
  }
  const now = new Date();
  const due = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  progress.review = old.filter((e) => e.id !== id || Math.floor(e.n / size()) !== roundIndex);
  progress.review.push({ id, n, due });
}
function reviewRoute(hash) {
  return reviewList().find((e) => hash === 'review/' + e.id + '/' + e.n && e.due <= Date.now());
}

function recommendedGame(list) {
  const recent = validQuestion(progress.resume) && list.find((c) => c.id === progress.resume.id && !hasStar(c.id));
  const open = (c) => list.includes(c) && !hasStar(c.id);
  return (
    recent ||
    list.find((c) => open(c) && progress.sheets[c.id]) ||
    catalog.find((c) => open(c) && c.pre.every((id) => !open(byId(id)))) ||
    catalog.find(open) ||
    list[0]
  );
}
function welcomeChoice(list) {
  const start = $('[data-do="start"]');
  if (!start) return;
  const next = recommendedGame(list);
  const resume = next && (next.id === progress.resume?.id || progress.sheets[next.id]) && !hasStar(next.id);
  const title = resume ? '接着玩' : '开始探险';
  start.disabled = !next;
  start.innerHTML = icon('play', 21) + title;
  start.setAttribute('aria-label', next ? title + '，' + next.title : '没有匹配的游戏');
  $('.welcome p').textContent =
    next && (resume || list.length !== games.length)
      ? grades[next.grade] + ' · ' + next.title
      : '50 款游戏 · 608 道练习';
  const item = reviewList()
    .filter((e) => e.due <= Date.now() && list.some((game) => game.id === e.id))
    .sort((a, b) => a.due - b.due)[0];
  const nudge = $('#review');
  if (!item) {
    nudge.innerHTML = '';
    return;
  }
  const sets = lessons[item.id].rounds;
  const t = sets[Math.floor(item.n / sets[0].length)][item.n % sets[0].length];
  nudge.innerHTML = `<a href="#review/${item.id}/${item.n}">${icon('flower', 21)}<b>回想一题</b><span>${byId(item.id).title} · ${t.name}</span>${icon('go', 20)}</a>`;
}
