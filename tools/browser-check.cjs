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
      if (!/^(file:|data:audio\/mpeg)/.test(r.url())) failures.push(r.url());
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
    await click('voice');
    assert.equal(await p.evaluate(() => progress.voice), false);
    await click('teacher');
    await click('demo');
    await click('retry');
    await p.click('a[href="#map"]');
    await click('node/N16');
    await p.locator('dialog a[href="#N11"]').click();
    await p.waitForSelector('.game');
    // 对照点心题的加减按钮，跳题后应保留各自的操作记录。
    await p.goto(url + '#N04');
    await p.waitForFunction(() => playing.id === 'N04');
    await p.setViewportSize({ width: 375, height: 805 });
    assert.equal(await p.locator('.stepper output').textContent(), '0 个');
    assert(await p.getByRole('button', { name: '减少每桌' }).isDisabled());
    await click('step/0/1');
    await click('question/1');
    assert.equal(await p.locator('.stepper output').textContent(), '0 个');
    await click('step/0/1');
    await click('step/0/1');
    await click('question/0');
    assert.equal(await p.locator('.stepper output').textContent(), '1 个');
    await click('step/0/-1');
    assert.equal(await p.locator('.stepper output').textContent(), '0 个');
    await click('question/1');
    assert.equal(await p.locator('.stepper output').textContent(), '2 个');
    await click('retry');
    assert.equal(await p.locator('.stepper output').textContent(), '0 个');
    // 直接演示最后一题不能拿星。继续练习时回到第一道未独立完成的题。
    await click('question/0');
    await click('teacher');
    await click('demo');
    await click('advance');
    await click('advance');
    await click('question/3');
    await click('teacher');
    await click('demo');
    await click('next');
    assert.equal(await p.evaluate(() => hasStar('N04')), false);
    await click('independent');
    assert.deepEqual(await p.evaluate(() => [keyOf(), phase, completed]), [0, 'play', 0]);
    await p.setViewportSize({ width: 1366, height: 820 });
    await p.goto(url + '#G04');
    await p.waitForSelector('[data-touch="0"]');
    await p.locator('[data-touch="0"]').first().focus();
    await p.keyboard.press('Enter');
    for (let i = 1; i < 4; i++) await p.locator('[data-touch="0"][data-value="' + i + '"]').click();
    await click('step/1/1');
    await click('question/2');
    assert.deepEqual(await p.evaluate(() => values), [0, 0]);
    await click('advance');
    await click('prev');
    assert.deepEqual(await p.evaluate(() => values), [15, 2]);
    for (let j = 1; j < 10; j++) await click('step/1/1');
    await click('check');
    await p.waitForSelector('#feedback.yes');
    await p.reload();
    assert.equal(await p.evaluate(() => keyOf()), 1);
    const ids = await p.evaluate(() => games.map((c) => c.id));
    let questions = 0;
    for (const [i, id] of ids.entries()) {
      await p.setViewportSize(
        (i + Number(!!process.env.ANIMATE)) % 2 ? { width: 360, height: 790 } : { width: 1280, height: 760 },
      );
      await p.goto(url + '#' + id);
      await p.waitForFunction((id) => playing.id === id, id);
      if (id === 'G04') await click('question/0');
      questions += await p.evaluate(() => {
        const press = (act) => {
          const node = document.querySelector('[data-do="' + act + '"]');
          if (!node || node.disabled) throw Error(playing.id + ' ' + roundIndex + ' 无法操作 ' + act);
          node.click();
        };
        const assert = (v, t) => {
          if (!v) throw Error(playing.id + ' ' + roundIndex + '/' + question + ' ' + t);
        };
        const fit = (svg = document.querySelector('#board>svg')) => {
          assert(document.documentElement.scrollWidth <= innerWidth + 1, '横向溢出');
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
        const total = steps() * size();
        for (let r = 0; r < total; r++) {
          const t = current();
          assert(keyOf() === r, '题目顺序');
          const blooms = () => document.querySelectorAll('#partner .bloom').length;
          const previousBlooms = bits((completed >>> (roundIndex * size())) & 15);
          assert($('#partner .animal') && blooms() === previousBlooms, '伙伴或开花记录');
          assert($('[data-do="question/' + question + '"]').getAttribute('aria-pressed') === 'true', '题号');
          assert(document.querySelectorAll('.qbtn').length === 4, '题量');
          assert(!document.querySelector('input[type=range],[role=slider]'), '不应有滑块');
          assert(
            document.querySelectorAll('.stepper').length === t.controls.filter((c) => c.type === 'step').length,
            '加减按钮',
          );
          for (const el of document.querySelectorAll('.game button')) {
            assert(el.textContent.trim() || el.getAttribute('aria-label'), '图标没有说明');
          }
          const voiced = (text) => narrationParts(text).every((x) => qinqinClips[x]);
          assert(voiced(t.prompt), '缺少读题录音');
          const prior = completed;
          fit();
          press('hint');
          assert(voiced($('#feedback .explain span').textContent), '缺少提示录音');
          const state = () => JSON.stringify([completed, values, frames, progress, feedback, phase]);
          const beforeExample = state();
          press('example');
          const model = workedTask(playing.id, roundIndex, t);
          const sampleSteps = exampleSteps(playing.id, roundIndex, model);
          for (const [index, step] of sampleSteps.entries()) {
            if (index) press('sample/' + index);
            const svg = $('.sampleImage svg');
            assert(
              dialog.open && svg && !svg.querySelector('[data-touch],[data-stack],[tabindex]'),
              '例题应为只读',
            );
            assert($('.samplePrompt strong').textContent === model.prompt && voiced(model.prompt), '例题朗读');
            assert($('.sampleNote span').textContent === step.text && voiced(step.text), '例题步骤朗读');
            assert(dialog.scrollWidth <= dialog.clientWidth + 1, '例题横向溢出');
            if (question === 0) fit(svg);
          }
          press('close');
          assert(!dialog.open && state() === beforeExample, '例题不应改动当前练习或记录');
          press('check');
          assert(voiced($('#feedback .explain span').textContent), '缺少起步录音');
          assert(phase === 'play' && feedback === 'begin' && $('#feedback').textContent.trim(), '空题应引导开始');
          press('teacher');
          press('demo');
          assert(voiced($('#feedback .explain span').textContent), '缺少演示录音');
          assert(
            phase === 'demo' && verify(t, values) && prior === completed && blooms() === previousBlooms,
            '演示失败',
          );
          fit();
          press('retry');
          for (const [i, c] of t.controls.entries()) {
            if (c.type === 'step') {
              for (let k = 0; k < Math.abs(c.start - c.goal) / c.step; k++)
                press('step/' + i + '/' + Math.sign(c.goal - c.start));
            } else if (c.type === 'action') {
              const sequence =
                playing.id === 'D03'
                  ? [...Array(c.goal[0] - c.start[0]).fill(0), ...Array(c.goal[1] - c.start[1]).fill(1)]
                  : [1, 1];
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
          assert(
            phase === 'solved' &&
              passed(r) &&
              blooms() === question + 1 &&
              $('#questions .current.done') &&
              hasStar(playing.id) === (r === total - 1),
            '无法通过 ' + JSON.stringify(values),
          );
          assert(voiced($('#feedback .explain span').textContent), '缺少讲解录音');
          assert(!!$('.reflect') === (question === size() - 1), '一组完成后再追问');
          if ($('.reflect')) assert(voiced($('[data-speech="reflect"]').textContent), '缺少追问录音');
          assert(!reading, '点读模式不应自动播放');
          press('next');
        }
        assert(document.querySelector('dialog[open]') && hasStar(playing.id), '未获星星');
        return total;
      });
    }
    assert.equal(questions, 608);
    await p.reload();
    assert.equal(await p.evaluate(() => count()), 50);
    assert.equal(await p.evaluate(() => favorite('D06')), true);
    assert.deepEqual(failures.slice(0, 10), []);
    console.log(
      '断网环境，' +
        ids.length +
        ' 款游戏，' +
        questions +
        ' 题。起步引导、例题、提示、讲解、追问、重试、独立操作、通关和持久化均通过。',
    );
  } finally {
    await browser.close();
  }
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
