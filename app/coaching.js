// 仅根据当前的摆法给线索，不给孩子贴上“粗心”“能力弱”等标签。
// 诊断只在主动检查后出现。修改过的答案不继续沿用上一次的判断。
const coachingNotes = {
  countFromLeft: '你是从右边开始数的吗？试试从最左边数起。',
  countFromRight: '你是从左边开始数的吗？试试从最右边数起。',
  reversedPlaces: '两个数字的位置换过来了。先找千位，再找十位。',
  missedBundle: '再看看新捆好的一捆。它也有十根。',
  knownTables: '这是桌子的数量。看看每个盘子里应该有几个点心。',
  knownServing: '这是每桌的点心数。题目要数的是桌子。',
  endMark: '笔尖的刻度是终点。笔尾从几开始？',
  extraMark: '两个相邻的刻度之间才是一格。数一数中间的格子。',
  startPoint: '停在起点上还没走。跨到下一格，再数第一步。',
  extraBall: '选中的物品里有本子。再点一下，就能放回去。',
  extraColor: '检查选中的物品，点一下蓝色的就能放回去。',
  missingBall: '选中的都是球。再找找，还漏了哪个球？',
  missingColor: '选中的都是红色。再找找，有没有漏掉红色的物品？',
  partialShipment: '还有货没装上车。不满一箱的货也要运走。',
  overShipment: '看看有没有一件货也没装的空箱。',
  fullShipment: '最后一箱有空位。题目问的是装满的箱数。',
  halfFence: '这一长一宽只走了半圈。回到起点还要走哪两条边？',
  areaInstead: '长乘宽算出的是草坪面积。围栏要沿着四条边量。',
  wrongUnits: '你数的是格数。再看一格代表几人。',
  countPeople: '平均分给几个人，就除以几。图里有几个人？',
  compareShares: '两个班人数不同，试着比较百格板上涂色的部分。',
  compareScale: '比较横边和竖边，它们变成了原来的相同倍数吗？',
  wrongFactors: '看看选中的图。最后一行有空位的，不能整除。',
  missingFactors: '选中的都能排满。再看看，还有哪种摆法也能排满？',
  lateBus: '这里两辆车都发车了。往前找，还有更早的重合点吗？',
  wrongProduct: '你算的是两块拼起来的面积。绿色占其中的几份？',
  halfSurface: '这是每对面只算了一面的和。另一面算进去了吗？',
  mixedVolume: '长乘宽再乘高，数的是里面的方块。这次要算外面六个面。',
  singleLayer: '你数出了一层的方块。盒里有几层？',
  mixedSurface: '包住盒子要数外面的小方格。装满盒子要数里面的小方块。',
  tooManyFaces: '题目只要两个面。再点一下，就能取消多选的面。',
  switchedPoint: '列和行交换了。先沿横轴找第一个数，再向上走。',
  findRow: '沿着选中的这一列，从下往上数，再选行。',
  sameColumn: '列找到了，沿着这一列再核对行数。',
  sameRow: '行找到了，沿着这一行再核对列数。',
  wrongSide: '离零的距离合适了。再检查是零的哪一边。',
  draws: '还有两种颜色可以摸到。再摸一次，结果一定和刚才一样吗？',
  drawsEqual: '这两组碰巧一样多。袋里有两种颜色，下次也一定一样吗？',
  allRed: '看看袋子里有没有别的颜色。还可能摸到别的颜色吗？',
  oneGroup: '第一组已经记好了。再摸一组，每次摸完放回。',
  sameBudget: '刚好花完预算也符合条件。再比较符合条件的地块。',
  overBudget: '这块地的总价超过了预算。先检查价格，再比票数。',
  votes: '两块地都没有超出预算。再比一比谁的票数多。',
  inspect: '对照题目和图，检查每一步，再点检查。',
};
const sameAnswer = (a, b) =>
  Array.isArray(a) ? Array.isArray(b) && a.length === b.length && a.every((v, i) => v === b[i]) : a === b;
const statement = (line, v) => (typeof line === 'function' ? line(v) : line);

function partReady(t, v, i) {
  const c = t.controls[i];
  // 摸完两组即可判断。真实抽取结果从来不与教师的示例比较。
  if (c.type === 'action' && t.controls.length > 1) return v[i].length === c.goal.length;
  return sameAnswer(v[i], c.goal);
}

function feedbackKind(t, v) {
  const changed = t.controls.some((c, i) => !sameAnswer(c.start, v[i]));
  if (!changed) return 'begin';
  if (t.axes && v[0] <= t.axes[0]) return 'step';
  const first = t.controls.findIndex((_, i) => !partReady(t, v, i));
  if (first < 0) return 'yes';
  const c = t.controls[first];
  if (sameAnswer(c.start, v[first]) || (c.type === 'action' && t.controls.length > 1) || t.inProgress?.(v))
    return 'step';
  // 点灯、围边等任务只选了一部分，并且每一处都选对了，继续引导剩余的动作。
  if ((c.toggle || c.type === 'multi') && (v[first] & ~c.goal) === 0) return 'step';
  return 'miss';
}

function diagnose(id, r, t, v) {
  const [a, b] = t.controls;
  const [x, y] = v;
  const notes = coachingNotes;
  const option = b?.items?.[y];
  const solution = b?.items?.[b.goal];
  switch (id) {
    case 'N01':
      if (r === 1 && x + a.goal === 10) return notes.countFromLeft;
      if (r === 2 && x + a.goal === 9) return notes.countFromRight;
      break;
    case 'N02':
      if (r === 1 && x === b.goal && y === a.goal) return notes.reversedPlaces;
      break;
    case 'N03':
      if (r === 1 && x === a.goal && y === b.goal - 10) return notes.missedBundle;
      break;
    case 'N04':
      if (x === t.given) return r === 0 ? notes.knownTables : notes.knownServing;
      break;
    case 'N07':
      if (r === 1) return x < a.goal ? notes.partialShipment : notes.overShipment;
      if (x > a.goal) return notes.fullShipment;
      break;
    case 'N13':
      if (a.type === 'multi') return notes.wrongFactors;
      break;
    case 'N14':
      if (r < 2 && x > a.goal && x % a.goal === 0) return notes.lateBus;
      break;
    case 'G02':
      if (r === 1 && x === t.endMark) return notes.endMark;
      if (r < 2 && x === a.goal + 1) return notes.extraMark;
      break;
    case 'G04':
      if (r === 0 && x === a.goal) {
        if (y * 2 === b.goal) return notes.halfFence;
        if (y === t.area) return notes.areaInstead;
      }
      break;
    case 'G06':
      if (r === 1 && x === a.goal && option === 2 * solution) return notes.wrongProduct;
      break;
    case 'G08':
      if (r === 0 && bits(x) > 2) return notes.tooManyFaces;
      if (r === 1 && x === a.goal && y >= 0)
        return option * 2 === solution ? notes.halfSurface : notes.mixedVolume;
      if (r === 2 && x === a.goal && y >= 0)
        return option * x === solution ? notes.singleLayer : notes.mixedSurface;
      break;
    case 'G10': {
      const col = x % 10,
        row = Math.floor(x / 10);
      if (col * 10 + row === a.goal && r !== 2) return notes.switchedPoint;
      if (col === a.goal % 10) return notes.sameColumn;
      if (row === Math.floor(a.goal / 10)) return notes.sameRow;
      break;
    }
    case 'G11':
      if (x * b.start !== y * a.start) return notes.compareScale;
      break;
    case 'D01':
      if (r < 2) return r ? notes.extraColor : notes.extraBall;
      break;
    case 'D02':
      if (r === 2 && x === t.gap) return notes.wrongUnits;
      break;
    case 'D03':
      if (r === 1 && a.items[x]?.endsWith('÷ 2')) return notes.countPeople;
      break;
    case 'D04':
      if (r === 2 && x === t.largerGroup) return notes.compareShares;
      break;
    case 'D06':
      if (r === 1 && x.length === 20 && y >= 0) {
        if (b.goal === 0) return notes.allRed;
        return sum(x.slice(0, 10)) === sum(x.slice(10)) ? notes.drawsEqual : notes.draws;
      }
      break;
    case 'P05':
      if (r < 2 && x === t.today) return notes.startPoint;
      break;
    case 'P08':
      if (x === -a.goal) return notes.wrongSide;
      break;
    case 'P10':
      if (r > 0) {
        if (x !== 2 && t.quotes[x] > t.budget) return notes.overBudget;
        if (x === 2 && t.quotes.includes(t.budget)) return notes.sameBudget;
        if (x !== 2) return notes.votes;
      }
      break;
  }
}

// 自由探索时只提示动作顺序，不随每次调数字泄露正误。
// 明确要在图上完成的步骤（如点四边、拼两块）可以跟随图形推进。
function coachingFocus(id, r, t, v, kind, checked) {
  if (t.controls.length === 1) return 0;
  const [a, b] = t.controls;
  if (kind === 'step' || kind === 'miss') return partReady(t, v, 0) ? 1 : 0;
  const physical =
    a.toggle ||
    a.type === 'action' ||
    ['N03', 'G06', 'N16', 'G08', 'P03'].includes(id) ||
    (id === 'G07' && r === 1);
  if (physical) return partReady(t, v, 0) ? 1 : 0;
  if (checked) {
    if (partReady(t, checked, 0) && sameAnswer(v[0], checked[0])) return 1;
    if (partReady(t, checked, 1) && sameAnswer(v[1], checked[1])) return 0;
  }
  if (sameAnswer(v[0], a.start)) return 0;
  if (sameAnswer(v[1], b.start)) return a.type === 'step' ? 0 : 1;
  return -1;
}

function coachingLine(id, r, t, v, kind, checked) {
  const i = coachingFocus(id, r, t, v, kind, checked);
  if (i < 0) return kind === 'hint' ? statement(t.hint, v) : coachingNotes.inspect;
  const clue = coachingCards[id][r].clues[i];
  if (kind === 'begin') return clue;
  if (kind === 'step' && id === 'D01' && r < 2) return r ? coachingNotes.missingColor : coachingNotes.missingBall;
  if (kind === 'step' && id === 'N13' && r < 2) return coachingNotes.missingFactors;
  if (id === 'N01' && r === 0) {
    if (!v[0]) return clue;
    if (partReady(t, v, 0)) return coachingNotes.inspect;
  }
  if (t.axes && v[0] > 0 && v[0] <= t.axes[0]) return coachingNotes.findRow;
  if (id === 'D06' && r === 1 && v[0].length === 10) return coachingNotes.oneGroup;
  if (kind === 'miss') {
    const note = diagnose(id, r, t, v);
    if (note) return note;
    if (t.error) return statement(t.error, v);
  }
  // 动态线索跟随手上的教具。求坐标、拆整十等题只说明找法，避免直接报出目标。
  if (kind === 'hint') {
    if (typeof t.hint === 'function') return statement(t.hint, v);
    if (t.controls.length > 1 || ['N01', 'N09', 'N17', 'G10', 'P12'].includes(id)) return clue;
    return statement(t.hint, v);
  }
  if (typeof t.hint === 'function' && ['N01', 'N03', 'N07', 'N11', 'N14', 'N16', 'D06'].includes(id)) {
    if (id === 'D06' && i) return clue;
    return statement(t.hint, v);
  }
  return clue;
}
