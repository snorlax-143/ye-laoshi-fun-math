/* 统计与概率 · 保留原始记录，统计量随操作更新 */
function lostItem(color, ball, scale = 1) {
  return g(
    0,
    0,
    ball
      ? globe(0, 0, 28, color)
      : rect(-30, -28, 60, 56, color, 6) + rect(-24, -23, 5, 46, '#fff8', 2) + line(-11, -10, 22, -10, 'white', 2),
    'scale(' + scale + ')',
  );
}
function basket(v, reds, balls) {
  return (
    rep(8, (i) => {
      const red = reds.includes(i),
        ball = balls.includes(i),
        color = red ? rose : sky;
      return hit(
        0,
        i,
        g(
          155 + (i % 4) * 136,
          94 + Math.floor(i / 4) * 104,
          rect(
            -57,
            -45,
            114,
            90,
            (v >> i) & 1 ? '#d0f7df' : '#fff',
            18,
            'stroke="' + ((v >> i) & 1 ? mint : pale) + '" stroke-width="3"',
          ) +
            lostItem(color, ball) +
            ((v >> i) & 1 ? txt(43, -20, '✓', 19, mint) : ''),
        ),
        (red ? '红色' : '蓝色') + (ball ? '球' : '本子') + (i + 1),
      );
    }) + endNote('选了 ' + bits(v) + ' 件　还剩 ' + (8 - bits(v)) + ' 件')
  );
}

lesson(
  'D01',
  '同一篮物品换一种分法，分别记录每组有多少件。',
  [
    [
      [0, 3, 4, 5, 7],
      [0, 2, 3, 5],
    ],
    [
      [1, 2, 5, 7],
      [1, 3, 6],
    ],
    [
      [0, 4, 6],
      [1, 2, 4, 6, 7],
    ],
    [
      [0, 1, 2, 3, 5, 7],
      [0, 1, 2, 4, 5, 6],
    ],
  ],
  ([reds, balls]) => {
    const mask = (items) => sum(items.map((i) => 1 << i)),
      red = reds.length,
      blue = 8 - red;
    const draw = ([v]) => basket(v, reds, balls);
    return [
      task(
        '按种类分',
        '点出所有的球。',
        draw,
        [T('选球', mask(balls), 0, true)],
        '找圆圆的球，两种颜色都要数。',
        `${balls.length} 个球，${8 - balls.length} 个本子，共 8 件。`,
      ),
      task(
        '按颜色分',
        '点出所有红色物品。',
        draw,
        [T('选红色', mask(reds), 0, true)],
        '红球和红本子都要选。',
        `红色 ${red} 件，蓝色 ${blue} 件，共 8 件。`,
      ),
      task(
        '分类记录',
        '红色、蓝色各几件？',
        ([a, b]) =>
          topNote('共 8 件') +
          rep(8, (i) => g(101 + i * 74, 97, lostItem(reds.includes(i) ? rose : sky, balls.includes(i), 0.8))) +
          table(['红色／件', '蓝色／件', '合计／件'], [[a, b, a + b]], { y: 155 }),
        [K('红色', 0, 8, red, 0, ' 件'), K('蓝色', 0, 8, blue, 0, ' 件')],
        '每件只记一次，两组应合计 8 件。',
        `${red}＋${blue}＝8。分类标准变了，总数不变。`,
      ),
    ];
  },
);
const eventsList = ['跑步', '跳绳', '跳远'];

lesson(
  'D02',
  '把报名记录变成条形图，看清每一格代表几人。',
  [
    ['010211021011', 2, 4, [4, 3, 2]],
    ['111012121011', 2, 3, [5, 2, 1]],
    ['010201201201', 1, 2, [3, 4, 2]],
    ['201221020212', 3, 5, [4, 2, 1]],
  ],
  ([tickets, tick, scale, heights]) => {
    const counts = eventsList.map((_, j) => [...tickets].filter((n) => +n === j).length);
    const [a, b, c] = counts,
      data = heights.map((n) => n * scale),
      diff = data[0] - data[2];
    return [
      task(
        '清点选票',
        '一人一票。几人选跳绳？',
        ([v]) =>
          dots(12, 4, 78, 45, 144, 74, (x, y, i) => {
            const j = +tickets[i];
            return rise(
              plank(x, y, 128, 60, [leaf, sky, '#dd7525'][j]) + txt(x + 64, y + 39, eventsList[j], 23, 'white'),
              i,
            );
          }) + endNote(v + ' 人'),
        [K('跳绳', 0, 12, b, 0, ' 人')],
        '逐行数蓝票，每张数一次。',
        `跑步 ${a} 人、跳绳 ${b} 人、跳远 ${c} 人。${a}＋${b}＋${c}＝12。`,
      ),
      task(
        '画一根条',
        `每格 ${tick} 人。用蓝条表示跳绳的 ${b} 人。`,
        ([n]) => bars([a, n * tick, c], eventsList, 5 * tick, tick) + endNote(`${n} 格 × ${tick} 人`, ink, 21),
        [K('蓝条高度', 0, 5, b / tick, 0, ' 格')],
        '用人数除以每格代表的人数。',
        `${b}÷${tick}＝${b / tick}，涂 ${b / tick} 格。`,
        { zones: [zone(0, 315, 40, 120, 208, (x, y) => (244 - y) / 37, 'ns')] },
      ),
      task(
        '读出相差',
        '跑步比跳远多几人？',
        ([v]) => bars(data, eventsList, 5 * scale, scale, { hide: true }) + endNote('相差 ' + v + ' 人', ink, 21),
        [K('相差', 0, 5 * scale, diff, 0, ' 人')],
        `每格 ${scale} 人。两根条的顶端差了几格？`,
        `差 ${diff / scale} 格。${data[0]}−${data[2]}＝${diff} 人。`,
      ),
    ];
  },
);
function balance(counts) {
  const mean = sum(counts) / 3;
  return (
    topNote('总数 ' + sum(counts) + ' 枚 · 分给 3 人') +
    counts
      .map((n, j) =>
        g(
          165 + 195 * j,
          0,
          rect(-59, 54, 118, 205, '#fff9', 12) + txt(0, 300, ['小乐', '小青', '小叶'][j] + ' ' + n + ' 枚', 20),
        ),
      )
      .join('') +
    counts
      .map((n, j) =>
        rep(n, (i) =>
          movable(
            'token' + j + '-' + i,
            165 + 195 * j,
            237 - i * 20,
            plank(-43, 0, 86, 15, [leaf, sky, sun][j], 5),
          ),
        ),
      )
      .join('') +
    line(68, 255 - mean * 20, 647, 255 - mean * 20, mint, 2, dash)
  );
}
function transfer(counts, d) {
  const copy = counts.slice(),
    from = [2, 2, 0, 1][d],
    to = [0, 1, 2, 2][d];
  if (copy[from] && copy[to] < 10) {
    copy[from]--;
    copy[to]++;
  }
  return copy;
}

lesson(
  'D03',
  '把高处的筹码移到低处，保持总数不变，理解平均数。',
  [
    [2, 4, 9],
    [1, 4, 7],
    [4, 5, 9],
    [1, 2, 6],
  ],
  (counts, i) => {
    const total = sum(counts),
      mean = total / 3,
      target = Array(3).fill(mean),
      expr = '(' + counts.join('＋') + ')';
    const formula = picks('平均数', expr + ' ÷ 3', [expr + ' ÷ 2', counts[2] + ' − ' + counts[0]], i + 1);
    const extra = [3, 6, 3, 9][i],
      after = [counts[0] + extra, ...counts.slice(1)],
      newMean = mean + extra / 3;
    return [
      task(
        '移多补少',
        '让三堆筹码一样高。',
        ([v]) => balance(v),
        [action('每次 1 枚', ['叶 → 乐', '叶 → 青', '乐 → 叶', '青 → 叶'], target, counts, transfer)],
        '把高于虚线的筹码搬到低于虚线的地方。',
        `总数不变，${total}÷3＝${mean}，每人 ${mean} 枚。`,
        { check: ([v]) => v.every((n) => n === mean) },
      ),
      task(
        '列式',
        '怎样求平均数？',
        ([v]) => balance(v === formula.goal ? target : counts),
        [formula],
        '总数要分给几个人？',
        `总数除以人数。${expr}÷3＝${mean}。`,
      ),
      task(
        '再添筹码',
        `小乐又得到 ${extra} 枚。新的平均数是多少？`,
        () => balance(after),
        [K('平均数', 0, 10, newMean, mean, ' 枚')],
        `多出的 ${extra} 枚平分给 3 人，每人多几枚？`,
        `${total + extra}÷3＝${newMean}。平均数增加了 ${extra / 3} 枚。`,
      ),
    ];
  },
);
function attendance(n, total) {
  const answer = Math.round((n / total) * 100);
  return task(
    '百格出勤表',
    total + ' 人中 ' + n + ' 人出勤。涂出出勤率。',
    ([v]) =>
      grid(337, 37, 10, 10, 26, (_, __, i) => (i < v ? leaf : 'white')) +
      txt(183, 130, n + ' / ' + total, 36) +
      txt(183, 199, v + '%', 40, mint) +
      endNote('1 格 ＝ 1%', ink, 20),
    [K('出勤率', 0, 100, answer, 50, '%', 5)],
    '用出勤人数除以总人数，再看相当于每 100 人中有多少人出勤。',
    n + '÷' + total + '＝' + fmt(n / total) + '＝' + answer + '%。百分数表示出勤人数占全班人数的比率。',
    tenGrid,
  );
}

lesson(
  'D04',
  '用同样大的百格板比较不同人数班级的出勤率。',
  [
    [
      [18, 20],
      [27, 30],
      [15, 25],
    ],
    [
      [15, 20],
      [32, 40],
      [22, 40],
    ],
    [
      [17, 20],
      [21, 30],
      [19, 20],
    ],
    [
      [8, 10],
      [18, 30],
      [13, 20],
    ],
  ],
  ([a, b, c]) => {
    const rate = ([n, total]) => Math.round((n / total) * 100),
      rates = [rate(a), rate(b)],
      result = rates[0] === rates[1] ? 2 : rates[0] > rates[1] ? 0 : 1;
    const labels = ['甲班高', '乙班高', '一样高'];
    return [
      attendance(...a),
      attendance(...b),
      task(
        '比较出勤率',
        '哪个班的出勤率高？',
        ([v]) =>
          [a, b]
            .map(([n, total], i) =>
              g(
                190 + i * 340,
                135,
                grid(-100, -100, 10, 10, 20, (_, __, j) => (j < rates[i] ? [leaf, sky][i] : 'white')) +
                  txt(0, 137, ['甲班', '乙班'][i] + '　' + n + ' / ' + total + ' 人', 21),
              ),
            )
            .join('') + endNote(v < 0 ? '' : labels[v], mint, 20),
        [O('比较', labels, result)],
        '看同样大的百格板，哪块涂色更多？',
        `甲班 ${rates[0]}%，乙班 ${rates[1]}%，${labels[result]}。比较出勤率要看出勤人数占全班的比例。`,
      ),
      attendance(...c),
    ];
  },
);
function trend(values, labels, max, unit = '') {
  const step = 485 / (values.length - 1),
    x = (i) => 118 + i * step,
    y = (n) => 240 - (n / max) * 163;
  return (
    rep(
      5,
      (i) =>
        line(98, y((max * i) / 4), 637, y((max * i) / 4), '#a2c2c5', 1, dash) +
        txt(56, y((max * i) / 4) + 7, (max * i) / 4, 19),
    ) +
    values
      .map(
        (v, i) =>
          (i ? line(x(i - 1), y(values[i - 1]), x(i), y(v), mint, 5) : '') +
          rise(
            dot(x(i), y(v), 8, '#fff', 'stroke="' + mint + '" stroke-width="4"') +
              txt(x(i), y(v) - 15, v + unit, 20) +
              txt(x(i), 274, labels[i], 20),
            i,
          ),
      )
      .join('')
  );
}

function graphTask(k, data, labels, subject, unit) {
  const names = ['条形图', '折线图', '扇形图'],
    parts = data.map((n) => n / sum(data)),
    high = data.indexOf(Math.max(...data)),
    pct = (i) => Math.round(parts[i] * 100) + '%';
  const title = `${subject}（${unit}）`;
  return task(
    ['比多少', '看变化', '看占比'][k],
    ['比较各类数量的多少，用哪种图？', '突出随时间的变化，用哪种图？', '看各部分占整体的比例，用哪种图？'][k],
    ([v]) =>
      v < 0
        ? topNote(title) + table(labels, [data], { y: 94, h: 65 })
        : v === 0
          ? bars(data, labels, 10, 2) + endNote(title, ink, 20)
          : v === 1
            ? trend(data, labels, 12) + endNote(title, ink, 20)
            : k === 1
              ? topNote(title) +
                table(labels, [data], { y: 94, h: 65 }) +
                endNote('这三个数合起来有意义吗？', coral, 20)
              : pie(250, 163, 116, parts, [leaf, sky, sun]) +
                rep(
                  3,
                  (i) =>
                    rect(436, 81 + 61 * i, 25, 25, [leaf, sky, sun][i], 5) +
                    txt(555, 103 + 61 * i, labels[i] + ' ' + pct(i), 22),
                ) +
                endNote(title, ink, 20),
    [pict(O('图表', names, k), ['bar', 'line', 'pie'])],
    ['一根直条表示一类的数量。', '按时间顺序连接相邻的数据点。', '把整体看成一个圆，每部分占一个扇形。'][k],
    [
      `条形图用直条的长短比较数量。${labels[high]}最多，有 ${data[high]} ${unit}。`,
      `折线图能看出变化。${data[1] > data[0] ? '先升' : '先降'}${data[2] > data[1] ? '后升' : '后降'}，${labels[high]}最高。`,
      `扇形图中，整圆代表全部 ${sum(data)} ${unit}。${labels[high]}占 ${data[high]}/${sum(data)}＝${pct(high)}。`,
    ][k],
  );
}
lesson(
  'D05',
  '根据要比较的内容，选择条形图、折线图或扇形图。',
  [
    [
      [4, 8, 4],
      ['跑步', '跳绳', '跳远'],
      '报名',
      '人',
      ['周一', '周二', '周三'],
      '气温',
      '℃',
      ['苹果', '橘子', '梨'],
      '水果',
      '个',
    ],
    [
      [8, 3, 9],
      ['一班', '二班', '三班'],
      '借书',
      '本',
      ['早晨', '中午', '傍晚'],
      '风速',
      '米/秒',
      ['故事', '科学', '历史'],
      '图书',
      '本',
    ],
    [
      [5, 3, 2],
      ['松树', '柳树', '杨树'],
      '植树',
      '棵',
      ['周四', '周五', '周六'],
      '水位',
      '米',
      ['红花', '黄花', '蓝花'],
      '花朵',
      '朵',
    ],
    [
      [3, 9, 8],
      ['围棋', '合唱', '舞蹈'],
      '选课',
      '人',
      ['一月', '二月', '三月'],
      '月均气温',
      '℃',
      ['钢笔', '铅笔', '彩笔'],
      '文具',
      '支',
    ],
  ],
  ([data, ...info], i) =>
    [0, 1, 2].map((r) => {
      const k = (r + i) % 3;
      return graphTask(k, data, ...info.slice(k * 3, k * 3 + 3));
    }),
);
function pouch(red, history = [], mark = -1) {
  const color = (i) => (i ? paints[3] : paints[2]);
  return (
    g(
      164,
      132,
      path('M-69-30Q-112 10-87 78Q-57 116 0 104Q74 115 92 64Q102 3 66-30Z', '#f0a328') +
        el(0, -29, 75, 23, '#ffce62') +
        el(0, -28, 62, 15, '#b06927') +
        rep(4, (i) => globe(-31 + (i % 2) * 59, 11 + Math.floor(i / 2) * 53, 23, color(i < red))) +
        txt(0, 149, red + ' 红　' + (4 - red) + ' 蓝', 23),
    ) +
    (history.length
      ? rep(2, (j) =>
          g(
            312,
            43 + j * 123,
            txt(170, 0, '第 ' + (j + 1) + ' 组', 20) +
              rep(10, (i) => {
                const n = history[j * 10 + i];
                return rise(globe(23 + i * 34, 36, 14, n === undefined ? '#fff' : color(n)), i);
              }) +
              txt(
                173,
                78,
                '红 ' +
                  sum(history.slice(j * 10, j * 10 + 10)) +
                  ' 次　蓝 ' +
                  history.slice(j * 10, j * 10 + 10).filter((a) => !a).length +
                  ' 次',
                19,
              ),
          ),
        ) + endNote('每次摸完都放回　已摸 ' + history.length + ' 次', mint, 20)
      : badge(
          490,
          145,
          mark < 0 ? '每个球机会相同' : ['红球更可能', '蓝球更可能', '两种机会一样'][mark],
          mint,
          25,
        ) + txt(491, 199, '每次摸出 1 个球', 21))
  );
}

function forecast(red) {
  const result = red === 2 ? 2 : red > 2 ? 0 : 1;
  return task(
    '预测',
    '任摸 1 个，哪种颜色更可能？',
    ([v]) => pouch(red, [], v),
    [O('预测', ['红球', '蓝球', '一样可能'], result)],
    '每个球被摸到的机会相同。比一比两种球的个数。',
    red === 2
      ? '红蓝各 2 个，两种颜色机会均等。'
      : red === 4
        ? '都是红球，一定摸到红球。'
        : `4 个球中有 3 个${red === 3 ? '红' : '蓝'}球，摸到它的可能性更大。`,
  );
}
lesson('D06', '先根据球的个数预测，再用有放回的试验比较两组记录。', [3, 1, 2, 4], (red, i) => {
  const answer = red === 4 ? 0 : 1,
    example = [2, 0, 3, 1, 0, 2, 0, 3, 1, 2, 1, 2, 0, 2, 3, 0, 1, 1, 0, 2].map((v) => +(v < red));
  const other = [2, 3, 4, 1][i],
    ask = ['蓝球', '红球', '蓝球', '红球'][i],
    n = ask === '红球' ? other : 4 - other;
  return [
    forecast(red),
    task(
      '摸完放回',
      '每次摸完放回。摸两组，每组 10 次，红球次数一定相同吗？',
      ([v]) => pouch(red, v),
      [
        action('摸球', ['摸 1 次', '摸 10 次', '清空'], example, [], (v, d) =>
          d === 2
            ? []
            : v.concat(
                Array.from({ length: Math.min(20 - v.length, d ? 10 : 1) }, () => +(Math.random() < red / 4)),
              ),
        ),
        O('两组红球次数', ['一定相同', '不一定相同'], answer),
      ],
      ([v]) =>
        v.length < 20
          ? '还差 ' + (20 - v.length) + ' 次。每次摸完放回，球的数量不变。'
          : '再做一次试验，结果会变吗？',
      ([v]) =>
        `两组分别摸到红球 ${sum(v.slice(0, 10))} 次和 ${sum(v.slice(10))} 次。` +
        (red === 4 ? '全是红球，次数一定相同。' : '每次摸到红球的机会不变，两组次数可能不同。'),
      { check: ([v, w]) => v.length === 20 && w === answer },
    ),
    task(
      '换一袋球',
      `摸 1 个球，摸到${ask}的可能性有多大？`,
      () => pouch(other),
      [O('摸到' + ask, ['不可能', '不到一半', '正好一半', '超过一半'], n)],
      '一共 4 个球，一半是 2 个。',
      `4 个球中有 ${n} 个${ask}，` +
        ['不可能摸到。', '摸到的可能性不到一半。', '摸到的可能性正好一半。', '摸到的可能性超过一半。'][n],
    ),
  ];
});
