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
      topNote('印章　　　　　　印出的形状') +
      g(200, 164, art) +
      path('M318 165H391M372 148 391 165 372 182', 'none', mint, 7) +
      rect(438, 68, 194, 188, '#fff', 13) +
      rise(printShape(v, 535, 162, rose)) +
      endNote(['正方形', '长方形', '圆形', '三角形'][v] || '选一种印痕试试'),
    [O('印出的形状', ['正方形', '非正方形的长方形', '圆形', '三角形'], n)],
    '只看接触纸面的那一个面。想一想，它是直边还是曲边？有几条边一样长？',
    reason,
  );
}
lesson(
  'G01',
  '从立体物体找出平面图形，转个方向再看。',
  stamp(
    0,
    '积木盖印',
    '用正方体的一个面盖印，得到什么形状？',
    prism(-65, -28, 96, 96, 96, sky),
    '正方体六个面都是正方形，换一个面盖印也一样。',
  ),
  stamp(
    2,
    '杯底盖印',
    '用圆柱平平的底面盖印。',
    rect(-55, -54, 110, 110, leaf) + el(0, 56, 55, 20, '#139874') + el(0, -54, 55, 20, '#85e5ca'),
    '圆柱有两个一样大的圆形底面。',
  ),
  stamp(
    1,
    '转过来的盒子',
    '用转过来的盒子的橙色正面盖印。',
    g(-17, 9, prism(-62, -36, 124, 72, 48, sun), 'rotate(-23)'),
    '转动后长和宽没有变，印出来仍是两组对边分别相等的长方形。',
  ),
);
function measure(a, b, unit, askStart = false) {
  return task(
    askStart ? '滑动起点' : a ? '断尺也能量' : '数小格',
    askStart
      ? '保持铅笔长 ' + (b - a) + ' 厘米，移动它，让笔尖对准 ' + b + '。'
      : '铅笔长多少厘米？' + (a ? '这把尺的起点没有对准 0。' : '数相邻两条线之间的格子。'),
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
    [K(askStart ? '起点刻度' : '我的读数', 0, askStart ? 12 - (b - a) : 12, askStart ? a : b - a, 0, unit)],
    '对准两端的虚线。从起点数到终点，要走几格？',
    b + ' − ' + a + '＝' + (b - a) + ' 厘米。尺上的数字表示位置，两个位置的差才是长度。',
  );
}
lesson(
  'G02',
  '把起点和终点对准刻度，数出中间有几个单位长度。',
  measure(0, 5, ' 厘米'),
  measure(2, 9, ' 厘米'),
  measure(4, 10, '', true),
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
lesson(
  'G03',
  '量角时对准顶点和零刻度，再按角与平行边辨认图形。',
  task(
    '量角器',
    '从右边的 0° 开始，把橙色边转到 120°。',
    ([n]) => angleScene(n),
    [K('角度', 0, 180, 120, 30, '°', 5)],
    '过了 90° 继续往左上方转 30°。',
    '120° 比直角大，比平角小，是钝角。把边画长不会改变角度。',
  ),
  task(
    '找直角',
    '点选有直角的三角形。',
    ([v]) =>
      choiceCards(
        [
          ['图一', trap],
          ['图二', g(0, 0, tri, 'rotate(19)')],
          ['图三', path('M-70 37 0-51 70 37Z', rose)],
        ],
        v,
        154,
        194,
        193,
      ),
    [T('点图形，找垂直相交的两条边', 1)],
    '先数边。再找有没有一个角带正方形小角标。',
    '图二有三条边，其中两条互相垂直。转动后直角还是 90°。',
  ),
  task(
    '找平行边',
    '哪个图形有两组对边分别平行？',
    ([v]) =>
      choiceCards(
        [
          ['图一', quad],
          ['图二', tri],
          ['图三', trap],
        ],
        v,
      ) + endNote('找出两组方向相同的边'),
    [T('点选一个四边形', 0)],
    '相对的两条边延长后不会相交，才是平行。',
    '图一是平行四边形。图三的梯形只有一组对边平行。',
  ),
);
function garden(cols, rows, { fences = 15, turf = rows, sideMode = false } = {}) {
  const s = Math.min(45, 204 / rows),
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
          ? rise(
              line(x1, y1 + 3, x1 + s * dx, y1 + s * dy + 3, '#855432', 10) +
                line(x1, y1, x1 + s * dx, y1 + s * dy, '#f8bb59', 8) +
                dot(x1, y1, 6, '#fff9c7', 'stroke="#a56325" stroke-width="2"') +
                dot(x1 + s * dx, y1 + s * dy, 6, '#fff9c7', 'stroke="#a56325" stroke-width="2"'),
              i,
            )
          : line(x1, y1, x1 + s * dx, y1 + s * dy, '#967849', 5, dash);
      });
      return sideMode
        ? hit(
            0,
            j,
            segment +
              rect(
                Math.min(x, x + dx * n * s) - (dx ? 0 : 19),
                Math.min(y, y + dy * n * s) - (dy ? 0 : 19),
                dx ? n * s : 38,
                dy ? n * s : 38,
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
          rise(
            rect(x, y, s - 1, s - 1, i % 2 ? '#95ce48' : '#76be45', 3) +
              (i % 4 === 0
                ? flower(x + s / 2, y + s / 2, i % 8 ? 'white' : '#ff805b', 0.73)
                : path(`M${x + s * 0.4} ${y + s * 0.57}l-3-6m7 6 3-9`, 'none', '#528e34', 2)),
            Math.floor(i / cols),
          ),
        ) +
        txt(w / 2, -29, cols + ' 米', 21) +
        txt(-57, h / 2 + 8, rows + ' 米', 21) +
        fence,
    ) +
    badge(589, 112, '围栏 ' + sum(edges.map((e, i) => ((fences >> i) & 1) * e[4])) + ' 米', coral, 21, 180) +
    badge(589, 170, '草坪 ' + cols * turf + ' 平方米', mint, 20, 201) +
    txt(589, 235, '每格 1 平方米', 19)
  );
}
lesson(
  'G04',
  '用米量一圈围栏，用平方米铺草坪。同样长的围栏可以围出不同的面积。',
  task(
    '围一圈',
    '点花坛的四条边装围栏。长 6 米、宽 4 米，一圈有多长？',
    ([v]) =>
      garden(6, 4, { fences: v, turf: 0, sideMode: true }) + endNote('点虚线铺围栏，点实线可以拆下', ink, 21),
    [T('点四条边，围成封闭的一圈', 15, 0, true)],
    '有两条长边和两条短边。拐角处不用再多算 1 米。',
    '四条边加起来，6＋4＋6＋4＝20 米。沿边走一圈的长度就是周长。',
  ),
  task(
    '铺满草坪',
    '每块草坪是 1 平方米。一行铺 6 块，铺几行才满？',
    ([v]) => garden(6, 4, { turf: v }) + endNote('6 × ' + v + ' ＝ ' + 6 * v + ' 平方米'),
    [K('铺草坪', 0, 4, 4, 0, ' 行')],
    '看还有几行露出泥土。每增加一行，面积增加 6 平方米。',
    '铺满 4 行，用掉 6×4＝24 块。面积是 24 平方米，围栏仍长 20 米。',
  ),
  task(
    '围栏不变',
    '围栏仍用 20 米。改变长和宽，围出比原来 24 平方米更大的花坛。',
    ([v]) => garden(v, 10 - v) + endNote('原来 6 × 4 ＝ 24 平方米', ink, 22),
    [K('横边长度', 4, 7, 5, 6, ' 米')],
    '横边缩短 1 米，竖边就增加 1 米。试试正方形。',
    '5×5＝25 平方米，比原来多 1 平方米。周长一样，面积可以不同。',
  ),
  task(
    '换个单位',
    '边长 1 分米的正方形，每行 10 格。每格 1 平方厘米，共多少平方厘米？',
    ([v]) =>
      grid(252, 56, 10, 10, 22, (_, __, i) => (i < v ? leaf : '#fff')) +
      topNote('1 分米 ＝ 10 厘米') +
      endNote('已涂 ' + v + ' 平方厘米'),
    [K('涂满正方形', 0, 100, 100, 10, ' 格', 10)],
    '一行有 10 格，一共有 10 行。',
    '长度从分米换到厘米乘 10。面积的两个方向都要换算，1 平方分米＝100 平方厘米。',
  ),
);
function transformShape(type) {
  const shape = path('M-42-55H5V10H46V55H-42Z', leaf, '#137d69', 3) + dot(-21, -34, 10, '#ffe056');
  const mat = ['', 'rotate(90)', 'scale(-1 1)'];
  return task(
    ['平移', '旋转', '轴对称'][type],
    [
      '保持方向不变，把印章移到右边。',
      '把印章绕中心顺时针转 90°，套入右侧虚线。',
      '沿中间竖线翻折，让黄点也落在对应位置。',
    ][type],
    ([v]) =>
      g(185, 156, shape) +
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
    [O('印章动作', ['向右平移', '顺时针转 90° 后移到右边', '沿竖线翻折'], type)],
    '看看黄点相对于图形中心在哪一侧。先比朝向，再比位置。',
    [
      '平移让每个点沿同一方向移动同样的距离。',
      '绕中心顺时针转四分之一圈，左上角的点到了右上角。',
      '对称的两个点在折痕两侧，到折痕的距离相等。',
    ][type],
  );
}
lesson('G05', '跟踪图形上的标记点，区别平移、旋转和轴对称。', ...[0, 1, 2].map(transformShape));

function animation(css, child) {
  return `<g style="animation:${css}">${child}</g>`;
}
function puzzle(mode, pair) {
  const trapezoid = mode === 2;
  const d = trapezoid ? 'M0 128 64 0H160L224 128Z' : 'M0 128H192V0Z';
  const a = trapezoid ? 192 : 96;
  return (
    topNote(trapezoid ? '上底 3　下底 7　高 4' : '底 6　高 4') +
    g(
      trapezoid ? 168 : 264,
      92,
      path(d, leaf, '#14735d', 2) +
        (pair
          ? g(a, 64, animation('turnHalf .84s ease both', g(-a, -64, path(d, sun, '#ad6822', 2))), 'rotate(180)')
          : '') +
        path('M96 0V128h13V115H96', 'none', ink, 2, dash).replace(
          'M96 0V128h13V115H96',
          trapezoid ? 'M96 0V128h13V115H96' : 'M192 0V128h-13V115H192',
        ),
    ) +
    endNote(pair ? (trapezoid ? '新底 3＋7＝10，高不变' : '拼成 6 × 4 的长方形') : '绿色是原图形', mint, 23)
  );
}
lesson(
  'G06',
  '通过平移和旋转拼图，看见面积公式里的底、高和除以 2。',
  task(
    '剪移一角',
    '把左侧三角形移到右边，拼成长方形。选出它的高。',
    ([v, n]) =>
      topNote('底 8　斜边 5　垂直距离 4') +
      g(
        165,
        92,
        path('M96 0H352L256 128H96Z', leaf, 'white', 2) +
          movable('triangle', v ? 256 : 0, 0, path('M0 128 96 0V128Z', sun, 'white', 2)) +
          path('M96 0V128h15V113H96', 'none', ink, 2, dash) +
          txt(118, 70, 4, 21) +
          txt(v ? 289 : 27, 63, 5, 21),
      ) +
      endNote(n < 0 ? '沿虚线剪开，面积不变' : '我选的高是 ' + [5, 4][n]),
    [K('平移三角形', 0, 1, 1, 0, ' 次'), O('高', ['斜边 5', '垂直距离 4'], 1)],
    '拼好后，长方形的宽要与底边垂直。',
    '剪移前后没有丢掉面积。平行四边形的面积＝底×高＝8×4＝32。',
  ),
  task(
    '双拼三角形',
    '再拼上一块全等的三角形。绿色三角形面积是多少？',
    ([v]) => puzzle(1, v),
    [K('三角形总数', 1, 2, 2, 1, ' 块'), O('绿色面积', ['24', '12', '10'], 1)],
    '把两块拼成大长方形，再取一半。',
    '两块一样大，6×4＝24 是两块的面积。一块是 24÷2＝12。',
  ),
  task(
    '两块梯形',
    '旋转第二块梯形，求原来一块的面积。',
    ([v]) => puzzle(2, v),
    [K('梯形总数', 1, 2, 2, 1, ' 块'), K('绿色面积', 10, 40, 20, 12)],
    '新底是两条底的和。新图中有几块全等的梯形？',
    '两块拼成平行四边形，面积是 (3＋7)×4＝40。原来一块是 40÷2＝20。',
  ),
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
  '滚一圈量周长，把扇形交错排列来理解圆面积。',
  task(
    '滚满一周',
    '直径 10 厘米。让红点滚满一周，看看走过的距离。',
    ([v]) => rolling(10, v),
    [K('每次滚四分之一圈', 0, 4, 4)],
    '红点从最下方出发，回到轮子的最下方才是一周。',
    '一周约 31.42 厘米。圆的周长是直径的 π 倍，C＝πd。',
  ),
  task(
    '切得更细',
    '把扇形切到 24 片。拼成的近似长方形，宽接近什么？',
    ([v]) => sectors(v),
    [K('扇形片数', 8, 24, 24, 8, ' 片', 4), O('宽接近', ['半径', '直径', '周长'], 0)],
    '从扇形尖端到弧线的距离，是从圆心到圆周的距离。',
    '宽接近半径 r，长接近半周长 πr。分得越细，越能看出圆面积是 πr²。',
  ),
  task(
    '一条线与一个面',
    '半径 3 厘米，π 取 3.14。先点选面积对应的量，再选计算结果。',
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
      txt(405, 145, '3 cm', 19) +
      endNote(['周长 2πr', '面积 πr²'][v] || '想一想，要求多大的面'),
    [O('要测量', ['边界', '内部'], 1), O('结果', ['18.84 厘米', '28.26 平方厘米', '9 平方厘米'], 1)],
    '面积要用平方单位，半径乘自己后还要乘 π。',
    '3.14×3×3＝28.26 平方厘米。18.84 厘米是圆周长。',
  ),
);
function cubeStack(layers) {
  return (
    rep(layers, (k) =>
      rise(
        g(
          267,
          221 - k * 44,
          rep(6, (i) => prism((i % 3) * 44 + (i < 3 ? 29 : 0), i < 3 ? -20 : 0, 44, 44, 44, k % 2 ? leaf : sky)),
        ),
        k,
      ),
    ) +
    badge(120, 126, '一层 3 × 2', mint, 20) +
    badge(594, 126, layers + ' 层', blue) +
    endNote('一共 ' + layers * 6 + ' 块')
  );
}
function net(v) {
  const panels = [
    [2, 0, 3, 2],
    [0, 2, 2, 4],
    [2, 2, 3, 4],
    [5, 2, 2, 4],
    [7, 2, 3, 4],
    [2, 6, 3, 2],
  ];
  return (
    g(
      220,
      36,
      panels
        .map(([x, y, w, h], i) =>
          hit(
            0,
            i,
            grid(x * 28, y * 28, w, h, 28, () => ((v >> i) & 1 ? leaf : [sun, sky, rose, sky, rose, sun][i]), 1) +
              rect(x * 28, y * 28, w * 28, h * 28, 'transparent', 0, 'stroke="white" stroke-width="3"') +
              txt(x * 28 + w * 14, y * 28 + h * 14 + 7, w + '×' + h, 20, ink),
            '第 ' + (i + 1) + ' 面',
          ),
        )
        .join(''),
    ) + endNote('每小格 1 平方厘米　选中 ' + bits(v) + ' 个面', mint, 21)
  );
}
lesson(
  'G08',
  '用面覆盖外壳、用单位立方体装满内部，区分表面积和体积。',
  task(
    '找相对的面',
    '这是 3×2×4 厘米长方体的展开图。点出面积为 6 平方厘米的两个面。',
    ([v]) => net(v),
    [T('点图选择，再点取消', 33, 0, true)],
    '寻找长 3 厘米、宽 2 厘米的两个面。',
    '上、下底各有 3×2＝6 个单位方格，它们是相对的面。',
  ),
  task(
    '包好外盒',
    '长方体有三对面。涂满这六个面，算出表面积。',
    ([v]) => net(v),
    [T('点六个面，全部涂绿', 63, 0, true), O('表面积', ['24 平方厘米', '26 平方厘米', '52 平方厘米'], 2)],
    '6、8、12 平方厘米的面各有两个。',
    '(3×2＋2×4＋3×4)×2＝52 平方厘米。表面积要把六个面都算上。',
  ),
  task(
    '逐层装箱',
    '每块积木 1 立方厘米。底面 3×2 厘米，装到高 4 厘米。',
    ([v]) => cubeStack(v),
    [K('已装层数', 1, 4, 4, 1), O('体积', ['24 立方厘米', '52 立方厘米', '6 立方厘米'], 0)],
    '每层有 6 块。注意题目问的是占多大空间。',
    '每层 3×2＝6 块，共 4 层。体积是 3×2×4＝24 立方厘米。',
  ),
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
  '认识圆柱的侧面，比较同底同高圆锥和圆柱的体积。',
  task(
    '展开侧面',
    '沿高剪开圆柱的侧面。展开后，长方形的长对应什么？',
    ([v]) =>
      g(
        140,
        93,
        rect(-42, 0, 84, 139, leaf) +
          el(0, 139, 42, 14, leaf) +
          el(0, 0, 42, 14, '#a9eed5', 'stroke="#197e69" stroke-width="3"') +
          (v === 0
            ? el(0, 0, 42, 14, 'none', 'stroke="#ee6337" stroke-width="6"')
            : v === 1
              ? line(-42, 0, 42, 0, coral, 5)
              : ''),
      ) +
      plank(308, 93, 264, 139, '#a9eed5', 0) +
      line(308, 93, 572, 93, coral, 5) +
      txt(440, 75, '长', 23) +
      txt(608, 168, '高', 23) +
      endNote('侧面积 ＝ 长 × 高'),
    [O('长方形的长', ['底面周长', '底面直径'], 0)],
    '把一圈边缘拉直，会得到多长的一条线？',
    '侧面绕底一圈。展开后的长等于底面周长，侧面积等于底面周长乘高。',
  ),
  task(
    '倒满圆柱',
    '每次倒入一满杯同底同高的圆锥形杯中的水。倒到圆柱刚好装满。',
    ([v]) => tank(v),
    [K('倒入次数', 0, 3, 3, 0, ' 次')],
    '观察水面每次升高几格。每次都把圆锥装满。',
    '同底同高时，圆锥体积等于圆柱体积的三分之一。',
  ),
  task(
    '换一个杯子',
    '同底同高的圆柱容积为 90 毫升。一杯圆锥形杯的水有多少毫升？',
    ([v]) => tank(1) + badge(639, 100, '90 mL', blue, 19),
    [K('一杯水', 10, 90, 30, 10, ' 毫升', 10)],
    '把 90 毫升平均分成三份。',
    '90÷3＝30 毫升。底面积或高度变化时，不能直接套用这两个容积的关系。',
  ),
);
function treasure(x, y, hint, ox = 0, oy = 0) {
  const target = 10 * y + x;
  return task(
    '坐标寻宝',
    hint,
    ([v]) => {
      const a = v % 10,
        b = Math.floor(v / 10);
      return (
        g(
          207,
          263,
          rep(7, (i) => line(i * 50, 0, i * 50, -216, '#8db6ba', 2) + txt(i * 50, 28, i, 19)) +
            rep(5, (i) => line(0, -i * 50, 320, -i * 50, '#8db6ba', 2) + (i ? txt(-23, -i * 50 + 6, i, 19) : '')) +
            (ox ? dot(ox * 50, -oy * 50, 10, rose) + txt(ox * 50, -oy * 50 - 18, '起点', 19, coral) : '') +
            (v ? path(`M${a * 50} 0V${-b * 50}H0`, 'none', mint, 4, dash) : '') +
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
        txt(567, 264, '列 →', 21) +
        txt(143, 61, '行 ↑', 21) +
        badge(95, 161, v ? '(' + a + ', ' + b + ')' : '(?, ?)', mint)
      );
    },
    [T('点交叉点，先找列，再找行', target, 0)],
    '先沿下边找到第 ' + x + ' 列，再往上找到第 ' + y + ' 行。',
    '数对中的第一个数是列，第二个数是行。宝藏在 (' + x + ', ' + y + ')。',
  );
}
lesson(
  'G10',
  '在格点图上先找列再找行，用数对描述移动。',
  treasure(3, 2, '找到宝藏 (3, 2)。'),
  treasure(2, 3, '两个数交换位置了。这次去 (2, 3)。'),
  treasure(5, 3, '从 (2, 2) 出发，向右走 3 格，再向上走 1 格。', 2, 2),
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
            grid(-114, -224, 8, 8, 28, (x, y) => (x < cols && y >= 8 - rows ? (j ? leaf : sky) : '#fff'), 1) +
              txt(0, 49, cols + ' × ' + rows, 24),
          ),
        )
        .join('') + path('M336 126H384M369 115 384 126 369 137', 'none', ink, 4),
    [K('横边', 1, 8, w * factor, w), K('竖边', 1, 8, h * factor, h)],
    '看每一条边各自变成了原来的几倍。横边和竖边要乘同一个数。',
    '对应边都按相同的比变化，得到 ' + w * factor + '×' + h * factor + '，形状保持不变。',
  );
}
lesson(
  'G11',
  '用方格检验对应边有没有按相同的倍数变化。',
  scaleTask(2, 3, 2),
  scaleTask(2, 1, 3),
  scaleTask(8, 6, 0.5),
);
