/* 图形与几何 · 保留参照边、刻度和对应点 */
function printShape(kind, x, y, c) {
  return g(
    x,
    y,
    [rect(-48, -48, 96, 96, c), rect(-73, -41, 146, 82, c), dot(0, 0, 51, c), path('M0-57 68 44H-68Z', c)][kind] ||
      '',
  );
}
function stamp(n, title, prompt, art, reason) {
  return task(
    title,
    prompt,
    ([v]) =>
      txt(186, 32, '印章', 22) +
      txt(534, 32, '印出的形状', 22) +
      g(186, 145, art, 'scale(.89)') +
      path('M318 145H391M372 128 391 145 372 162', 'none', mint, 7) +
      rect(430, 54, 210, 183, '#fff', 13) +
      arrival('stamp' + v, printShape(v, 535, 140, rose)) +
      rep(4, (i) =>
        hit(
          0,
          i,
          g(
            80 + 73 * i,
            282,
            plank(-30, -29, 60, 59, i === v ? '#bff5df' : 'white', 14) +
              g(0, 0, printShape(i, 0, 0, rose), 'scale(.33)'),
          ),
          ['正方形', '非正方形的长方形', '圆形', '三角形'][i],
        ),
      ) +
      txt(535, 292, ['正方形', '长方形', '圆形', '三角形'][v] || '', 24),
    [
      pict(O('印痕', ['正方形', '非正方形的长方形', '圆形', '三角形'], n), [
        'square',
        'rectangle',
        'circle',
        'triangle',
      ]),
    ],
    '只看接触纸面的那一个面。想一想，它是直边还是曲边？有几条边一样长？',
    reason,
    { cue: '点小印垫，盖个章' },
  );
}

function imprint(kind, angle, scale) {
  const names = ['正方体', '长方体', '圆柱', '三棱柱'];
  const objects = [
    prism(-65, -28, 96, 96, 96, sky),
    prism(-75, -20, 124, 72, 48, sun),
    rect(-55, -54, 110, 110, leaf) + el(0, 56, 55, 20, '#139874') + el(0, -54, 55, 20, '#85e5ca'),
    path('M0-42 41-62 110 41 68 61Z', '#ac6f27') + path('M0-42 68 61H-68Z', sun),
  ];
  return stamp(
    kind,
    '形状印章',
    `用${names[kind]}的${kind === 2 ? '底' : '正'}面盖印。`,
    g(0, 0, objects[kind], `rotate(${angle}) scale(${scale})`),
    [
      '正方体的六个面都是正方形。',
      '这个面的长和宽不相等，四个角是直角。',
      '圆柱的两个底面都是圆。',
      '这个面有三条边，印出三角形。',
    ][kind],
  );
}
lesson(
  'G01',
  '从立体物体中找平面图形。',
  [
    [0, 2, 1],
    [3, 0, 2],
    [2, 1, 3],
    [1, 3, 0],
  ],
  (kinds, i) => kinds.map((k, j) => imprint(k, [0, 10, -23][j] + i * 6, 1 - 0.045 * i)),
);
function measure(a, b, unit, askStart = false) {
  return task(
    askStart ? '找起点' : a ? '断尺也能量' : '数小格',
    askStart ? '保持铅笔长 ' + (b - a) + ' 厘米，移动它，让笔尖对准 ' + b + '。' : '铅笔长多少厘米？',
    ([v]) => {
      const from = askStart ? v : a,
        to = from + b - a,
        w = (b - a) * 48;
      return (
        topNote('每个大格是 1 厘米') +
        plank(37, 162, 646, 94, '#ffdf8a') +
        ticks(0, 12, 1, 72, 181, 576) +
        movable(
          'pen',
          72 + from * 48,
          106,
          rect(0, 0, w - 32, 34, '#ff9233', 3) +
            rect(0, 0, 18, 34, rose) +
            rect(18, 0, 17, 34, '#cad5dc') +
            rect(35, 7, w - 67, 7, '#ffcd47') +
            path(`M${w - 32} 0l32 17-32 17`, '#f5be83') +
            path(`M${w - 12} 10l12 7-12 7`, ink) +
            line(0, 34, 0, 75, coral, 2, dash) +
            line(w, 17, w, 75, coral, 2, dash),
        ) +
        endNote(askStart ? '起点 ' + from + '　终点 ' + to : '我量得 ' + v + ' 厘米')
      );
    },
    [K(askStart ? '起点刻度' : '长度', 0, askStart ? 12 - (b - a) : 12, askStart ? a : b - a, 0, unit)],
    '对准两端的虚线。从起点数到终点，要走几格？',
    b + ' − ' + a + '＝' + (b - a) + ' 厘米。尺上的数字表示位置，两个位置的差才是长度。',
    {
      endMark: b,
      mark: () => {
        if (askStart) return traceGuide(`M${72 + b * 48} 244v-14`);
        const x = 72 + a * 48;
        return (
          traceGuide(`M${x} 162v-9h48v9`) +
          traceGuide(`M${x - 12} 229h24`) +
          traceGuide(`M${72 + b * 48 - 12} 229h24`, '#2064b4')
        );
      },
      cue: askStart ? '拖动铅笔' : '',
      zones: askStart ? [zone(0, 52, 91, 616, 80, (x) => (x - 72) / 48 - (b - a) / 2)] : [],
    },
  );
}

lesson(
  'G02',
  '从终点刻度减去起点刻度。',
  [
    [5, 2, 9, 4, 10],
    [7, 4, 8, 2, 7],
    [4, 3, 11, 6, 9],
    [9, 5, 10, 3, 11],
  ],
  ([w, a, b, c, d]) => [measure(0, w, ' 厘米'), measure(a, b, ' 厘米'), measure(c, d, '', true)],
);
function angleScene(n) {
  return (
    g(
      360,
      256,
      path('M-211 0A211 211 0 0 1 211 0Z', '#fff9da', '#dbb35c', 3) +
        rep(37, (i) => g(0, 0, line(0, -210, 0, i % 2 ? -199 : -189, ink, 2), 'rotate(' + (90 - i * 5) + ')')) +
        line(-245, 0, 245, 0, ink, 3) +
        line(0, 0, 226, 0, blue, 7) +
        turn('angle', -n, line(0, 0, 222, 0, rose, 7) + dot(221, 0, 9, coral)) +
        dot(0, 0, 8, ink) +
        rep(7, (i) =>
          txt(
            164 * Math.cos((i * Math.PI) / 6),
            5 - 164 * Math.sin((i * Math.PI) / 6) - (i % 6 === 0 ? 16 : 0),
            i * 30,
            19,
            ink,
            800,
            'stroke="#fff9da" stroke-width="4" paint-order="stroke"',
          ),
        ),
    ) + endNote('从右侧的 0° 开始　' + n + '°')
  );
}
const tri = path('M-57 31V-44L57 31Z', leaf) + path('M-57 15H-41V31', 'none', 'white', 3);
const quad = path('M-65 40 -26-37 64-37 25 40Z', sky);
const trap = path('M-69 40 -30-37 29-37 69 40Z', sun);

lesson('G03', '先量角，再根据边和角的特征辨认图形。', [120, 45, 90, 150], (angle, i) => {
  const v = [tri, trap, path('M-70 37 0-51 70 37Z', rose)],
    w = [quad, tri, trap];
  function choose(shapes, turns, angle) {
    const list = sample(shapes, turns);
    const cards = list.map((draw, j) => [['①', '②', '③'][j], g(0, 0, draw, 'rotate(' + angle + ') scale(.85)')]);
    return { scene: ([u]) => choiceCards(cards, u, 165, 195, 204), target: list.indexOf(shapes[0]) };
  }
  const a = choose(v, (i + 2) % 3, [19, 0, -14, 12, -7][i]),
    b = choose(w, i % 3, [0, 13, 18, -12, 7][i]);
  return [
    task(
      '量角器',
      `从右侧 0° 转到 ${angle}°。`,
      ([v]) => angleScene(v),
      [K('角度', 0, 180, angle, 30, '°', 5)],
      '顶点对中心，从右侧的 0° 读数。',
      `${angle}° 是${angle === 90 ? '直角' : angle < 90 ? '锐角' : '钝角'}。`,
      {
        cue: '在量角器上转一转',
        zones: [zone(0, 107, 25, 508, 231, (x, y) => (Math.atan2(256 - y, x - 360) * 180) / Math.PI, 'grab')],
      },
    ),
    task(
      '找直角',
      '找出直角三角形。',
      a.scene,
      [T('选图形', a.target)],
      '有三条边，一个角是 90°。',
      '两条边垂直，转动后直角仍是 90°。',
    ),
    task(
      '找平行边',
      '哪个图形有两组对边分别平行？',
      b.scene,
      [T('选图形', b.target)],
      '把对边延长，看是否相交。',
      '平行四边形有两组对边分别平行。',
    ),
  ];
});
function gardenFrog(happy) {
  const eye = (x) =>
    g(
      x,
      -12,
      dot(0, 0, 14, '#52b84e', 'stroke="#228c59" stroke-width="2"') +
        dot(0, 0, 11, '#fffde9') +
        (happy ? path('M-6 2Q0-6 6 2', 'none', ink, 3) : dot(-2, 0, 6, ink) + dot(-4, -3, 2.5, 'white')),
    );
  return g(
    589,
    54,
    el(0, 8, 40, 25, '#8ed852', 'stroke="#289655" stroke-width="2.5"') +
      el(0, 17, 26, 13, '#def588') +
      eye(-22) +
      eye(22) +
      el(-26, 8, 7, 4, '#ffa18c') +
      el(26, 8, 7, 4, '#ffa18c') +
      path('M-9 6Q0 15 9 6', 'none', '#46562c', 2.8) +
      [-1, 1]
        .map((d) =>
          g(
            d * 33,
            25,
            el(0, 0, 14, 8, '#98dd60', 'stroke="#309652" stroke-width="2"') +
              path('M-5 1V6M4 1V6', 'none', '#309652', 2),
          ),
        )
        .join('') +
      (happy ? gleam(53, -12, 12, '#ffb41a') + gleam(-48, -23, 8, '#ffca30') : ''),
  );
}
function garden(cols, rows, { fences = 15, turf = rows, sideMode = false, reveal = true } = {}) {
  const s = Math.min(45, 204 / rows, 334 / cols),
    w = cols * s,
    h = rows * s;
  const edges = [
    [0, 0, 1, 0, cols],
    [w, 0, 0, 1, rows],
    [w, h, -1, 0, cols],
    [0, h, 0, -1, rows],
  ];
  const fence = edges
    .map(([x, y, dx, dy, n], j) => {
      const on = (fences >> j) & 1;
      const segment = rep(n, (i) => {
        const x1 = x + dx * i * s,
          y1 = y + dy * i * s;
        return on
          ? arrival(
              'rail' + j + '-' + i,
              line(x1, y1 + 3, x1 + s * dx, y1 + s * dy + 3, '#855432', 10) +
                line(x1, y1, x1 + s * dx, y1 + s * dy, '#f8bb59', 8) +
                dot(x1, y1, 6, '#fff9c7', 'stroke="#a56325" stroke-width="2"') +
                dot(x1 + s * dx, y1 + s * dy, 6, '#fff9c7', 'stroke="#a56325" stroke-width="2"'),
              i * 46,
            )
          : line(x1, y1, x1 + s * dx, y1 + s * dy, '#967849', 5, dash);
      });
      return sideMode
        ? hit(
            0,
            j,
            segment +
              rect(
                Math.min(x, x + dx * n * s) - (dx ? 0 : 32),
                Math.min(y, y + dy * n * s) - (dy ? 0 : 32),
                dx ? n * s : 64,
                dy ? n * s : 64,
                'transparent',
              ),
            ['上边', '右边', '下边', '左边'][j],
          )
        : segment;
    })
    .join('');
  return (
    g(
      285 - w / 2,
      160 - h / 2,
      rect(-18, -18, w + 36, h + 38, '#ad8051', 14) +
        rect(-18, -22, w + 36, h + 35, '#e7c085', 14) +
        grid(0, 0, cols, rows, s, () => '#f4dcac') +
        dots(cols * turf, cols, 0, 0, s, s, (x, y, i) =>
          arrival(
            'lawn' + i,
            rect(x, y, s - 1, s - 1, i % 2 ? '#95ce48' : '#76be45', 3) +
              (i % 4 === 0
                ? flower(x + s / 2, y + s / 2, i % 8 ? 'white' : '#ff805b', 0.73)
                : path(`M${x + s * 0.4} ${y + s * 0.57}l-3-6m7 6 3-9`, 'none', '#528e34', 2)),
            (i % cols) * 35,
          ),
        ) +
        txt(w / 2, -29, cols + ' 米', 21) +
        txt(-57, h / 2 + 8, rows + ' 米', 21) +
        fence,
    ) +
    badge(
      589,
      112,
      reveal
        ? '围栏 ' + sum(edges.map((e, i) => ((fences >> i) & 1) * e[4])) + ' 米'
        : '已围 ' + bits(fences) + ' 条边',
      coral,
      21,
      180,
    ) +
    gardenFrog(sideMode ? fences === 15 : turf === rows) +
    (sideMode
      ? txt(589, 180, '每段长 1 米', 21)
      : badge(589, 170, '草坪 ' + cols * turf + ' 平方米', mint, 20, 201) + txt(589, 235, '每格 1 平方米', 19))
  );
}

lesson(
  'G04',
  '用米量一圈，用平方米量里面。周长相同，面积可以不同。',
  [
    [6, 4, 10],
    [5, 3, 4],
    [7, 5, 7],
    [4, 2, 9],
  ],
  ([w, h, k]) => {
    const half = w + h,
      around = 2 * half,
      side = half / 2,
      s = Math.min(45, 204 / h, 334 / w);
    return [
      task(
        '围一圈',
        `${w} 米 × ${h} 米。围一圈需要多少米？`,
        ([v], solved = false) => garden(w, h, { fences: v, turf: 0, sideMode: true, reveal: solved }),
        [T('点四条边', 15, 0, true), K('周长', 0, 30, around, 0, ' 米', 2)],
        ([v]) => (v !== 15 ? '点亮四边，别留缺口。' : '两条长边和两条短边相加。'),
        `(${w}＋${h})×2＝${around} 米。`,
        {
          area: w * h,
          mark: ([v, answer], i, kind) => {
            const x = 285 - (w * s) / 2 + 10,
              y = 160 - (h * s) / 2 + 10;
            const a = w * s - 20,
              b = h * s - 20;
            const topRight = `M${x} ${y}h${a}v${b}`;
            if (kind === 'example' && v === 3) return traceGuide(topRight);
            if (kind === 'miss' && answer === half && i === 1)
              return traceGuide(topRight) + traceGuide(`M${x + a} ${y + b}h-${a}v-${b}`, '#1e69ba');
            return traceGuide(topRight + `h-${a}Z`);
          },
        },
      ),
      task(
        '铺满草坪',
        `每行 ${w} 块，铺满花坛。`,
        ([v]) => garden(w, h, { turf: v }) + endNote(`${w} × ${v} ＝ ${w * v} 平方米`),
        [K('草坪', 0, h, h, 0, ' 行')],
        '每多一行，就多一排草坪。',
        `${w}×${h}＝${w * h} 平方米，周长仍是 ${around} 米。`,
        {
          cue: '点一行，铺到这里',
          zones: [
            zone(
              0,
              285 - (w * s) / 2,
              160 - (h * s) / 2,
              w * s,
              h * s,
              (x, y) => Math.ceil((y - 160) / s + h / 2),
              'ns',
            ),
          ],
        },
      ),
      task(
        '围栏不变',
        `用 ${around} 米围栏，围出比 ${w * h} 平方米更大的花坛。`,
        ([v]) => garden(v, half - v) + endNote(`原来 ${w} × ${h} ＝ ${w * h} 平方米`, ink, 22),
        [K('横边', side - 2, side + 2, side, w, ' 米')],
        '让两条邻边更接近。',
        `${side}×${side}＝${side * side} 平方米，比原来多 1 平方米。`,
      ),
      task(
        '换个单位',
        k === 10
          ? '边长 1 分米的正方形有多少平方厘米？'
          : `每格 1 平方厘米。长 1 分米、宽 ${k} 厘米，面积是多少？`,
        ([v]) =>
          grid(252, 164 - k * 11, 10, k, 22, (_, __, i) => (i < v ? leaf : '#cfe2e3')) +
          topNote('1 分米＝10 厘米') +
          endNote(`${v} 平方厘米`),
        [K('涂满', 0, 10 * k, 10 * k, 0, ' 格', 10)],
        '一行 10 格，数数有几行。',
        `10×${k}＝${k * 10} 平方厘米。`,
        {
          cue: '点一行，涂到这里',
          zones: [zone(0, 252, 164 - k * 11, 220, 22 * k, (x, y) => 10 * Math.ceil((y - 164) / 22 + k / 2), 'ns')],
        },
      ),
    ];
  },
);
function transformShape(type, rotation) {
  const shape = g(
    0,
    0,
    path('M-42-55H5V10H46V55H-42Z', leaf, '#137d69', 3) + dot(-21, -34, 10, '#ffe056'),
    'rotate(' + rotation + ')',
  );
  const mat = ['', 'rotate(90)', 'scale(-1 1)'];
  return task(
    '图案变换',
    '选一个动作，让图形与右边的虚线重合。',
    ([v]) =>
      hit(0, (v + 1) % 3, g(185, 156, shape + rect(-78, -78, 156, 156, 'transparent')), '试下一个动作', 'print') +
      line(360, 33, 360, 264, ink, 2, dash) +
      g(
        535,
        156,
        g(0, 0, shape, mat[type])
          .replace(leaf, '#fff9')
          .replace('stroke-width="3"', 'stroke-width="3" ' + dash),
      ) +
      (v < 0
        ? ''
        : g(
            535,
            156,
            animation(
              ['shiftRight', 'quarterTurn', 'flipOver'][v] + ' .83s cubic-bezier(.18,.76,.26,1) both',
              g(0, 0, shape, mat[v]),
            ),
          )) +
      endNote(['平移 · 方向不变', '旋转 · 绕点转动', '翻折 · 左右对调'][v] || '留意黄点和图形的朝向'),
    [pict(O('动作', ['向右平移', '顺时针转 90° 后移到右边', '沿竖线翻折'], type), ['go', 'rotate', 'mirror'])],
    '看看黄点相对于图形中心在哪一侧。先比朝向，再比位置。',
    [
      '平移让每个点沿同一方向移动同样的距离。',
      '绕中心顺时针转 90°，黄点也转过四分之一圈。',
      '对称的两个点在折痕两侧，到折痕的距离相等。',
    ][type],
    { cue: '点绿块，换个动作' },
  );
}

lesson(
  'G05',
  '跟着黄点，区别平移、旋转和轴对称。',
  [
    [0, 1, 2],
    [2, 0, 1],
    [1, 2, 0],
    [2, 1, 0],
  ],
  (types, i) => types.map((t, j) => transformShape(t, i * 90 + j * 12)),
);
function animation(css, child) {
  return `<g style="animation:${css}">${child}</g>`;
}

function puzzle(top, base, h, pair) {
  const s = Math.min(32, 148 / h, 475 / (top + base + (base - top) / 2)),
    off = top ? ((base - top) * s) / 2 : 0;
  const w = s * base,
    y = s * h,
    k = top ? ((top + base) * s) / 2 : w;
  const shape = top ? `M0 ${y}L${off} 0H${k}L${w} ${y}Z` : `M0 ${y}H${w}V0Z`;
  const pivot = (top ? k + w : w) / 2;
  return (
    topNote(top ? `上底 ${top}　下底 ${base}　高 ${h}` : `底 ${base}　高 ${h}`) +
    g(
      360 - pivot,
      160 - y / 2,
      path(shape, leaf, '#14735d', 2) +
        (pair
          ? g(
              pivot,
              y / 2,
              animation('turnHalf .84s ease both', g(-pivot, -y / 2, path(shape, sun, '#ad6822', 2))),
              'rotate(180)',
            )
          : '') +
        path(`M${top ? w / 2 : w} 0V${y}h-12v-12h12`, 'none', ink, 2, dash),
    ) +
    endNote(pair ? `新底 ${top + base}　高 ${h}` : '绿色是原图形', mint, 22)
  );
}
lesson(
  'G06',
  '移动和双拼图形，理解底、高和除以 2。',
  [
    [8, 4, 6, 3, 7],
    [7, 3, 8, 2, 6],
    [12, 8, 5, 1, 5],
    [10, 6, 6, 4, 8],
  ],
  ([base, h, b, t, d], i) => {
    const shift = h % 4 === 0 ? (h * 3) / 4 : (h * 4) / 3,
      slant = Math.hypot(shift, h),
      s = Math.min(32, 150 / h, 485 / (base + shift)),
      x = shift * s,
      y = h * s,
      w = base * s;
    return [
      task(
        '剪移一角',
        `拼成长方形，找出底 ${base} 对应的高。`,
        ([v]) =>
          topNote(`底 ${base}　斜边 ${slant}　垂直距离 ${h}`) +
          g(
            360 - (w + x) / 2,
            160 - y / 2,
            path(`M${x} 0H${x + w}L${w} ${y}H${x}Z`, leaf, 'white', 2) +
              movable('triangle', v ? w : 0, 0, path(`M0 ${y}L${x} 0V${y}Z`, sun, 'white', 2)) +
              path(`M${x} 0V${y}h13v-13h-13`, 'none', ink, 2, dash) +
              txt(x + 21, y / 2, h, 21) +
              txt((v ? w : 0) + x * 0.38, y / 2 - 8, slant, 20),
          ),
        [K('平移', 0, 1, 1, 0, ' 次'), picks('高', h, [slant], 1 + i)],
        '高要与底垂直。',
        `面积不变，底×高＝${base}×${h}＝${base * h}。`,
        {
          cue: '拖动黄色三角形',
          zones: [zone(0, 360 - (w + x) / 2, 160 - y / 2, w + x, y, (u) => (u > 360 ? 1 : 0))],
        },
      ),
      task(
        '双拼三角形',
        '拼两块全等的三角形。绿色面积是多少？',
        ([v]) => hit(0, 3 - v, puzzle(0, b, h, v === 2), v === 1 ? '再拼一块三角形' : '取下一块三角形', 'pair'),
        [K('三角形', 1, 2, 2, 1, ' 块'), picks('绿色面积', (b * h) / 2, [b * h, b + h], i + 1)],
        '先算长方形的面积，再取一半。',
        `${b}×${h}÷2＝${(b * h) / 2}。`,
        { cue: '点图形，拼一拼' },
      ),
      task(
        '两块梯形',
        '拼两块全等的梯形。绿色面积是多少？',
        ([v]) => hit(0, 3 - v, puzzle(t, d, h, v === 2), v === 1 ? '再拼一块梯形' : '取下一块梯形', 'pair'),
        [
          K('梯形', 1, 2, 2, 1, ' 块'),
          K(
            '绿色面积',
            ((t + d) * h) / 2 - 8,
            ((t + d) * h) / 2 + 10,
            ((t + d) * h) / 2,
            ((t + d) * h) / 2 - (i + 3),
          ),
        ],
        '新底是两个底的和，别忘了取一半。',
        `(${t}＋${d})×${h}÷2＝${((t + d) * h) / 2}。`,
        { cue: '点图形，拼一拼' },
      ),
    ];
  },
);
function rolling(d, v) {
  const r = d * 7,
    dist = (2 * Math.PI * r * v) / 4;
  return (
    topNote('直径 ' + d + ' 厘米　　已滚 ' + v + '/4 圈') +
    line(122, 232, 634, 232, ink, 4) +
    line(122, 232, 122 + dist, 232, rose, 7) +
    movable(
      'wheel',
      122 + dist,
      232 - r,
      turn(
        'wheel',
        v * 90,
        dot(0, 0, r, '#ffda76', 'stroke="#d58722" stroke-width="4"') +
          line(0, 0, 0, r, ink, 4) +
          dot(0, r, 7, coral) +
          dot(0, 0, 6, ink),
      ),
    ) +
    endNote('滚过约 ' + fmt(+((d * Math.PI * v) / 4).toFixed(2)) + ' 厘米')
  );
}
function sectors(n) {
  const r = 77,
    half = Math.PI / n,
    step = 2 * r * Math.sin(half),
    h = r * Math.cos(half);
  const tri = `M0 0L${-step / 2} ${h}A${r} ${r} 0 0 0 ${step / 2} ${h}Z`;
  return (
    pie(
      153,
      161,
      r,
      Array(n).fill(1 / n),
      Array.from({ length: n }, (_, i) => (i % 2 ? sky : leaf)),
    ) +
    rep(n, (i) =>
      rise(
        g(
          353 + (i * step) / 2,
          126 + (i % 2 ? h : 0),
          path(tri, i % 2 ? sky : leaf, 'white', 1),
          i % 2 ? 'rotate(180)' : '',
        ),
        i,
      ),
    ) +
    topNote('切成 ' + n + ' 个相等的扇形') +
    txt(478, 243, '长约为周长的一半', 20) +
    endNote('扇形越细，上下边越接近平直', mint, 22)
  );
}

lesson(
  'G07',
  '滚圆量周长，拼扇形看面积。',
  [
    [10, 24, 3],
    [6, 12, 2],
    [8, 16, 4],
    [4, 20, 5],
  ],
  ([d, n, r], i) => {
    const area = fmt(r * r * 3.14),
      circ = fmt(2 * r * 3.14);
    const feature = i % 2 ? '长' : '宽';
    return [
      task(
        '滚圆',
        `直径 ${d} 厘米。滚满一圈读出周长。`,
        ([v]) => rolling(d, v),
        [K('滚动', 0, 4, 4, 0, ' / 4 圈')],
        '红点从最低处出发，滚回最低处。',
        `周长＝π×直径，约 ${+(d * Math.PI).toFixed(2)} 厘米。`,
        { cue: '向右滚一滚', zones: [zone(0, 44, 84, 600, 163, (x) => (x - 122) / (3.5 * d * Math.PI))] },
      ),
      task(
        '切圆',
        `切成 ${n} 片。拼成的近似长方形，${feature}接近什么？`,
        ([v]) =>
          sectors(v) +
          hit(
            0,
            v === 24 ? 8 : v + 4,
            dot(153, 161, 84, 'transparent'),
            v === 24 ? '把圆恢复为 8 片' : '再分细一些',
            'cut',
          ),
        [K('扇形', 8, 24, n, 8, ' 片', 4), O(feature + '接近', ['半径', '直径', '半周长'], i % 2 ? 2 : 0)],
        '看扇形的尖端和圆弧各在拼图的哪一边。',
        '长约为半周长 πr，宽约为半径 r，所以圆面积是 πr²。',
        { cue: ([v]) => (v === 24 ? '点圆，回到 8 片' : '点圆，多切 4 片') },
      ),
      task(
        '边和面',
        `半径 ${r} 厘米，π 取 3.14。求${i % 2 ? '周长' : '面积'}。`,
        ([v]) =>
          dot(
            360,
            156,
            94,
            v === 1 ? '#86dfbb' : '#fff',
            'stroke="' + (v === 0 ? coral : mint) + '" stroke-width="6"',
          ) +
          line(360, 156, 454, 156, ink, 3) +
          dot(360, 156, 5, ink) +
          txt(405, 145, r + ' cm', 19) +
          hit(0, 1, dot(360, 156, 77, 'transparent'), '圆的内部') +
          hit(0, 0, dot(360, 156, 94, 'none', 'stroke="transparent" stroke-width="34"'), '圆的边界'),
        [
          O('测量', ['边界', '内部'], 1 - (i % 2)),
          picks(
            '结果',
            i % 2 ? circ + ' cm' : area + ' cm²',
            [i % 2 ? area + ' cm²' : circ + ' cm', fmt(r * 3.14) + (i % 2 ? ' cm' : ' cm²')],
            i + 1,
          ),
        ],
        '周长用长度单位，面积用平方单位。',
        i % 2 ? `2×3.14×${r}＝${circ} 厘米。` : `3.14×${r}×${r}＝${area} 平方厘米。`,
        { cue: '点圆边或圆里面' },
      ),
    ];
  },
);
function cubeStack(a, b, layers, solved) {
  const s = Math.min(44, 320 / (a + b * 0.66), 216 / (layers + 0.45 * b));
  return (
    rep(layers, (k) =>
      rise(
        g(
          360 - (s * (a + 0.66 * (b - 1))) / 2,
          266 - (k + 1) * s,
          rep(a * b, (i) => {
            const depth = b - 1 - Math.floor(i / a);
            return prism(((i % a) + depth * 0.66) * s, -depth * 0.45 * s, s, s, s, k % 2 ? leaf : sky);
          }),
        ),
        k,
      ),
    ) +
    badge(105, 130, `一层 ${a} × ${b}`, mint, 20) +
    badge(612, 130, layers + ' 层', blue) +
    endNote(solved ? `${a * b * layers} 块` : `${a} × ${b} × ${layers} ＝ ？`, ink, 22)
  );
}
function net(v, a, b, c) {
  const panels = [
    [b, 0, a, b],
    [0, b, b, c],
    [b, b, a, c],
    [a + b, b, b, c],
    [a + 2 * b, b, a, c],
    [b, b + c, a, b],
  ];
  const s = Math.min(34, 246 / (2 * b + c), 560 / (2 * a + 2 * b));
  return (
    g(
      360 - (a + b) * s,
      144 - ((2 * b + c) * s) / 2,
      panels
        .map(([x, y, w, h], i) =>
          hit(
            0,
            i,
            grid(x * s, y * s, w, h, s, () => ((v >> i) & 1 ? leaf : [sun, sky, rose, sky, rose, sun][i]), 1) +
              rect(x * s, y * s, w * s, h * s, 'transparent', 0, 'stroke="white" stroke-width="3"') +
              txt((x + w / 2) * s, (y + h / 2) * s + 6, `${w}×${h}`, 18, ink),
            `第 ${i + 1} 面`,
          ),
        )
        .join(''),
    ) + endNote(`1 格＝1 cm²　已选 ${bits(v)} 面`, mint, 20)
  );
}
lesson(
  'G08',
  '覆盖六个面求表面积，数单位立方体求体积。',
  [
    [3, 2, 4, 0],
    [4, 2, 3, 1],
    [5, 2, 4, 2],
    [5, 3, 2, 0],
  ],
  ([a, b, c, j], i) => {
    const faces = [a * b, b * c, a * c],
      area = 2 * sum(faces),
      volume = a * b * c;
    return [
      task(
        '找相对的面',
        `选出面积是 ${faces[j]} 平方厘米的两个面。`,
        ([v]) => net(v, a, b, c),
        [T('点两个面', [33, 10, 20][j], 0, true)],
        '在每个面上数行数和列数。',
        `两个相对的面各有 ${faces[j]} 格。`,
      ),
      task(
        '包好外盒',
        `涂满六个面，求表面积。`,
        ([v]) => net(v, a, b, c),
        [T('涂色', 63, 0, true), picks('表面积（cm²）', area, [volume, area / 2], i + 2)],
        ([v]) => (v !== 63 ? '先点亮全部六个面。' : '每种面积各有两面。'),
        `(${faces.join('＋')})×2＝${area} 平方厘米。`,
      ),
      task(
        '逐层装箱',
        `底面 ${a}×${b} 厘米。装到高 ${c} 厘米，体积是多少？`,
        ([v], solved) => cubeStack(a, b, v, solved),
        [K('层数', 1, 5, c, 1, ' 层'), picks('体积（cm³）', volume, [area, a * b], i)],
        `每层 ${a * b} 个单位立方体。`,
        `${a}×${b}×${c}＝${volume} 立方厘米。`,
        { cue: '点方块，选层数', zones: [zone(0, 248, 50, 224, 216, (x, y) => Math.ceil((266 - y) / 44), 'ns')] },
      ),
    ];
  },
);
function tank(v) {
  const h = v * 56;
  return (
    topNote('底面相同　高度相等') +
    g(
      185,
      72,
      el(0, 0, 74, 21, '#acf2fa', 'stroke="#3787a7" stroke-width="3"') +
        path('M-74 0Q0 43 74 0L0 168Z', '#4dbbe8', '#3787a7', 3),
    ) +
    g(
      516,
      72,
      el(0, 168, 74, 21, '#92d4ee') +
        rect(-74, 0, 148, 168, '#ffffff77') +
        (v
          ? rect(-73, 168 - h, 146, h, '#42acd8', 0, 'class="grow"') +
            el(0, 168, 73, 20, '#42acd8') +
            el(0, 168 - h, 73, 20, '#95ecfa')
          : '') +
        rep(3, (i) =>
          el(0, (i + 1) * 56, 74, 21, 'none', 'stroke="#387b9c" stroke-width="2" ' + (i < 2 ? dash : '')),
        ) +
        el(0, 0, 74, 21, 'none', 'stroke="#387b9c" stroke-width="3"') +
        line(-74, 0, -74, 168, blue) +
        line(74, 0, 74, 168, blue),
    ) +
    path('M309 143H381M362 125 381 143 362 161', 'none', mint, 7) +
    endNote('已倒入 ' + v + ' 杯')
  );
}

lesson(
  'G09',
  '展开圆柱侧面，比较同底同高的圆柱和圆锥。',
  [
    [3, 90],
    [2, 120],
    [1, 180],
    [3, 150],
  ],
  ([num, vol], i) => {
    const cues = [
      '展开后，红色长边对应什么？',
      '展开后，竖边对应什么？',
      '底面周长 24 厘米，高 12 厘米。展开后横边多长？',
      '底面周长 30 厘米，高 15 厘米。侧面积是多少？',
      '底面周长 20 厘米，高 10 厘米。侧面积是多少？',
    ];
    const choices = [
      ['底面周长', '底面直径'],
      ['半径', '高'],
      ['12 cm', '24 cm'],
      ['450 cm²', '90 cm²'],
      ['200 cm²', '30 cm²'],
    ];
    return [
      task(
        '展开侧面',
        cues[i],
        ([v]) =>
          g(
            140,
            93,
            rect(-42, 0, 84, 139, leaf) +
              el(0, 139, 42, 14, leaf) +
              el(0, 0, 42, 14, '#a9eed5', 'stroke="' + (i === 1 ? mint : coral) + '" stroke-width="4"') +
              (i === 1 ? line(42, 0, 42, 139, coral, 5) : ''),
          ) +
          plank(308, 93, 264, 139, '#a9eed5', 0) +
          (i === 1 ? line(572, 93, 572, 232, coral, 6) : line(308, 93, 572, 93, coral, 5)) +
          txt(440, 75, ['长', '长', '？', '30 cm', '20 cm'][i], 23) +
          txt(618, 168, ['高', '？', '12 cm', '15 cm', '10 cm'][i], 21) +
          (v < 0 ? '' : endNote(choices[i][v])),
        [O('', choices[i], [0, 1, 1, 0, 0][i])],
        '侧面绕底面一周，剪开后高不变。',
        [
          '展开后，长等于底面周长。',
          '竖边就是圆柱的高。',
          '横边等于底面周长 24 厘米。',
          '底面周长乘高，30×15＝450 平方厘米。',
          '底面周长乘高，20×10＝200 平方厘米。',
        ][i],
      ),
      task(
        '倒水',
        `圆柱容量 ${vol} 毫升。用同底同高的圆锥倒入 ${(vol * num) / 3} 毫升。`,
        ([v]) => tank(v),
        [K('倒入', 0, 3, num, 0, ' 杯')],
        '一杯刚好是圆柱容量的三分之一。',
        `每杯 ${vol / 3} 毫升，需要 ${num} 杯。`,
        {
          cue: '点左杯倒，点右杯退',
          zones: [zone(0, 99, 51, 504, 214, (x, y, old) => (x < 355 ? old + 1 : old - 1), 'tap')],
        },
      ),
      task(
        '换杯',
        `同底同高，圆柱能装 ${vol} 毫升。圆锥能装多少？`,
        () => tank(1) + badge(639, 100, vol + ' mL', blue, 19),
        [K('一杯', 10, 90, vol / 3, 10, ' 毫升', 10)],
        '圆柱容量平均分成三份。',
        `${vol}÷3＝${vol / 3} 毫升。`,
      ),
    ];
  },
);
function treasureBox(open) {
  const lid =
    path('M-41-4V-12Q-41-29-27-29H27Q41-29 41-12V-4Z', '#db5732', '#994629', 3) +
    rect(-41, -11, 82, 7, '#ffdf5b', 2) +
    [-29, 23].map((x) => rect(x, -28, 7, 19, '#ffcf3c', 2)).join('');
  return g(
    610,
    150,
    el(0, 35, 56, 10, '#13628822') +
      g(0, open ? -14 : 0, lid, open ? 'rotate(-9)' : '') +
      (open ? arrival('treasure', gleam(-36, -40, 10, sun) + gleam(31, -57, 12, sun) + star(0, -49, 21)) : '') +
      rect(-41, -4, 82, 37, '#eb7434', 5, 'stroke="#a04824" stroke-width="3"') +
      rect(-36, 0, 72, 9, '#ff9948', 3) +
      rect(-41, 24, 82, 8, '#ffce39', 3) +
      [-29, 23].map((x) => rect(x, -4, 7, 35, '#ffe058', 2)).join('') +
      (open
        ? path('M-8 9l6 6 13-13', 'none', 'white', 5)
        : rect(-11, -10, 22, 25, '#ffda40', 4, 'stroke="#9b5424" stroke-width="2"') +
          dot(0, 0, 4, ink) +
          line(0, 0, 0, 8, ink, 4)),
  );
}
function treasure(x, y, hint, ox = 0, oy = 0) {
  const target = 10 * y + x;
  return task(
    '坐标寻宝',
    hint,
    ([v], solved) => {
      const a = v % 10,
        b = Math.floor(v / 10);
      return (
        g(
          207,
          263,
          rep(7, (i) => line(i * 50, 0, i * 50, -216, '#8db6ba', 2) + txt(i * 50, 28, i, 19)) +
            rep(5, (i) => line(0, -i * 50, 320, -i * 50, '#8db6ba', 2) + (i ? txt(-23, -i * 50 + 6, i, 19) : '')) +
            (a && !b
              ? rect(a * 50 - 16, -216, 32, 216, '#21b88c36', 12) +
                line(ox * 50, -oy * 50, a * 50, -oy * 50, mint, 5) +
                line(a * 50, 0, a * 50, -216, mint, 3, dash)
              : v
                ? path(
                    `M${ox * 50} ${-oy * 50}H${a * 50}V${-b * 50}`,
                    'none',
                    mint,
                    5,
                    'class="trail" pathLength="1"',
                  ) +
                  line(a * 50, -b * 50, 0, -b * 50, mint, 2, dash) +
                  (ox ? line(a * 50, 0, a * 50, -b * 50, mint, 2, dash) : '')
                : '') +
            (ox ? dot(ox * 50, -oy * 50, 10, rose) + txt(ox * 50, -oy * 50 - 18, '起点', 19, coral) : '') +
            rep(24, (i) => {
              const u = (i % 6) + 1,
                w = Math.floor(i / 6) + 1;
              return hit(
                0,
                w * 10 + u,
                g(
                  u * 50,
                  -w * 50,
                  (v === w * 10 + u ? star(0, 0, 15) : dot(0, 0, 5, ink)) + dot(0, 0, 24, 'transparent'),
                ),
                u + ' 列 ' + w + ' 行',
              );
            }),
        ) +
        treasureBox(solved) +
        txt(567, 264, '列 →', 21) +
        txt(143, 61, '行 ↑', 21) +
        badge(95, 161, v ? '(' + a + ', ' + (b || '?') + ')' : '(?, ?)', mint)
      );
    },
    [T('先列后行', target, 0)],
    '先沿下边找到第 ' + x + ' 列，再往上找到第 ' + y + ' 行。',
    '数对中的第一个数是列，第二个数是行。宝藏在 (' + x + ', ' + y + ')。',
    {
      axes: [6, 4],
      mark: ([v], i, kind) => {
        const a = v % 10,
          b = Math.floor(v / 10);
        if (a && !b) return traceGuide('M161 262V86m-9 12 9-12 9 12', '#2064b4');
        if (kind === 'miss' && a === x) return traceGuide(`M${219 + 50 * a} 259V53`, '#2064b4');
        if (kind === 'miss' && b === y) return traceGuide(`M208 ${275 - 50 * b}H523`);
        return traceGuide('M207 305H516m-12-9 12 9-12 9') + traceGuide('M161 262V86m-9 12 9-12 9 12', '#2064b4');
      },
    },
  );
}

lesson(
  'G10',
  '先读列再读行，用数对记录移动。',
  [
    [3, 2, 2, 2, 3, 1],
    [1, 4, 3, 2, 1, 2],
    [4, 2, 2, 1, 1, 2],
    [3, 1, 1, 2, 2, 2],
  ],
  ([a, b, x, y, dx, dy]) => [
    treasure(a, b, `找到 (${a}, ${b})。`),
    treasure(b, a, `找到 (${b}, ${a})。`),
    treasure(x + dx, y + dy, `从 (${x}, ${y}) 向右 ${dx} 格、向上 ${dy} 格。`, x, y),
  ],
);
function scaleTask(w, h, factor) {
  return task(
    factor > 1 ? '放大图形' : '缩小图形',
    '把 ' + w + ' × ' + h + ' 的长方形每条边都变为原来的 ' + (factor === 0.5 ? '一半' : factor + ' 倍') + '。',
    ([a, b]) =>
      [
        [w, h],
        [a, b],
      ]
        .map(([cols, rows], j) =>
          g(
            175 + j * 357,
            236,
            rect(-116, -226, 227, 227, '#b7d4dc', 4) +
              grid(-114, -224, 8, 8, 28, (x, y) => (x < cols && y >= 8 - rows ? (j ? leaf : sky) : '#fff'), 1) +
              (j ? dot(-114 + cols * 28, -rows * 28, 8, '#fff', 'stroke="#148267" stroke-width="4"') : '') +
              txt(0, 49, cols + ' × ' + rows, 24),
          ),
        )
        .join('') + path('M336 126H384M369 115 384 126 369 137', 'none', ink, 4),
    [K('横边', 1, 8, w * factor, w), K('竖边', 1, 8, h * factor, h)],
    '看每一条边各自变成了原来的几倍。横边和竖边要乘同一个数。',
    '对应边都按相同的比变化，得到 ' + w * factor + '×' + h * factor + '，形状保持不变。',
    {
      cue: '在右图拖出长方形',
      mark: ([a, b], i) =>
        [
          [w, h],
          [a, b],
        ]
          .map(([cols, rows], j) => {
            const x = 61 + 357 * j;
            return (
              (i === 1 ? '' : traceGuide(`M${x} 242v8h${cols * 28}v-8`)) +
              (i === 0 ? '' : traceGuide(`M${x - 6} 236h-8v-${rows * 28}h8`, '#2064b4'))
            );
          })
          .join(''),
      zones: [
        zone(0, 418, 12, 224, 224, (x, y) => [Math.ceil((x - 418) / 28), Math.ceil((236 - y) / 28)], 'grab'),
      ],
    },
  );
}

lesson(
  'G11',
  '每条对应边都乘同一个数。',
  [
    [2, 3, 2, 1, 8, 6],
    [3, 4, 1, 2, 6, 4],
    [4, 2, 1, 1, 8, 2],
    [1, 3, 2, 2, 4, 8],
  ],
  ([a, b, c, d, e, f, factor = 3]) => [scaleTask(a, b, 2), scaleTask(c, d, factor), scaleTask(e, f, 0.5)],
);
