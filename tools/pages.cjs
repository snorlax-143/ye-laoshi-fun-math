/* 只打包公开站点用到的资源。每段录音按需加载。 */
const fs = require('node:fs');
const path = require('node:path');
const { transformSync } = require('esbuild');

module.exports = function buildPages(clipIds) {
  const out = path.join('dist', 'pages');
  const read = (name) => fs.readFileSync(name, 'utf8');
  const options = { minify: true, target: 'es2022', charset: 'utf8', legalComments: 'none' };
  const scripts = [];
  const template = read('index.html')
    .replace(/<link rel="stylesheet" href="(app\/[\w.-]+\.css)"\s*\/?>/, (_, file) => {
      const css = transformSync(read(file), { ...options, loader: 'css' });
      return '<style>' + css.code + '</style>';
    })
    .replace(/<script src="(app\/[\w.-]+\.js)"><\/script>/g, (_, file) => {
      scripts.push(read(file));
      return '';
    });
  if (!scripts.length || !template.includes('<style>') || /<(?:link|script)\b/.test(template)) {
    throw new Error('请核对网页版资源入口');
  }
  const js = transformSync(scripts.join('\n'), { ...options, format: 'iife' });
  const html = template.replace('</body>', () => '<script>' + js.code + '</script></body>');
  const voiceDir = path.join(out, 'app', 'voice');
  fs.mkdirSync(voiceDir, { recursive: true });
  for (const id of clipIds) {
    const name = id + '.mp3';
    fs.copyFileSync(path.join('app', 'voice', name), path.join(voiceDir, name));
  }
  fs.writeFileSync(path.join(out, '.nojekyll'), '');
  fs.writeFileSync(path.join(out, 'index.html'), html);
  console.log('Pages 首页 ' + Buffer.byteLength(html) + ' 字节，' + clipIds.length + ' 段按需加载的录音');
};
