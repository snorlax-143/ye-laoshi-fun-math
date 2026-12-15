/* 不需要浏览器的内容、交互范围和数学不变量检查。 */
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
process.chdir(path.resolve(__dirname, '..'));
const names = ['catalog', 'art', 'cover', 'board', 'numbers', 'geometry', 'data', 'life'];
const src = names.map((name) => fs.readFileSync('app/' + name + '.js', 'utf8')).join('\n');
vm.runInNewContext(src + '\n(' + checks.toString() + ')()', { assert, console, structuredClone });
function checks() {
  assert.equal(Object.keys(lessons).length, 50);
  assert.equal(new Set(games.map((c) => c.id)).size, 50);
  let n = 0;
  const inspect = (str, msg) => assert(!/NaN|undefined|Infinity|(?:width|height)="-/.test(str), msg);
  const same = (t, v) => (t.check ? t.check(v) : t.controls.every((c, i) => v[i] === c.goal));
  for (const c of catalog) {
    const lesson = lessons[c.id];
    assert(lesson.goal && lesson.tasks.length >= 3, c.id);
    assert(c.kit && c.pre.every((k) => lessons[k]), c.id);
    inspect(thumbnail(c.id), c.id + ' cover');
    for (const [j, t] of lesson.tasks.entries()) {
      n++;
      const initial = t.controls.map((c) => structuredClone(c.start)),
        target = t.controls.map((c) => structuredClone(c.goal));
      const msg = c.id + ' ' + (j + 1);
      assert(t.prompt && t.hint && t.why && t.controls.length, msg);
      assert(!same(t, initial), '初始状态不能通关 ' + msg);
      assert(same(t, target), '演示答案错误 ' + msg);
      inspect(t.draw(target, true), msg);
      const first = t.draw(initial, false);
      inspect(first, msg);
      for (const [i, k] of t.controls.entries()) {
        const samples = [];
        if (k.type === 'step') {
          assert(k.min <= k.goal && k.goal <= k.max && (k.goal - k.min) % k.step === 0, msg);
          for (let a = k.min; a <= k.max; a += k.step) samples.push(a);
        }
        if (k.type === 'pick') {
          assert(k.goal in k.items, msg);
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
  for (let i = 0; i < 4; i++) {
    const a = transfer([2, 4, 9], i);
    assert.equal(sum(a), 15);
    assert(a.every((x) => x >= 0));
  }
  const test = (id, i, inputs) => assert(same(lessons[id].tasks[i - 1], inputs), id + ' ' + i);
  test('N03', 3, [2, 46 - 19]);
  test('N16', 2, [6 / 2, 6 / 2 + 6 / 3]);
  test('N16', 3, [12 / 6, (12 * 3) / 4 - 12 / 6]);
  test('N20', 3, [(3 * 25) / 5]);
  test('G04', 3, [5]);
  test('G06', 3, [2, ((3 + 7) * 4) / 2]);
  test('D06', 2, [Array(20).fill(1), 1]);
  test('P12', 3, [80 - (60 + 70 + 65) / 3]);
  console.log(catalog.length + ' 款游戏，' + n + ' 关全部通过内容和操作检查');
}
