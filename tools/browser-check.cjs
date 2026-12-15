/* 可选的端到端回归检查。用环境变量 CHROME_PATH 指定 Chromium。 */
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const url = pathToFileURL(path.resolve(__dirname, '..', process.argv[2] || 'dist/叶老师趣味数学.html')).href;
async function check() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  });
  try {
    const p = await browser.newPage({
      reducedMotion: process.env.ANIMATE ? 'no-preference' : 'reduce',
      offline: true,
      viewport: { width: 1366, height: 820 },
    });
    const failures = [];
    p.on('pageerror', (e) => failures.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error') failures.push(m.text());
    });
    p.on('request', (r) => {
      if (!r.url().startsWith('file:')) failures.push(r.url());
    });
    p.setDefaultTimeout(4500);
    await p.goto(url);
    assert.equal(await p.locator('.card').count(), 50);
    const click = (act) =>
      p
        .locator('[data-do="' + act + '"]')
        .first()
        .click();
    await click('sound');
    await click('grade/3');
    assert.equal(await p.locator('.card').count(), 23);
    await p.selectOption('#area', '统计与概率');
    assert.equal(await p.locator('.card').count(), 3);
    await p.fill('#term', '摸球');
    assert.equal(await p.locator('.card').count(), 1);
    await click('fav/D06');
    await p.click('a[href="#fav"]');
    await p.locator('a[href="#D06"]').click();
    await click('teacher');
    await click('demo');
    await click('retry');
    await p.click('a[href="#map"]');
    await click('node/N16');
    await p.locator('dialog a[href="#N11"]').click();
    await p.waitForSelector('.game');
    await p.goto(url + '#G04');
    await p.waitForSelector('[data-touch="0"]');
    await p.locator('[data-touch="0"]').first().focus();
    await p.keyboard.press('Enter');
    for (let i = 1; i < 4; i++) await p.locator('[data-touch="0"][data-value="' + i + '"]').click();
    await click('check');
    await p.waitForSelector('#feedback.yes');
    const ids = await p.evaluate(() => games.map((c) => c.id));
    let rounds = 0;
    for (const [i, id] of ids.entries()) {
      await p.setViewportSize(i % 2 ? { width: 360, height: 790 } : { width: 1280, height: 760 });
      await p.goto(url + '#' + id);
      await p.waitForFunction((id) => playing.id === id, id);
      if (!i) await click('retry');
      rounds += await p.evaluate(() => {
        const press = (act) => {
          const node = document.querySelector('[data-do="' + act + '"]');
          if (!node || node.disabled) throw Error(playing.id + ' ' + roundIndex + ' 无法操作 ' + act);
          node.click();
        };
        const assert = (v, t) => {
          if (!v) throw Error(playing.id + ' ' + roundIndex + ' ' + t);
        };
        const fit = () => {
          assert(document.documentElement.scrollWidth <= innerWidth + 1, '横向溢出');
          const svg = document.querySelector('#board>svg');
          for (const text of svg.querySelectorAll('text')) {
            const r = text.getBoundingClientRect(),
              bound = svg.getBoundingClientRect();
            assert(
              r.left >= bound.left - 3 &&
                r.right <= bound.right + 3 &&
                r.top >= bound.top - 4 &&
                r.bottom <= bound.bottom + 4,
              '文字溢出 ' + text.textContent,
            );
          }
        };
        const total = steps();
        for (let r = 0; r < total; r++) {
          const t = current();
          fit();
          press('hint');
          press('check');
          assert(phase === 'play' && feedback === 'miss', '错答被接受');
          press('teacher');
          press('demo');
          assert(phase === 'demo' && verify(t, values), '演示失败');
          fit();
          press('retry');
          for (const [i, c] of t.controls.entries()) {
            if (c.type === 'step') {
              const range = document.querySelector('[data-range="' + i + '"]');
              if (range) {
                range.value = c.goal;
                range.dispatchEvent(new Event('input', { bubbles: true }));
              } else
                for (let k = 0; k < Math.abs(c.start - c.goal) / c.step; k++)
                  press('step/' + i + '/' + Math.sign(c.goal - c.start));
            } else if (c.type === 'action') {
              const sequence = playing.id === 'D03' ? [0, 0, 0, 1] : [1, 1];
              sequence.forEach((j) => press('pick/' + i + '/' + j));
              if (playing.id === 'D06') assert(values[i].length === 20, '抽取记录');
            } else {
              const select = (val) => {
                if (c.type === 'touch') {
                  const node = document.querySelector('[data-touch="' + i + '"][data-value="' + val + '"]');
                  assert(node, '找不到目标 ' + val);
                  node.dispatchEvent(new MouseEvent('click', { bubbles: true }));
                } else press('pick/' + i + '/' + val);
              };
              if (c.toggle || c.type === 'multi') {
                for (let n = 0; n < 24; n++) if ((c.goal >> n) & 1) select(n);
              } else select(c.goal);
            }
          }
          fit();
          press('check');
          assert(phase === 'solved', '无法通过 ' + JSON.stringify(values));
          press('next');
        }
        assert(document.querySelector('dialog[open]') && hasStar(playing.id), '未获星星');
        return total;
      });
    }
    await p.reload();
    assert.equal(await p.evaluate(() => count()), 50);
    assert.equal(await p.evaluate(() => favorite('D06')), true);
    assert.deepEqual(failures.slice(0, 10), []);
    console.log(
      '断网环境，' +
        ids.length +
        ' 款游戏，' +
        rounds +
        ' 关。错答、提示、讲解、重试、独立操作、通关、持久化均通过。',
    );
  } finally {
    await browser.close();
  }
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
