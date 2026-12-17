/* 画布使用 720 × 332 的统一坐标。每个任务保留可还原的起始状态。 */
const lessons = {};
// 每组数据生成一套前后呼应的小题，再按关卡分组。
function lesson(id, goal, examples, make) {
  const sets = examples.map(make);
  if (sets.length !== 4 || sets.some((set) => set.length !== sets[0].length)) throw new Error('题组不完整 ' + id);
  const worked = make(exampleInputs[id], sets.length);
  if (worked.length !== sets[0].length) throw new Error('例题不完整 ' + id);
  lessons[id] = { goal, worked, rounds: sets[0].map((_, i) => sets.map((set) => set[i])) };
}
function gcd(a, b) {
  return b ? gcd(b, a % b) : a;
}
const lcm = (a, b) => (a * b) / gcd(a, b);
function fraction(n, d) {
  const g = gcd(n, d);
  return d === g ? String(n / g) : n / g + '/' + d / g;
}
function picks(label, correct, others, index) {
  const items = [...new Set(others.filter((x) => x !== correct))];
  const at = index % (items.length + 1);
  items.splice(at, 0, correct);
  return O(label, items, at);
}
function task(name, prompt, draw, controls, hint, why, extra = {}) {
  return { name, prompt, draw, controls, hint, why, ...extra };
}
function initial(t) {
  return t.controls.map((c) => structuredClone(c.start));
}
const K = (label, min, max, goal, start = min, unit = '', step = 1) => ({
  type: 'step',
  label,
  min,
  max,
  goal,
  start,
  unit,
  step,
});
const O = (label, items, goal, start = -1) => ({ type: 'pick', label, items, goal, start });
const M = (label, items, goal) => ({ type: 'multi', label, items, goal, start: 0 });
const T = (label, goal, start = -1, toggle = false) => ({ type: 'touch', label, goal, start, toggle });
const action = (label, items, goal, start, change) => ({ type: 'action', label, items, goal, start, change });
const sum = (arr) => arr.reduce((a, b) => a + b, 0);
const bits = (v) => v.toString(2).split('1').length - 1;
const fmt = (n) => +n.toFixed(4);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const dash = 'stroke-dasharray="6 6"';
// 提示画在教具上，描边加白底以便在不同底色上辨认。提示层不会接管触摸或键盘焦点。
function traceGuide(d, color = '#b95307') {
  return path(d, 'none', '#fffffff2', 9) + path(d, 'none', color, 4.5, 'class="guideStroke" pathLength="1"');
}
function guideMark(t, v, i, kind) {
  const mark = t.mark?.(v, i, kind);
  return mark ? `<g class="guideMark" aria-hidden="true" pointer-events="none">${mark}</g>` : '';
}
const pale = '#dcebe9',
  sun = '#ffb32c',
  leaf = '#21b88c',
  sky = '#4f93ee',
  rose = '#fa7552';
function hit(control, value, child, label, key = '') {
  return `<g role="button" tabindex="0" class="hit" aria-label="${label ?? value}" data-touch="${control}" data-value="${value}"${key ? ` data-key="${key}"` : ''}>${child}</g>`;
}
// 只让新出现的物件入场，留在原位的物件不随每次点击反复跳动。
function arrival(key, child, delay = 0) {
  return `<g data-arrive="${key}" data-delay="${delay}">${child}</g>`;
}
function plusSpot(x, y, r) {
  return g(
    x,
    y,
    dot(0, 0, r, '#d1f6ec', 'stroke="#49b298" stroke-width="2" ' + dash) +
      path('M-10 0H10M0-10V10', 'none', '#07896f', 4),
  );
}
function movable(key, x, y, child) {
  return `<g data-move="${key}" transform="translate(${x} ${y})">${child}</g>`;
}
function turn(key, angle, child) {
  return `<g data-angle="${angle}" data-turn="${key}" transform="rotate(${angle})">${child}</g>`;
}
function rise(child, i = 0) {
  return `<g class="rise" style="animation-delay:${Math.min(420, i * 40)}ms">${child}</g>`;
}
function badge(x, y, str, color = ink, size = 23, w = 0) {
  const width =
    w || Math.max(50, [...String(str)].reduce((n, ch) => n + (ch.charCodeAt(0) > 255 ? 1 : 0.64), 0) * size + 28);
  return rect(x - width / 2, y - size - 6, width, size + 18, '#ffffffed', 12) + txt(x, y, str, size, color);
}
function plank(x, y, w, h, c, r = 9) {
  return (
    rect(x, y + 4, w, h, '#14365022', r) +
    rect(x, y, w, h, c, r) +
    rect(x + 3, y + 2, w - 6, Math.min(5, h * 0.14), '#ffffff60', 2)
  );
}
function endNote(str, c = ink, size = 26) {
  return txt(360, 308, str, size, c);
}
function topNote(str, c = ink, size = 25) {
  return txt(360, 40, str, size, c);
}
function dots(n, cols, x, y, dx, dy, fn) {
  return rep(n, (i) => fn(x + (i % cols) * dx, y + Math.floor(i / cols) * dy, i));
}
function grid(x, y, cols, rows, s, fill = () => pale, gutter = 2) {
  return dots(cols * rows, cols, x, y, s, s, (u, v, i) =>
    rect(u, v, s - gutter, s - gutter, fill(i % cols, Math.floor(i / cols), i), Math.min(s * 0.14, 4)),
  );
}
function strip(y, n, num, c = leaf, label = '', x = 118, w = 560, h = 49, offset = 0) {
  return (
    (label ? txt(x - 62, y + h / 2 + 8, label, 22) : '') +
    rect(x, y, w, h, '#edf4f3', 7, 'stroke="#9abfbe" stroke-width="2"') +
    (num > 0 ? rect(x + (w * offset) / n, y, (w * num) / n, h, c, 5) : '') +
    rep(
      n - 1,
      (i) =>
        line(x + ((i + 1) * w) / n, y + 1, x + ((i + 1) * w) / n, y + h - 1, '#fff', 3) +
        line(x + ((i + 1) * w) / n, y + 2, x + ((i + 1) * w) / n, y + h - 2, '#29577866', 1.2),
    )
  );
}
function ticks(min, max, step, x, y, w, format = (n) => n, each = 1, ctrl = null) {
  const len = Math.round((max - min) / step);
  return (
    line(x, y, x + w, y, ink, 3) +
    rep(len + 1, (i) => {
      const u = x + (w * i) / len,
        v = fmt(min + i * step),
        major = i % each === 0;
      let item =
        line(u, y - (major ? 10 : 5), u, y + (major ? 10 : 5), ink, major ? 3 : 1.5) +
        (major ? txt(u, y + 38, format(v), 20) : '');
      if (ctrl !== null)
        item = hit(
          ctrl,
          v,
          item + rect(u - Math.min(w / len, 48) / 2, y - 25, Math.min(w / len, 48), 70, 'transparent'),
          v,
        );
      return item;
    })
  );
}
function pointer(key, x, y, v, c = mint) {
  return movable(key, x, y, path('M0-3-11-19H11Z', c) + badge(0, -29, v, c, 22));
}
function choiceCards(list, v, y = 152, w = 186, h = 160, ctrl = 0, multi = false) {
  return list
    .map((obj, i) => {
      const x = 360 + (i - (list.length - 1) * 0.5) * (w + 20),
        on = multi ? (v >> i) & 1 : v === i;
      const [name, art] = obj;
      return hit(
        ctrl,
        i,
        g(
          x,
          y,
          rect(-w / 2, -h / 2 + 5, w, h, on ? '#228e79' : '#cddedc', 17) +
            rect(
              -w / 2,
              -h / 2,
              w,
              h,
              on ? '#deffeb' : '#fff',
              17,
              'stroke="' + (on ? mint : '#d7e6e6') + '" stroke-width="3"',
            ) +
            g(0, -15, art) +
            txt(0, h / 2 - 15, name, 21, on ? mint : ink) +
            (on ? dot(w / 2 - 7, -h / 2 + 5, 14, leaf) + txt(w / 2 - 7, -h / 2 + 12, '✓', 19, 'white') : ''),
        ),
        name,
      );
    })
    .join('');
}
function bars(values, labels, max, tick = 1, options = {}) {
  const { x = 97, w = 556, y = 244, h = 185, colors = [leaf, sky, sun, rose], hide = false } = options;
  return (
    rep(Math.floor(max / tick) + 1, (i) => {
      const v = y - (i * tick * h) / max;
      return line(x - 10, v, x + w, v, '#b9d9da', 1.5, i ? dash : '') + txt(x - 38, v + 7, i * tick, 18);
    }) +
    values
      .map((v, i) => {
        const u = x + ((i + 0.5) * w) / values.length,
          bw = Math.min(72, (w / values.length) * 0.62);
        return (
          rect(u - bw / 2, y - (v * h) / max, bw, (v * h) / max, colors[i % colors.length], 6, 'class="grow"') +
          (hide ? '' : txt(u, y - (v * h) / max - 9, v, 21)) +
          txt(u, y + 28, labels[i], 19)
        );
      })
      .join('')
  );
}
function table(headers, rows, { x = 52, y = 42, w = 616, h = 52, focus = -1 } = {}) {
  const tw = w / headers.length;
  return [headers, ...rows]
    .map((row, i) =>
      row
        .map(
          (item, j) =>
            rect(
              x + j * tw,
              y + i * h,
              tw - 3,
              h - 3,
              i === 0 ? '#237e87' : i === focus ? '#ffebb9' : i % 2 ? '#fff' : '#dff2ef',
              7,
            ) + txt(x + (j + 0.5) * tw, y + i * h + h / 2 + 6, item, 21, i === 0 ? 'white' : ink),
        )
        .join(''),
    )
    .join('');
}
function flower(x, y, c = rose, r = 1) {
  return g(
    x,
    y,
    rep(5, (i) => g(0, 0, dot(0, 6, 5, c), 'rotate(' + 72 * i + ')')) + dot(0, 0, 5, '#ffce38'),
    'scale(' + r + ')',
  );
}
function globe(x, y, r, c) {
  return g(
    x,
    y,
    dot(0, 3, r, '#2b4c6830') + dot(0, 0, r, c) + el(-0.3 * r, -0.4 * r, 0.27 * r, 0.17 * r, '#fff9'),
  );
}
function coins(x, y, n, amount = 1, cols = 5, dx = 54) {
  return dots(n, cols, x, y, dx, 51, (u, v, i) =>
    rise(
      dot(u, v + 3, 22, '#cb7722') +
        dot(u, v, 22, amount === 1 ? '#ffcf47' : '#79cdee') +
        dot(u, v, 17, amount === 1 ? '#ffed99' : '#bdedff') +
        txt(u, v + 7, amount, 19),
      i,
    ),
  );
}
function prism(x, y, w, h, d, c = sky) {
  const dx = d * 0.66,
    dy = -d * 0.45;
  const top = `M0 0l${dx} ${dy}h${w}L${w} 0Z`;
  const right = `M${w} 0l${dx} ${dy}v${h}L${w} ${h}Z`;
  return g(
    x,
    y,
    rect(0, 0, w, h, c, 0, 'stroke="white"') +
      path(top, c) +
      path(top, '#ffffff50', 'white', 1) +
      path(right, c) +
      path(right, '#18365438', 'white', 1),
  );
}
function arrayBoard(n, cols, { x = 360, y = 154, size = 38, c = 0, show = 0 } = {}) {
  const rows = Math.ceil(n / cols);
  size = Math.min(size, 570 / cols, 192 / rows);
  const l = x - (size * (cols - 1)) / 2,
    t = y - (size * (rows - 1)) / 2;
  return (
    rep(rows, (j) =>
      rect(l - size * 0.5, t + (j - 0.48) * size, size * cols, 0.93 * size, j % 2 ? '#d2ebe9' : '#fff', 10),
    ) +
    rep(n, (i) =>
      movable(
        'bead' + i,
        l + (i % cols) * size,
        t + Math.floor(i / cols) * size,
        berry(0, 0, size / 35, show && i >= show ? 3 : c),
      ),
    )
  );
}
function zone(i, x, y, w, h, read, mode = 'ew') {
  return {
    i,
    read,
    mode,
    shape: rect(
      x,
      y,
      w,
      h,
      'transparent',
      0,
      `data-drag="${i}" style="touch-action:none;cursor:${mode === 'grab' ? 'grab' : mode === 'tap' ? 'pointer' : mode + '-resize'}" aria-hidden="true"`,
    ),
  };
}
const band = (n, y, i = 0) => zone(i, 91, y - 9, 618, 67, (x) => Math.round(((x - 118) * n) / 560));

const paintRows = (x, y, cols, rows, w, h) => ({
  cue: '点格子，涂到这里',
  zones: [
    zone(
      0,
      x - 6,
      y - 9,
      w + 12,
      h + 18,
      (u, v) =>
        clamp(Math.floor(((u - x) * cols) / w) + 1, 1, cols) +
        cols * clamp(Math.floor(((v - y) * rows) / h), 0, rows - 1),
    ),
  ],
});
function clockDial(offset = 0) {
  return {
    cue: '在钟面上拨针',
    zones: [
      zone(
        0,
        132,
        20,
        274,
        274,
        (x, y, old) => {
          let min = ((Math.atan2(x - 269, 157 - y) * 30) / Math.PI + 120 - offset) % 60;
          if (min < 2.5 && old > 45) min = 60;
          return min;
        },
        'grab',
      ),
    ],
  };
}
const tenGrid = paintRows(337, 37, 10, 10, 260, 260);

const pict = (c, symbols) => ({ ...c, symbols });
const sameBand = (n, y) => ({ cue: '点纸带，选到这里', zones: [band(n, y)] });
const sample = (items, offset) => items.slice(offset).concat(items.slice(0, offset));
