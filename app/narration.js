// 摸球的两组次数随每次试验改变，分别录制可保留实际结果。
function narrationParts(text) {
  const result = text.match(/^(?:示例 · )?两组分别摸到红球 (\d+) 次和 (\d+) 次。(.+)$/);
  if (result) return ['第一组摸到 ' + result[1] + ' 次红球。', '第二组摸到 ' + result[2] + ' 次红球。', result[3]];
  return [text];
}
// Reuse one player for all parts of an utterance. Superseded playback
// promises must never stop a newer question or start the next old clip.
let reading = null;

const readLabels = {
  prompt: '朗读题目',
  feedback: '朗读讲解',
  reflect: '朗读追问',
  example: '朗读例题',
  method: '朗读做法',
};
function readButton(target) {
  return button('read/' + target, icon('sound', 21), 'readBtn', readLabels[target], 'aria-pressed="false"');
}

function markReading(target, active) {
  document.getElementById('partner')?.classList.toggle('speaking', active && target !== 'award');
  const node = document.querySelector('[data-do="read/' + target + '"]');
  if (!node) return;
  const label = active ? '停止朗读' : readLabels[target];
  node.title = label;
  node.setAttribute('aria-label', label);
  node.setAttribute('aria-pressed', String(active));
  node.innerHTML = icon(active ? 'stop' : 'sound', 21);
}

function stopReading() {
  const old = reading;
  if (!old) return;
  reading = null;
  old.player.onended = null;
  old.player.onerror = null;
  old.player.pause();
  old.player.removeAttribute('src');
  old.player.load();
  markReading(old.target, false);
}

function readAloud(target, manual = false) {
  if (manual && reading?.target === target) {
    stopReading();
    return;
  }
  stopReading();
  if (!manual && (!progress.voice || document.hidden)) return;
  const text =
    target === 'prompt'
      ? current().prompt
      : target === 'award'
        ? '恭喜你，获得了一颗星星！'
        : document.querySelector('[data-speech="' + target + '"]')?.textContent;
  if (!text) return;
  const queue = narrationParts(text);
  const player = new Audio();
  const session = { player, target };
  reading = session;
  markReading(target, true);
  function fail(error) {
    if (reading !== session) return;
    stopReading();
    // A directly opened link may need one tap to unlock playback.
    if (error?.name !== 'NotAllowedError' || manual) toast('未能播放，请点喇叭重试');
  }
  function playNext() {
    if (reading !== session) return;
    if (!queue.length) {
      stopReading();
      return;
    }
    const key = qinqinClips[queue.shift()];
    if (!key) {
      fail();
      return;
    }
    const inline = document.getElementById('voice-' + key);
    player.src = inline ? 'data:audio/mpeg;base64,' + inline.textContent : 'app/voice/' + key + '.mp3';
    player.play().catch(fail);
  }
  player.onended = playNext;
  player.onerror = fail;
  playNext();
}
function voiceSwitch() {
  const title = progress.voice ? '关闭自动朗读' : '开启自动朗读';
  return button(
    'voice',
    icon(progress.voice ? 'headphones' : 'headphonesOff', 21),
    'tool autoVoice',
    title,
    'aria-pressed="' + progress.voice + '"',
  );
}
