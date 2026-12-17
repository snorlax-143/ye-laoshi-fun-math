// 只观察学生能操作的界面和本地进度。离线文件和压缩后的 Pages 入口均可运行。
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

async function run() {
  const url = pathToFileURL(path.resolve(__dirname, '..', process.argv[2] || 'index.html')).href;
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  });
  const errors = [];
  try {
    const p = await browser.newPage({
      offline: true,
      hasTouch: true,
      reducedMotion: 'reduce',
      viewport: { width: 375, height: 812 },
    });
    p.setDefaultTimeout(5000);
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    const button = (action) => p.locator('[data-do="' + action + '"]').first();
    const press = (action) => button(action).click();
    const enter = async (id) => {
      await p.goto(url + '#' + id);
      await p.waitForSelector('.game');
      await p.waitForFunction((id) => location.hash === '#' + id, id);
    };
    const leave = async () => {
      await press('leave');
      await p.waitForSelector('.hero');
    };
    const add = async (n, slot = 0) => {
      for (let i = 0; i < n; i++) await press('step/' + slot + '/1');
    };
    const value = () => p.locator('.stepper output').allTextContents();
    const feedback = () => p.locator('#feedback').textContent();
    const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('ye-islands-1')));
    const seed = async (data) => {
      await p.evaluate(
        (data) =>
          localStorage.setItem(
            'ye-islands-1',
            JSON.stringify({
              fav: ['N04'],
              sound: false,
              voice: false,
              ...data,
            }),
          ),
        data,
      );
      await p.reload();
    };
    await p.goto(url);
    await seed({});
    // 收藏、筛选和起始推荐都不强迫孩子跳往其他学段。
    await press('grade/1');
    await press('start');
    await p.waitForURL(url + '#N01');
    await press('check');
    await p.waitForSelector('#feedback.begin');
    await p.locator('#board [data-touch]').first().tap();
    await press('check');
    await p.waitForSelector('#feedback.step');
    assert.match(await feedback(), /还差 6 盏/);
    await leave();
    await press('grade/0');

    await enter('G04');
    for (let i = 0; i < 4; i++) await p.locator('#board [data-value="' + i + '"]').click();
    await press('check');
    await p.waitForSelector('#feedback.step');
    assert.equal(await p.locator('.cue .confirmed').count(), 1);
    await add(5, 1);
    await press('check');
    assert.match(await feedback(), /半圈/);
    await press('example');
    await press('sample/1');
    assert.match(await p.locator('.sampleNote').textContent(), /半圈/);
    await press('sample/2');
    await press('sample/3');
    assert.match(await p.locator('.sampleNote').textContent(), /28 米/);
    await p.locator('.sample [data-do="close"]').click();
    assert.deepEqual(await value(), ['10 米']);
    await add(1, 1);
    assert.doesNotMatch(await feedback(), /半圈/);
    await press('undo');
    await press('retry');
    await press('retry');
    await press('undo');
    assert.deepEqual(await value(), ['10 米']);
    await add(7, 1);
    await press('check');
    assert.match(await feedback(), /面积/);
    await press('question/1');
    assert.equal(await feedback(), '');
    assert.deepEqual(await value(), ['0 米']);
    await press('question/0');
    assert.match(await feedback(), /面积/);
    await leave();

    // 一次求助后整组只有一个回想入口。复习要重新操作，也不能覆盖正在做的练习。
    await enter('N04');
    await press('hint');
    await add(4);
    await press('check');
    await press('next');
    await add(2);
    await press('replay');
    assert.deepEqual(await value(), ['0 个']);
    await press('forwardFrame');
    assert.deepEqual(await value(), ['1 个']);
    await leave();
    const saved = await state();
    assert.equal(saved.review.length, 1);
    assert.deepEqual(saved.resume, { id: 'N04', n: 1, values: [2] });
    assert.equal(await p.locator('#review a').count(), 0);
    await p.reload();
    assert.match(await button('start').textContent(), /接着玩/);
    await press('start');
    await p.waitForSelector('.game');
    assert.deepEqual(await value(), ['2 个']);
    await press('check');
    await add(3);
    await press('check');
    const after = await state();
    assert.equal(after.sheets.N04, 3);
    assert.equal(after.review.length, 1);
    assert.equal(after.review[0].n, 1);
    assert.equal(after.resume.n, 2);
    await press('retry');
    await add(5);
    await press('check');
    assert.deepEqual((await state()).review, after.review, '当天重做仍保留次日回想');
    await leave();
    await p.clock.setFixedTime(new Date(after.review[0].due + 60000));
    await p.reload();
    await p.waitForSelector('#review a');
    await press('grade/3');
    assert.equal(await p.locator('#review a').count(), 0);
    await press('grade/0');
    await p.locator('#review a').click();
    await p.waitForSelector('.reviewing');
    assert.deepEqual(await value(), ['0 个']);
    assert.equal(await p.locator('.qbtn').count(), 0);
    await add(5);
    await press('check');
    await p.waitForSelector('#feedback.yes');
    assert.equal(await p.locator('.reflect').count(), 0);
    await leave();
    const done = await state();
    assert.deepEqual(done.review, []);
    assert.deepEqual(done.sheets, after.sheets);
    assert.deepEqual(done.resume, after.resume);
    assert.deepEqual(done.stars, after.stars);
    assert.deepEqual(done.fav, ['N04']);

    // 兼容已有存档。只完成最后一题才显示口头追问，重玩不抹去原来的星星。
    await seed({
      stars: { N01: 1 },
      sheets: { N01: 4095, N04: 7 },
      resume: { id: 'N04', n: 3, values: [-20] },
      review: [null, { id: 'X', n: 9, due: 0 }],
    });
    await press('start');
    await p.waitForURL(url + '#N04');
    await p.waitForSelector('.stepper output');
    assert.deepEqual(await value(), ['0 个']);
    await add(6);
    await press('check');
    await p.waitForSelector('.reflect');
    assert.match(await p.locator('.reflect').textContent(), /分一轮/);
    await press('read/reflect');
    await p.waitForSelector('[data-do="read/reflect"][aria-pressed="true"]');
    await press('next');
    await p.waitForSelector('.game');
    assert.equal(await p.locator('.reflect').count(), 0);
    await leave();
    await enter('N01');
    for (const lamp of await p.locator('#board [data-touch]').all()) await lamp.click();
    await press('check');
    await leave();
    assert.equal((await state()).sheets.N01, 4095);
    assert.equal((await state()).stars.N01, 1);

    await enter('G10');
    await press('axis/0/3');
    await leave();
    await p.reload();
    await press('start');
    await p.waitForSelector('[data-do="axis/0/3"][aria-pressed="true"]');
    await press('axis/1/2');
    await press('check');
    await p.waitForSelector('#feedback.yes');
    await leave();

    await enter('D06');
    await press('advance');
    await press('pick/0/1');
    await press('check');
    assert.match(await feedback(), /第一组/);
    assert(await button('undo').isDisabled());
    await press('pick/0/1');
    await press('pick/1/0');
    assert(await button('undo').isEnabled());
    await press('undo');
    assert(await button('undo').isDisabled());
    assert.equal(await p.locator('#board [data-arrive^="draw"]').count(), 20);
    await press('pick/1/1');
    await press('check');
    await p.waitForSelector('#feedback.yes');
    await leave();

    // 检查已经选中的一部分时，系统肯定正确的部分。完成后不因中途核对而安排回想。
    await enter('N13');
    const rows = await p
      .locator('.options button')
      .evaluateAll((buttons) => buttons.map((el) => el.offsetTop === buttons[0].offsetTop));
    assert.deepEqual(rows, [true, true, true, false, false, false], '因数按钮与点阵图同为两行三列');
    await press('pick/0/0');
    await press('check');
    await p.waitForSelector('#feedback.step');
    assert.match(await feedback(), /选中的都能排满/);
    for (const i of [1, 4, 5]) await press('pick/0/' + i);
    await press('check');
    await p.waitForSelector('#feedback.yes');
    assert(!(await state()).review.some((e) => e.id === 'N13'));
    await leave();

    await enter('D03');
    await press('pick/0/0');
    await press('check');
    await p.waitForSelector('#feedback.step');
    for (const i of [0, 0, 1]) await press('pick/0/' + i);
    await press('check');
    await p.waitForSelector('#feedback.yes');
    assert(!(await state()).review.some((e) => e.id === 'D03'));
    await leave();

    await p.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('存储不可用');
        },
      });
    });
    await p.reload();
    await enter('N04');
    await add(4);
    await press('check');
    await p.waitForSelector('#feedback.yes');
    await leave();
    assert.match(await button('start').textContent(), /接着玩/);
    assert.deepEqual(errors, []);
    console.log('分步反馈、错因、例题隔离、撤销、次日回想、续玩、口头追问、摸球记录、旧存档和受限存储检查通过');
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
