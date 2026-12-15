const paints = ['#ffae22', '#20bf93', '#5489f0', '#ff6854', '#a67aff', '#44c9ee'];
const ink = '#183855',
  mint = '#09866f',
  coral = '#cf4b2e',
  blue = '#2967ca',
  plum = '#7040bd';
const palettes = [
  ['#59c9fb', '#aff5ff', '#18a3d5'],
  ['#ffbd3c', '#ffeaa4', '#e8961c'],
  ['#a88bf7', '#e3ceff', '#8161ce'],
  ['#51dbbf', '#c8ffce', '#279e8b'],
  ['#ff906b', '#ffdfab', '#de674a'],
  ['#6e9bf8', '#bde5ff', '#405ebf'],
];
const order = 'G04 P03 N16 D06 N03 G10 N04 G08 N01 G06 D03 P02 N17 G05 G07 N10'.split(' ');
const games = [
  ...order.map((id) => catalog.find((a) => a.id === id)),
  ...catalog.filter((a) => !order.includes(a.id)),
];
function themeNum(id) {
  return games.findIndex((a) => a.id === id) % 6;
}
function toyBlock(x, y, n = 30, c = 0, label = '') {
  const col = paints[c % 6];
  return g(
    x,
    y,
    `<g stroke="${col}" stroke-width="2.5" stroke-linejoin="round">
    <path d="M0 0l${n * 0.4} ${-n * 0.32}h${n}v${n}l${-n * 0.4} ${n * 0.32}H0Z" fill="${col}"/>
    <path d="M0 0l${n * 0.4} ${-n * 0.32}h${n}L${n} 0Z" fill="white" fill-opacity=".36"/>
    <path d="M${n} 0l${n * 0.4} ${-n * 0.32}v${n}L${n} ${n}Z" fill="#263250" fill-opacity=".24"/>
    </g>` +
      line(1, 1, n - 2, 1, '#fff9', 1.5) +
      txt(n / 2, n * 0.76, label, n * 0.7, 'white'),
  );
}
function berry(x, y, s = 1, c = 0) {
  return g(
    x,
    y,
    dot(0, 2, 13, '#0002') +
      dot(0, 0, 13, paints[c]) +
      path('M-12 3Q-3 14 12 1A12 12 0 0 1-12 3', '#61263c28') +
      el(-4, -5, 4, 2.6, '#fff9'),
    'scale(' + s + ')',
  );
}
function pie(x, y, r, amounts, colors, spread = 0, depth = 0) {
  let angle = -Math.PI * 0.5;
  return g(
    x,
    y,
    amounts
      .map((v, i) => {
        const a = angle,
          b = (angle += 2 * Math.PI * v),
          mid = (a + b) / 2;
        const d = `M0 0L${r * Math.cos(a)} ${r * Math.sin(a)}A${r} ${r} 0 ${v > 0.5 ? 1 : 0} 1 ${r * Math.cos(b)} ${r * Math.sin(b)}Z`;
        return g(
          spread * Math.cos(mid),
          spread * Math.sin(mid),
          (depth ? g(0, depth, path(d, colors[i]) + path(d, '#67422450')) : '') + path(d, colors[i], '#fff', 2),
        );
      })
      .join(''),
  );
}
function clockFace(cx, cy, r, minutes, seconds = null) {
  const pointer = (len, a, w, c) => turn('clock' + len, a, line(0, 6, 0, -len, c, w));
  return g(
    cx,
    cy,
    dot(0, 5, 64, '#c14d28') +
      dot(0, 0, 64, '#ff7241') +
      dot(0, 0, 56, '#ffbd59') +
      dot(0, 0, 53, '#fffdf2') +
      rep(60, (i) =>
        g(
          0,
          0,
          line(0, -50, 0, i % 5 ? -48 : -46, i % 5 ? '#7f93ab' : ink, i % 5 ? 0.9 : 2),
          'rotate(' + i * 6 + ')',
        ),
      ) +
      rep(12, (i) => txt(38 * Math.sin((i * Math.PI) / 6), 4 - 38 * Math.cos((i * Math.PI) / 6), i || 12, 12)) +
      pointer(23, minutes / 2, 5, ink) +
      pointer(32, minutes * 6, 3.5, '#187ea9') +
      (seconds === null ? '' : pointer(38, minutes * 360, 1.7, '#e34734')) +
      dot(0, 0, 5, '#ff6731') +
      dot(0, 0, 2, 'white'),
    'scale(' + r / 64 + ')',
  );
}
function meadow() {
  const fence = (x, y, dx, dy, n) =>
    line(x, y - 12, x + dx * n, y + dy * n - 12, '#a85a24', 6) +
    line(x, y - 14, x + dx * n, y + dy * n - 14, '#ffcf78', 4) +
    rep(n + 1, (i) =>
      g(
        x + i * dx,
        y + i * dy,
        path('M-4 0V-18L0-23 4-18V0Z', '#fff3cf', '#b9763a', 1.3) +
          rect(1, -17, 2, 16, '#ffca74') +
          dot(-1, -13, 1.3, '#bd7332'),
      ),
    );
  return g(
    0,
    8,
    path('M-102 20V4L-20-34 101-1V17L23 59Z', '#a46034') +
      path('M-101 8V3L-21-37 102-3V7L23 48Z', '#399848') +
      fence(-93, 3, 19, -9.5, 4) +
      fence(-17, -35, 22.5, 6.5, 5) +
      g(
        -98,
        2,
        rep(20, (i) =>
          rect(
            (i % 5) * 23,
            Math.floor(i / 5) * 20,
            23,
            20,
            (i + Math.floor(i / 5)) % 2 ? '#a7dd44' : '#75ce41',
            0,
            'stroke="#d8f584" stroke-width=".85"',
          ),
        ),
        'matrix(1 .3 .99 -.48 0 0)',
      ) +
      rep(8, (i) =>
        g(
          -54 + i * 14,
          6 + (i % 3) * 9 - (i % 2) * 18,
          line(0, 0, 0, -10, '#269247', 3) +
            rep(5, (j) => g(0, -10, dot(0, 4, 3, i % 2 ? '#fffdec' : '#ff7844'), 'rotate(' + 72 * j + ')')) +
            dot(0, -10, 2.6, '#ffcf2d'),
        ),
      ) +
      fence(-93, 4, 22.5, 6.6, 5) +
      fence(19.5, 37, 19, -9.5, 4),
  );
}
function packet(x, y, color = 0) {
  return g(
    x,
    y,
    rect(-28, -15, 56, 46, paints[color], 5) +
      rect(-28, -12, 56, 11, '#0002') +
      rect(-32, -19, 64, 15, paints[color], 4) +
      rect(-6, -19, 12, 50, '#fff2b3') +
      path('M0-19C-37-20-19-50 0-19C19-50 37-20 0-19', 'none', '#fff2b3', 6),
  );
}
function thumbnail(id) {
  const col = themeNum(id);
  const [a, b, shade] = palettes[col],
    tag = 'bg' + id;
  const blocks = (labels, k = 0) =>
    rep(labels.length, (i) => toyBlock(-labels.length * 19 + i * 38, i % 2 ? 4 : -12, 32, (k + i) % 6, labels[i]));
  const fraction = (v, x, y, c) =>
    g(
      x,
      y,
      rect(-23, -31, 46, 67, c, 10) +
        txt(0, -6, v[0], 21, 'white') +
        line(-11, 1, 11, 1, 'white', 3) +
        txt(0, 23, v[1], 21, 'white'),
      'rotate(-9)',
    );
  const sign = (s, c = 0) =>
    g(
      0,
      0,
      rect(-72, -28, 144, 67, '#824f37', 12) +
        rect(-72, -33, 144, 66, paints[c], 12) +
        rect(-65, -27, 130, 53, '#fff8d8', 8) +
        txt(0, 11, s, 32, ink, 1000),
      'rotate(-6)',
    );
  const dial = () =>
    g(
      0,
      0,
      dot(0, 3, 52, '#af692f') +
        dot(0, 0, 52, '#ffcb56') +
        dot(0, 0, 45, '#fff6da') +
        rep(16, (i) => g(0, 0, line(0, -42, 0, -36, '#ad9b76', 2), 'rotate(' + 22.5 * i + ')')) +
        g(0, 0, path('M0-38 10 0 0 35-10 0Z', '#1c7eb8') + path('M0-38 10 0H-10Z', '#fe5240'), 'rotate(33)') +
        dot(0, 0, 5, 'white'),
      'rotate(-11)',
    );
  const ruler = () =>
    g(
      0,
      0,
      rect(-84, -16, 168, 42, '#d68118', 5) +
        rect(-84, -21, 168, 42, '#ffc541', 5) +
        rep(31, (i) => line(-75 + i * 5, -20, -75 + i * 5, i % 5 ? -13 : -7, '#8b4c1c', 1.6)) +
        rep(7, (i) => txt(-75 + 25 * i, 11, i, 14, '#683a20')),
      'rotate(-19)',
    );
  const paper = () =>
    g(
      -3,
      -4,
      rect(-53, -40, 108, 88, '#db9853', 6) +
        rect(-53, -44, 108, 86, '#fffcdf', 6) +
        rep(11, (i) => line(-52 + i * 10, -40, -52 + i * 10, 40, '#84cddb', 1)) +
        rep(9, (i) => line(-52, -40 + i * 10, 52, -40 + i * 10, '#84cddb', 1)),
      'rotate(-9)',
    );
  const chart = (vals, c) =>
    rep(
      vals.length,
      (i) =>
        rect(-61 + i * 33, 42 - vals[i], 25, vals[i], paints[(i + c) % 6], 5) +
        rect(-58 + i * 33, 46 - vals[i], 19, 4, '#fff7', 2),
    );
  const coin = (x, y, s) =>
    g(
      x,
      y,
      dot(0, 4, 30, '#c06a16') +
        dot(0, 0, 30, '#ffdd68') +
        dot(0, 0, 24, '#f6a520') +
        txt(0, 11, '¥', 32, '#fff4b7'),
      'rotate(12) scale(' + s + ')',
    );
  const pin = (x, y) =>
    g(x, y, path('M0 0Q-38-43-9-51Q0-54 9-51Q38-43 0 0', '#ff5838', 'white', 3) + dot(0, -34, 8, '#fff'));
  const pic = () => {
    switch (id) {
      case 'G04':
        return pine(-54, -4, 1.4) + pine(-84, 12, 0.95) + pine(62, -5, 0.8) + meadow();
      case 'P03':
        return g(
          0,
          0,
          line(-24, 36, -34, 50, ink, 7) +
            line(24, 36, 34, 50, ink, 7) +
            [-1, 1]
              .map((i) =>
                g(
                  i * 34,
                  -38,
                  path('M-19 0A19 19 0 0 1 19 0Z', '#189ec4', '#146895', 2),
                  'rotate(' + 32 * i + ')',
                ),
              )
              .join('') +
            clockFace(0, 0, 49, 610),
          'rotate(-10)',
        );
      case 'N16':
        return (
          g(-37, -6, pie(0, 0, 42, [0.5, 0.5], ['#ffb516', '#fff2be'], 4, 7), 'rotate(-28)') +
          g(48, 10, pie(0, 0, 36, [1 / 3, 1 / 3, 1 / 3], ['#ff634e', '#ffb99b', '#ffb99b'], 4, 6), 'rotate(19)') +
          txt(10, -22, '+', 31, 'white', 900)
        );
      case 'D06':
        return (
          path('M-34-22Q-56-10-56 19Q-56 50 0 45T56 19Q56-10 34-22', '#ba6a20') +
          path('M-34-22Q-56-10-54 19Q-45 46 0 41T54 19Q54-10 34-22', '#ffba37') +
          el(0, -20, 43, 16, '#ffde75') +
          el(0, -20, 37, 11, '#a86125') +
          berry(-16, -20, 1.38, 3) +
          berry(16, -14, 1.36, 2) +
          el(0, -1, 44, 9, '#ffcd50') +
          txt(0, 33, '?', 38, '#fff5d6') +
          berry(-68, 33, 1.2, 3) +
          berry(68, 28, 1.35, 2) +
          berry(34, -48, 1, 3)
        );
      case 'N03':
        return (
          toyBlock(-61, 0, 40, 2, 2) +
          toyBlock(-15, 0, 40, 3, '+') +
          toyBlock(31, 0, 40, 0, 8) +
          toyBlock(-15, -43, 40, 1, 1)
        );
      case 'G10':
        return (
          paper() +
          path('M-44 24H12V-14', 'none', ink, 3, 'stroke-dasharray="3 5"') +
          pin(12, -10) +
          packet(52, 20, 0)
        );
      case 'N04':
        return rep(3, (i) =>
          g(
            i * 55 - 55,
            i % 2 ? 14 : -12,
            el(0, 3, 34, 20, '#86a5b4') +
              el(0, 0, 34, 20, 'white') +
              rep(4, (j) => berry((j % 2) * 20 - 10, Math.floor(j / 2) * 13 - 9, 0.75, j % 2 ? 0 : 3)),
          ),
        );
      case 'G08':
        return rep(2, (k) => rep(3, (i) => toyBlock(-61 + i * 37, 8 - k * 37, 36, (k + i + 1) % 4)));
      case 'N01':
        return g(0, 0, star(-62, 17, 22) + star(0, -5, 46) + star(61, 14, 22));
      case 'G06':
        return (
          path('M-79 32-43-32H78L42 32Z', '#32b59a', 'white', 3) +
          path('M-79 32-43-32V32Z', '#ffb92a', 'white', 3) +
          line(42, 32, 42, -31, 'white', 3, 'stroke-dasharray="4 4"')
        );
      case 'D03':
        return chart([34, 67, 90, 42], 2) + line(-75, -16, 74, -16, ink, 3, 'stroke-dasharray="7 6"');
      case 'P02':
        return packet(-23, 7, 1) + coin(30, 10, 1.3) + coin(-54, 25, 0.7);
      case 'N17':
        return (
          paper() +
          g(0, 0, rect(-55, -43, 80, 85, '#25aeaaa8') + rect(-55, 0, 107, 42, '#ff904899'), 'rotate(-9)') +
          fraction('34', 55, 16, 4)
        );
      case 'G05':
        return (
          rep(6, (i) =>
            g(0, 0, el(0, -25, 13, 28, paints[i], 'stroke="white" stroke-width="2"'), 'rotate(' + i * 60 + ')'),
          ) + dot(0, 0, 11, '#ffdb5a')
        );
      case 'G07':
        return pie(
          0,
          0,
          45,
          Array(8).fill(0.125),
          rep(8, (i) => (i % 2 ? '0' : '1'))
            .split('')
            .map((i) => paints[i]),
          4,
          6,
        );
      case 'N10':
        return fraction(['3', '10'], -47, 0, 3) + txt(-1, 10, '=', 30) + txt(47, 14, '0.3', 36);
      case 'N02':
        return blocks('3050');
      case 'N05':
        return berry(-66, 0, 1.6, 1) + star(-21, 0, 20) + berry(23, 0, 1.6, 1) + txt(68, 15, '?', 46, 'white');
      case 'N06':
        return sign('≈ 5 万', 5);
      case 'N07':
        return packet(-47, 13, 2) + packet(25, 10) + packet(0, -23, 3);
      case 'N08':
        return sign('3×(2+4)', 3);
      case 'N09':
        return g(
          -18,
          -6,
          rep(24, (i) => berry((i % 6) * 22 - 55, Math.floor(i / 6) * 22 - 33, 0.78, i % 6 < 4 ? 2 : 0)),
          'rotate(-6)',
        );
      case 'N11':
        return fraction('27', -52, 2, 1) + txt(0, 11, '+', 46, 'white') + fraction('37', 51, -3, 3);
      case 'N12':
        return packet(-38, 0, 3) + coin(35, 0, 1.3);
      case 'N13':
        return blocks('1×7', 2);
      case 'N14':
        return clockFace(-22, -5, 44, 480) + blocks('68', 2);
      case 'N15':
        return fraction('12', -50, 0, 4) + txt(0, 11, '=', 32, 'white') + fraction('24', 50, 0, 1);
      case 'N18':
        return sign('1.2×0.5', 2);
      case 'N19':
        return (
          rep(3, (i) => rect(i * 46 - 69, -23, 46, 46, '#fff8', 2, 'stroke="#ff7732" stroke-width="8"')) +
          rep(4, (i) => dot(i * 46 - 69, -23, 6, '#ffe981') + dot(i * 46 - 69, 23, 6, '#ffe981'))
        );
      case 'N20':
        return g(
          0,
          0,
          rep(5, (i) => berry(-64 + i * 32, i % 2 ? -6 : 10, 1.2, i < 2 ? 3 : 2)),
          'rotate(-10)',
        );
      case 'N21':
        return (
          paper() + line(-40, 30, 42, -35, blue, 5) + rep(3, (i) => dot(i * 30 - 24, 17 - i * 24, 5, '#ff9042'))
        );
      case 'G01':
        return toyBlock(-59, -17, 49, 1) + berry(42, 13, 2.3, 3);
      case 'G02':
        return ruler();
      case 'G03':
        return (
          path('M-66 26A66 66 0 0 1 66 26Z', '#ffdc60', 'white', 4) +
          rep(19, (i) => g(0, 26, line(0, -61, 0, -51, ink, 2), 'rotate(' + (i * 10 - 90) + ')')) +
          path('M65 26H0L26-46', 'none', coral, 5)
        );
      case 'G09':
        return (
          rect(-57, -31, 52, 64, '#258eff') +
          el(-31, -31, 26, 10, '#98eaff') +
          el(-31, 33, 26, 10, '#258eff') +
          path('M-2 33 33-45 68 33', '#ff8d34') +
          el(33, 33, 35, 10, '#ff8d34')
        );
      case 'G11':
        return (
          rect(-76, 2, 40, 33, '#ffbf30', 3, 'stroke="white" stroke-width="3"') +
          rect(-4, -31, 80, 66, '#ef6743', 3, 'stroke="white" stroke-width="3"')
        );
      case 'D01':
        return berry(-50, 10, 2, 3) + toyBlock(-21, -28, 45, 1) + star(54, 16, 26);
      case 'D02':
        return chart([45, 88, 65, 30], 0);
      case 'D04':
        return pie(0, 0, 46, [0.75, 0.25], ['#16b8ac', '#ffc956'], 3, 4) + txt(0, 12, '%', 39, 'white');
      case 'D05':
        return chart([41, 69, 56, 88], 2) + path('M-49-8-17-43 16-27 50-53', 'none', 'white', 4);
      case 'P01':
        return g(-2, 9, rabbit(), 'scale(.66)') + star(-55, 10, 21) + star(56, -8, 19);
      case 'P04':
        return dial();
      case 'P05':
        return g(
          0,
          0,
          rect(-48, -42, 96, 85, 'white', 9) +
            rect(-48, -42, 96, 25, '#fa6049', 7) +
            rect(-32, -49, 7, 21, ink, 3) +
            rect(25, -49, 7, 21, ink, 3) +
            txt(0, 27, 29, 45),
          'rotate(-8)',
        );
      case 'P06':
        return g(18, -7, dial(), 'scale(.85)') + packet(-40, 12);
      case 'P07':
        return paper() + ruler();
      case 'P08':
        return sign('−3 °C', 5);
      case 'P09':
        return paper() + pin(-20, 2) + g(39, 9, dial(), 'scale(.67)');
      case 'P10':
        return pine(-35, 37, 1.9) + pine(11, 22, 1.7) + pine(47, 36, 1.4) + star(-59, -13, 16);
      case 'P11':
        return (
          dot(0, 0, 47, '#ff8629') +
          path('M-47 0H47M0-47V47M-33-33Q0 0-33 33M33-33Q0 0 33 33', 'none', '#813e29', 4)
        );
      case 'P12':
        return (
          path('M0-55Q-73 40 0 46Q73 40 0-55', '#209bf1', 'white', 3) +
          el(-15, 14, 6, 13, '#b4eeff') +
          gleam(41, -15, 18)
        );
    }
  };
  return `<svg class="cover" viewBox="0 0 320 166" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${grad(tag, [a, b], 0.25, 1)}</defs>
   ${rect(0, 0, 320, 166, 'url(#' + tag + ')') + dot(155, 91, 93, '#ffffff23') + dot(155, 91, 72, '#ffffff23') + cloud(20, 122, 0.68, '#ffffff69') + cloud(300, 90, 0.51, '#ffffff70')}
   ${path('M0 135Q60 99 144 133T320 115V166H0Z', id === 'G04' ? '#71d876' : '#ffffff34') + path('M0 143Q160 105 320 150V166H0Z', id === 'G04' ? '#b6ea53' : '#ffffff55')}
   ${el(160, 138, 83, 9, shade, 'opacity=".24"') + gleam(54, 74, 12) + gleam(263, 108, 10) + gleam(241, 49, 7, '#fff5ae') + dot(40, 100, 4, '#fff8') + dot(280, 61, 4, '#fff9')}
   <g class="toypic">${g(160, 86, pic())}</g></svg>`;
}
