// 选定伙伴只改变陪伴角色。花朵和花冠始终使用该关的独立作答记录。
const chosenFriend = () => (Object.hasOwn(friends, progress.friend) ? progress.friend : '');
const partnerType = () => chosenFriend() || playing.id[0];
function portrait(type) {
  return `<svg viewBox="-58 -90 116 138" aria-hidden="true">${friendHead(type)}</svg>`;
}
function friendPicker() {
  const chosen = chosenFriend();
  return button(
    'friends',
    (chosen ? [chosen] : ['G', 'D']).map(portrait).join('') + '<span>选伙伴</span>',
    'pickFriend',
    '选择探险伙伴',
  );
}
function chooseFriend() {
  const chosen = chosenFriend();
  const list = Object.entries(friends)
    .map(([type, f]) =>
      button(
        'take/' + type,
        portrait(type) + '<strong>' + f.name + '</strong>' + icon('tick', 19),
        'portrait',
        f.name,
        `style="--pastel:${f.tint}" aria-pressed="${type === chosen}"`,
      ),
    )
    .join('');
  pop(
    '选一位探险伙伴',
    `<div class="friends">${list}</div>` +
      button('take/', icon('compass', 22) + '随领域切换', 'autoFriend', '', 'aria-pressed="' + !chosen + '"'),
  );
}
function gardenPlant(i, x, y, open) {
  const color = ['#ff797c', '#fff7d9', '#b39bff', '#ff9ab7'][i];
  return g(
    x,
    y,
    el(0, 0, 16, 4, '#399e535e') +
      path('M0 0V-18', 'none', '#24864e', 4) +
      path('M0-3Q-18-1-16-14Q-3-15 0-3', '#1aa46b', '#188556', 1.4) +
      path('M0-2Q3-17 17-13Q17-1 0-2', '#88d642', '#258957', 1.5) +
      (open
        ? `<g class="bloom${i === question ? ' current' : ''}">${blossom(0, -25, color, 0.95)}</g>`
        : path('M0-15Q-10-17-6-27L0-24L5-29Q12-18 0-15', '#cced6d', '#3b9b57', 1.7)),
  );
}
function partnerArt(type, mood, flowers) {
  const ready = flowers.every(Boolean);
  const spots = [
    [37, 143],
    [78, 157],
    [226, 157],
    [267, 143],
  ];
  const [x, y] = spots[question];
  return `<svg class="partnerArt" viewBox="0 0 304 180" aria-hidden="true">
  <defs>${grad('petSky', ['#a4e5ff', '#e5fff6']) + grad('petHill', ['#c3ef65', '#85d54f', '#55c36b'])}</defs>
  ${
    el(152, 161, 115, 10, '#13685413') +
    path('M26 131C31 63 75 31 129 27C204 14 271 49 277 131Z', 'url(#petSky)') +
    cloud(65, 78, 0.4) +
    cloud(233, 83, 0.48) +
    dot(222, 52, 17, '#fff29a') +
    path('M23 133Q51 69 110 112T201 98Q244 71 279 125Z', '#69cfac') +
    pine(62, 122, 0.87, '#1eae86') +
    pine(247, 122, 0.94, '#18ab82') +
    el(152, 137, 140, 32, '#36a774') +
    el(152, 132, 141, 32, 'url(#petHill)') +
    el(152, 148, 63, 10, '#36895652') +
    g(152, type === 'N' ? 88 : 83, `<g class="animal">${friendBody(type, mood, ready)}</g>`) +
    spots.map(([u, v], i) => gardenPlant(i, u, v, flowers[i])).join('') +
    honeybee(x, y - 57, 0.74) +
    gleam(18, 100, 7, '#ffbf27') +
    gleam(278, 62, 9, '#ffbf27') +
    gleam(289, 75, 5, '#ffcc52')
  }</svg>`;
}
function partnerCue(flowers) {
  if (replaying) return [icon('replay', 21), '操作回放'];
  if (phase === 'demo') return [icon('book', 21), '演示 · 看做法'];
  if (phase !== 'solved') return cueForPlay();
  if (reviewing) return [icon('flower', 21), '想起来啦！'];
  if (flowers.every(Boolean)) return [icon('flower', 21), '四朵集齐啦！'];
  return [icon('heart', 21), '击个掌！'];
}
function showPartner() {
  const b = $('#partner'),
    type = partnerType();
  const flowers = rounds()[roundIndex].map((_, i) => passed(keyOf(roundIndex, i)));
  const mood = replaying ? 'play' : phase === 'play' ? feedback || 'play' : phase;
  const done = phase === 'solved';
  const [mark, words] = partnerCue(flowers);
  const state = [type, mood, mark, words, ...flowers].join('/');
  if (b.dataset.state === state) return;
  b.dataset.state = state;
  b.dataset.mood = mood;
  const name = friends[type].name;
  const title = done
    ? '和' + name + '击掌'
    : phase === 'demo' || feedback
      ? '听' + name + '读讲解'
      : '点' + name + '看提示';
  b.setAttribute('aria-label', `${title}，${words}，本关已开 ${flowers.filter(Boolean).length} 朵花`);
  b.title = title;
  b.innerHTML = partnerArt(type, mood, flowers) + `<span class="cue">${mark}${words}</span>`;
}
function bouncePartner(cheer = false) {
  const pet = $('#partner .animal');
  if (!pet || reduced()) return;
  pet.getAnimations().forEach((a) => a.cancel());
  pet.animate(
    cheer
      ? [
          'scale(1)',
          'translateY(3px) scale(1.08,.9)',
          'translateY(-12px) rotate(-7deg)',
          'rotate(4deg)',
          'none',
        ].map((transform) => ({ transform }))
      : [{ transform: 'none' }, { transform: 'translateY(-4px) rotate(3deg)' }, { transform: 'none' }],
    { duration: cheer ? 610 : 290, easing: 'ease-in-out' },
  );
}
function greet() {
  if (phase !== 'solved') {
    if (feedback || phase === 'demo') readAloud('feedback', true);
    else hint();
  } else {
    chime([659, 830, 987]);
    const heart = document.createElement('i');
    heart.className = 'hiFive';
    heart.innerHTML = icon('heart', 28, '#ff8179');
    $('#partner').append(heart);
    setTimeout(() => heart.remove(), 850);
  }
  bouncePartner(true);
}
// 只在鼠标移动时计算视线。触摸、静态画面和翻题都无需常驻动画循环。
document.addEventListener('pointermove', (e) => {
  if (page !== 'game' || e.pointerType !== 'mouse' || reduced() || dialog.open) return;
  const eyes = $('#partner .eyes');
  if (!eyes) return;
  const rect = eyes.getBoundingClientRect();
  const dx = e.clientX - rect.left - rect.width / 2,
    dy = e.clientY - rect.top - rect.height / 2,
    r = Math.max(90, Math.hypot(dx, dy));
  eyes.style.setProperty('--look', `translate(${((dx * 2.9) / r).toFixed(1)}px,${((dy * 1.9) / r).toFixed(1)}px)`);
});
