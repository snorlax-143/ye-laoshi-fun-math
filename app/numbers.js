/* 数与代数 · 用同一组物件看见数和运算 */
function lamps(n, v, one = false) {
  const beam = `<defs>${grad('twilight', ['#214b87', '#527dc4', '#71c3ec'])}
    <radialGradient id="shine"><stop stop-color="#fff798"/><stop offset="1" stop-color="#ffe75f" stop-opacity="0"/></radialGradient></defs>`;
  return (
    beam +
    rect(8, 56, 704, 199, 'url(#twilight)', 25) +
    cloud(30, 251, 0.63, '#ffffff45') +
    cloud(657, 247, 0.57, '#ffffff45') +
    path('M12 73Q358 115 708 73', 'none', '#16335b', 4) +
    rep(n, (i) => {
      const x = 360 + (i - (n - 1) / 2) * 68,
        on = one ? v === i + 1 : (v >> i) & 1,
        top = 94 - 21 * ((x - 360) / 348) ** 2;
      const bulb = on
        ? arrival(
            'light' + i,
            dot(0, 0, 48, 'url(#shine)') +
              star(0, 0, 24) +
              el(-7, 1, 2.2, 3, ink) +
              el(7, 1, 2.2, 3, ink) +
              path('M-3 6Q0 10 3 6', 'none', ink, 2),
          )
        : dot(0, 0, 24, '#9cccec', 'stroke="#c9ebff" stroke-width="3"') +
          path('M-16-5Q-15-13-7-16', 'none', 'white', 4) +
          path('M-10 1q3 4 6 0M4 1q3 4 6 0', 'none', '#366294', 2.4);
      return hit(
        0,
        one ? i + 1 : i,
        g(
          x,
          149,
          line(0, top - 149, 0, -24, '#16335b', 3) +
            rect(-10, -32, 20, 11, on ? '#ffa726' : '#30578b', 4) +
            bulb +
            (one || !on ? '' : txt(0, 74, bits(v & ((1 << (i + 1)) - 1)), 25, 'white')) +
            rect(-33, -42, 66, 103, 'transparent'),
        ),
        '左起第 ' + (i + 1) + ' 盏',
      );
    })
  );
}

lesson(
  'N01',
  '分清“几个”和“第几个”。',
  [
    [7, 7, 3],
    [5, 3, 1],
    [9, 5, 6],
    [6, 2, 4],
  ],
  ([count, left, right]) => [
    task(
      '一盏一盏数',
      '点亮所有灯，数一数。',
      ([v]) => lamps(count, v) + endNote(`${bits(v)} / ${count} 盏`, mint),
      [T('点灯', (1 << count) - 1, 0, true)],
      ([v]) => `还差 ${count - bits(v)} 盏。每盏只数一次。`,
      `一盏数一次，共 ${count} 盏。`,
      { mark: ([v]) => (v ? '' : traceGuide(`M${360 - (count - 1) * 34} 230v-38m-10 11 10-11 10 11`)) },
    ),
    task(
      '从左数',
      `点亮左起第 ${left} 盏。`,
      ([v]) => topNote('→') + lamps(9, v, true) + (v ? endNote(`左起第 ${v} 盏`) : ''),
      [T('点一盏', left, 0)],
      `它的左边还有 ${left - 1} 盏。`,
      `第 ${left} 盏指一个位置，左边有 ${left - 1} 盏。`,
      { mark: () => traceGuide('M88 211H181m-13-11 13 11-13 11') },
    ),
    task(
      '从右数',
      `点亮右起第 ${right} 盏。`,
      ([v]) => topNote('←') + lamps(8, v, true) + (v ? endNote(`右边还有 ${8 - v} 盏`) : ''),
      [T('点一盏', 9 - right, 0)],
      '最右边是第 1 盏。',
      `右起第 ${right} 盏，也是左起第 ${9 - right} 盏。`,
      { mark: () => traceGuide('M598 211H505m13-11-13 11 13 11') },
    ),
  ],
);
const places = ['千', '百', '十', '个'];
function placeBoard(vals, y = 58) {
  return places
    .map((name, i) =>
      g(
        135 + i * 150,
        y,
        plank(-66, 0, 132, 190, '#fff') +
          txt(0, 33, name + '位', 22) +
          txt(0, 166, vals[i], 39, vals[i] ? ink : '#8199a8') +
          dots(vals[i], 5, -40, 56, 20, vals[i] > 10 ? 19 : 25, (x, y, j) => rise(berry(x, y, 0.73, i), j)),
      ),
    )
    .join('');
}

lesson(
  'N02',
  '十个小单位换一个大单位，数位上的 0 也要保留。',
  [
    [2, 1, 3, 5, 3050, 3500],
    [3, 1, 6, 2, 6200, 6020],
    [1, 1, 2, 8, 2080, 2800],
    [2, 2, 4, 9, 4900, 4090],
  ],
  ([pos, units, thousand, tens, a, b]) => {
    const vals = [...String(a)].map(Number),
      others = [...String(b)].map(Number);
    const target = pos - 1;
    const unit = (i) => (i === 3 ? '一' : places[i]);
    return [
      task(
        '满十兑换',
        `把 ${units * 10} 个${unit(pos)}换到高一位。`,
        ([v]) => {
          const chips = [0, 0, 0, 0];
          chips[v < 0 ? pos : v] = v < 0 ? units * 10 : units;
          return (
            placeBoard(chips) +
            rep(4, (j) => hit(0, j, rect(69 + 150 * j, 58, 132, 190, 'transparent'), '换到' + places[j] + '位')) +
            endNote(v < 0 ? `${units * 10} 个${unit(pos)}` : `${units} 个${unit(v)}`)
          );
        },
        [
          O(
            '换到',
            places.map((p) => p + '位'),
            target,
          ),
        ],
        '左边相邻的一位，单位大 10 倍。',
        `${units * 10} 个${unit(pos)}＝${units} 个${places[target]}。`,
        { cue: '点要换到的数位' },
      ),
      task(
        '空位留给零',
        `摆出 ${thousand} 个千、${tens} 个十。`,
        ([x, y]) =>
          placeBoard([x, 0, y, 0]) +
          endNote(x * 1000 + y * 10) +
          [x, y]
            .map((v, j) =>
              v === 9
                ? ''
                : hit(
                    j,
                    v + 1,
                    rect(69 + 300 * j, 58, 132, 190, '#00b08009', 9, 'stroke="#36ad90" stroke-width="3" ' + dash),
                    (j ? '十' : '千') + '位加一',
                    'digit' + j,
                  ),
            )
            .join(''),
        [K('千位', 0, 9, thousand), K('十位', 0, 9, tens)],
        '百位和个位用 0 占位。',
        `${thousand}000＋${tens}0＝${thousand * 1000 + tens * 10}。`,
        {
          cue: '点数位，添一颗',
          mark: (_, i) => (i < 0 ? '' : traceGuide(`M${102 + 300 * i} 95h66`)),
        },
      ),
      task(
        '比大小',
        '选出更大的数。',
        ([v]) =>
          table(places, [vals, others], { y: 62, h: 63, focus: v + 1 }) +
          rep(2, (j) => hit(0, j, rect(52, 125 + j * 63, 616, 60, 'transparent'), [a, b][j])),
        [O('较大的数', [a, b], +(b > a))],
        '从千位开始比。',
        `千位相同，再比百位。${Math.max(a, b)} ＞ ${Math.min(a, b)}。`,
      ),
    ];
  },
);
function sticks(tens, ones, groupBy = 10) {
  const rod = (c) => rect(-4, 0, 8, 71, c, 3) + rect(-2, 3, 2, 65, '#fff8', 1);
  return (
    rect(32, 58, 308, 199, '#e2f4ff', 18) +
    rect(356, 58, 332, 199, '#fff4d6', 18) +
    txt(185, 93, '十位 · ' + tens + ' 捆', 24, blue) +
    txt(520, 93, '个位 · ' + ones + ' 根', 24, coral) +
    rep(tens, (i) =>
      movable(
        'bundle' + i,
        54 + 58 * i,
        136,
        rep(5, (j) => g(j * 8, 0, rod('#4196e7')) + g(j * 8 + 3, 8, rect(-4, 0, 8, 72, '#70bfff', 3))) +
          rect(-6, 27, 47, 23, '#1262a7', 5) +
          txt(17, 45, '10', 16, 'white'),
      ),
    ) +
    rep(ones, (i) =>
      movable(
        'rod' + i,
        383 + (i < groupBy ? i : i - groupBy) * 30,
        i < groupBy ? 107 : 183,
        rod(i < groupBy ? '#efa123' : '#ef7142'),
      ),
    )
  );
}

lesson(
  'N03',
  '满十进一，个位不够就拆一捆。',
  [
    [28, 17, 46, 19],
    [16, 15, 32, 17],
    [29, 14, 43, 18],
    [18, 18, 51, 26],
  ],
  ([a, b, c, d]) => {
    const lo = a % 10,
      hi = b % 10,
      ones = lo + hi,
      tens = Math.floor(a / 10) + Math.floor(b / 10);
    const diff = c - d,
      t = Math.floor(c / 10),
      op = `${a} ＋ ${b}`;
    return [
      task(
        '合在一起',
        `${op}，散棒共几根？`,
        ([v], solved) => sticks(tens, ones, lo) + endNote(`${lo} ＋ ${hi} ＝ ${solved ? v : '？'}`),
        [K('散棒', lo, 18, ones, lo, ' 根')],
        `把 ${lo} 根和 ${hi} 根合起来。`,
        `${lo}＋${hi}＝${ones}。还能捆成 1 捆。`,
      ),
      task(
        '满十进一',
        `${op}，捆好后共几根？`,
        ([v]) => sticks(tens + v, ones - 10 * v) + endNote(`${tens + v} 个十 ＋ ${ones - 10 * v} 个一`),
        [K('新捆', 0, 1, 1, 0, ' 捆'), K('合计', tens * 10, tens * 10 + 19, a + b, (tens + 1) * 10, ' 根')],
        ([v]) => (v ? '每捆 10 根，再加散棒。' : '10 根换成 1 捆。'),
        `${ones} 个一换成 1 个十和 ${ones - 10} 个一，${op}＝${a + b}。`,
        {
          tens,
          cue: '点散棒捆成十',
          mark: ([v]) => (v ? traceGuide(`M${48 + 58 * tens} 226h46`) : traceGuide('M372 168v12h292v-12')),
          zones: [zone(0, 30, 58, 660, 201, (x) => (x > 347 ? 1 : 0), 'tap')],
        },
      ),
      task(
        '退一当十',
        `${c} − ${d}，拆一捆再取走，还剩几根？`,
        ([v]) =>
          sticks(v === 2 ? Math.floor(diff / 10) : t - v, v === 2 ? diff % 10 : (c % 10) + 10 * v) +
          endNote(['原来', '拆一捆', '取走 ' + d + ' 根'][v]),
        [
          K('步骤', 0, 2, 2, 0, ' / 2'),
          K(
            '剩余',
            Math.floor(diff / 10) * 10 - 2,
            Math.floor(diff / 10) * 10 + 10,
            diff,
            Math.floor(diff / 10) * 10,
            ' 根',
          ),
        ],
        ([v]) =>
          [
            `${c % 10} 根不够拿 ${d % 10} 根，先拆一捆。`,
            `拿走 ${Math.floor(d / 10)} 捆、${d % 10} 根。`,
            '数整捆，再加散棒。',
          ][v],
        `拆后是 ${t - 1} 捆 ${10 + (c % 10)} 根。${c}−${d}＝${diff}。`,
      ),
    ];
  },
);
// 餐厅里的点心按轮次变色。每个餐盘里同色的点心来自同一轮。
function cake(i) {
  const cream = ['#ff838a', '#ffd14b', '#b89aff', '#6bdaaf', '#ffad58', '#7ad2f7'][i];
  return (
    el(0, 12, 14, 4, '#72543532') +
    path('M-14-1L-10 12Q0 16 10 12L14-1Z', '#df873c', '#ac522b', 1.5) +
    path('M-7 2L-5 10M0 3V11M7 2L5 10', 'none', '#ffe494', 2.6) +
    path('M-15-2Q-15-12-5-11Q-2-18 6-11Q14-10 15-2Q12 5 6 1Q0 7-6 1Q-11 5-15-2', cream, '#b75844', 1.5) +
    path('M-10-5Q-9-9-5-8', 'none', '#fff9da', 2.6) +
    dot(1, -12, 4, '#d93e52') +
    dot(0, -13, 1.4, 'white')
  );
}
function dishes(n, m, per, total, solved) {
  const left = total - n * m,
    extra = !per && n < 7 && !solved;
  const width = extra ? 535 : 660,
    dx = Math.min(173, width / n),
    u = Math.min(1, dx / 161);
  const guests = ['G', 'N', 'D', 'P', 'N', 'G', 'D'];
  const cloth =
    rect(10, 116, 700, 141, '#d97750', 22) +
    rect(10, 110, 700, 141, '#ffd595', 22) +
    rect(10, 117, 700, 124, '#ffeac4', 17) +
    rep(17, (i) => rect(29 + 40 * i, 117, 17, 124, '#ffc69073', 2)) +
    rep(3, (i) => rect(10, 131 + 39 * i, 700, 16, '#ffac7050', 2));
  const plates = rep(n, (i) => {
    const type = guests[i],
      tint = friends[type].tint;
    const plate =
      el(0, 7, 74, 69, '#9d58395e') +
      el(0, 4, 74, 69, '#9fcfda') +
      el(0, 0, 74, 69, 'white') +
      el(0, 0, 66, 61, tint) +
      el(0, 0, 59, 55, '#fffdfa') +
      (!m
        ? plusSpot(0, 0, 26)
        : dots(m, 2, -20, (-(Math.ceil(m / 2) - 1) * 34) / 2, 40, 34, (x, y, j) =>
            movable(
              'cake' + i + '-' + j,
              m % 2 && j === m - 1 ? 0 : x,
              y,
              arrival('cake' + i + '-' + j, cake(j), per ? i * 42 : j * 28),
            ),
          ));
    const meal = movable(
      'guest' + i,
      (extra ? 305 : 360) + dx * (i - (n - 1) / 2),
      173,
      g(
        0,
        -(73 * u + 18),
        friendHead(type, solved ? 'solved' : 'play'),
        'scale(' + Math.min(0.76, u * 0.93) + ')',
      ) +
        g(0, 0, plate, 'scale(' + u + ')') +
        badge(0, 94, '第' + (i + 1) + '桌', ink, 18, 78),
    );
    if (solved) return meal;
    if (per && m < 6) return hit(0, m + 1, meal, '从第' + (i + 1) + '桌开始，每桌加一个点心', 'plate' + i);
    if (!per && n > 1) return hit(0, n - 1, meal, '收起第' + (i + 1) + '桌', 'plate' + i);
    return meal;
  });
  const addTable = extra
    ? hit(
        0,
        n + 1,
        g(
          637,
          169,
          el(0, 4, 56, 56, '#b4734233') +
            dot(0, 0, 55, '#ffffffed', 'stroke="#378e7c" stroke-width="3" ' + dash) +
            plusSpot(0, 0, 28) +
            badge(0, 97, '加桌', mint, 18, 75),
        ),
        '再摆一桌',
        'addTable',
      )
    : '';
  return (
    cloth +
    plates +
    addTable +
    badge(251, 314, `${n} × ${m} ＝ ${n * m}`, ink, 26, 228) +
    badge(491, 314, (left < 0 ? '多摆 ' : '还剩 ') + Math.abs(left) + ' 个', left < 0 ? coral : mint, 23, 162)
  );
}

function serve(tables, each, kind) {
  const n = tables * each,
    per = kind === 0;
  return task(
    ['每桌一样多', '够坐几桌', '宴会新订单'][kind],
    per ? `${n} 个点心平均分给 ${tables} 桌，每桌几个？` : `${n} 个点心，每桌 ${each} 个，能摆几桌？`,
    ([v], solved) => dishes(per ? tables : v, per ? v : each, per, n, solved),
    [per ? K('每桌', 0, 6, each, 0, ' 个') : K('桌数', 1, 7, tables, 1, ' 桌')],
    per ? `每轮给 ${tables} 桌各添 1 个。` : `每 ${each} 个围成一桌。`,
    per ? `${n}÷${tables}＝${each}，每桌 ${each} 个。` : `${n}÷${each}＝${tables}，共 ${tables} 桌。`,
    {
      cue: per ? '点餐盘，每桌加一个' : '点加号摆桌，点盘收桌',
      given: per ? tables : each,
      mark: ([v]) => {
        if (!per || !v) return '';
        // 同时圈出各桌同一轮分到的点心。保留全部餐盘可点。
        const dx = Math.min(173, 660 / tables),
          scale = Math.min(1, dx / 161);
        return rep(tables, (j) => {
          const x = 360 + dx * (j - (tables - 1) / 2) + (v % 2 ? 0 : 20 * scale);
          const y = 173 + (Math.ceil(v / 2) - 1) * 17 * scale;
          return dot(x, y, 19 * scale, 'none', 'stroke="#974608" stroke-width="3"');
        });
      },
      error: ([v]) => {
        const left = n - v * (per ? tables : each);
        return left > 0 ? `还有 ${left} 个没摆。` : `多摆了 ${-left} 个。`;
      },
    },
  );
}
lesson(
  'N04',
  '分清每桌几个和一共几桌。',
  [
    [3, 4, 6, 3],
    [4, 5, 3, 6],
    [5, 2, 4, 4],
    [6, 6, 5, 5],
  ],
  ([n, m, a, b]) => [serve(n, m, 0), serve(n, m, 1), serve(a, b, 2)],
);
function comparison(a, b, u = '个', x = 150, k = 38) {
  return [a, b]
    .map(
      (n, j) =>
        txt(85, 119 + j * 95, j ? '第二车' : '第一车', 21) +
        rep(n, (i) => rise(plank(x + i * k, 83 + j * 95, k - 3, 52, j && i >= a ? sun : leaf, 5), i)) +
        txt(x + n * k + 35, 119 + j * 95, n + u, 19),
    )
    .join('');
}

function crates(count, cols, rows) {
  const size = Math.min(58, 205 / rows);
  return (
    g(
      360 - (size * cols) / 2,
      157 - (size * rows) / 2,
      rep(rows * cols, (i) => {
        const x = (i % cols) * size,
          y = Math.floor(i / cols) * size;
        return hit(
          0,
          i < count ? i : i + 1,
          g(
            x + 3,
            y + 3,
            i < count
              ? arrival(
                  'box' + i,
                  plank(0, 0, size - 6, size - 9, leaf, 5) + rect(size * 0.38, 1, size * 0.14, 11, '#ffe07a', 1),
                  (i % cols) * 48,
                )
              : rect(0, 0, size - 6, size - 9, '#fff9', 5, 'stroke="#7aafaa" stroke-width="2" ' + dash),
          ),
          i < count ? '从第' + (i + 1) + '箱起卸下' : '装到第' + (i + 1) + '箱',
          'box' + i,
        );
      }),
    ) + endNote(count + ' 箱', mint)
  );
}
lesson(
  'N05',
  '区分相差几个、分成几组和重复的规律。',
  [
    [4, 3, 4, 3, [0, 0, 1]],
    [2, 4, 3, 5, [2, 1, 0]],
    [5, 4, 5, 2, [1, 2, 2]],
    [3, 2, 2, 4, [0, 2, 1]],
  ],
  ([a, d, rows, cols, pattern]) => [
    task(
      '多装几箱',
      `第一车 ${a} 箱，第二车多 ${d} 箱。装好第二车。`,
      ([v]) => comparison(a, v, '箱'),
      [K('第二车', 1, 10, a + d, a, ' 箱')],
      `先一样多，再添 ${d} 箱。`,
      `${a}＋${d}＝${a + d} 箱。`,
    ),
    task(
      '成排装箱',
      `每排 ${cols} 箱，装 ${rows} 排。`,
      ([v]) => crates(v, cols, rows),
      [K('箱数', 0, rows * cols, rows * cols, 0, ' 箱')],
      `每排都要装满 ${cols} 箱。`,
      `${rows}×${cols}＝${rows * cols} 箱。`,
      { cue: '点空位，装到这里' },
    ),
    task(
      '找规律',
      '补上最后一个图案。',
      ([v]) =>
        rep(9, (i) =>
          g(
            88 + i * 68,
            155,
            i === 8 && v < 0
              ? txt(0, 9, '?', 40)
              : [star(0, 0, 22), berry(0, 0, 1.7, 2), flower(0, 0, rose, 2)][i === 8 ? v : pattern[i % 3]],
          ),
        ),
      [pict(O('', ['星星', '蓝球', '花朵'], pattern[2]), ['star', 'circle', 'flower'])],
      '每 3 个是一组。',
      `每组都是${pattern.map((n) => ['星', '球', '花'][n]).join('、')}。`,
    ),
  ],
);
function roundNumber(n, start, end, name, place) {
  const middle = (start + end) / 2;
  return task(
    name,
    n + ' 四舍五入到' + place + '。',
    ([v]) =>
      topNote('中点是 ' + middle) +
      ticks(start, end, (end - start) / 10, 78, 165, 564, String, 5) +
      pointer('p', 78 + ((n - start) * 564) / (end - start), 165, n) +
      rep(2, (j) =>
        hit(
          0,
          j,
          g(
            78 + 564 * j,
            236,
            (v === j ? rise(star(0, 0, 19)) : dot(0, 0, 15, '#fff', 'stroke="#33a98a" stroke-width="3" ' + dash)) +
              rect(-69, -93, 138, 119, 'transparent'),
          ),
          [start, end][j],
        ),
      ) +
      endNote('距左端 ' + (n - start) + '　　 距右端 ' + (end - n), mint, 23),
    [O('近似数', [start, end], +(n >= middle))],
    '先看中点，正好在中点时向较大的整' + place.replace('位', '') + '数取近似值。',
    n +
      (n === middle ? ' 正好在中点，按四舍五入向上取。' : ' 更靠近 ' + (n > middle ? end : start) + '。') +
      '近似到' +
      place +
      '得到 ' +
      (n >= middle ? end : start) +
      '。',
    { cue: '点数线的左端或右端' },
  );
}

lesson(
  'N06',
  '依据数轴上的位置四舍五入。',
  [
    [48620, 43200, 46500],
    [73800, 67310, 18500],
    [85900, 22790, 73500],
    [91210, 58960, 32500],
  ],
  (nums) =>
    nums.map((v, i) => {
      const step = i === 2 ? 1000 : 10000,
        base = Math.floor(v / step) * step;
      return roundNumber(
        v,
        base,
        base + step,
        ['人流预报', '另一座车站', '恰在中点'][i],
        i === 2 ? '千位' : '万位',
      );
    }),
);
function shipment(n, m, extra = false) {
  const q = Math.floor(n / m),
    r = n % m;
  return task(
    extra ? '全部运走' : r ? '装满整箱' : '刚好装满',
    n + ' 件货，每箱最多装 ' + m + ' 件。' + (extra ? '全部运走至少要几箱？' : '能装满几箱？'),
    ([v]) =>
      topNote('仓库有 ' + n + ' 件 · 已用 ' + v + ' 箱') +
      dots(v, 8, 65, 68, 84, 91, (x, y, i) =>
        hit(
          0,
          v - 1,
          arrival(
            'packed' + i,
            g(
              x,
              y,
              plank(-27, 0, 65, 73, '#eaa457', 8) +
                dots(clamp(n - i * m, 0, m), 3, -13, 19, 19, 18, (x, y) => berry(x, y, 0.61, 2)),
            ),
          ),
          '收起一箱',
          'packed' + i,
        ),
      ) +
      (v < q + 2
        ? hit(0, v + 1, plusSpot(70 + (v % 8) * 84, 104 + Math.floor(v / 8) * 91, 30), '再装一箱', 'pack')
        : '') +
      endNote('未装 ' + Math.max(n - v * m, 0) + ' 件　　空位 ' + Math.max(v * m - n, 0) + ' 个'),
    [K('装箱数', 0, q + 2, q + (extra && r ? 1 : 0), q - 3, ' 箱')],
    ([v]) =>
      v * m > n ? '有空位的箱子没有装满。留意任务问的是整箱还是全部运走。' : '再看剩余的件数够不够一整箱。',
    n +
      ' ÷ ' +
      m +
      ' ＝ ' +
      q +
      (r ? ' 余 ' + r : '') +
      '。' +
      (extra
        ? '最后 ' + r + ' 件也要装箱，至少需要 ' + (q + 1) + ' 箱。'
        : '装满 ' + q + ' 箱，剩下的件数要小于 ' + m + '。'),
    { cue: '点加号装箱，点箱子收回' },
  );
}

lesson(
  'N07',
  '看余数，分清能装满几箱与至少要几箱。',
  [
    [85, 6, 72, 9],
    [47, 5, 42, 6],
    [64, 7, 56, 7],
    [58, 8, 48, 4],
  ],
  ([n, m, a, b]) => [shipment(n, m), shipment(n, m, true), shipment(a, b)],
);

function orderScene(mode, rows, base, add) {
  return (
    rep(rows, (i) =>
      g(
        360 - ((base + add) * 26) / 2,
        154 - rows * 32 + i * 64,
        plank(-13, 0, base * 26, 46, 'white') +
          rep(base, (j) => berry(j * 26, 23, 0.84, 2)) +
          (mode === 0 || (mode === 1 && i === 0)
            ? rise(
                rep(add, (j) => berry((base + j) * 26, 23, 0.82, 0)),
                i,
              )
            : ''),
      ),
    ) + (mode < 0 ? '' : endNote(mode === 0 ? `每排添 ${add} 个` : `共添 ${add} 个`))
  );
}
lesson(
  'N08',
  '看清多出的糖是每盘都有，还是只添一次。',
  [
    [3, 12, 4],
    [4, 6, 2],
    [2, 8, 5],
    [3, 9, 3],
  ],
  ([rows, base, add], i) => {
    const each = `${rows}×(${base}＋${add})`,
      once = `${rows}×${base}＋${add}`;
    const n = rows === 2 ? 3 : 2;
    return [0, 1]
      .map((type) => {
        const opts = sample([each, once], i % 2);
        return task(
          type ? '只添一次' : '每盘都加',
          `${rows} 盘糖，每盘 ${base} 个，${type ? '一共' : '每盘'}再添 ${add} 个。选算式。`,
          ([v]) =>
            hit(
              0,
              (v + 1) % 2,
              orderScene(v < 0 ? v : +(opts[v] === once), rows, base, add) + rect(90, 23, 540, 248, 'transparent'),
              '切换加糖方式',
              'candy',
            ),
          [O('算式', opts, opts.indexOf(type ? once : each))],
          type ? '黄糖只能有一组。' : '每一排都应有黄糖。',
          type ? `${once}＝${rows * base + add}，只添一次。` : `${each}＝${rows * (base + add)}，先算一盘。`,
          { cue: '点糖盘，换个添法' },
        );
      })
      .concat(
        task(
          '新订单',
          `${n} 盒，每盒 ${base} 个蓝糖和 ${add} 个黄糖，共几个？`,
          ([a]) =>
            hit(
              0,
              (a + 1) % 2,
              orderScene(a, n, base, add) + rect(90, 42, 540, 202, 'transparent'),
              '切换加糖方式',
              'candy',
            ),
          [
            O('加黄糖', ['每盒都加', '只加一次'], 0),
            K('总数', n * base, n * (base + add) + 3, n * (base + add), n * base, ' 个'),
          ],
          '先算一盒，再乘盒数。',
          `${n}×(${base}＋${add})＝${n * (base + add)} 个。`,
          { cue: '点糖盘，换个添法' },
        ),
      );
  },
);
function splitGrid(total, rows, left) {
  const s = Math.min(26, 588 / total, 178 / rows);
  return (
    topNote(total + ' × ' + rows) +
    g(
      360 - (total * s) / 2,
      71,
      grid(0, 0, total, rows, s, (x) => (x < left ? leaf : sun)) +
        movable('cut', s * left, 0, line(0, -5, 0, rows * s + 6, ink, 3) + path('M-8-12H8L0-3Z', ink)),
    ) +
    endNote(left + '×' + rows + ' ＋ ' + (total - left) + '×' + rows)
  );
}

lesson(
  'N09',
  '转动、拆分阵列，理解交换律和分配律。',
  [
    [4, 6, 24, 7],
    [3, 5, 16, 5],
    [5, 4, 32, 4],
    [6, 3, 28, 6],
  ],
  ([a, b, n, m], i) => {
    const cut = Math.floor(n / 10) * 10,
      rest = n - cut,
      s = Math.min(26, 588 / n, 178 / m);
    return [
      task(
        '换方向',
        `${a} 行，每行 ${b} 个。改成每行 ${a} 个。`,
        ([v]) => arrayBoard(a * b, v) + endNote(`共 ${a * b} 个`),
        [K('每行', 2, 8, a, b, ' 个')],
        '交换行和列，总数不变。',
        `${a}×${b}＝${b}×${a}＝${a * b}。`,
      ),
      task(
        '拆成整十',
        `把 ${n}×${m} 拆成 ${cut}×${m} 和另一块。`,
        ([v]) => splitGrid(n, m, v),
        [K('绿色', cut - 5, n - 1, cut, cut - 3, ' 列')],
        `左侧留 ${cut} 列。`,
        `${cut}×${m}＋${rest}×${m}＝${n * m}。`,
        { cue: '点方格，分两块', zones: [zone(0, 54, 62, 612, 193, (x) => (x - 360) / s + n / 2)] },
      ),
      task(
        '数黄格',
        '黄色区域有多少格？',
        () => splitGrid(n, m, cut),
        [picks('格数', rest * m, [rest, m, rest + m], i + 2)],
        `黄色有 ${rest} 列，每列 ${m} 格。`,
        `${rest}×${m}＝${rest * m} 格。别把列数当成格数。`,
      ),
    ];
  },
);
function tenths(n) {
  return (
    topNote('一整条表示 1') +
    strip(83, 10, n, leaf, '', 72, 576) +
    ticks(0, 10, 1, 72, 216, 576, (j) => fmt(j / 10), 2, 0) +
    pointer('pin', 72 + 57.6 * n, 216, n + '/10') +
    endNote('当前位置  ' + fmt(n / 10))
  );
}

lesson(
  'N10',
  '用相同的单位比较分数与小数。',
  [
    [3, 2, 1, 7],
    [6, 4, 1, 9],
    [8, 3, 2, 4],
    [4, 5, 3, 2],
  ],
  ([a, b, d, c]) => [
    task(
      '涂一涂',
      `涂出 ${a}/10。`,
      ([v]) => tenths(v),
      [K('涂色', 0, 10, a, 0, ' 格')],
      '1 格是 1/10。',
      `${a}/10＝0.${a}。`,
      { cue: '点纸带涂色', zones: [zone(0, 60, 70, 597, 76, (x) => (x - 72) / 57.6)] },
    ),
    task(
      '比一比',
      `涂绿条，比橙条多 0.${d}。`,
      ([v]) => strip(78, 10, b, sun, b / 10) + strip(174, 10, v, leaf, String(v / 10)) + endNote('1 格 ＝ 0.1'),
      [K('绿色', 0, 10, b + d, 0, ' 格')],
      `从橙条末端再数 ${d} 格。`,
      `0.${b}＋0.${d}＝0.${b + d}。`,
      sameBand(10, 174),
    ),
    task(
      '找位置',
      `在数轴上找到 0.${c}。`,
      ([v]) => tenths(v),
      [K('从 0 往右', 0, 10, c, 0, ' 格')],
      '从 0 开始，每格 0.1。',
      `向右走 ${c} 格，0.${c}＝${c}/10。`,
    ),
  ],
);
function joinStrip(n, a, b, v) {
  return (
    strip(50, n, a, leaf, a + '/' + n) +
    strip(127, n, b, sun, b + '/' + n, 118, 560, 49, a) +
    strip(205, n, v, sky, v + '/' + n) +
    endNote('每一格都是 1/' + n)
  );
}

lesson(
  'N11',
  '先对齐相同的分数单位或小数位，再加减。',
  [
    [7, 2, 3, 8, 6, 2, 2, 3, 5],
    [8, 3, 4, 9, 8, 3, 1, 4, 8],
    [6, 1, 3, 7, 5, 2, 4, 2, 6],
    [9, 2, 4, 10, 8, 2, 3, 4, 2],
  ],
  ([n, a, b, m, c, d, p, q, h]) => [
    task(
      '接起来',
      `用蓝条拼出 ${a}/${n} ＋ ${b}/${n}。`,
      ([v]) => joinStrip(n, a, b, v),
      [K('蓝条', 0, n, a + b, 0, ' 格')],
      '首尾相接，数一共几格。',
      `共 ${a + b} 格，每格仍是 1/${n}，和为 ${a + b}/${n}。`,
      sameBand(n, 205),
    ),
    task(
      '剪去一段',
      `彩带长 ${c}/${m} 米，剪下 ${d}/${m} 米。涂出剩下的部分。`,
      ([v]) => strip(78, m, c, sun, '原来') + strip(176, m, v, leaf, '剩下') + endNote(`${v}/${m} 米`),
      [K('剩余', 0, m, c - d, c, ' 格')],
      `从 ${c} 格中去掉 ${d} 格。`,
      `${c}/${m} − ${d}/${m} ＝ ${c - d}/${m} 米。`,
      sameBand(m, 176),
    ),
    task(
      '对齐小数点',
      `1.${p} 米 ＋ 0.${q}${h} 米 ＝ ？`,
      ([v, w]) =>
        table(
          ['米', '十分位', '百分位'],
          [
            [1, p, 0],
            [0, q, h],
            [1, v, w],
          ],
          { focus: 3 },
        ) + endNote(`1.${v}${w} 米`),
      [K('十分位', 0, 9, p + q), K('百分位', 0, 9, h)],
      ([v]) => (v === p + q ? `百分位算 0＋${h}。` : `十分位算 ${p}＋${q}。`),
      `1.${p}0 ＋ 0.${q}${h} ＝ 1.${p + q}${h} 米。`,
    ),
  ],
);
function market(price, count, field) {
  const names = ['单价', '数量', '总价'],
    units = [' 元', ' 本', ' 元'],
    a = [price, count, price * count];
  return task(
    ['看单价', '反求数量', '算总价'][field],
    [
      '买 ' + count + ' 本共付 ' + a[2] + ' 元。每本多少钱？',
      '每本 ' + price + ' 元。付 ' + a[2] + ' 元能买几本？',
      '每本 ' + price + ' 元。买 ' + count + ' 本应付多少钱？',
    ][field],
    ([v], solved) => {
      const b = a.slice(),
        row = a.slice();
      b[field] = v;
      row[field] = solved ? v : '？';
      const bill = field === 2 && !solved ? '？' : b[0] * b[1];
      return (
        table(['单价／元', '数量／本', '总价／元'], [row], { h: 57 }) +
        rep(b[1], (i) =>
          rise(
            g(
              360 + (i - (b[1] - 1) / 2) * 53,
              184,
              plank(-20, 0, 40, 55, paints[i % 4], 4) + txt(0, 34, b[0], 19, 'white'),
            ),
            i,
          ),
        ) +
        (field === 1 && v < count + 3 ? hit(0, v + 1, plusSpot(660, 213, 26), '添一本书', 'addBook') : '') +
        (field === 1 && v > Math.max(1, count - 6)
          ? hit(0, v - 1, rect(360 - b[1] * 26.5, 178, b[1] * 53, 72, 'transparent'), '收回一本书', 'returnBook')
          : '') +
        endNote('核账　' + b[0] + ' × ' + b[1] + ' ＝ ' + bill + ' 元')
      );
    },
    [K(names[field], Math.max(1, a[field] - 6), a[field] + 3, a[field], Math.max(1, a[field] - 4), units[field])],
    '看下方的核账算式。单价乘本数应当等于总价。',
    ['总价除以数量，得到单价。', '总价除以单价，得到数量。', '把每一本的价钱相加，也可以用乘法。'][field] +
      price +
      ' 元 × ' +
      count +
      ' ＝ ' +
      a[2] +
      ' 元。',
    { cue: field === 1 ? '点加号添书，点书收回' : '' },
  );
}

lesson(
  'N12',
  '单价、数量、总价可以互相检验。',
  [
    [5, 4, 7, 6],
    [4, 6, 3, 8],
    [8, 5, 6, 3],
    [3, 7, 5, 4],
  ],
  ([p, n, m, q]) => [market(p, n, 2), market(p, m, 1), market(q, n, 0)],
);
function factors(n, options, prime) {
  const mask = sum(options.map((col, i) => (n % col === 0 ? 1 << i : 0)));
  return task(
    prime ? '试试质数' : '拼长方形',
    `${n} 颗，哪几种摆法每一行都满？`,
    ([v]) =>
      topNote(`共 ${n} 颗`) +
      options
        .map((col, i) =>
          g(
            123 + 237 * (i % 3),
            i < 3 ? 104 : 229,
            hit(
              0,
              i,
              rect(
                -109,
                -53,
                218,
                108,
                (v >> i) & 1 ? '#d3fbe4' : 'white',
                14,
                'stroke="' + ((v >> i) & 1 ? mint : pale) + '" stroke-width="3"',
              ) +
                g(
                  0,
                  -9,
                  arrayBoard(n, col, {
                    x: 0,
                    y: 0,
                    size: Math.min(15, 193 / col, 72 / Math.ceil(n / col)),
                    show: n - (n % col),
                    c: 2,
                  }),
                ) +
                txt(0, 44, '每行 ' + col + ' 颗', 18),
              '每行 ' + col + ' 颗',
            ),
          ),
        )
        .join('') +
      endNote('橙红色表示最后一行没有排满', coral, 19),
    [M('可多选', options.map(String), mask)],
    '最后一行也要排满。每行放 1 颗也可以。',
    prime
      ? `${n} 的正因数只有 1 和 ${n}，是质数。`
      : `${n} 能被 ${options.filter((v) => n % v === 0).join('、')} 整除，是合数。`,
  );
}

lesson(
  'N13',
  '从完整的长方形找因数，区分质数、合数和 1。',
  [
    [18, [2, 3, 4, 5, 6, 9], 17, 1],
    [12, [2, 3, 4, 5, 6, 7], 13, 7],
    [20, [2, 3, 4, 5, 8, 10], 11, 9],
    [15, [2, 3, 4, 5, 6, 7], 19, 2],
  ],
  ([n, opts, p, x], i) => {
    const f = Array.from({ length: x }, (_, j) => j + 1).filter((v) => x % v === 0);
    return [
      factors(n, opts, false),
      factors(p, sample([1, 2, 3, 4, 5, p], i), true),
      task(
        '分一分',
        `${x} 属于哪一类？`,
        () => topNote('正因数　' + f.join('、')) + arrayBoard(x, x === 9 ? 3 : x, { size: 57 }),
        [O('', ['质数', '合数', '两者都不是'], f.length === 1 ? 2 : f.length === 2 ? 0 : 1)],
        '数一数不同的正因数。',
        f.length === 1
          ? '1 只有一个正因数，既不是质数也不是合数。'
          : `${x} 有 ${f.length} 个正因数，是${f.length === 2 ? '质数' : '合数'}。`,
      ),
    ];
  },
);
function buses(p, q, answer) {
  return task(
    '两车相遇',
    `每 ${p} 分、${q} 分发车。首次同发后，几分钟再同发？`,
    ([v]) =>
      [p, q]
        .map(
          (a, j) =>
            txt(76, 91 + 80 * j, a + ' 分', 21) +
            line(132, 84 + 80 * j, 672, 84 + 80 * j, ink, 2) +
            rep(Math.floor(30 / a) + 1, (i) => dot(132 + i * a * 18, 84 + 80 * j, 10, j ? sky : rose)),
        )
        .join('') +
      movable(
        'bus',
        132 + v * 18,
        0,
        rect(-12, 57, 24, 152, '#ffce3745', 12, 'stroke="#f2a41b" stroke-width="3"'),
      ) +
      ticks(0, 30, 1, 132, 227, 540, String, 5, 0) +
      endNote(v + ' 分钟后', mint),
    [K('经过时间', 1, 30, answer, Math.min(p, q), ' 分')],
    '把黄色框移到上下两行都有圆点的位置，找 0 右边第一个。',
    p + ' 和 ' + q + ' 的最小公倍数是 ' + answer + '，两车经过这么多分钟会再次同时发车。',
  );
}

lesson(
  'N14',
  '发车找最小公倍数，分组找最大公因数。',
  [
    [6, 8, 4, 6, 12, 18],
    [3, 5, 4, 5, 8, 12],
    [5, 6, 6, 9, 10, 15],
    [4, 7, 3, 4, 9, 12],
  ],
  ([a, b, p, q, x, y]) => {
    const common = gcd(x, y);
    return [
      buses(a, b, lcm(a, b)),
      buses(p, q, lcm(p, q)),
      task(
        '分礼包',
        `${x} 个红球和 ${y} 个蓝球都平均分，最多分几组？`,
        ([v]) =>
          topNote('每列一组') +
          arrayBoard(x, v, { x: 190, y: 154, c: 3, size: Math.min(34, 174 / Math.ceil(x / v), 263 / v) }) +
          arrayBoard(y, v, { x: 524, y: 154, c: 2, size: Math.min(34, 174 / Math.ceil(y / v), 263 / v) }) +
          endNote(`红球余 ${x % v} 个　蓝球余 ${y % v} 个`, ink, 22),
        [K('组数', 1, x, common, 1, ' 组')],
        ([v]) => (x % v || y % v ? '两种球都不能有余数。' : '两边都分尽了，还能分更多组吗？'),
        `最大公因数是 ${common}，每组 ${x / common} 红、${y / common} 蓝。`,
      ),
    ];
  },
);

lesson(
  'N15',
  '从同一起点比较等值分数和不同分母的分数。',
  [
    [2, 4, 3, 4, 2, 3, 4, 1],
    [3, 9, 2, 5, 1, 2, 3, 2],
    [4, 8, 2, 3, 3, 5, 5, 2],
    [2, 10, 1, 4, 2, 3, 6, 5],
  ],
  ([u, n, a, b, c, d, m, z]) => {
    const w = lcm(b, d),
      v = (a * w) / b,
      r = (c * w) / d;
    return [
      task(
        '对齐终点',
        `涂绿条，使它等于 1/${u}。`,
        ([k]) => strip(65, u, 1, sky, '1/' + u) + strip(169, n, k, leaf, k + '/' + n),
        [K('绿条', 0, n, n / u, 0, ' 格')],
        '两条的终点要对齐。',
        `1/${u} ＝ ${n / u}/${n}。每份再分成 ${n / u} 小份，长度不变。`,
        sameBand(n, 169),
      ),
      task(
        '比较长短',
        `${a}/${b} 和 ${c}/${d}，哪条更长？`,
        ([k]) =>
          strip(48, w, v, sky, `${a}/${b}`) +
          strip(136, w, r, sun, `${c}/${d}`) +
          (k < 0 ? '' : movable('edge', 118 + (560 * [v, r][k]) / w, 0, line(0, 39, 0, 206, coral, 3, dash))) +
          endNote('每格 1/' + w),
        [O('较长的纸带', [`${a}/${b}`, `${c}/${d}`], +(r > v))],
        '把分母统一，再比分子。',
        `化成 ${v}/${w} 和 ${r}/${w}，${v > r ? '蓝' : '黄'}条更长。`,
      ),
      task(
        '超过 1',
        `每条表示 1。涂出 1 又 ${z}/${m}。`,
        ([k]) => strip(92, m, Math.min(k, m), leaf, '①') + strip(174, m, Math.max(0, k - m), leaf, '②'),
        [K('涂色', 0, m * 2, m + z, 0, ' 格')],
        `先涂满 ${m} 格，再添 ${z} 格。`,
        `1 又 ${z}/${m}＝${m + z}/${m}。`,
      ),
    ];
  },
);
lesson(
  'N16',
  '找共同的分数单位，再拼接或剪去。',
  [
    [2, 3, [3, 4, 5, 6], 3, 4, 1, 6],
    [3, 4, [6, 12, 8, 9], 5, 6, 1, 3],
    [2, 5, [10, 4, 5, 8], 4, 5, 1, 2],
    [3, 5, [6, 9, 15, 10], 2, 3, 1, 4],
  ],
  ([a, b, units, c, d, e, f]) => {
    const n = lcm(a, b),
      left = n / a,
      right = n / b,
      total = left + right;
    const m = lcm(d, f),
      len = (c * m) / d,
      cut = (e * m) / f;
    const expr = `1/${a} ＋ 1/${b}`;
    return [
      task(
        '选刻度',
        `${expr}，分成几等份能让两段都占整格？`,
        ([v], ok) => {
          const k = units[v];
          return (
            strip(71, a, 1, sky, '1/' + a) +
            strip(161, b, 1, sun, '1/' + b) +
            (k
              ? rep(k + 1, (i) =>
                  rise(line(118 + (i * 560) / k, 60, 118 + (i * 560) / k, 230, ok ? mint : ink, 2, dash), i),
                ) +
                endNote(
                  `蓝条 ${k % a ? '未对齐' : k / a + ' 格'}　黄条 ${k % b ? '未对齐' : k / b + ' 格'}`,
                  ink,
                  22,
                )
              : '')
          );
        },
        [O('等分数', units, units.indexOf(n))],
        ([v]) => {
          const k = units[v];
          return !k
            ? `找 ${a} 和 ${b} 的公倍数。`
            : k === n
              ? '两条的终点都对齐了。'
              : k % a && k % b
                ? '两条的终点都没对齐。试试两个分母的公倍数。'
                : `${k} 格能平分成 ${k % a ? b : a} 份，却不能平分成 ${k % a ? a : b} 份。`;
        },
        `${n} 是公倍数。1/${a} 占 ${left} 格，1/${b} 占 ${right} 格。`,
      ),
      task(
        '首尾相接',
        `${expr}。把黄条接到蓝条后，再涂出和。`,
        ([v, k]) =>
          topNote(`${left}/${n} ＋ ${right}/${n}`) +
          strip(80, n, left, sky, '拼接') +
          movable(
            'piece',
            118 + (v * 560) / n,
            80,
            rect(0, 0, (560 * right) / n, 49, '#ffb22bcf', 6, 'stroke="#bd5c18" stroke-width="2"') +
              rep(right - 1, (i) => line(((i + 1) * 560) / n, 1, ((i + 1) * 560) / n, 48, 'white', 3)),
          ) +
          strip(179, n, k, leaf, '结果') +
          endNote(k + '/' + n),
        [K('黄条起点', 0, n - right, left, n - right, ' 格'), K('和的分子', 0, n, total)],
        ([v]) =>
          v === left
            ? '让绿条和拼好的两段一样长。'
            : v > left
              ? '还有空隙，黄条向左移。'
              : '两条重叠了，黄条向右移。',
        `${left}＋${right}＝${total} 格，每格 1/${n}。和是 ${total}/${n}。`,
        {
          cue: '拖黄条，再点下方纸带',
          mark: ([v], i) => {
            const x = 118 + (560 * (i ? v + right : left)) / n;
            return i
              ? traceGuide(`M${x} 134V175`) + path(`M${x} 182V231`, 'none', '#9e4714', 3, dash)
              : traceGuide(`M${x} 70V139`);
          },
          zones: [zone(0, 98, 65, 602, 80, (x) => ((x - 118) * n) / 560 - right / 2), band(n, 179, 1)],
        },
      ),
      task(
        '剪去一段',
        `${c}/${d} − ${e}/${f}。剪去红色部分，涂出剩余长度。`,
        ([v, k], solved) =>
          topNote(`${c}/${d} ＝ ${len}/${m}　　${e}/${f} ＝ ${solved ? cut : '？'}/${m}`) +
          strip(85, m, len, sky, '原长') +
          rect(118 + ((len - v) * 560) / m, 85, (v * 560) / m, 49, '#fa7453d9', 5) +
          strip(183, m, k, leaf, '剩下') +
          endNote(`剪去 ${v}/${m}　涂色 ${k}/${m}`),
        [K('剪去', 0, len, cut, 0, ' 格'), K('剩下', 0, len, len - cut, len, ' 格')],
        ([v]) => (v === cut ? '剪对了。数剩下的蓝格。' : `${m} 格分成 ${f} 份，剪掉 ${e} 份。`),
        `${e}/${f}＝${cut}/${m}。差是 ${len - cut}/${m}。`,
        {
          cue: '点上条剪，点下条涂',
          zones: [zone(0, 98, 70, 602, 80, (x) => len - ((x - 118) * m) / 560), band(m, 183, 1)],
        },
      ),
    ];
  },
);
function layered(a, b, cols, rows, s, x, frameOnly = false) {
  return (
    grid(x, 61, cols, rows, s, (i, j) => (i < a ? (j < b ? '#159c78' : '#8dd2fc') : pale), 3) +
    rect(x - 1, 60, s * a, s * rows, 'none', 5, 'stroke="' + blue + '" stroke-width="3"') +
    endNote((frameOnly ? '蓝框内 ' + a * rows : '涂绿 ' + a * b) + ' 格　共 ' + cols * rows + ' 格', ink, 22)
  );
}
lesson(
  'N17',
  '分清整体和其中的一部分，再取几份或量出几段。',
  [
    [3, 4, 2, 3, 8],
    [2, 3, 3, 4, 9],
    [4, 5, 1, 2, 10],
    [3, 5, 2, 3, 15],
  ],
  ([a, n, b, m, d]) => {
    const s = Math.floor(204 / m),
      x = 360 - (n * s) / 2,
      pieces = (a * d) / n;
    return [
      task(
        '框出一部分',
        `用蓝框取出整板的 ${a}/${n}。`,
        ([v]) => layered(v, 0, n, m, s, x, true),
        [K('蓝框', 1, n, a, 1, ' 列')],
        `平均分成 ${n} 列，框 ${a} 列。`,
        `${a * m} 格占整板的 ${a}/${n}。`,
        { cue: '点一列，拉开蓝框', zones: [zone(0, x, 61, n * s, m * s, (u) => Math.ceil((u - x) / s))] },
      ),
      task(
        '取其中几份',
        `涂出蓝框内的 ${b}/${m}。`,
        ([v]) => topNote(`${a}/${n} × ${b}/${m}`) + layered(a, v, n, m, s, x),
        [K('涂绿', 0, m, b, 0, ' 行')],
        `蓝框有 ${m} 行，涂 ${b} 行。`,
        `${a * b} 格占全板 ${fraction(a * b, n * m)}，这就是积。`,
        {
          cue: '点一行，涂成绿色',
          zones: [zone(0, x, 61, s * a, s * m, (u, y) => Math.ceil((y - 61) / s), 'ns')],
        },
      ),
      task(
        '能切几段',
        `${a}/${n} 米，每段 1/${d} 米，能切几段？`,
        ([v]) => strip(79, n, a, sky, '原绳') + strip(177, d, v, leaf, '小段'),
        [K('段数', 0, d, pieces, 0, ' 段')],
        `每个 1/${n} 里有 ${d / n} 个 1/${d}。`,
        `${a}/${n}＝${pieces}/${d}，共 ${pieces} 段。`,
        sameBand(d, 177),
      ),
    ];
  },
);
lesson(
  'N18',
  '用十分之一作单位，解释小数乘除。',
  [
    [12, 24, 6, 4],
    [16, 20, 5, 4],
    [14, 18, 3, 6],
    [18, 30, 5, 6],
  ],
  ([v, n, unit, other], i) => {
    const k = 528 / n,
      choices = sample([unit, other, 2], i % 3);
    return [
      task(
        '取一半',
        `涂出 ${v / 10} × 0.5。`,
        ([x]) => strip(77, v, v, sky, v / 10) + strip(171, v, x, leaf, String(x / 10)) + endNote('1 格＝0.1'),
        [K('涂色', 0, v, v / 2, 0, ' 格')],
        `取 ${v} 格的一半。`,
        `${v / 2} 个十分之一是 ${v / 20}。`,
        sameBand(v, 171),
      ),
      task(
        '整包装箱',
        `${n / 10} 千克，每包 ${unit / 10} 千克，能装几包？`,
        ([x]) =>
          topNote('每格 0.1 千克') +
          grid(96, 94, n, 1, k, (j) => (j < x * unit ? paints[Math.floor(j / unit) % 6] : pale)) +
          rep(x, (j) => rise(txt(96 + (j + 0.5) * unit * k, 176, unit / 10, 20), j)) +
          endNote(`已装 ${(x * unit) / 10} 千克`),
        [K('包数', 0, n / unit, n / unit, 0, ' 包')],
        `每 ${unit} 格是一包。`,
        `${n / 10} ÷ ${unit / 10}＝${n} ÷ ${unit}＝${n / unit}。`,
        { cue: '点纸带，选整包', zones: [zone(0, 96, 70, 530, 69, (x) => Math.ceil((x - 96) / (k * unit)))] },
      ),
      task(
        '换包装',
        `${n / 10} 千克改成每包 ${other / 10} 千克。选验算式。`,
        ([x]) => arrayBoard(n, choices[x] || n) + endNote('一颗 0.1 千克，一行一包', ink, 21),
        [
          O(
            '乘法验算',
            choices.map((s) => `${n / s} × ${s / 10}`),
            choices.indexOf(other),
          ),
        ],
        `每行要有 ${other} 颗。`,
        `${n / other} × ${other / 10} ＝ ${n / 10}，需 ${n / other} 包。`,
      ),
    ];
  },
);
function houses(n, count = null) {
  const s = Math.min(80, 590 / n);
  const rod = (i, x, y, u, v, color) => {
    const on = count === null || i <= count;
    const stick =
      line(x, y, u, v, on ? color : '#96b7bd', 7, on ? '' : dash) + dot(x, y, 5, sun) + dot(u, v, 5, sun);
    return count === null
      ? stick
      : hit(0, i, stick + line(x, y, u, v, 'transparent', Math.min(37, s * 0.66)), '搭到第' + i + '根');
  };
  const row = g(
    360 - (s * n) / 2,
    170 - s / 2,
    rod(1, 0, 0, 0, s, sky) +
      rep(n, (j) => {
        const x = j * s,
          first = 2 + 3 * j,
          color = j % 2 ? mint : coral;
        return (
          rod(first, x, 0, x + s, 0, color) +
          rod(first + 1, x + s, 0, x + s, s, color) +
          rod(first + 2, x + s, s, x, s, color)
        );
      }),
  );
  if (count === null) return row;
  const spare = count - (1 + 3 * n);
  return (
    row + (spare > 0 ? endNote('多出 ' + spare + ' 根', coral, 22) : endNote('已搭 ' + count + ' 根', mint, 22))
  );
}

lesson(
  'N19',
  '每加一间相连的小屋只多三根边杆。',
  [
    [4, 5, 10],
    [2, 6, 8],
    [3, 7, 12],
    [5, 4, 9],
  ],
  ([a, b, n], i) => {
    const expressions = ['3n＋1', '4n', '3n', '3n＋4'],
      opts = sample(expressions, (i + 3) % 4);
    return [
      task(
        '排排屋',
        `搭 ${a} 个相连的正方形，用几根边杆？`,
        ([v]) => houses(a, v),
        [K('边杆', 1, 4 * a, 3 * a + 1, 1, ' 根')],
        '共用的边只算一次。',
        `1＋${a}×3＝${3 * a + 1} 根。`,
        { cue: '点虚线，搭到这里' },
      ),
      task(
        '找规律',
        `图中有 ${b} 间。搭 n 间需要几根？`,
        ([v]) =>
          houses(b) +
          endNote(
            v < 0 ? '' : `n＝${b}，算得 ${[3 * b + 1, 4 * b, 3 * b, 3 * b + 4][expressions.indexOf(opts[v])]} 根`,
          ),
        [O('通用算式', opts, opts.indexOf(expressions[0]))],
        '左端有 1 根蓝边，每间再添 3 根。',
        `3n＋1。搭 ${b} 间用 ${3 * b + 1} 根。`,
      ),
      task(
        '搭一条街',
        `搭 ${n} 间，需要几根？`,
        () => houses(n),
        [K('边杆', 2 * n, 4 * n, 3 * n + 1, 3 * n - 2, ' 根')],
        `把 n 换成 ${n}。`,
        `3×${n}＋1＝${3 * n + 1} 根。`,
      ),
    ];
  },
);
function paintJar(red, v, total) {
  const n = red ? v : total - v,
    tint = red ? '#ff7065' : '#4b89ee',
    edge = red ? '#c94438' : '#295ba6';
  const height = (n / total) * 111;
  const jar = g(
    red ? 94 : 626,
    164,
    el(0, 86, 55, 9, '#34516820') +
      rect(-51, -50, 102, 134, '#faffff', 23, 'stroke="#85bfca" stroke-width="4"') +
      (n
        ? rect(-44, 74 - height, 88, height, tint, Math.min(14, height / 2)) +
          el(0, 74 - height, 42, 6, red ? '#ffb5a3' : '#90c6ff')
        : '') +
      rect(-42, -69, 84, 23, edge, 8) +
      rect(-42, -74, 84, 21, tint, 7) +
      path('M-31-33V-8', 'none', '#dcfbff', 8) +
      dot(-16, 24, 4, ink) +
      dot(16, 24, 4, ink) +
      path('M-7 30Q0 38 7 30', 'none', ink, 3) +
      path('M-10-64H10M0-73V-55', 'none', 'white', 4),
  );
  return n === total
    ? jar
    : hit(0, red ? v + 1 : v - 1, jar, red ? '一滴蓝换成红' : '一滴红换成蓝', red ? 'redJar' : 'blueJar');
}
function ratio(a, b, total) {
  return task(
    total === 10 ? '颜色不变' : '按比分配',
    `共 ${total} 滴，调成红∶蓝＝${a}∶${b}。`,
    ([v]) =>
      topNote('红 ' + v + ' 滴　　 蓝 ' + (total - v) + ' 滴') +
      paintJar(true, v, total) +
      paintJar(false, v, total) +
      dots(total, a + b, 360 - (a + b - 1) * 24, 156 - (total / (a + b) - 1) * 21, 48, 42, (x, y, i) =>
        movable(
          'paint' + i,
          x,
          y,
          berry(0, 0, 1.24, (i % (a + b)) * (total / (a + b)) + Math.floor(i / (a + b)) < v ? 3 : 2),
        ),
      ) +
      endNote('每行 ' + (a + b) + ' 滴　共 ' + total / (a + b) + ' 行'),
    [K('红色滴数', 0, total, (total * a) / (a + b), Math.floor(total / 2), ' 滴')],
    '每 ' + (a + b) + ' 滴里需要 ' + a + ' 滴红色。先求有几组。',
    total +
      ' ÷ ' +
      (a + b) +
      '＝' +
      total / (a + b) +
      '。红色占 ' +
      a +
      ' 份，有 ' +
      (total * a) / (a + b) +
      ' 滴，蓝色有 ' +
      (total * b) / (a + b) +
      ' 滴。',
    { cue: '点颜料瓶，换一滴' },
  );
}

lesson(
  'N20',
  '保持红蓝两色的比，按比分配。',
  [
    [2, 3],
    [1, 3],
    [3, 2],
    [4, 3],
  ],
  ([a, b]) => [ratio(a, b, (a + b) * 2), ratio(a, b, (a + b) * 4), ratio(b, a, (a + b) * 5)],
);
function unitCost(price, fee, v) {
  return (
    table(
      ['数量／个', '货款／元', '运费／元', '实付／元', '实付÷数量'],
      [1, 2, 4].map((n) => [n, price * n, fee, price * n + fee, price + fee / n]),
      { y: 38, h: 55 },
    ) + endNote(v, ink, 22)
  );
}
lesson(
  'N21',
  '实付金额和数量的比值不变，才成正比例。',
  [
    [5, 6, 4],
    [4, 8, 0],
    [7, 3, 8],
    [3, 5, 0],
  ],
  ([p, n, fee]) => [
    task(
      '固定单价',
      `每个 ${p} 元，${p * n} 元买几个？`,
      ([v]) =>
        dots(10, 5, 170, 107, 95, 90, (x, y, i) =>
          hit(
            0,
            i + 1,
            g(
              x,
              y,
              rect(
                -41,
                -36,
                82,
                75,
                i < v ? '#e0faf1' : '#ffffff9c',
                13,
                'stroke="#69c9b2" stroke-width="2" ' + (i < v ? '' : dash),
              ) +
                (i < v
                  ? arrival(
                      'shop' + i,
                      dot(0, 2, 26, '#3f91c1') +
                        dot(0, 0, 26, '#80d2f0') +
                        dot(0, 0, 21, '#e4faff') +
                        txt(0, 8, p, 22),
                    )
                  : plusSpot(0, 0, 18)),
            ),
            '选到第' + (i + 1) + '个',
          ),
        ) + endNote(`${p} × ${v} ＝ ${p * v} 元`),
      [K('数量', 1, 10, n, 1, ' 个')],
      '总价除以单价。',
      `${p * n}÷${p}＝${n} 个。`,
      { cue: '点格子，选到这里' },
    ),
    task(
      '找不变的数',
      `每个 ${p} 元，免运费。实付与数量的比值是多少？`,
      ([v]) => unitCost(p, 0, `比值 ${v}`),
      [K('比值', 1, 10, p)],
      '逐行比较最后一列。',
      `比值总是 ${p}，实付与数量成正比例。`,
    ),
    task(
      '运费的影响',
      `每单运费 ${fee} 元。实付与数量成正比例吗？`,
      () => unitCost(p, fee, ''),
      [O('', ['成正比例', '不成正比例'], fee ? 1 : 0)],
      '数量加倍时，实付是否也加倍？',
      fee ? `比值有 ${p + fee}、${p + fee / 2}，不相等。` : `每个都是 ${p} 元，比值固定。`,
    ),
  ],
);
