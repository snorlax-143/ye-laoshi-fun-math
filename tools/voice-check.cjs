/* 断网验证两种入口。浏览器真实播放样例，并解码全部内嵌音频。 */
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const { lines, speak } = require('./voice-lines.cjs');

async function check() {
  const { index, script } = lines();
  assert.equal(speak('1/2 ＋ 1/3。'), '二分之一加三分之一。');
  assert.equal(speak('18÷20＝0.9＝90%。'), '十八除以二十等于零点九等于百分之九十。');
  assert.equal(speak('从 3:45 再过 25 分钟。'), '从三时四十五分再过二十五分钟。');
  assert.equal(speak('从 -3 ℃ 出发。'), '从负三摄氏度出发。');
  assert.equal(speak('48620 四舍五入到万位。'), '把四万八千六百二十，四舍五入到万位。');
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  });
  try {
    for (const file of ['index.html', 'dist/叶老师趣味数学.html']) {
      const packed = file.startsWith('dist/');
      const p = await browser.newPage({
        offline: true,
        reducedMotion: 'reduce',
        viewport: { width: 390, height: 805 },
      });
      const bad = [];
      p.on('pageerror', (e) => bad.push(e.message));
      p.on('request', (r) => {
        if (
          !/^(file:|data:audio\/mpeg)/.test(r.url()) ||
          (packed && r.url().startsWith('file:') && r.resourceType() !== 'document')
        )
          bad.push(r.url().slice(0, 128));
      });
      p.setDefaultTimeout(10000);
      await p.goto(pathToFileURL(path.resolve(__dirname, '..', file)).href);
      const press = (act) =>
        p
          .locator('[data-do="' + act + '"]')
          .first()
          .click();
      const speaking = async (target) => {
        await p.waitForFunction(
          (t) => reading?.target === t && !reading.player.paused && reading.player.currentTime > 0,
          target,
        );
        assert(await p.locator('#partner.speaking').count());
      };
      const stopped = async () =>
        assert(await p.evaluate(() => reading === null && !document.querySelector('#partner.speaking')));
      assert.deepEqual(await p.evaluate(() => qinqinClips), index);
      await p.click('a[href="#N04"]');
      await speaking('prompt');
      await p.evaluate(() => {
        window.prior = reading.player;
      });
      await press('question/1');
      await speaking('prompt');
      assert(await p.evaluate(() => prior !== reading.player && prior.paused));
      await press('read/prompt');
      await stopped();
      await press('hint');
      await speaking('feedback');
      await press('example');
      await speaking('example');
      await press('sample/1');
      await speaking('method');
      await p.keyboard.press('Escape');
      await stopped();
      await press('step/0/1');
      await stopped();
      await press('check');
      await speaking('feedback');
      await press('teacher');
      await stopped();
      await press('demo');
      await speaking('feedback');
      await press('voice');
      await stopped();
      await p.reload();
      assert.equal(await p.evaluate(() => progress.voice), false);
      await stopped();
      await press('read/prompt');
      await speaking('prompt');
      await press('leave');
      await p.waitForSelector('.card');
      await stopped();
      await p.click('a[href="#D06"]');
      await press('advance');
      await press('teacher');
      await press('demo');
      await stopped();
      // 缓冲后恢复播放也会再次触发 playing。每段结束时在切换音源之前记录实际播完的文件。
      await press('read/feedback');
      await speaking('feedback');
      await p.evaluate(() => {
        const player = reading.player;
        const lines = narrationParts(document.querySelector('[data-speech="feedback"]').textContent);
        const sources = lines.map((line) => {
          const key = qinqinClips[line];
          const clip = document.getElementById('voice-' + key);
          return clip
            ? 'data:audio/mpeg;base64,' + clip.textContent
            : new URL('app/voice/' + key + '.mp3', document.baseURI).href;
        });
        window.partsPlayed = [];
        player.addEventListener(
          'ended',
          () => window.partsPlayed.push(sources.indexOf(player.currentSrc)),
          true,
        );
        player.defaultPlaybackRate = 4;
        player.playbackRate = 4;
      });
      await p.waitForFunction(() => reading === null);
      assert.deepEqual(await p.evaluate(() => partsPlayed), [0, 1, 2]);
      await press('voice');
      await speaking('feedback');
      await press('retry');
      await speaking('prompt');
      await press('voice');
      await stopped();
      if (packed) {
        const count = await p.evaluate(async () => {
          const clips = [...new Set(Object.values(qinqinClips))];
          const ctx = new OfflineAudioContext(1, 1, 24000);
          for (let i = 0; i < clips.length; i += 8) {
            await Promise.all(
              clips.slice(i, i + 8).map(async (key) => {
                const data = atob(document.getElementById('voice-' + key).textContent);
                const bytes = new Uint8Array(data.length);
                for (let j = 0; j < data.length; j++) bytes[j] = data.charCodeAt(j);
                const decoded = await ctx.decodeAudioData(bytes.buffer);
                if (decoded.duration < 0.4 || !decoded.getChannelData(0).some((x) => Math.abs(x) > 0.02))
                  throw Error('音频为空 ' + key);
              }),
            );
          }
          return clips.length;
        });
        assert.equal(count, Object.keys(script).length);
        console.log(count + ' 段内嵌语音均可解码');
      }
      assert.deepEqual(bad, []);
      console.log(file + ' 断网朗读、切题中断、点读和记忆模式通过');
      await p.close();
    }
  } finally {
    await browser.close();
  }
}
check().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
