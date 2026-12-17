/* 不需要浏览器的内容、交互范围和数学不变量检查。 */
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
process.chdir(path.resolve(__dirname, '..'));
const names = [
  'catalog',
  'art',
  'cover',
  'board',
  'characters',
  'examples',
  'numbers',
  'geometry',
  'data',
  'life',
  'scaffolds',
  'coaching',
  'study',
  'narration',
];
const src = names.map((name) => fs.readFileSync('app/' + name + '.js', 'utf8')).join('\n');
const { index } = require('./voice-lines.cjs').lines();
vm.runInNewContext(src + '\n(' + checks.toString() + ')()', { assert, console, structuredClone, index });
function checks() {
  assert.equal(Object.keys(lessons).length, 50);
  assert.equal(new Set(games.map((c) => c.id)).size, 50);
  let n = 0,
    stages = 0,
    examples = 0,
    checkpoints = 0;
  const inspect = (str, msg) => assert(!/NaN|undefined|Infinity|(?:width|height)="-/.test(str), msg);
  function voiced(str, msg) {
    assert(str && typeof str === 'string', msg);
    inspect(str, msg);
    for (const line of narrationParts(str)) assert(index[line], msg + ' 缺语音 ' + line);
  }
  const same = (t, v) => (t.check ? t.check(v) : t.controls.every((c, i) => v[i] === c.goal));
  for (const c of catalog) {
    const lesson = lessons[c.id];
    assert(lesson.goal && lesson.rounds.length >= 3, c.id);
    assert.equal(lesson.worked.length, lesson.rounds.length, c.id + ' 例题');
    assert.equal(coachingCards[c.id].length, lesson.rounds.length, c.id + ' 提示卡');
    assert(c.kit && c.pre.every((k) => lessons[k]), c.id);
    inspect(thumbnail(c.id), c.id + ' cover');
    assert(
      lesson.rounds.some((set) =>
        set.every(
          (t) =>
            t.zones?.length ||
            /data-touch=|data-stack=/.test(
              t.draw(
                t.controls.map((k) => k.start),
                false,
              ),
            ),
        ),
      ),
      c.id + ' 缺少画面互动',
    );
    for (const [j, set] of lesson.rounds.entries()) {
      stages++;
      assert.equal(set.length, 4, c.id);
      const seen = new Set();
      const card = coachingCards[c.id][j];
      voiced(card.reflect, c.id);
      card.clues.forEach((line) => voiced(line, c.id));
      for (const [q, t] of [...set, lesson.worked[j]].entries()) {
        const example = q === set.length;
        if (example) examples++;
        else n++;
        const initial = t.controls.map((c) => structuredClone(c.start)),
          target = t.controls.map((c) => structuredClone(c.goal));
        const msg = c.id + ' ' + (j + 1) + '-' + (q + 1);
        assert(t.prompt && t.hint && t.why && t.controls.length, msg);
        assert.equal(card.cues.length, t.controls.length, msg + ' 步骤');
        assert.equal(card.clues.length, t.controls.length, msg + ' 提示');
        assert(card.cues.every(Boolean), msg);
        assert.equal(feedbackKind(t, initial), 'begin', msg);
        assert.equal(feedbackKind(t, target), 'yes', msg);
        if (example) {
          const steps = exampleSteps(c.id, j, t);
          assert.deepEqual(steps[0].snapshot, initial);
          assert.deepEqual(steps.at(-1).snapshot, target);
          for (const [i, step] of steps.entries()) {
            voiced(step.text, msg);
            inspect(t.draw(step.snapshot, i === steps.length - 1), msg);
            inspect(guideMark(t, step.snapshot, 0, 'example'), msg);
            if (i) assert.notDeepEqual(step.snapshot, steps[i - 1].snapshot, msg);
          }
        } else {
          const sample = workedTask(c.id, j, t);
          const sampleStart = sample.controls.map((input) => input.start);
          assert(
            sample.prompt !== t.prompt || sample.draw(sampleStart, false) !== t.draw(initial, false),
            msg + ' 例题不能与练习相同',
          );
        }
        function checkGuidance(v) {
          if (example) return;
          assert(validDraft(t, v), msg + ' 无法恢复摆法 ' + JSON.stringify(v));
          const kind = feedbackKind(t, v);
          assert.equal(kind === 'yes', same(t, v), msg);
          inspect(guideMark(t, v, coachingFocus(c.id, j, t, v, kind), kind), msg);
          if (kind !== 'yes') voiced(coachingLine(c.id, j, t, v, kind), msg);
          for (const how of ['guide', 'hint']) voiced(coachingLine(c.id, j, t, v, how), msg);
          checkpoints++;
        }
        checkGuidance(initial);
        checkGuidance(target);
        assert(!same(t, initial), '初始状态不能通关 ' + msg);
        assert(same(t, target), '演示答案错误 ' + msg);
        inspect(t.draw(target, true), msg);
        const first = t.draw(initial, false);
        inspect(first, msg);
        assert(first.trim(), '起始画面为空 ' + msg);
        assert(
          t.controls.length > 0 && t.controls.every((c) => c.type !== 'step' || c.label),
          '数字按钮缺少说明 ' + msg,
        );
        const key = t.prompt + first;
        assert(!seen.has(key), '同关题目重复 ' + msg);
        seen.add(key);
        for (const [value, input] of [
          [t.hint, initial],
          [t.why, target],
          [t.error, initial],
        ]) {
          if (value) inspect(typeof value === 'function' ? value(input) : value, msg);
        }
        for (const [i, k] of t.controls.entries()) {
          const samples = [];
          if (k.type === 'step') {
            assert(
              k.step > 0 &&
                k.min <= k.start &&
                k.start <= k.max &&
                (k.start - k.min) % k.step === 0 &&
                (k.max - k.min) % k.step === 0,
              msg,
            );
            assert(k.min <= k.goal && k.goal <= k.max && (k.goal - k.min) % k.step === 0, msg);
            for (let a = k.min; a <= k.max; a += k.step) samples.push(a);
          }
          if (k.type === 'pick') {
            assert(k.goal in k.items, msg);
            assert.equal(k.items.length, new Set(k.items).size, msg);
            if (k.symbols) assert(k.symbols.length === k.items.length && k.symbols.every((n) => icons[n]), msg);
            samples.push(...k.items.keys());
          }
          if (k.type === 'touch') {
            const tags = [...first.matchAll(/data-touch="(\d+)" data-value="(-?\d+)"/g)]
              .filter((m) => +m[1] === i)
              .map((m) => +m[2]);
            assert(
              k.toggle ? (tags.reduce((a, b) => a | (1 << b), 0) & k.goal) === k.goal : tags.includes(k.goal),
              '无法点选 ' + msg,
            );
            if (k.toggle) {
              const mask = tags.reduce((bits, k) => bits | (1 << k), 0);
              for (let value = mask; value; value = (value - 1) & mask) samples.push(value);
            } else samples.push(...tags);
            if (t.axes) for (let col = 1; col <= t.axes[0]; col++) samples.push(col);
          }
          if (k.type === 'action' && c.id === 'D06') {
            for (let count = 1; count <= k.goal.length; count++) samples.push(k.goal.slice(0, count));
          }
          if (k.type === 'action' && c.id === 'D03') {
            for (let from = 0; from < 6; from++) samples.push(k.change(k.start, from));
          }
          if (k.type === 'multi') for (let mask = 0; mask < 2 ** k.items.length; mask++) samples.push(mask);
          for (const value of samples) {
            inspect(t.draw(initial.with(i, value), false), msg);
            checkGuidance(initial.with(i, value));
            checkGuidance(target.with(i, value));
          }
        }
      }
    }
  }
  assert.equal(stages, 152);
  assert.equal(n, 608);
  assert.equal(examples, 152);
  // 用有代表性的错误检验反馈的含义，避免所有错误都套同一句提示。
  function note(id, r, v, key, q = 0) {
    const t = lessons[id].rounds[r][q];
    const kind = feedbackKind(t, v);
    assert.notEqual(kind, 'yes', id);
    assert.equal(coachingLine(id, r, t, v, kind), coachingNotes[key], id + ' ' + key);
  }
  note('N01', 1, [3], 'countFromLeft');
  note('N01', 2, [3], 'countFromRight');
  note('N02', 1, [5, 3], 'reversedPlaces');
  note('N03', 1, [1, 35], 'missedBundle');
  note('N04', 0, [3], 'knownTables');
  note('N04', 1, [4], 'knownServing');
  note('N07', 1, [14], 'partialShipment');
  note('N13', 0, [4], 'wrongFactors');
  note('N13', 0, [1], 'missingFactors');
  note('G02', 1, [lessons.G02.rounds[1][0].endMark], 'endMark');
  note('G04', 0, [15, 10], 'halfFence');
  note('G04', 0, [15, 24], 'areaInstead');
  note('G06', 1, [2, 0], 'wrongProduct');
  note('G08', 1, [63, 1], 'halfSurface');
  note('G08', 1, [63, 0], 'mixedVolume');
  note('G08', 2, [4, 2], 'singleLayer');
  note('G08', 2, [4, 1], 'mixedSurface');
  note('G10', 0, [32], 'switchedPoint');
  note('G10', 0, [43], 'sameColumn');
  note('G10', 0, [3], 'findRow');
  note('G11', 0, [3, 6], 'compareScale');
  note('D01', 0, [2], 'extraBall');
  note('D01', 0, [1], 'missingBall');
  note('D01', 1, [1], 'missingColor');
  note('D01', 1, [3], 'extraColor');
  note('D02', 2, [lessons.D02.rounds[2][0].gap], 'wrongUnits');
  note(
    'D03',
    1,
    [lessons.D03.rounds[1][0].controls[0].items.findIndex((label) => label.endsWith('÷ 2'))],
    'countPeople',
  );
  note('D04', 2, [1], 'compareShares');
  note('D06', 1, [Array(10).fill(0), -1], 'oneGroup');
  note('D06', 1, [Array(20).fill(1), 0], 'drawsEqual');
  note('D06', 1, [Array(20).fill(1).with(0, 0), 0], 'draws');
  note('D06', 1, [Array(20).fill(1), 1], 'allRed', 3);
  note('P05', 0, [lessons.P05.rounds[0][0].today], 'startPoint');
  note('P08', 0, [3], 'wrongSide');
  note('P10', 1, [2], 'sameBudget');
  note('P10', 1, [0], 'votes');
  note('P10', 2, [1], 'overBudget');
  assert.equal(feedbackKind(lessons.G04.rounds[0][0], [3, 0]), 'step');
  assert.equal(feedbackKind(lessons.N01.rounds[0][0], [1]), 'step');
  assert.equal(feedbackKind(lessons.G10.rounds[0][0], [3]), 'step');
  assert.equal(feedbackKind(lessons.D03.rounds[0][0], [[3, 4, 8]]), 'step');
  assert.equal(feedbackKind(lessons.D03.rounds[0][0], [[1, 4, 10]]), 'miss');
  for (const set of lessons.N13.rounds.slice(0, 2)) {
    for (const task of set) {
      const { goal, items } = task.controls[0];
      for (let mask = 1; mask < 2 ** items.length; mask++) {
        const kind = mask === goal ? 'yes' : mask & ~goal ? 'miss' : 'step';
        assert.equal(feedbackKind(task, [mask]), kind, task.prompt + ' 选项 ' + mask);
      }
    }
  }
  // 画面用来理解数量关系。完整答案在核对成功后再显示。
  function reveal(id, r, pattern) {
    const t = lessons[id].rounds[r][0];
    const goal = t.controls.map((c) => c.goal);
    assert.doesNotMatch(t.draw(goal, false), pattern, id);
    assert.match(t.draw(goal, true), pattern, id);
  }
  reveal('G04', 0, /围栏 20 米/);
  reveal('G08', 2, /24 块/);
  reveal('N03', 0, /8 ＋ 7 ＝ 15/);
  reveal('N12', 0, /＝ 20 元/);
  reveal('P03', 2, /4:10/);
  // 在未主动核对的情况下，不能通过观察数字输入框的焦点猜答案。
  const place = lessons.N02.rounds[1][0];
  for (const kind of ['', 'hint', 'guide']) {
    for (const n of [1, 2, 3, 4]) assert.equal(coachingFocus('N02', 1, place, [n, 0], kind), 0);
    assert.equal(coachingFocus('N02', 1, place, [3, 1], kind, [3, 0]), 1);
  }
  for (const [i, [from, to]] of chipRoutes.entries()) {
    const a = transfer([2, 4, 9], i);
    assert.equal(sum(a), 15);
    assert.equal(a[from], [2, 4, 9][from] - 1);
    assert.equal(a[to], [2, 4, 9][to] + 1);
    for (const edge of [0, 10]) {
      const b = [3, 3, 3];
      b[edge ? to : from] = edge;
      assert.deepEqual(transfer(b, i), b);
    }
  }
  const test = (id, i, inputs) => assert(same(lessons[id].rounds[i - 1][0], inputs), id + ' ' + i);
  for (const [q, [tables, each]] of [
    [3, 4],
    [4, 5],
    [5, 2],
    [6, 6],
  ].entries()) {
    const groups = lessons.N04.rounds;
    assert(same(groups[0][q], [each]) && same(groups[1][q], [tables]));
    assert(groups[0][q].prompt.includes(tables * each + ' 个点心'));
  }
  for (const [q, t] of lessons.D06.rounds[1].entries()) {
    assert(!same(t, [Array(19).fill(1), q === 3 ? 0 : 1]));
    assert(same(t, [Array(20).fill(1), q === 3 ? 0 : 1]));
  }
  test('N03', 3, [2, 46 - 19]);
  test('N16', 2, [6 / 2, 6 / 2 + 6 / 3]);
  test('N16', 3, [12 / 6, (12 * 3) / 4 - 12 / 6]);
  test('N20', 3, [(3 * 25) / 5]);
  test('G04', 3, [5]);
  test('G06', 3, [2, ((3 + 7) * 4) / 2]);
  test('D06', 2, [Array(20).fill(1), 1]);
  test('P12', 3, [80 - (60 + 70 + 65) / 3]);
  console.log(
    catalog.length +
      ' 款游戏，' +
      stages +
      ' 关，' +
      n +
      ' 道练习，' +
      examples +
      ' 道例题，' +
      checkpoints +
      ' 组提示状态通过内容和操作检查',
  );
}
