/* 综合与实践 · 每一张小订单都带有单位和参照物 */
function story(a, d, kind) {
  const result = a + d;
  return task(
    ['来了几个', '送走几个', '倒着想'][kind],
    [
      `原来有 ${a} 个球，又送来 ${d} 个。补齐第三幅画。`,
      `原来有 ${a} 个球，送走 ${-d} 个。最后剩几个？`,
      `又送来 ${d} 个球，最后有 ${result} 个。补出原来的球。`,
    ][kind],
    ([v]) =>
      [kind === 2 ? v : a, Math.abs(d), kind === 2 ? result : v]
        .map((n, j) => {
          const editable = j === (kind === 2 ? 0 : 2);
          const card =
            rect(
              -97,
              -98,
              194,
              193,
              editable ? '#edfffa' : 'white',
              16,
              editable ? 'stroke="#17a080" stroke-width="4" ' + dash : '',
            ) +
            txt(0, -60, ['原来', d > 0 ? '送来' : '送走', '最后'][j], 22) +
            dots(n, 3, -48, -23, 48, 40, (x, y, i) =>
              arrival('ball' + j + '-' + i, berry(x, y, 1.34, j === 1 ? 0 : 2)),
            ) +
            (editable && n < 9 ? plusSpot(-48 + (n % 3) * 48, -23 + Math.floor(n / 3) * 40, 18) : '');
          return g(136 + 224 * j, 148, editable && v < 9 ? hit(0, v + 1, card, '添一个球', 'story') : card);
        })
        .join('') + endNote(['最后有 ' + v + ' 个', '还剩 ' + v + ' 个', '原来有 ' + v + ' 个'][kind]),
    [K(kind === 2 ? '原来' : '最后', 0, 9, kind === 2 ? a : result, 0, ' 个')],
    ['把第一幅和第二幅合在一起。', '从第一幅里拿走第二幅那么多。', '把新来的球从最后的数量中去掉。'][kind],
    a + (d > 0 ? '＋' : '−') + Math.abs(d) + '＝' + result + ' 个。',
    { cue: '点虚线框，添一个球' },
  );
}
lesson(
  'P01',
  '用原来、变化、最后三幅画讲出加法和减法的故事。',
  [
    [3, 2, 8, 3, 4, 3],
    [4, 4, 9, 2, 2, 4],
    [5, 1, 6, 2, 5, 4],
    [2, 5, 7, 5, 3, 1],
  ],
  ([a, b, c, d, e, f]) => [story(a, b, 0), story(c, -d, 1), story(e, f, 2)],
);
function wallet(v, change = false) {
  const count = change ? 6 : 10,
    cols = change ? 3 : 5,
    w = change ? 218 : 344;
  return g(
    change ? 544 : 499,
    159,
    rect(-w / 2, -82, w, 161, '#ce6736', 20) +
      rect(-w / 2, -89, w, 161, '#ffac53', 20) +
      rect(-w / 2 + 7, -82, w - 14, 147, 'none', 14, 'stroke="#ffedb6" stroke-width="3" ' + dash) +
      rect(-w / 2 + 15, -73, w - 30, 129, '#b85b36', 13) +
      dots(count, cols, -(cols - 1) * 30, -38, 60, 58, (x, y, i) => {
        const note = change
          ? dot(0, 2, 23, '#c67921') +
            dot(0, 0, 23, '#ffda43') +
            dot(0, 0, 17, '#fff39c') +
            txt(0, 7, '1', 22, '#ae5c21')
          : rect(-26, -18, 52, 40, '#158569', 6) +
            rect(-26, -22, 52, 40, '#7dedd0', 6) +
            rect(-22, -18, 44, 32, '#cbffeb', 4) +
            txt(0, 6, '1', 23, '#147c61');
        const content =
          i < v ? arrival('money' + i, note) : i === v ? plusSpot(0, 0, 22) : dot(0, 0, 6, '#ec9667');
        return g(
          x,
          y,
          i > v
            ? content
            : hit(
                0,
                i < v ? v - 1 : v + 1,
                content + rect(-29, -28, 58, 56, 'transparent'),
                i < v ? '收回一元' : '放入一元',
                i < v ? 'money' + i : 'addMoney',
              ),
        );
      }) +
      rect(-26, 62, 52, 21, '#f67f41', 7) +
      dot(0, 73, 7, '#fff2a3'),
  );
}
function payment(price, full) {
  return task(
    full ? '换一种付法' : '凑够钱',
    full ? `只用 1 元券，买 ${price} 元的书。` : `书价 ${price} 元。已有一张 5 元券，还差几张 1 元券？`,
    ([v], solved) =>
      topNote('故事书　' + price + ' 元') +
      g(
        137,
        161,
        rect(-72, -87, 141, 178, '#185c93', 10) +
          rect(-66, -82, 133, 167, '#fffada', 8) +
          plank(-73, -91, 138, 165, sky) +
          line(-58, -84, -58, 70, '#306cbc', 4) +
          g(1, -21, friendHead('G', solved ? 'solved' : 'play'), 'scale(.89)') +
          gleam(46, -58, 8) +
          gleam(-43, 17, 6) +
          txt(1, 54, '故事书', 23, 'white'),
      ) +
      (!full
        ? g(
            269,
            154,
            plank(-45, -29, 90, 58, '#52bd95') +
              rect(-39, -23, 78, 46, '#aaf6df', 6) +
              txt(0, 8, '5 元', 23, '#096756'),
          )
        : '') +
      wallet(v) +
      endNote('付了 ' + (v + (full ? 0 : 5)) + ' 元', mint),
    [K('1 元券', 0, 10, price - (full ? 0 : 5), 0, ' 张')],

    `把每张面值加起来，凑够 ${price} 元。`,
    full
      ? `${price} 张 1 元券就是 ${price} 元。张数变了，总钱数不变。`
      : `5＋${price - 5}＝${price} 元，共 ${price - 4} 张券。`,
    { cue: '点加号放钱，点钱收回' },
  );
}
function changeForBook(price, paid) {
  return task(
    '找回零钱',
    `买 ${price} 元的书，付 ${paid} 元，应找多少？`,
    ([v]) =>
      topNote('付了 ' + paid + ' 元') +
      coins(114, 139, price) +
      wallet(v, true) +
      txt(225, 268, '书价', 21) +
      txt(544, 268, '找回', 21) +
      endNote('合计 ' + (price + v) + ' 元'),
    [K('找回', 0, 6, paid - price, 0, ' 元')],
    '书价加找回的钱，应等于付出的钱。',
    `${paid}−${price}＝${paid - price} 元。验算，${price}＋${paid - price}＝${paid}。`,
    { cue: '点加号找钱，点钱收回' },
  );
}
lesson('P02', '用不同面值凑同样多的钱，再用加法检查找零。', [8, 6, 9, 7], (price) => [
  payment(price, false),
  payment(price, true),
  changeForBook(price, price === 10 ? 15 : 10),
]);
const twoDigits = (n) => String(n).padStart(2, '0');
const digital = (m) => Math.floor(m / 60) + ':' + twoDigits(m % 60);
function timeFace(m, sec = null, label = '') {
  return (
    clockFace(269, 157, 137, m + (sec || 0) / 60, sec) +
    badge(562, 142, label || digital(m) + (sec === null ? '' : ':' + twoDigits(sec)), ink, 34, 207) +
    txt(560, 196, '短针看时，长针看分', 19, blue) +
    (sec === null ? '' : txt(560, 230, '红色细针看秒', 19, coral))
  );
}

lesson(
  'P03',
  '看着三根针一起走，理解 60 秒是 1 分，60 分是 1 时。',
  [
    [3, 30, 0, 45, 25],
    [8, 15, 15, 50, 30],
    [6, 45, 30, 35, 40],
    [10, 20, 45, 55, 10],
  ],
  ([h, m, s, start, duration], i) => {
    const hour = h * 60,
      minute = hour + m,
      dep = hour + start,
      arr = dep + duration,
      first = 60 - start;
    return [
      task(
        '拨分针',
        `从 ${digital(hour)} 拨到 ${digital(minute)}。`,
        ([v]) => timeFace(hour + v),
        [K('向前拨', 0, 60, m, 0, ' 分', 5)],
        '分针每走 1 大格，经过 5 分钟。',
        `分针走 ${m / 5} 大格，指向 ${m / 5}。时针也从 ${h} 向 ${h + 1} 走了 ${fraction(m, 60)} 大格。`,
        clockDial(),
      ),
      task(
        '秒针接力',
        `从 ${digital(minute)}:${twoDigits(s)} 到 ${digital(minute + 1)}:00 还要几秒？`,
        ([v]) => timeFace(minute + Math.floor((s + v) / 60), (s + v) % 60),
        [K('经过', 0, 60, 60 - s, 0, ' 秒', 5)],
        '1 分＝60 秒，秒针走到 12 时刚好满 1 分。',
        `${s === 0 ? '秒针走完一圈，共 60' : '60−' + s + '＝' + (60 - s)} 秒。现在是 ${digital(minute + 1)}。`,
        clockDial(s),
      ),
      task(
        '跨过整点',
        `从 ${digital(dep)} 再过 ${duration} 分钟。拨钟，选出到达时刻。`,
        ([v], solved) => timeFace(dep + v, null, !v || solved ? '' : '＋' + v + ' 分'),
        [
          K('经过', 0, 60, duration, 0, ' 分', 5),
          picks('到达时刻', digital(arr), [digital(hour + 60), digital(arr + 5)], i + 1),
        ],
        `先走 ${first} 分钟到 ${digital(hour + 60)}，还要走几分钟？`,
        `${first}＋${duration - first}＝${duration} 分钟，到达时刻是 ${digital(arr)}。`,
        { ...clockDial(start), toHour: first },
      ),
    ];
  },
);
const dirs = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];
function compass(v, all = true) {
  return g(
    360,
    166,
    dot(0, 0, 110, '#f9fdfd', 'stroke="#9ec7cd" stroke-width="3"') +
      rep(8, (i) => {
        const x = Math.sin((i * Math.PI) / 4),
          y = -Math.cos((i * Math.PI) / 4);
        if (!all && i % 2) return '';
        return hit(
          0,
          i,
          line(0, 0, 85 * x, 85 * y, '#b5d5dd', 2, dash) +
            dot(122 * x, 122 * y, 28, v === i ? leaf : '#fff') +
            txt(122 * x, 122 * y + 7, dirs[i], 20, v === i ? 'white' : ink),
          dirs[i],
        );
      }) +
      (v < 0 ? '' : g(0, 0, path('M-9 0V-64H-22L0-94 22-64H9V0Z', rose), 'rotate(' + v * 45 + ')')) +
      dot(0, 0, 20, '#ffdb6c') +
      txt(0, 6, '我', 16),
  );
}
function direction(question, goal, all, why) {
  return task(
    all ? '找斜方向' : '上北下南',
    question,
    ([v]) => compass(v, all) + badge(103, 161, '上方是北', mint, 21),
    [T('点方向', goal, -1)],
    '上北、下南、左西、右东。' + (all ? '同时朝两个方向移动，就看它们中间。' : ''),
    why,
  );
}

const bearings = ['上', '右上', '右', '右下', '下', '左下', '左', '左上'];
lesson(
  'P04',
  '先说清以谁为参照，再描述位置或估测长度。',
  [
    [0, 0, 2, 15, 4],
    [1, 2, 0, 12, 3],
    [2, 0, 6, 16, 5],
    [0, 2, 4, 14, 2],
  ],
  ([offset, index, dir, unit, count, place = '操场']) => {
    const cards = sample(
      [
        ['小球', berry(0, 0, 2.9, 3)],
        ['书本', plank(-38, -43, 76, 88, sky) + star(0, 0, 20)],
        ['礼物', packet(0, 0, 0)],
      ],
      offset,
    );
    const side = index ? '右' : '左',
      ref = cards[1][0],
      width = 106;
    return [
      task(
        '左与右',
        `点出${ref}${side}边的物品。`,
        ([v]) => choiceCards(cards, v),
        [T('选物品', index)],
        `先找到中间的${ref}，再看画面${side}侧。`,
        `${cards[index][0]}在${ref}${side}边，${ref}在${cards[index][0]}${index ? '左' : '右'}边。`,
      ),
      direction(
        `地图上，${place}在教室的${bearings[dir]}方。去${place}要向哪边走？`,
        dir,
        false,
        `上方是北，${bearings[dir]}方是${dirs[dir]}。回教室要向${dirs[(dir + 4) % 8]}走。`,
      ),
      task(
        '手掌当尺',
        `一拃 ${unit} 厘米，桌长 ${unit * count} 厘米。要量几拃？`,
        ([v]) =>
          topNote('桌长 ' + unit * count + ' 厘米') +
          plank(94, 78, width * count, 90, '#d99958') +
          rep(v, (i) =>
            rise(
              rect(94 + i * width, 180, width - 2, 53, '#ffdbab', 12) +
                txt(146 + i * width, 214, unit + ' cm', 20),
              i,
            ),
          ) +
          endNote('量了 ' + unit * v + ' 厘米'),
        [K('长度', 1, 5, count, 1, ' 拃')],
        '一拃接一拃，不重叠，也不留空。',
        `${count} 个 ${unit} 厘米是 ${unit * count} 厘米。每个人的一拃可能不同，可以用直尺复核。`,
      ),
    ];
  },
);
function calendar(year, month, day, delta) {
  const monthDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const dates = Array.from({ length: 4 }, (_, i) => new Date(Date.UTC(year, month - 1, monthDays - 1 + i)));
  const idx = day - monthDays + 1,
    target = idx + delta,
    label = (d) => `${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日`;
  return task(
    '翻日历',
    `${year} 年 ${label(dates[idx])}${delta < 0 ? '的前一天' : delta === 1 ? '的后一天' : '过 2 天'}是几月几日？`,
    ([v]) =>
      topNote(`${month} 月有 ${monthDays} 天`) +
      dates
        .map((d, i) =>
          hit(
            0,
            i,
            g(
              120 + 160 * i,
              153,
              plank(-66, -57, 132, 115, v === i ? '#b0f3d8' : 'white') +
                rect(-66, -57, 132, 40, i === idx ? blue : rose, 7) +
                txt(0, -28, d.getUTCMonth() + 1 + ' 月', 20, 'white') +
                txt(0, 35, d.getUTCDate(), 43) +
                (i === idx ? txt(0, 100, '今天', 19, blue) : ''),
            ),
            label(d),
          ),
        )
        .join(''),
    [T('点日期', target)],
    `从蓝色日期向${delta < 0 ? '左' : '右'}走 ${Math.abs(delta)} 格。`,
    `${year} 年 ${month} 月有 ${monthDays} 天，${label(dates[idx])}${delta < 0 ? '的前一天' : delta === 1 ? '的后一天' : '过 2 天'}是 ${label(dates[target])}。`,
    { today: idx },
  );
}
lesson(
  'P05',
  '用日历确定日期，用时间轴计算跨过整点的时长。',
  [
    [[2024, 2, 28, 1], [2025, 2, 28, 1], 585, 35],
    [[2025, 2, 27, 2], [2026, 4, 30, 2], 470, 25],
    [[2028, 2, 29, 1], [2026, 7, 31, -1], 640, 50],
    [[2026, 2, 28, -1], [2026, 12, 31, 1], 995, 55],
  ],
  ([a, b, dep, duration]) => {
    const first = 60 - (dep % 60),
      arr = dep + duration;
    return [
      calendar(...a),
      calendar(...b),
      task(
        '赶上列车',
        `${digital(dep)} 出发，${digital(arr)} 到站。用了几分钟？`,
        ([v]) =>
          topNote(`${digital(dep)} → ${digital(arr)}`) +
          ticks(0, 60, 5, 72, 166, 576, (n) => digital(dep + n), 3, 0) +
          line(72, 166, 72 + 9.6 * v, 166, rose, 6) +
          pointer('time', 72 + 9.6 * v, 166, digital(dep + v)) +
          endNote('经过 ' + v + ' 分钟'),
        [K('时长', 0, 60, duration, 0, ' 分', 5)],
        `先到 ${digital(dep + first)}，再到 ${digital(arr)}。`,
        `到整点要 ${first} 分钟，再过 ${duration - first} 分钟，共 ${duration} 分钟。`,
      ),
    ];
  },
);
lesson(
  'P06',
  '用八个方向描述路线，按质量选择克或千克。',
  [
    [1, 3, 1],
    [7, 2, 2],
    [3, 4, 2],
    [5, 5, 1],
  ],
  ([dir, count, kg, place = '食堂']) => {
    const back = (dir + 4) % 8;
    return [
      direction(
        `${place}在仓库${bearings[dir]}方。从仓库往哪个方向走？`,
        dir,
        true,
        `${bearings[dir]}方是${dirs[dir]}方向。`,
      ),
      direction(
        `去${place}向${dirs[dir]}走，原路返回往哪走？`,
        back,
        true,
        `${dirs[dir]}的相反方向是${dirs[back]}。`,
      ),
      task(
        '称一称',
        `${count} 袋大米，每袋 ${kg} 千克。共几克？`,
        ([v]) =>
          rep(count, (i) =>
            g(360 + (i - (count - 1) / 2) * 122, 104, packet(0, 0, i % 3) + txt(0, 67, kg + ' kg', 22)),
          ) +
          plank(112, 195, 496, 58, '#fff') +
          txt(360, 235, v + ' g', 30) +
          endNote('1 千克 ＝ 1000 克', mint, 22),
        [K('总质量', 0, 10000, count * kg * 1000, 0, ' 克', 500)],
        `每袋 ${kg * 1000} 克，有 ${count} 袋。`,
        `${count}×${kg}＝${count * kg} 千克，合 ${count * kg * 1000} 克。单位变了，质量不变。`,
      ),
    ];
  },
);

lesson(
  'P07',
  '先统一单位，再对照测量记录，发现可能需要复测的数据。',
  [
    ['课桌高度', 0, [76, 80, 78], [76, 81, 87]],
    ['搬桌用时', 1, [72, 70, 74], [82, 70, 75]],
    ['文具质量', 2, [65, 60, 62], [64, 68, 62]],
    ['桌面宽度', 0, [84, 90, 88], [84, 89, 83]],
  ],
  ([measure, tool, first, second], i) => {
    const offset = [0, 2, 1, 2, 1][i];
    const tools = sample(
      [
        [
          '米尺',
          g(
            0,
            0,
            plank(-66, -16, 132, 32, sun) +
              rep(19, (i) => line(-62 + i * 7, -16, -62 + i * 7, i % 3 ? -7 : -1, ink, 1)),
            'rotate(-22)',
          ),
        ],
        ['钟表', clockFace(0, 0, 42, 600)],
        ['电子秤', plank(-50, -30, 100, 60, sky) + badge(0, 7, '0 g', ink, 18)],
      ],

      offset,
    );
    const names = ['甲', '乙', '丙'],
      dm = first[1] / 10,
      diff = first.map((n, j) => Math.abs(n - second[j])),
      worst = diff.indexOf(Math.max(...diff));
    return [
      task(
        '选量具',
        `测${measure}，用哪种工具？`,
        ([v]) => choiceCards(tools, v),
        [T('选工具', (tool - offset + 3) % 3)],
        '先想想要测的是长度、时间还是质量。',
        ['米尺可以测长度，用厘米记录。', '钟表可以计时，用秒记录。', '电子秤可以称质量，用克记录。'][tool],
      ),
      task(
        '统一记录',
        `乙桌高 ${dm} 分米，换成厘米。`,
        ([v]) =>
          table(['课桌', '甲', '乙', '丙'], [['高度／厘米', first[0], v, first[2]]], { y: 80, h: 75 }) +
          endNote('1 分米 ＝ 10 厘米'),
        [K('乙桌高度', 0, 100, first[1], 10, ' 厘米', 10)],
        `把 ${dm} 个 10 厘米合起来。`,
        `${dm} 分米＝${first[1]} 厘米。单位相同，才能直接比大小。`,
      ),
      task(
        '复测检查',
        '哪张桌子两次测量相差最大？',
        ([v]) =>
          table(
            ['课桌', '初测／厘米', '复测／厘米'],
            names.map((name, j) => [name, first[j], second[j]]),
            { focus: v + 1 },
          ) + endNote('比较同一行的两个数', mint, 21),
        [
          O(
            '再量一次',
            names.map((name) => name + '桌'),
            worst,
          ),
        ],
        '用较大读数减去较小读数。',
        `甲、乙、丙分别相差 ${diff.join('、')} 厘米。${names[worst]}桌相差最大，需检查起点和读数。`,
      ),
    ];
  },
);
function thermometer(t) {
  return (
    topNote('零下 ←　　 0 ℃　　 → 零上') +
    ticks(-6, 6, 1, 72, 183, 576, (n) => (n > 0 ? '+' + n : n), 1, 0) +
    line(360, 183, 360 + t * 48, 183, t < 0 ? sky : rose, 8) +
    pointer('temperature', 360 + t * 48, 183, (t > 0 ? '+' : '') + t + ' ℃', t < 0 ? blue : coral) +
    endNote('离零点 ' + Math.abs(t) + ' 格')
  );
}

lesson(
  'P08',
  '以 0 为参照，用正负号表示相反的方向。',
  [
    [-3, -2, 3],
    [4, 1, 4],
    [-5, -1, 3],
    [2, 2, 4],
  ],
  ([t, floor, h]) => {
    const names = ['地上二层', '地上一层', '地面 0 米', '地下一层', '地下二层'],
      deg = Math.abs(t),
      side = t > 0 ? '右' : '左';
    return [
      task(
        '读温度',
        `指到零${t > 0 ? '上' : '下'} ${deg} ℃。`,
        ([v]) => thermometer(v),
        [K('温度', -6, 6, t, 0, ' ℃')],
        '比 0 ℃ 高向右，低向左。',
        `${t > 0 ? '＋' : ''}${t} ℃ 在 0 的${side}边 ${deg} 格。`,
        { mark: () => traceGuide('M340 234H380') },
      ),
      task(
        '零点另一侧',
        `从 ${t} ℃ 出发，找与它到 0 同样远、方向相反的温度。`,
        ([v]) => thermometer(v) + dot(360 + t * 48, 183, 9, blue),
        [K('新温度', -6, 6, -t, t, ' ℃')],
        `到 0 先走 ${deg} 格，再继续走同样多的格数。`,
        `−${deg} 和 ＋${deg} 到零点的距离都是 ${deg}，两点相距 ${2 * deg} 格。`,
        { mark: () => traceGuide(`M360 233v10h${48 * t}v-10`) },
      ),
      task(
        '地下停车场',
        `地面为 0，每层高 ${h} 米。${names[2 - floor]}在什么高度？`,
        ([v]) =>
          rep(
            5,
            (i) =>
              rect(185, 28 + i * 55, 349, 51, i === 2 ? '#b6e296' : i < 2 ? '#c9e8fb' : '#efd5b5', 6) +
              txt(360, 63 + i * 55, names[i], 21),
          ) +
          movable(
            'lift',
            565,
            155 - (v * 55) / h,
            rect(-21, -20, 111, 40, sky, 9) + txt(32, 7, v + ' 米', 20, 'white'),
          ),
        [K('高度', -2 * h, 2 * h, floor * h, 0, ' 米', h)],
        `向上每层加 ${h} 米，向下每层减 ${h} 米。`,
        `从 0 向${floor < 0 ? '下' : '上'} ${Math.abs(floor)} 层，记作 ${floor * h} 米。`,
      ),
    ];
  },
);
function campusRoute(dir) {
  const horizontal = dir === 2 || dir === 6;
  return {
    cue: '沿方格移动房子',
    zones: [
      horizontal
        ? zone(0, 68, 132, 436, 106, (x) => (dir === 2 ? x - 94 : 478 - x) / 48, 'grab')
        : zone(0, 202, 12, 124, 265, (x, y) => (dir === 0 ? 266 - y : y - 42) / 28, 'grab'),
    ],
  };
}
function routeMap(n, step, dir) {
  const horizontal = dir % 4 !== 0,
    w = horizontal ? 8 : 5,
    h = horizontal ? 4 : 8,
    s = horizontal ? 48 : 28,
    x = horizontal ? (dir === 2 ? 0 : w) * s : 2 * s,
    y = horizontal ? 3 * s : dir === 0 ? h * s : 0,
    u = x + (dir === 2 ? 1 : dir === 6 ? -1 : 0) * n * s,
    v = y + (dir === 4 ? 1 : dir === 0 ? -1 : 0) * n * s;
  return (
    g(
      horizontal ? 94 : 210,
      horizontal ? 63 : 42,
      rect(-2, -2, w * s + 2, h * s + 2, '#b8d9df', 5) +
        grid(0, 0, w, h, s, () => '#fff', 2) +
        line(x, y, u, v, leaf, 8) +
        dot(x, y, 10, coral) +
        txt(horizontal ? x : x - 61, horizontal ? y + 36 : y + 6, '校门', 20) +
        movable(
          'school',
          u,
          v,
          g(
            0,
            0,
            path('M-24-29 0-50 24-29Z', rose) + rect(-18, -29, 36, 29, '#ffd778') + rect(-6, -17, 12, 17, ink),
            horizontal ? '' : dir === 4 ? 'translate(0 21) scale(.7)' : 'scale(.7)',
          ),
        ),
    ) +
    line(582, 117, 582, 58, ink, 4) +
    path('M573 65 582 45 591 65Z', ink) +
    txt(617, 60, '北', 21) +
    badge(594, 182, '每格 ' + step + ' 米', mint, 20) +
    txt(594, 230, '图上 1 格为 1 厘米', 17) +
    endNote('图上 ' + n + ' 厘米　实际 ' + n * step + ' 米', ink, 22)
  );
}
lesson(
  'P09',
  '用方向和图上距离描述校园路线，检查缩放前后实际距离不变。',
  [
    [2, 4, 10, 6],
    [6, 3, 20, 4],
    [0, 6, 5, 8],
    [4, 5, 15, 2],
  ],
  ([dir, n, scale, cm]) => {
    const distance = cm * scale;
    return [
      task(
        '确定方向',
        '房子在校门的哪一边？',
        () => routeMap(n, scale, dir),
        [O('方向', ['西', '东', '北', '南'], [6, 2, 0, 4].indexOf(dir))],
        '先看指北针。上北下南，左西右东。',
        `从校门向${dirs[dir]} ${n * scale} 米到达房子。`,
      ),
      task(
        '画出路线',
        `每厘米表示 ${scale} 米。把房子放到校门正${dirs[dir]} ${distance} 米。`,
        ([v]) => routeMap(v, scale, dir),
        [K('图上距离', 1, 8, cm, 1, ' 厘米')],
        `${distance} 米里有几个 ${scale} 米？`,
        `${distance}÷${scale}＝${cm}，图上要向${dirs[dir]}画 ${cm} 厘米。`,
        campusRoute(dir),
      ),
      task(
        '缩小导览图',
        `每厘米改为 ${scale * 2} 米，仍走 ${distance} 米。图上画几厘米？`,
        ([v]) => routeMap(v, scale * 2, dir),
        [K('图上距离', 1, 8, cm / 2, cm, ' 厘米')],
        '每格代表的距离变成两倍，需要几格？',
        `${distance}÷${scale * 2}＝${cm / 2}。图上距离减半，实际距离不变。`,
        campusRoute(dir),
      ),
    ];
  },
);

lesson(
  'P10',
  '把面积、单价和投票放在一起，在预算内做出选择。',
  [
    [[6, 4, 18], [5, 5, 25], 8, 200, 9],
    [[5, 4, 22], [4, 4, 17], 7, 150, 9],
    [[4, 3, 15], [5, 3, 21], 9, 140, 11],
    [[7, 3, 19], [6, 4, 23], 6, 130, 8],
  ],
  ([a, b, cost, budget, newCost], i) => {
    const plots = [a, b],
      area = ([x, y]) => x * y,
      amt = area(a),
      names = ['甲地', '乙地', '都超支'];
    function decide(price, raise) {
      const quotes = plots.map((p) => area(p) * price);
      const choice = quotes[0] > budget ? (quotes[1] > budget ? 2 : 1) : quotes[1] > budget || a[2] > b[2] ? 0 : 1;
      return task(
        raise ? '重新报价' : '比较方案',
        `${raise ? '涨到每平方米 ' + price + ' 元。' : ''}预算 ${budget} 元，选不超支且票数最多的地块。`,
        ([v]) =>
          table(
            ['地块', '尺寸／米', '面积／m²', '总价／元', '票数'],
            plots.map((p, j) => [names[j], p[0] + ' × ' + p[1], area(p), quotes[j], p[2]]),
            { h: 57, y: 54, focus: v + 1 },
          ) +
          rep(2, (j) => hit(0, j, rect(52, 111 + j * 57, 616, 54, 'transparent'), names[j])) +
          endNote('每平方米 ' + price + ' 元　预算 ' + budget + ' 元', mint, 22),
        [O('方案', names, choice)],
        '先排除超支的地块，再看票数。花完预算也可以。',
        `甲地 ${quotes[0]} 元，乙地 ${quotes[1]} 元。` +
          (choice === 2
            ? '两块都超支。'
            : quotes[1 - choice] > budget
              ? '只有' + names[choice] + '在预算内。'
              : '都在预算内，' + names[choice] + '票数更多。'),
        { quotes, budget },
      );
    }
    return [
      task(
        '算种植费用',
        `甲地 ${a[0]} 米 × ${a[1]} 米，每平方米 ${cost} 元。种满共多少元？`,
        ([v]) => garden(a[0], a[1]) + endNote('报价 ' + v + ' 元'),
        [
          K(
            '总价',
            Math.max(0, amt - 4 - i) * cost,
            (amt + 5) * cost,
            amt * cost,
            (amt - 2 - i) * cost,
            ' 元',
            cost,
          ),
        ],
        '先算面积，再乘单价。',
        `面积是 ${amt} 平方米，${amt}×${cost}＝${amt * cost} 元。`,
      ),
      decide(cost, false),
      decide(newCost, true),
    ];
  },
);
const players = ['小青', '小叶'];
function baskets(v, shots, rate, selectable = true) {
  return (
    table(
      ['球员', '投中／次', '出手／次', ...(rate ? ['命中率'] : [])],
      shots.map(([n, total], i) => [players[i], n, total, ...(rate ? [Math.round((n / total) * 100) + '%'] : [])]),
      { y: 31, h: 47, focus: v + 1 },
    ) +
    shots
      .map(
        ([n, total], i) =>
          txt(92, 211 + 43 * i, players[i], 19) +
          rep(total, (j) => dot(157 + j * 25, 204 + 43 * i, 9, j < n ? leaf : '#b8cfda')),
      )
      .join('') +
    (selectable
      ? rep(2, (i) =>
          hit(
            0,
            i,
            rect(52, 78 + 47 * i, 615, 44, 'transparent') + rect(47, 183 + 43 * i, 620, 42, 'transparent'),
            players[i],
          ),
        )
      : '') +
    endNote('绿点投中　灰点未中', mint, 20)
  );
}
lesson(
  'P11',
  '分别比较命中数和命中率，说清数据能支持怎样的结论。',
  [
    [
      [6, 10],
      [8, 20],
    ],
    [
      [12, 20],
      [7, 10],
    ],
    [
      [5, 10],
      [10, 20],
    ],
    [
      [8, 20],
      [8, 10],
    ],
  ],
  (shots, i) => {
    const options = players.concat('一样'),
      cmp = (a, b) => (a === b ? 2 : a > b ? 0 : 1),
      [a, b] = shots,
      most = cmp(a[0], b[0]),
      rates = shots.map(([n, total]) => Math.round((n / total) * 100)),
      best = cmp(...rates);
    const claims = [
      '小青以后每场命中率都会更高。',
      '这场小叶的命中率更高。',
      '两人以后每场的命中率都会相同。',
      '这场两人投中一样多。',
      '小叶下场比赛一定投中更多。',
    ];
    return [
      task(
        '数进球',
        '这场比赛，谁投中更多？',
        ([v]) => baskets(v, shots, false),
        [O('投中更多', options, most)],
        '只看投中一列。',
        `小青投中 ${a[0]} 球，小叶投中 ${b[0]} 球。` +
          (most === 2 ? '两人一样多。' : `${players[most]}多 ${Math.abs(a[0] - b[0])} 球。`),
      ),
      task(
        '比命中率',
        '这场比赛，谁的命中率更高？',
        ([v]) => baskets(v, shots, true),
        [O('命中率更高', options, best)],
        '命中率＝投中次数÷出手次数。',
        `小青 ${a[0]}÷${a[1]}＝${rates[0]}%，小叶 ${b[0]}÷${b[1]}＝${rates[1]}%。` +
          (best === 2 ? '两人一样高。' : players[best] + '更高。'),
      ),
      task(
        '看证据',
        `“${claims[i]}”能从表中确定吗？`,
        () => baskets(-1, shots, true, false),
        [O('判断', ['能确定', '不能确定'], i % 2 ? 0 : 1)],
        '这张表记录了几场比赛？',
        i % 2
          ? '记录可以说明这场比赛的表现。' + claims[i]
          : '只记录了一场。要了解长期表现，还要收集更多场次的数据。',
      ),
    ];
  },
);
lesson(
  'P12',
  '从用水记录读出趋势，区分预计节水量和实际效果。',
  [
    [[80, 100, 60], 15, [10, 20], [60, 70, 65]],
    [[60, 70, 80], 10, [15, 5], [55, 70, 70]],
    [[100, 80, 90], 20, [10, 25], [60, 70, 65]],
    [[80, 50, 50], 10, [10, 5], [40, 50, 60]],
  ],
  ([before, target, savings, actual]) => {
    const avg = sum(before) / 3,
      next = sum(actual) / 3,
      saved = avg - next,
      choice = savings[0] >= target ? 0 : 1;
    const [a, b, c] = before,
      delta = (x, y) => (y === x ? '持平' : (x > y ? '减少' : '增加') + Math.abs(x - y) + ' 升');
    return [
      task(
        '画趋势线',
        `三天分别用水 ${before.join('、')} 升。补好第三个点。`,
        ([v]) => trend([a, b, v], ['周一', '周二', '周三'], 120, ' L'),
        [K('周三用水', 0, 120, c, 30, ' 升', 10)],
        `周三用了 ${c} 升。对照纵轴找到对应高度。`,
        `先${delta(a, b)}，再${delta(b, c)}。三天日均 ${avg} 升。`,
        { cue: '拖动周三的点', zones: [zone(0, 548, 48, 110, 205, (x, y) => ((240 - y) / 163) * 120, 'ns')] },
      ),
      task(
        '节水目标',
        `原来日均 ${avg} 升，每天至少节省 ${target} 升。选出可行方案。`,
        ([v]) =>
          table(
            ['方案', '预计节省', '预计还用'],
            savings.map((n, j) => [['甲', '乙'][j], n + ' 升', avg - n + ' 升']),
            { focus: v + 1 },
          ) + endNote('每天最多用 ' + (avg - target) + ' 升', mint, 22),
        [O('方案', ['甲', '乙'], choice)],
        '至少表示等于或多于这个数。',
        `${['甲', '乙'][choice]}预计节省 ${savings[choice]} 升，达到目标。还需实际记录检验。`,
      ),
      task(
        '检验效果',
        `实际用了 ${actual.join('、')} 升。比原来日均 ${avg} 升，每天省多少？`,
        ([v]) =>
          trend(actual, ['周四', '周五', '周六'], 100, ' L') +
          line(100, 240 - ((avg - v) / 100) * 163, 633, 240 - ((avg - v) / 100) * 163, coral, 3, dash) +
          endNote('新日均用量 ' + (avg - v) + ' 升', ink, 21),
        [K('日均节省', 0, 30, saved, 0, ' 升', 5)],
        `三天总量除以 3，再用 ${avg} 减去这个平均数。`,
        `${sum(actual)}÷3＝${next} 升。日均省 ${avg}−${next}＝${saved} 升，${saved >= target ? '达到' : '未达到'}每天省 ${target} 升的目标。`,
      ),
    ];
  },
);
