// 只通过页面操作验收触屏、拖放和键盘，压缩后的 Pages 版本也可运行。
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
async function check() {
  const url = pathToFileURL(path.resolve(__dirname, '..', process.argv[2] || 'index.html')).href;
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  });
  try {
    const p = await browser.newPage({
      offline: true,
      hasTouch: true,
      reducedMotion: 'reduce',
      viewport: { width: 360, height: 790 },
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(5000);
    const tap = (act) => p.tap('[data-do="' + act + '"]');
    const scene = (id) => p.locator('[data-key="' + id + '"]');
    const output = () => p.locator('.stepper output').allTextContents();
    const enter = async (id, title) => {
      await p.goto(url + '#' + id);
      await p.waitForFunction((t) => document.querySelector('.gameName h1')?.textContent === t, title);
    };
    const point = async (x, y) => {
      const b = await p.locator('#board > svg').boundingBox();
      return [b.x + (x * b.width) / 720, b.y + (y * b.height) / 332];
    };
    await p.goto(url);
    await tap('sound');
    await tap('friends');
    await tap('take/G');
    await p.reload();
    await enter('N04', '阵列餐厅');
    await tap('voice');
    assert.match(await p.locator('#partner').getAttribute('aria-label'), /橘子狐/);
    await tap('greet');
    assert.match(await p.locator('#feedback').textContent(), /每轮/);
    await tap('check');
    assert.equal(await p.locator('#partner').getAttribute('data-mood'), 'begin');
    await scene('plate1').tap();
    assert.deepEqual(await output(), ['1 个']);
    assert.equal(await p.locator('[data-arrive^="cake"]').count(), 3);
    await tap('check');
    assert.equal(await p.locator('#partner').getAttribute('data-mood'), 'miss');
    assert.match(await p.locator('#feedback').textContent(), /还有 9 个没摆/);
    await tap('example');
    await tap('sample/1');
    assert.match(await p.locator('.sampleNote').textContent(), /还有 4 个没摆/);
    await tap('sample/0');
    await p.keyboard.press('Escape');
    assert.deepEqual(await output(), ['1 个']);
    await tap('replay');
    await p.waitForSelector('.replaying');
    assert.deepEqual(await output(), ['0 个']);
    await tap('forwardFrame');
    assert.deepEqual(await output(), ['1 个']);
    await tap('backFrame');
    assert.deepEqual(await output(), ['0 个']);
    await tap('endReplay');
    assert.deepEqual(await output(), ['1 个']);
    await scene('plate1').focus();
    await p.keyboard.press('Space');
    await p.keyboard.press('Enter');
    await scene('plate2').tap();
    await tap('check');
    assert.equal(await p.locator('.bloom').count(), 1);
    await tap('greet');
    assert.equal(await p.locator('.hiFive').count(), 1);
    await tap('next');
    await tap('teacher');
    await tap('demo');
    assert.equal(await p.locator('.bloom').count(), 1);
    await tap('advance');
    await scene('addTable').tap();
    assert.deepEqual(await output(), ['2 桌']);
    await scene('plate0').tap();
    assert.deepEqual(await output(), ['1 桌']);
    await enter('D06', '摸球实验');
    await tap('advance');
    await scene('bag').tap();
    await scene('bag').tap();
    assert.match(await p.locator('#board').textContent(), /已摸 2 次/);
    await tap('pick/0/1');
    assert(await p.locator('[data-do="undo"]').isDisabled());
    await tap('pick/0/1');
    assert.equal(await p.locator('[data-arrive^="draw"]').count(), 20);
    assert.equal(await scene('bag').count(), 0);
    await tap('pick/0/2');
    assert.equal(await scene('bag').count(), 1);
    await tap('undo');
    assert.equal(await p.locator('#board [data-arrive^="draw"]').count(), 20);
    assert(await p.locator('[data-do="undo"]').isDisabled());
    await enter('P02', '欢乐购物街');
    await scene('addMoney').tap();
    await scene('addMoney').press('Enter');
    await scene('money0').tap();
    assert.deepEqual(await output(), ['1 张']);
    await enter('N20', '调色工作室');
    await scene('redJar').tap();
    assert.deepEqual(await output(), ['6 滴']);
    await scene('blueJar').tap();
    assert.deepEqual(await output(), ['5 滴']);
    await enter('G11', '方格复制机');
    await p.touchscreen.tap(...(await point(516, 82)));
    assert.deepEqual(await output(), ['4', '6']);
    await tap('check');
    await p.waitForSelector('#feedback.yes');
    await enter('G10', '坐标寻宝');
    assert(await p.locator('[data-do="axis/1/2"]').isDisabled());
    await tap('axis/0/3');
    await tap('check');
    assert.match(await p.locator('#feedback').textContent(), /再选行/);
    await tap('axis/1/2');
    await tap('undo');
    assert.match(await p.locator('#board').textContent(), /\(3, \?\)/);
    await tap('axis/1/2');
    await tap('check');
    await p.waitForSelector('#feedback.yes');
    await tap('advance');
    await tap('advance');
    await p.tap('[data-touch="0"][data-value="35"]');
    assert.equal(await p.locator('.trail').getAttribute('d'), 'M100 -100H250V-150');
    await tap('check');
    await p.waitForSelector('[data-arrive="treasure"]');
    await enter('D03', '成绩匀一匀');
    const col = (i) => p.locator('[data-stack="' + i + '"]');
    const counts = () =>
      p.locator('[data-stack]').evaluateAll((list) => list.map((el) => el.querySelectorAll('[data-move]').length));
    // 触摸设备隐式捕获最初按下的图形，鼠标 dragTo 无法覆盖这个路径。
    const session = await p.context().newCDPSession(p);
    const finger = async (type, px) => {
      const [x, y] = await point(px, 142);
      await session.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    };
    await finger('touchStart', 555);
    for (let x = 525; x >= 165; x -= 30) await finger('touchMove', x);
    await finger('touchEnd', 165);
    assert.deepEqual(await counts(), [3, 4, 8]);
    // 拖动结束后 Chromium 会短暂抑制紧随其后的合成点击。
    await p.waitForTimeout(450);
    await tap('retry');
    assert.deepEqual(await counts(), [2, 4, 9]);
    await col(2).tap();
    await col(0).tap();
    assert.deepEqual(await counts(), [3, 4, 8]);
    await col(0).focus();
    await p.keyboard.press('Enter');
    await col(1).focus();
    await p.keyboard.press('Space');
    assert.deepEqual(await counts(), [2, 5, 8]);
    await p.setViewportSize({ width: 1280, height: 810 });
    await col(2).dragTo(col(0));
    assert.deepEqual(await counts(), [3, 5, 7]);
    await col(2).dragTo(p.locator('.gameName'));
    assert.deepEqual(await counts(), [3, 5, 7]);
    await col(2).dragTo(col(0));
    await col(2).dragTo(col(0));
    await tap('check');
    await p.waitForSelector('#feedback.yes');
    await enter('P09', '校园导览图');
    await tap('advance');
    await p.mouse.move(...(await point(142, 207)));
    await p.mouse.down();
    await p.mouse.move(...(await point(382, 207)), { steps: 8 });
    await p.mouse.up();
    assert.deepEqual(await output(), ['6 厘米']);
    await tap('undo');
    assert.deepEqual(await output(), ['1 厘米']);
    assert.deepEqual(errors, []);
    console.log('伙伴记忆、触屏、击掌、回放、键盘、筹码搬运、地图和方格操作通过');
  } finally {
    await browser.close();
  }
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
