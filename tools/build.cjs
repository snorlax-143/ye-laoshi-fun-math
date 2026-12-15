/* 离线版只需 Node 标准库。另加 --pages 可生成网页版。 */
const fs = require('node:fs');
const path = require('node:path');
process.chdir(path.resolve(__dirname, '..'));
const read = (p) => fs.readFileSync(p, 'utf8');
const design = read('设计稿/math-design.html');
const table = JSON.parse(design.split('id="math-data">')[1].split('</script>')[0]);
const kit = {};
for (const line of read('设计稿/3D打印教具设计.md').split('\n')) {
  const [, name, list] = line.split('|');
  if (name && /^\s*[NGDP]\d\d/.test(list)) {
    for (const id of list.match(/[NGDP]\d\d/g)) kit[id] = name.trim();
  }
}
const rows = table.map(([id, grade, area, topic, pre, title, , , evidence]) => {
  if (!kit[id]) throw new Error('缺少教具 ' + id);
  return {
    id,
    grade: +grade,
    area,
    topic,
    pre: pre.match(/[NGDP]\d\d/g) || [],
    title: title.split('／')[0],
    evidence,
    kit: kit[id],
  };
});
if (new Set(rows.map((r) => r.id)).size !== 50) throw new Error('请核对单元编号');
fs.writeFileSync(
  'app/catalog.js',
  '// 由 tools/build.cjs 从设计稿生成\nconst catalog = [\n' +
    rows.map((r) => '  ' + JSON.stringify(r)).join(',\n') +
    '\n];\n',
);
if (process.argv.includes('--catalog')) process.exit(0);
// 真正单文件离线包。音频未播放时保持为文本，不创建上千个媒体播放器。
const { index, script } = require('./voice-lines.cjs').lines();
const ids = Object.keys(script);
const tracks = ids.map((id) => {
  const path = 'app/voice/' + id + '.mp3';
  if (!fs.existsSync(path)) throw Error('缺少 qinqin 录音 ' + path + ' ' + script[id]);
  const clip = fs.readFileSync(path);
  if (clip.length < 1200) throw Error('录音过短 ' + path);
  return '<script type="audio/mpeg" id="voice-' + id + '">' + clip.toString('base64') + '</script>';
});
fs.writeFileSync(
  'app/voice-map.js',
  '// 由 tools/build.cjs 生成，键为画面上的原文。\nconst qinqinClips = ' + JSON.stringify(index, null, 2) + ';\n',
);
const html = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)"\s*\/?>/, (_, p) => '<style>\n' + read(p) + '</style>')
  .replace(
    '    <script src="app/voice-map.js">',
    () => tracks.join('\n') + '\n    <script src="app/voice-map.js">',
  )
  .replace(/<script src="([^"]+)"><\/script>/g, (_, p) => '<script>\n' + read(p) + '</script>');
if (!html.includes('<style>') || /<(?:link|script) [^>]*(?:src|href)=/.test(html)) {
  throw new Error('离线文件仍有外部依赖或缺少样式');
}
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/叶老师趣味数学.html', html);
console.log('已打包 dist/叶老师趣味数学.html，含 ' + ids.length + ' 段 qinqin 语音');
if (process.argv.includes('--pages')) require('./pages.cjs')(ids);
