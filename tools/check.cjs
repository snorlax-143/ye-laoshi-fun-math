/* 不需要浏览器的内容、交互范围和数学不变量检查。 */
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
process.chdir(path.resolve(__dirname, '..'));
const names = ['catalog', 'art', 'cover', 'board', 'characters', 'numbers', 'geometry', 'data', 'life'];
const src = names.map((name) => fs.readFileSync('app/' + name + '.js', 'utf8')).join('\n');
vm.runInNewContext(src + '\n(' + checks.toString() + ')()', { assert, console, structuredClone });
function checks() {
  assert.equal(Object.keys(lessons).length, 50);
  assert.equal(new Set(games.map((c) => c.id)).size, 50);
  let n = 0,
    stages = 0;
  const inspect = (str, msg) => assert(!/NaN|undefined|Infinity|(?:width|height)="-/.test(str), msg);
  const same = (t, v) => (t.check ? t.check(v) : t.controls.every((c, i) => v[i] === c.goal));
  for (const c of catalog) {
    const lesson = lessons[c.id];
    assert(lesson.goal && lesson.rounds.length >= 3, c.id);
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
      for (const [q, t] of set.entries()) {
        n++;
        const initial = t.controls.map((c) => structuredClone(c.start)),
          target = t.controls.map((c) => structuredClone(c.goal));
        const msg = c.id + ' ' + (j + 1) + '-' + (q + 1);
        assert(t.prompt && t.hint && t.why && t.controls.length, msg);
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
            samples.push(...tags.map((a) => (k.toggle ? 1 << a : a)));
          }
          for (const value of samples) inspect(t.draw(initial.with(i, value), false), msg);
        }
      }
    }
  }
  assert.equal(stages, 152);
  assert.equal(n, 608);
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
  console.log(catalog.length + ' 款游戏，' + stages + ' 关，' + n + ' 题全部通过内容和操作检查');
}
