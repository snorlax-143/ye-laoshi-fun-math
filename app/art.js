'use strict';
const headset =
  '<path d="M3 15v-3a9 9 0 0 1 18 0v3"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>';
const note =
  '<path d="M8 17V6l12-3v11"/><ellipse cx="5" cy="18" rx="3" ry="2.4"/><ellipse cx="17" cy="15" rx="3" ry="2.4"/>';
const icons = {
  headphones: headset,
  headphonesOff: headset + '<path d="M3 3l18 18" stroke="white" stroke-width="5"/><path d="M3 3l18 18"/>',
  note,
  noteOff: note + '<path d="M3 3l18 18" stroke="white" stroke-width="5"/><path d="M3 3l18 18"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
  pause: '<path d="M8 5V19M16 5V19" stroke-width="4"/>',
  flower:
    '<path d="M9 7a3 3 0 0 1 6 0 3 3 0 0 1 3 5 3 3 0 0 1-3 5 3 3 0 0 1-6 0 3 3 0 0 1-3-5 3 3 0 0 1 3-5Z"/><circle cx="12" cy="12" r="2"/>',
  miss: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  flag: '<path d="M5 22V4q3-3 7-1t8 0v11q-3 2-8 0t-7 1"/>',
  tap: '<path d="M8 12V6a2 2 0 0 1 4 0v6-3l7 2q2 1 1 5l-2 6h-8l-6-7q-1-2 1-3l3 2M4 8a6 6 0 1 1 12-1"/>',
  replay: '<path d="M4 9a9 9 0 1 1 1 8M4 4v5h5"/><path d="m11 9 5 3-5 3z" fill="currentColor"/>',
  next: '<path d="m5 5 7 7-7 7m8-14 7 7-7 7"/>',
  award: '<path d="M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 6 7m10-7h4q0 7-6 7M12 15v5m-5 1h10"/>',
  pencil: '<path d="M4 15 16 3q2-2 5 2L9 18l-6 2zM14 5l5 5M4 15l5 3"/>',
  square: '<rect x="4" y="4" width="16" height="16" rx=".8"/>',
  rectangle: '<rect x="2" y="6" width="20" height="12" rx=".8"/>',
  triangle: '<path d="M12 3 2 20h20Z"/>',
  circle: '<circle cx="12" cy="12" r="9"/>',
  rotate: '<path d="M19 11a7 7 0 1 0-2 6m2-12v6h-6"/>',
  mirror: '<path d="M12 2v20M8 6 2 18h6zM16 6l6 12h-6z"/>',
  bar: '<path d="M2 21h20M5 17v-6h2v6m4 0V4h2v13m4 0V8h2v9"/>',
  line: '<path d="M2 3v18h20M5 15l5-7 5 4 6-9"/>',
  pie: '<path d="M10 3a9 9 0 1 0 11 11H10ZM14 2v8h8q-1-7-8-8Z"/>',
  play: '<path d="M6 5Q6 2 9 4L20 11Q22 12 20 14L9 21Q6 22 6 19Z" fill="currentColor" stroke="none"/>',
  game: '<path d="M7 5.5h10c3 0 4 3 5 10 .5 4-2 5-4.3 3l-2.2-2.3h-7L6.3 18.5c-2.3 2-4.8 1-4.3-3 1-7 2-10 5-10Z"/><path d="M6 11h4m-2-2v4m7-1h.1M18 10h.1"/>',
  map: '<path d="m2.5 5 6-2 7 2.5 6-2v15l-6 2-7-2.5-6 2zM8.5 3v15m7-12.5v15"/>',
  heart: '<path d="M12 21S2 15 2 8.4C2 3 9 1.6 12 6c3-4.4 10-3 10 2.4C22 15 12 21 12 21Z"/>',
  star: '<path d="M10.5 3Q12 .5 13.5 3l2.3 4.6 5.1.8q2.7.4.8 2.4l-3.8 3.8.9 5.1q.4 2.7-2 1.4L12 18.6l-4.8 2.5q-2.4 1.3-2-1.4l.9-5.1-3.8-3.8Q.4 8.8 3.1 8.4l5.1-.8Z"/>',
  sound: '<path d="M4 9h3l5-5v16l-5-5H3V9h1M16 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute: '<path d="M4 9h3l5-5v16l-5-5H3V9h1m12 1 5 5m0-5-5 5"/>',
  full: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  exit: '<path d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  go: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  back: '<path d="M21 12H4m7-7-7 7 7 7"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  reset: '<path d="M3.5 11a8.5 8.5 0 1 1 2 6M3.5 4v7H10"/>',
  undo: '<path d="M9 4 3 10l6 6M3 10h11a7 7 0 0 1 7 7v2"/>',
  chat: '<path d="M7 18H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-7l-6 4z"/><path d="M7 11h.1m4.9 0h.1m4.9 0h.1"/>',
  hint: '<path d="M9 17c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9Zm1 4h4"/>',
  tick: '<path d="m4 12 5 5L20 6"/>',
  book: '<path d="M12 6Q8 3 2 4v14q6-1 10 2 4-3 10-2V4q-6-1-10 2v14"/>',
  filter: '<path d="M3 7h3m4 0h11M3 17h11m4 0h3"/><circle cx="8" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  minus: '<path d="M5 12h14"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="m17 7-3 7-7 3 3-7Z"/>',
};
function icon(name, size = 20, fill = 'none') {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">${icons[name]}</svg>`;
}
const logo = `<svg width="46" height="48" viewBox="0 0 48 50" aria-hidden="true">
<path fill="#11976d" d="M23 21C11 22 9 14 10 5c11 1 15 6 13 16"/>
<path fill="#80c638" d="M24 18C23 7 30 2 42 2c0 11-6 17-18 16"/>
<path fill="#087b69" d="M2 19l20 7 22-7 3 20q-12 0-23 8Q13 39 1 39Z"/>
<path fill="#18bb88" d="M3 15q12 0 21 9v20Q12 35 3 36Z"/><path fill="#47d5a3" d="M45 15Q33 15 24 24v20q12-9 21-8Z"/>
<path stroke="#fff" stroke-width="3" stroke-linecap="round" d="m9 25 9 4m-4.5-6v9m16-4 9-4m-9 10 9-4"/></svg>`;
const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const g = (x, y, child, more = '') => `<g transform="translate(${x} ${y}) ${more}">${child}</g>`;
const el = (x, y, rx, ry, c, attrs = '') =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${attrs}/>`;
const dot = (x, y, r, c, attrs = '') => el(x, y, r, r, c, attrs);
const rect = (x, y, w, h, c, r = 0, attrs = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${attrs}/>`;
const path = (d, c, stroke = 'none', w = 1, attrs = '') =>
  `<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${attrs}/>`;
const line = (x, y, u, v, c, w = 2, attrs = '') => path(`M${x} ${y}L${u} ${v}`, 'none', c, w, attrs);
const txt = (x, y, str, size = 26, c = '#173953', weight = 800, attrs = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="middle" font-weight="${weight}" ${attrs}>${str}</text>`;
function grad(id, colors, x = 0, y = 1) {
  return `<linearGradient x2="${x}" y2="${y}" id="${id}">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
}
const gleam = (x, y, r, c = 'white') =>
  g(x, y, path('M0 -10 Q1 -1 8 0 Q1 1 0 10Q-1 1-8 0Q-1-1 0-10', c), 'scale(' + r / 10 + ')');
function star(x, y, r) {
  return g(
    x,
    y,
    `<g stroke-linejoin="round" stroke-width="2"><path d="M0-10 3-4 10-3 5 2 6 9 0 6-6 9-5 2-10-3-3-4Z" fill="#ee9320" stroke="#ee9320" transform="translate(0 1.7)"/><path d="M0-10 3-4 10-3 5 2 6 9 0 6-6 9-5 2-10-3-3-4Z" fill="#ffda42" stroke="#ffda42"/><path d="M-6 -3 -2 -4 0 -8" stroke="#fff9ac" fill="none" stroke-linecap="round"/></g>`,
    'scale(' + r / 10 + ')',
  );
}
function cloud(x, y, s, c = '#fff') {
  return g(
    x,
    y,
    path('M-81 0Q-83-20-60-20C-58-42-36-48-22-41C-6-93 58-70 51-28Q78-33 78-12Q100-11 101 0Z', c),
    'scale(' + s + ')',
  );
}
function pine(x, y, s, c = '#169a79') {
  return g(
    x,
    y,
    rect(-2, 0, 4, 11, '#936545') +
      path('M0-42Q-1-44-2-41L-10-19H-6L-15-3Q-16 0-13 0H13Q16 0 15-3L6-19H10Z', c) +
      path('M0-42 10-19H6L15-2H0Z', '#123b5f29'),
    'scale(' + s + ')',
  );
}
function rabbit() {
  return `<g>
  <path d="M-29-30C-68-105-22-114-11-42M-4-40C5-120 47-90 13-29" fill="#fff9e5" stroke="#bd7448" stroke-width="2"/>
  <path d="M-26-39Q-47-92-33-80Q-22-69-18-38M2-38Q10-85 21-77Q29-70 11-36" fill="#ffb39c"/>
  <ellipse cy="-8" rx="47" ry="41" fill="#914329"/>
  <path d="M-45-7C-48-48-7-61 23-43Q46-32 42-7" fill="#c26835"/>
  <path d="M-12-48Q10-47 15-36H-20Z" fill="#ed9551"/>
  <ellipse cy="7" rx="43" ry="33" fill="#ffdaac"/>
  <path d="M-43 6Q-44-5-36-17Q-20-24 0-19Q29-26 37-10C64 41-42 55-43 6" fill="#fffbea"/>
  <ellipse cx="-33" cy="11" rx="8" ry="5" fill="#ffb6a0"/><ellipse cx="17" cy="11" rx="9" ry="5" fill="#ffb6a0"/>
  ${[-26, 11].map((x) => el(x, 2, 4.3, 6.7, '#462f31') + dot(x - 1, 0, 1.5, 'white')).join('')}
  <path d="M-17 5Q-12 2-7 5Q-12 12-17 5" fill="#884532"/>
  <path d="M-12 9Q-9 14-5 10M-12 9Q-16 14-19 10" fill="none" stroke="#82442a" stroke-width="1.9" stroke-linecap="round"/>
  <path d="M-48-18Q-27-33-8-25Q25-30 46-11" stroke="#663528" stroke-width="10" fill="none"/>
  ${[-28, 10].map((x) => dot(x, -23, 18, '#6a3024') + dot(x, -24, 15.5, '#ffbd50') + dot(x, -24, 12, '#193c56') + dot(x, -22, 10, '#317895') + path(`M${x - 8}-22l9-9m-6 14 11-11`, 'none', '#baf5f5', 3)).join('')}
  <rect x="32" y="-14" width="15" height="32" rx="7" fill="#8c432b"/><circle cx="40" cy="-3" r="4" fill="#fab051"/>
  </g>`;
}
function aviator() {
  return `<g class="float"><g transform="rotate(-6)">
  <path d="M12-9Q68-54 88-34T162-59L144-30 163-18C92 22 88-30 37 5" fill="#e64332" class="scarf"/>
  <path d="M-120 11Q-220-31-163-41L-64 10" fill="#e99010"/>
  <path d="M80 40 129-38Q137-47 158-43Q166-40 160-15L141 46Z" fill="#ef4c26"/>
  <path d="M120-22 160-26 157-12 112-6Z" fill="#fff3ce"/>
  <path d="M-105 3Q-90-7-62-7L47 3Q110 23 147 20Q158 31 143 40L-63 80Q-121 77-124 24Z" fill="#994322"/>
  ${g(-10, -39, rabbit(), 'rotate(5)')}
  <path d="M-46-13Q-7-3 25-17L23 10-52 4Z" fill="#ed4329"/>
  <path d="M-85 3Q-101-61-54-44L-48 18Z" fill="#a2ebff" stroke="#fffef2" stroke-width="4"/><path d="M-80-23Q-75-37-67-37" fill="none" stroke="white" stroke-width="5" stroke-linecap="round"/>
  <path d="M-64 73l-10 24M-35 68l-35 28M94 47l8 14" stroke="#6a493e" stroke-width="7" fill="none"/>
  ${dot(102, 64, 9, '#283b50') + dot(102, 64, 4, '#fa9740') + dot(-72, 95, 18, '#233047') + dot(-74, 92, 15, '#344659') + dot(-74, 92, 9, '#fa9e30') + dot(-75, 91, 5, '#fff0bb')}
  <path d="M-119 1Q-98-14-73-5L-54-2Q-6 17 41 3Q107 23 150 18Q171 21 152 37Q-118 135-124 43Z" fill="url(#bodyplane)"/>
  <path d="M-105 9Q-66 16-31 17" stroke="#fff391" fill="none" stroke-width="5" stroke-linecap="round"/>
  <path d="M-109 44Q-28 65 155 23L152 32Q-33 94-105 57Z" fill="#fff9dd"/>
  <path d="M-116 0Q-98-15-91-6Q-77 35-91 71Q-110 69-124 51Z" fill="url(#nose)"/>
  ${rep(3, (i) => el(-75 + i * 15, 35, 4, 8, '#953b26'))}
  <path d="M-42 43Q-36 35 46 26L124 62Q131 73 109 77L57 80Q35 80-42 43Z" fill="#b3401b"/>
  <path d="M-42 40Q-36 32 46 23L124 58Q131 69 109 72L57 75Q35 75-42 40Z" fill="url(#wing)"/>
  <path d="M13 60L84 40 101 48 30 68Z" fill="#fff5d2"/>
  <path d="M109 24L170 11Q183 14 184 20L148 32Z" fill="#f66326"/>
  ${star(76, 21, 11)}
  <ellipse cx="3" cy="7" rx="15" ry="10" fill="#ffd7ab"/><ellipse cx="3" cy="4" rx="15" ry="10" fill="#fff9e7"/>
  <g transform="translate(-136 27) rotate(-9)"><ellipse rx="17" ry="76" fill="#fff" opacity=".27"/><g class="prop">
  <path d="M-2 0C-18-95 16-90 3 0C16 100-16 96-2 0" fill="#fff9da"/></g>
  <path d="M9-16C-24-21-28 18 9 16Q17 0 9-16" fill="url(#nose)"/><ellipse cx="-11" cy="-5" rx="6" ry="4" fill="#ffb58a"/></g>
  </g></g>`;
}
function island(x, y, s, tower) {
  return g(
    x,
    y,
    el(0, 6, 165, 8, '#228ca4') +
      path('M-154 2Q-100-12-66-37Q-5-71 52-44L144 4Z', '#947756') +
      path('M-141-6Q-95-26-85-39Q-40-66 15-58Q81-60 134-10L81-21 33-14-59-12Z', '#6fc344') +
      rep(10, (i) =>
        pine(
          -104 + i * 22,
          -8 - 35 * Math.sin(i * 0.35),
          0.5 + (0.75 * ((i * 7) % 11)) / 11,
          i % 2 ? '#1b9473' : '#42b867',
        ),
      ) +
      (tower
        ? `<g transform="translate(37 -43)">
    <path d="M-21 0-13-89H12L23 0Z" fill="#fff9db"/>
    <path d="M-19-18-16-40H18L20-18M-15-61-13-80H14L16-61" fill="#f45f38"/>
    <path d="M0 0V-89H12L23 0Z" fill="#693f5626"/>
    <path d="M-20-85H20M-15-103H15" stroke="#234963" stroke-width="6"/>
    <rect x="-11" y="-104" width="22" height="17" fill="#ffe05b" stroke="#315769" stroke-width="3"/>
    <path d="M-18-106 0-122 18-106Z" fill="#ed512f"/><path d="M0-122v-21" stroke="#27465c" stroke-width="2"/><path d="M0-143l25 5-25 6Z" fill="#fa6536"/>
    <rect x="-9" y="-32" width="6" height="10" rx="3" fill="#1b4667"/></g>`
        : '') +
      path('M-161 2Q-107-40-41-20Q47-53 148 2Z', '#92d443') +
      path('M-135 1Q-61-16 0-9L119 3Z', '#ffde80'),
    'scale(' + s + ')',
  );
}
function sunlight() {
  return `<defs>${grad('sky', ['#56c5f3', '#91e5fc', '#fffbde']) + grad('sea', ['#67dada', '#21b9c3']) + grad('bodyplane', ['#fff376', '#ffbe16', '#ff8521', '#e95422']) + grad('nose', ['#ff9456', '#ff5936', '#bf2c27']) + grad('wing', ['#ffbb3c', '#ff7424', '#f84621'], 0.2, 1)}
   <radialGradient id="haze"><stop stop-color="#fffedc" stop-opacity=".94"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
}
function heroArt() {
  const birds = [0, 1, 2]
    .map((i) =>
      g(
        972 + i * 42,
        81 - (i % 2) * 24,
        path('M-12-4Q-3-6 0 1Q5-6 13-4', 'none', '#277699', 2.5),
        'rotate(-8) scale(' + (1 - i * 0.15) + ')',
      ),
    )
    .join('');
  return `<svg class="skyart" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  ${sunlight()}
  ${rect(0, 0, 1200, 300, 'url(#sky)') + el(208, 142, 489, 318, 'url(#haze)') + dot(1090, 48, 148, 'url(#haze)') + dot(1090, 48, 40, '#fff6b3')}
  <g class="drift">${cloud(-1, 86, 1.04) + cloud(430, 90, 0.65, '#ffffff86') + cloud(586, 176, 1.13) + cloud(927, 172, 0.65, '#fff9ec') + cloud(1159, 132, 1.44)}</g>
  ${cloud(20, 249, 1.9) + cloud(364, 226, 0.85) + cloud(865, 229, 1.15) + cloud(1015, 208, 0.65)}
  <path d="M0 228Q129 135 215 218Q287 178 340 214Q393 125 445 178Q493 205 554 120Q575 93 601 137L688 222Q730 145 787 212Q851 169 913 220Q976 152 1034 178L1200 148V245H0" fill="#72c8ce"/>
  <path d="M0 193Q77 135 161 217Q265 191 318 235Q433 146 492 204Q545 163 590 207Q640 133 735 230Q807 191 901 223Q970 154 1134 196L1200 201V255H0" fill="#4cb4b6"/>
  ${rect(0, 228, 1200, 75, 'url(#sea)') + rep(38, (i) => rect((i * 157) % 1196, 231 + ((i * 47) % 69), 11 + ((i * 29) % 48), 2, '#fff7', 1))}
  ${island(507, 246, 0.43, false) + island(1090, 257, 0.98, true) + birds}
  <path d="M385 170C570 30 604 203 523 197C443 192 496 20 668 68M928 165Q1088 203 1230 34" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-dasharray="8 11"/>
  ${g(771, 153, aviator(), 'scale(1.04)')}
  ${
    g(467, 93, txt(0, 0, '3', 67, '#559ad1', 1000) + txt(-2, -4, '3', 67, 'white', 1000), 'rotate(-15)') +
    g(939, 78, txt(0, 0, '+', 65, '#c6631b', 900) + txt(-1, -4, '+', 65, '#ffdb46', 900), 'rotate(13)') +
    g(966, 257, txt(0, 0, '÷', 54, '#187e99', 900) + txt(-2, -3, '÷', 54, 'white', 900), 'rotate(-14)') +
    star(582, 72, 17) +
    star(1021, 134, 13) +
    gleam(871, 31, 10) +
    gleam(536, 119, 12) +
    gleam(971, 183, 11) +
    gleam(628, 222, 12)
  }
  ${cloud(580, 332, 0.92) + cloud(445, 342, 1.17) + cloud(181, 352, 1.4) + cloud(1094, 340, 0.87)}
  ${[false, true]
    .map((f) =>
      g(
        f ? 1200 : 0,
        301,
        path('M0-110Q36-115 48-57Q88-68 91-33Q156-41 183 0H0Z', '#2caa72') +
          path('M0-70Q39-85 56-31Q122-45 145 0H0Z', '#86d342') +
          rep(12, (i) =>
            g(
              i * 11,
              -12 - (12 - i) * 2.6,
              el(0, 0, 8, 23, i % 2 ? '#1f9564' : '#5cbd3d'),
              'rotate(' + (12 + ((i * 19) % 56)) + ')',
            ),
          ) +
          rep(4, (i) =>
            g(
              20 + i * 32,
              -51 + i * 14,
              rep(5, (j) => g(0, 0, dot(0, 6, 4.3, '#fffdd7'), 'rotate(' + 72 * j + ')')) +
                dot(0, 0, 4, '#fbb323'),
            ),
          ),
        f ? 'scale(-1 1)' : '',
      ),
    )
    .join('')}
  </svg>`;
}
