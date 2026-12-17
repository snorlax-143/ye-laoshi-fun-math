/* 将游戏文本整理成 qinqin 的离线录音清单。 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const digits = '零一二三四五六七八九';
const eachDigit = (n) =>
  String(n)
    .split('')
    .map((d) => digits[d])
    .join('');
function integer(value) {
  const n = Number(value);
  if (n < 10) return digits[n];
  if (n >= 10000)
    return (
      integer(Math.floor(n / 10000)) +
      '万' +
      (n % 10000 ? (n % 10000 < 1000 ? '零' : '') + integer(n % 10000) : '')
    );
  let out = '';
  for (const [i, ch] of String(n).split('').reverse().entries()) {
    if (ch === '0') {
      if (out && !out.startsWith('零')) out = '零' + out;
    } else out = digits[ch] + ['', '十', '百', '千'][i] + out;
  }
  return out.replace(/^一十/, '十');
}

// 口语里把运算顺序说清楚。短句以数字开头时，先给出语境，避免把第一个数读得太轻。
function classroom(t) {
  if (t.startsWith('分针走二大格')) return t.replace('二大格', '两大格');
  if (t.startsWith('一盏数一次')) return t.replace('一盏数一次', '每盏灯只数一次');
  if (t.startsWith('每组都是'))
    return t.replaceAll('星', '星星').replaceAll('花', '花朵').replaceAll('球', '小球');
  if (t.includes('拃'))
    return t
      .replace(/^一拃(?=十)/, '已知一拃长')
      .replace('每个人的一拃可能不同', '每个人张开手量出的长度可能不同')
      .replaceAll('拃', '眨');
  if (t.startsWith('三乘以恩')) return '通用算式是，' + t;
  if (t.startsWith('一千加')) return '算一算，' + t.replace('等于', '，等于');
  if (t.startsWith('乙桌高')) return '看看乙桌，高度是' + t.slice(3);
  if (t.endsWith('哪几种摆法每一航都满？'))
    return '把这' + t.replace('，哪几种摆法每一航都满？', '排成几行。选出每一航都能排满的图。');
  if (t.startsWith('图中有') && t.includes('搭恩间'))
    return t.replace('图中有', '看图，这里有').replace('间。搭恩间需要几根', '间小屋。如果有恩间，要用几根边杆');
  if (/^搭.+间，需要几根/.test(t)) return '如果' + t.replace('间，需要几根', '间小屋，需要几根边杆');
  if (t.startsWith('对应边都按相同的比变化'))
    return t.replace(/得到(.+)乘以(.+)，形状/, '横边是$1格，竖边是$2格，形状');
  if (t.startsWith('一只有')) return '数字' + t;
  if (t.startsWith('一又')) return '带分数' + t;
  if (/^一点.千克，每包/.test(t)) return '一共有' + t;
  if (t.startsWith('一人一票')) return t.replace('一人一票', '每人一票');
  if (t.startsWith('比零摄氏度')) return '看温度，' + t;
  if (t.startsWith('乙预计')) return t.replace('乙预计', '方案乙，预计');
  if (t.startsWith('底面')) return t.replace(/^底面([一二三四五])乘以([二三])厘米。/, '底面长$1厘米，宽$2厘米。');
  if (/^二零二.年二月有/.test(t)) return t.replace('年二月', '年的二月，').replace('天，', '天。');
  if (/^[一二三四五六七八九]航，/.test(t)) return '原来有' + t;
  if (/^[三四二两]盘糖/.test(t)) return '有' + t.replace('二盘', '两盘').replace('添二个', '添两个');
  if (t.startsWith('一点') && t.endsWith('等于多少？')) return '算一算，' + t;
  if ((/^[一五](加|乘以|点|百)/.test(t) || t.includes('乘以，')) && t.includes('等于'))
    return '列式计算，' + t.replace('等于', '，等于');
  return t;
}

function speak(text) {
  const t = text
    .replace(/\s+/g, '')
    .replace(/^(\d+)四舍五入/, '把$1，四舍五入')
    .replace(/(\d+)千克，合(\d+)克/g, '$1公斤，也就是$2克')
    .replace(/(\d{4})年/g, (_, year) => eachDigit(year) + '年')
    .replace(
      /(\d+):(\d\d)(?::(\d\d))?/g,
      (_, h, m, s) => integer(h) + '时' + (+m ? integer(m) + '分' : '整') + (+s ? integer(s) + '秒' : ''),
    )
    .replace(/(\d+)\/(\d+)/g, (_, a, b) => b + '分之' + a)
    .replace(/(\d+(?:\.\d+)?)%/g, (_, n) => '百分之' + n)
    .replace(/\((\d+),(\d+)\)/g, '数对$1，$2')
    .replace(/(\d+)米×(\d+)米/g, '长$1米，宽$2米')
    .replace(/(\d+)×\(([^)]+)\)/g, '$1乘以，$2的和')
    .replace(/\(([^)]+)\)×/g, '$1的和，再乘以')
    .replace(/\(([^)]+)\)÷/g, '$1的和，再除以')
    .replace(/红∶蓝＝/g, '红色与蓝色的比是')
    .replace(/(\d+)∶(\d+)/g, '$1比$2')
    .replace(/零下(\d+)℃/g, '零下$1摄氏度')
    .replace(/零上(\d+)℃/g, '零上$1摄氏度')
    .replace(/(^|从|和|作|记作)(−|-|＋)(\d+)/g, (_, a, op, num) => a + (op === '＋' ? '正' : '负') + num)
    .replace(/℃/g, '摄氏度')
    .replace(/°/g, '度')
    .replace(/πr²/g, '圆周率乘以半径的平方')
    .replace(/πr/g, '，也就是圆周率乘以半径')
    .replace(/π/g, '圆周率')
    .replace(/r/g, '')
    .replace(/3n/g, '三乘以恩')
    .replace(/n/g, '恩')
    .replace(/−|-/g, '减')
    .replace(/＋/g, '加')
    .replace(/×/g, '乘以')
    .replace(/÷/g, '除以')
    .replace(/＞/g, '大于')
    .replace(/＝？/g, '等于多少？')
    .replace(/＝/g, '等于')
    .replace(/(\d+)\.(\d+)/g, (_, a, b) => integer(a) + '点' + eachDigit(b))
    .replace(/\d+/g, integer)
    .replace(/“|”/g, '')
    .replace(/([，。])\1/g, '$1')

    .replace(/(?<!平|可|进)行/g, '航')
    .replace(
      /(^|[，。为有给向过拿多左每上下右摆共送分还大选涂后差来])二(?=[个根天盒彩枚袋条格捆盏人种次件排桌航圈层支本])/g,
      '$1两',
    );
  if (!/^[\u4e00-\u9fff，。？！、]+$/.test(t)) throw Error(text + ' -> ' + t);
  return t.length < 5 ? '想一想，' + t : classroom(t);
}

// Enumerate every reachable variation of a hint, including multi-step controls.
function lines() {
  const code = [
    'catalog',
    'art',
    'cover',
    'board',
    'characters',
    'examples',
    'numbers',
    'geometry',
    'data',
    'life',
    'scaffolds',
    'coaching',
    'narration',
  ]
    .map((f) => fs.readFileSync(path.join(root, 'app', f + '.js'), 'utf8'))
    .join('\n');
  const { lessons, narrationParts, coachingCards, coachingNotes, exampleSteps } = vm.runInNewContext(
    code + '\n;({lessons,narrationParts,coachingCards,coachingNotes,exampleSteps})',
    { structuredClone },
  );
  const index = {},
    script = {};
  function add(text) {
    for (const line of narrationParts(text)) {
      const spoken = speak(line);
      const key = createHash('sha256').update(spoken).digest('hex').slice(0, 16);
      if (script[key] && script[key] !== spoken) throw Error('语音编号重复');
      script[key] = spoken;
      index[line] = key;
    }
  }
  add('恭喜你，获得了一颗星星！');
  Object.values(coachingNotes).forEach(add);
  for (const card of Object.values(coachingCards).flat()) {
    card.clues.forEach(add);
    add(card.reflect);
  }
  for (const [id, lesson] of Object.entries(lessons)) {
    for (const [r, task] of lesson.worked.entries()) {
      add(task.prompt);
      for (const frame of exampleSteps(id, r, task)) add(frame.text);
    }
    for (const [round, set] of lesson.rounds.entries())
      for (const task of set) {
        add(task.prompt);
        const goal = task.controls.map((c) => c.goal);
        const start = task.controls.map((c) => c.start);
        if (typeof task.why === 'string') add(task.why);
        else if (id === 'D06' && round === 1) {
          for (let k = 0; k <= 10; k++) {
            const row = Array.from({ length: 10 }, (_, j) => +(j < k));
            add(task.why([row.concat(row)]));
          }
        } else add(task.why(goal));
        for (const message of [task.hint, task.error].filter(Boolean)) {
          if (typeof message === 'string') {
            add(message);
            continue;
          }
          const states = [start, goal];
          for (const [i, c] of task.controls.entries()) {
            const samples = [];
            if (c.type === 'step') for (let n = c.min; n <= c.max; n += c.step) samples.push(n);
            if (c.type === 'pick') samples.push(...c.items.keys());
            // 点灯的提示随已亮的灯数变化，覆盖中途求助的每个数量。
            if (id === 'N01' && round === 0)
              for (let mask = 1; mask < c.goal; mask = (mask << 1) | 1) samples.push(mask);
            if (c.type === 'action' && id === 'D06') for (let n = 0; n <= 20; n++) samples.push(Array(n).fill(0));
            for (const sample of samples) states.push(start.with(i, sample));
          }
          for (const values of states) {
            if (message === task.error && task.controls.every((c, i) => values[i] === c.goal)) continue;
            add(message(values));
          }
        }
      }
  }
  return { index, script };
}
if (require.main === module) {
  const { script } = lines();
  if (!process.argv[2]) throw Error('指定输出的 JSON 文件');
  fs.writeFileSync(process.argv[2], JSON.stringify(script, null, 2) + '\n');
  console.log(Object.keys(script).length + ' 条录音');
}
module.exports = { speak, lines };
