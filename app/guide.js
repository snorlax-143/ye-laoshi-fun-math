// 本题中的反馈、回看和例题只依赖这次练习，不记录作答用时或错题次数。
function currentCard() {
  return coachingCards[playing.id][roundIndex];
}
function stepForCue() {
  return coachingFocus(playing.id, roundIndex, current(), values, feedback, learning.checked);
}
function confirmedStep(i) {
  if (replaying) return false;
  const checked = learning.checked;
  if (checked && current().axes) {
    const component = (p) => (i ? Math.floor(p / 10) : p % 10);
    return (
      component(checked[0]) === component(current().controls[0].goal) &&
      component(checked[0]) === component(values[0])
    );
  }
  return checked && partReady(current(), checked, i) && sameAnswer(checked[i], values[i]);
}
// 小屏上网格交点很密。也可先选列、再选行，两种操作使用同一个点和同一份撤销记录。
function coordinateControls(point) {
  return current()
    .axes.map((n, i) => {
      const name = i ? '行' : '列';
      const currentValue = i ? Math.floor(point / 10) : point % 10;
      const done = confirmedStep(i);
      const guide =
        !replaying && !!feedback && !done && (confirmedStep(1 - i) || (!point ? i === 0 : point < 10 && i === 1));
      const choices = rep(n, (k) => {
        const on = currentValue === k + 1;
        const attrs = 'aria-pressed="' + on + '"' + (i && !point ? ' disabled' : '');
        return button('axis/' + i + '/' + (k + 1), k + 1, on ? 'on' : '', '第 ' + (k + 1) + ' ' + name, attrs);
      });
      return `<div class="control axis${done ? ' confirmed' : guide ? ' guided' : ''}">
      <b>${stepTag(i)}${name}</b><div class="options" role="group" aria-label="选${name}">${choices}</div></div>`;
    })
    .join('');
}
function stepTag(i) {
  const ok = confirmedStep(i);
  return `<i class="stepTag${ok ? ' confirmed' : ''}" aria-label="第${i + 1}步${ok ? '已完成' : ''}">${ok ? icon('tick', 15) : i + 1}</i>`;
}
function cueForPlay() {
  const i = stepForCue(),
    t = current(),
    card = currentCard();
  if (t.axes && values[0] > 0 && values[0] < 10) return [stepTag(1), '沿这一列选行'];
  if (i < 0) return [icon('search', 19), '对照题目查一查'];
  if (t.controls.length > 1) {
    const other = 1 - i;
    const first = confirmedStep(other) ? stepTag(other) : '';
    return [first + stepTag(i), card.cues[i]];
  }
  const action = statement(t.cue, values);
  return [icon(action || t.controls[0].type === 'touch' ? 'tap' : 'hint', 20), action || card.cues[0]];
}
function reflectNow() {
  return phase === 'solved' && learning.roundDone;
}
function markBoard(t) {
  if (!t.mark) return;
  const svg = $('#board > svg');
  const mark = phase === 'play' && !replaying && feedback ? guideMark(t, values, stepForCue(), feedback) : '';
  if (svg.mark === mark) return;
  svg.mark = mark;
  svg.querySelector('.guideMark')?.remove();
  if (mark) svg.insertAdjacentHTML('beforeend', mark);
}
function feedbackView() {
  const t = current();
  const demo = phase === 'demo';
  const solved = phase === 'solved';
  const el = $('#feedback');
  const boardOnly = !t.axes && t.controls[stepForCue()]?.type === 'touch';
  $('.frame').classList.toggle('guided', Boolean(feedback && boardOnly && phase === 'play' && !replaying));
  markBoard(t);
  let text, symbol;
  if (demo || solved) {
    text = statement(t.why, values);
    symbol = demo ? 'book' : 'tick';
    if (demo && playing.id === 'D06' && roundIndex === 1) text = '示例 · ' + text;
  } else if (feedback) {
    text = coachingLine(playing.id, roundIndex, t, values, feedback, learning.checked);
    symbol = feedback === 'miss' ? 'search' : feedback === 'begin' || feedback === 'step' ? 'tap' : 'hint';
  }
  el.className = solved ? 'yes' : demo ? 'exampleResult' : feedback || 'rest';
  const html = text
    ? `<div class="explain">${icon(symbol, 22)}<span data-speech="feedback">${text}</span>${readButton('feedback')}</div>`
    : '';
  const reflect = reflectNow()
    ? `<div class="reflect"><b>${icon('chat', 19)}说一说</b><div class="explain"><span data-speech="reflect">${currentCard().reflect}</span>${readButton('reflect')}</div></div>`
    : '';
  // 不反复播报同一句话，也不让提示在每一次点按后消失。
  if (el.lastText !== html + reflect) {
    el.innerHTML = html + reflect;
    el.lastText = html + reflect;
  }
}

function practiceActions() {
  const more = feedback
    ? button('example', icon('book', 19) + '看例子', 'secondary exampleButton', '看同关例题')
    : '';
  return (
    button(
      'hint',
      icon(feedback ? 'close' : 'hint', 23),
      'secondary toggleHint',
      feedback ? '收起提示' : '提示',
      'aria-controls="feedback" aria-expanded="' + !!feedback + '"',
    ) +
    more +
    button('check', icon('tick', 23) + '检查', 'primary')
  );
}

function openExample(step = 0) {
  if (phase !== 'play' || replaying) return;
  learning.assisted = true;
  const t = workedTask(playing.id, roundIndex, current());
  const steps = exampleSteps(playing.id, roundIndex, t);
  const { snapshot, text } = steps[step];
  const done = step === steps.length - 1;
  // 使用独立的 SVG 与编号，避免同名渐变、可点区域或示例中的随机记录进入正在做的题。
  const focus = t.controls.length > 1 && partReady(t, snapshot, 0) ? 1 : 0;
  const illustration = (t.draw(snapshot, done) + (done ? '' : guideMark(t, snapshot, focus, 'example')))
    .replace(/id="([^"]+)"/g, 'id="sample-$1"')
    .replace(/url\(#([^)]+)\)/g, 'url(#sample-$1)');
  const previous = button('sample/' + (step - 1), icon('back', 19), 'secondary', '上一步');
  const next = button('sample/' + (step + 1), (step ? '下一步' : '看做法') + icon('go', 20), 'primary');
  const back = button('close', '我来试' + icon('pencil', 19), done ? 'primary' : 'secondary');
  pop(
    '同关例题　' + (step + 1) + ' / ' + steps.length,
    `<div class="sample">
      <div class="samplePrompt"><strong data-speech="example">${t.prompt}</strong>${readButton('example')}</div>
      <div class="sampleImage" inert><svg viewBox="0 0 720 332" aria-hidden="true">${illustration}</svg></div>
      <div class="sampleNote${done ? ' method' : ''}">
        ${icon(done ? 'book' : 'hint', 21)}<span data-speech="method">${text}</span>${readButton('method')}
      </div>
      <div class="pair">${step ? previous : ''}${back}${done ? '' : next}</div></div>`,
  );
  dialog.querySelectorAll('[data-touch],[data-stack]').forEach((el) => {
    el.removeAttribute('data-touch');
    el.removeAttribute('data-stack');
    el.removeAttribute('data-key');
    el.removeAttribute('data-value');
    el.removeAttribute('aria-label');
    el.removeAttribute('tabindex');
    el.removeAttribute('role');
    el.classList.remove('hit');
  });
  dialog.querySelector('.sample .primary').focus({ preventScroll: true });
  readAloud(step ? 'method' : 'example');
}
