// 伙伴与教具共用的表情和造型。四种动物共用脸部坐标，方便在不同场景缩放。
const friends = {
  N: { name: '飞飞兔', coat: '#fff9eb', shade: '#f7ceac', edge: '#b96744', scarf: '#ff5442', tint: '#ffedd4' },
  G: { name: '橘子狐', coat: '#ff9944', shade: '#e66632', edge: '#ab472e', scarf: '#15b69e', tint: '#dbf7ed' },
  D: { name: '团团熊猫', coat: '#fffdf3', shade: '#dcd8ec', edge: '#514964', scarf: '#6580f6', tint: '#e6eeff' },
  P: { name: '啾啾鸡', coat: '#ffdf52', shade: '#ffac21', edge: '#cc7923', scarf: '#f36993', tint: '#ffebf4' },
};

function ears(type, coat, edge) {
  if (type === 'P') return path('M-14-33Q-32-68-3-48Q15-74 10-35', coat, edge, 2.4);
  const ear =
    type === 'G'
      ? path('M-44-4Q-55-43-43-61Q-23-56-10-27Z', coat, edge, 2.5) +
        path('M-42-12Q-47-42-40-50Q-28-42-21-27Z', '#ffceac')
      : type === 'N'
        ? path('M-34-23C-74-99-24-112-12-31Z', coat, edge, 2.5) + path('M-32-32C-58-94-29-86-20-32Z', '#ffb6a7')
        : dot(-36, -32, 18, edge) + dot(-36, -32, 11, '#786780');
  return ear + g(0, 0, ear, 'scale(-1 1)');
}
function blossom(x, y, c, size = 1) {
  return g(
    x,
    y,
    rep(6, (i) => g(0, 0, el(0, -9, 6.4, 8, c), 'rotate(' + 60 * i + ')')) +
      dot(0, 1, 7, '#ee9320') +
      dot(0, 0, 6, '#ffdb40') +
      dot(-2, -2, 2, '#fff7af'),
    'scale(' + size + ')',
  );
}
function wreath() {
  return (
    path('M-38-24Q0-46 38-24', 'none', '#149866', 8) +
    rep(5, (i) =>
      blossom(
        (i - 2) * 17,
        -34 + (i - 2) ** 2 * 2.7,
        ['#fff', '#ff8783', '#fff5cb', '#ff8783', '#fff'][i],
        i === 2 ? 0.78 : 0.62,
      ),
    )
  );
}
function friendHead(type, mood = 'play', crown = false) {
  const { coat, edge, shade } = friends[type];
  const panda = type === 'D',
    fox = type === 'G',
    bird = type === 'P',
    happy = mood === 'solved',
    think = mood === 'hint' || mood === 'miss',
    dark = '#452e37';
  const face = 'M-49 4C-49-23-29-39 0-39S49-23 49 4C51 29 29 41 0 41S-51 29-49 4Z';
  const cheek = fox ? path('M-47-2Q-22-8 0 17Q22-8 47-2C52 26 30 38 0 38S-52 26-47-2', '#fff7de') : '';
  const mask = panda
    ? [-1, 1].map((d) => g(d * 21, 6, el(0, 0, 13, 16, '#544f66'), 'rotate(' + d * -32 + ')')).join('')
    : '';
  const eyes = [-1, 1]
    .map((d) =>
      g(
        20 * d,
        6,
        (happy
          ? path('M-6 1Q0-9 6 1', 'none', panda ? 'white' : dark, 3.5)
          : `<g class="pupil">${el(0, 0, 6.1, 8.4, dark) + el(0, 4, 4.8, 3.4, '#8f5244') + dot(-2, -3, 2.65, '#fff') + dot(2, 3, 1.15, '#ffefc8')}</g>`) +
          (think ? path(`M${d * 5}-16l${-d * 9} -4`, 'none', edge, 2.7) : ''),
      ),
    )
    .join('');
  const mouth = bird
    ? path('M-11 12Q0 2 11 12Q2 27-11 12', '#ff9441', '#bf5626', 2) + line(-7, 13, 7, 13, '#a34e2e', 1.7)
    : path('M-5 10Q0 8 5 10Q2 16 0 15Q-3 15-5 10', dark, dark, 1.6) +
      (happy
        ? path('M-9 17Q0 21 9 17Q7 31 0 30Q-7 30-9 17', '#a2413b', dark, 2) + el(0, 26, 5.4, 3, '#ff908c')
        : think
          ? el(0, 21, 3.6, 4.2, '#8a473e')
          : path('M0 14Q-3 22-9 17M0 14Q3 22 9 17', 'none', dark, 2.3));
  return (
    ears(type, coat, edge) +
    path(face, shade, edge, 2.6) +
    path('M-47 4C-47-20-29-37 0-37S47-20 47 4C47 24 25 34 0 34S-47 24-47 4', coat) +
    path('M-35-19Q-25-31-9-31', 'none', '#fff9', 3.4) +
    cheek +
    mask +
    [-1, 1]
      .map((d) => el(33 * d, 16, 8.5, 5.5, bird ? '#ff8e59' : '#ffaea0') + dot(35 * d, 14, 1.7, '#fff9'))
      .join('') +
    `<g class="eyes">${eyes}</g><g class="mouth">${mouth}</g>` +
    (crown
      ? wreath()
      : type === 'N'
        ? g(
            0,
            -30,
            line(-39, 0, 39, 0, '#874826', 8) +
              [-15, 15]
                .map(
                  (x) =>
                    dot(x, 0, 14, '#8b4628') +
                    dot(x, 0, 11.5, '#ffba37') +
                    dot(x, 0, 9.5, '#245a80') +
                    dot(x, 1, 8, '#39a6cc') +
                    path(`M${x - 6} 2l7-8m-2 11l5-6`, 'none', '#c6ffff', 2.8),
                )
                .join(''),
            'rotate(-6)',
          )
        : fox
          ? g(
              0,
              -37,
              path('M0 0Q-19 0-18-15Q-3-16 0 0', '#16b682', '#137f68', 1.6) +
                path('M0 0Q0-20 24-21Q22-2 0 0', '#96d945', '#288954', 1.8),
            )
          : '')
  );
}
function friendBody(type, mood, crown) {
  const { coat, edge, shade, scarf } = friends[type],
    happy = mood === 'solved';
  const fur = type === 'D' ? edge : coat;
  return (
    el(0, 47, 37, 30, shade, 'stroke="' + edge + '" stroke-width="2.5"') +
    el(0, 49, 30, 24, coat) +
    path('M21 42Q39 31 52 42L44 46L48 55Q33 57 21 42', scarf, edge, 1.6) +
    path('M-34 26Q0 37 34 26L33 42Q-1 56-33 42Z', scarf, edge, 2) +
    `<g class="face">${friendHead(type, mood, crown)}</g>` +
    star(0, 47, 8) +
    [-1, 1]
      .map((d) =>
        g(
          d * (happy ? 49 : 34),
          happy ? 23 : 52,
          el(0, 0, 12.5, 16, fur, 'stroke="' + edge + '" stroke-width="2.2"') +
            (happy
              ? el(0, 2, 6, 5, '#ffafb1') +
                dot(0, -6, 2, '#ffafb1') +
                dot(-6, -4, 2, '#ffafb1') +
                dot(6, -4, 2, '#ffafb1')
              : ''),
          'rotate(' + (happy ? 32 : -34) * d + ')',
        ),
      )
      .join('')
  );
}
// 有翅膀的游标在草地上方指示当前一题。
function honeybee(x, y, size = 1) {
  return g(
    x,
    y,
    `<g class="bee">${
      path('M-12 0l-10-3 7 8', '#463555') +
      el(-7, -10, 6, 9, '#fff', 'stroke="#70bcd3" stroke-width="1.6"') +
      el(1, -10, 5, 8, '#eefcff', 'stroke="#70bcd3" stroke-width="1.6"') +
      el(0, 0, 14, 10, '#ffdb45', 'stroke="#723d27" stroke-width="2"') +
      path('M-6-8Q-11-3-8 7M0-8Q-5-2-2 8', 'none', '#693d26', 3.6) +
      dot(8, -1, 2.2, '#432837') +
      el(6, 4, 3.2, 2, '#ff876b')
    }</g>`,
    'scale(' + size + ')',
  );
}
