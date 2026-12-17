// 每个单元的第五组材料只用于讲解。和练习共用出题函数及画面，不进入计分、回放或复习。
// 参数次序与各自的 lesson 相同。学生可以反复练习原来的四道题。
const exampleInputs = {
  N01: [4, 4, 2],
  N02: [3, 2, 1, 4, 1400, 1040],
  N03: [24, 18, 35, 18],
  N04: [2, 3, 4, 2],
  N05: [3, 3, 2, 3, [0, 1, 2]],
  N06: [36800, 31420, 12500],
  N07: [26, 4, 30, 5],
  N08: [2, 5, 3],
  N09: [2, 5, 13, 4],
  N10: [5, 3, 1, 6],
  N11: [5, 1, 2, 6, 5, 1, 2, 1, 4],
  N12: [2, 5, 4, 7],
  N13: [16, [2, 3, 4, 5, 6, 8], 7, 6],
  N14: [2, 3, 3, 6, 6, 8],
  N15: [2, 6, 1, 2, 1, 3, 3, 1],
  N16: [2, 4, [2, 3, 4, 5], 5, 8, 1, 4],
  N17: [2, 5, 1, 2, 10],
  N18: [10, 12, 3, 4],
  N19: [6, 3, 11],
  N20: [1, 2],
  N21: [2, 4, 4],
  G01: [1, 3, 0],
  G02: [6, 3, 8, 2, 6],
  G03: 60,
  G04: [8, 6, 6],
  G05: [2, 0, 1],
  G06: [6, 4, 4, 2, 4],
  G07: [5, 20, 6],
  G08: [4, 3, 2, 0],
  G09: [2, 60],
  G10: [2, 1, 1, 1, 2, 1],
  G11: [2, 2, 2, 1, 6, 6, 4],
  D01: [
    [1, 3, 4, 6],
    [0, 1, 5, 6],
  ],
  D02: ['111100222200', 2, 3, [3, 2, 1]],
  D03: [3, 4, 8],
  D04: [
    [9, 10],
    [16, 20],
    [7, 10],
  ],
  D05: [
    [2, 6, 2],
    ['红队', '蓝队', '黄队'],
    '进球',
    '个',
    ['上午', '中午', '晚上'],
    '气温',
    '℃',
    ['铅笔', '钢笔', '毛笔'],
    '文具',
    '支',
  ],
  D06: 0,
  P01: [3, 3, 7, 3, 2, 2],
  P02: 10,
  P03: [9, 10, 20, 40, 30],
  P04: [1, 0, 6, 10, 3, '花园'],
  P05: [[2026, 2, 27, 1], [2024, 2, 29, 1], 405, 30],
  P06: [3, 2, 1, '图书馆'],
  P07: ['课间用时', 1, [51, 50, 52], [51, 56, 53]],
  P08: [-2, -1, 4],
  P09: [2, 5, 5, 4],
  P10: [[4, 4, 12], [5, 4, 18], 5, 100, 6],
  P11: [
    [4, 10],
    [6, 20],
  ],
  P12: [[50, 70, 60], 5, [3, 8], [40, 55, 55]],
};

// 同关可能轮换不同图表。讲解跟着当前问题要比较的内容走。
function workedTask(id, r, task) {
  const bank = lessons[id].worked;
  return id === 'D05' ? bank.find((item) => item.name === task.name) : bank[r];
}

// 例题只读，使用新的数组，让孩子自己决定什么时候看下一步。
// 语音清单、页面、内容校验共享这套步骤。
function exampleSteps(id, r, t) {
  const start = initial(t);
  const goal = t.controls.map((c) => structuredClone(c.goal));
  const frames = [];
  function add(snapshot, line) {
    frames.push({ snapshot, text: statement(line, snapshot) });
  }
  add(start, t.hint);
  if (id === 'N01' && r === 0) add([1], t.hint);
  if (id === 'N03' && r === 2) add([1, start[1]], t.hint);
  if (id === 'N04' && goal[0] - start[0] > 1) add([start[0] + 1], t.error);
  if (id === 'G04' && r === 0) add([3, 0], coachingNotes.halfFence);
  if (t.axes) add([goal[0] % 10], coachingNotes.findRow);
  if (id === 'P03' && r === 2) add([t.toHour, start[1]], t.hint);
  if (id === 'D03' && r === 0) add([transfer(start[0], 0)], coachingCards[id][r].clues[0]);
  if (id === 'D06' && r === 1) add([goal[0].slice(0, 10), start[1]], coachingNotes.oneGroup);
  if (t.controls.length === 2) add([goal[0], start[1]], coachingCards[id][r].clues[1]);
  add(goal, t.why);
  return frames;
}
