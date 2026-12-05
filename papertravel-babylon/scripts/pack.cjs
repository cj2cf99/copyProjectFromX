// 使用 Node 和 esbuild 生成可直接双击的本地单文件版。
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

function bundle(entry) {
  return esbuild.buildSync({
    absWorkingDir: root, entryPoints: [entry], bundle: true,
    write: false, format: 'iife', target: 'chrome100', legalComments: 'inline',
    // 共用外壳内的主站首页专用动态导入不在此章节的执行路径上。
    external: ['/assets/companion/workspace/motion.js'],
  }).outputFiles[0].text;
}
function inlineScript(source, deferred = false) {
  const safe = source.replace(/<\/script/gi, '<\\/script');
  return '<script' + (deferred ? ' type="module"' : '') + '>' + safe + '</script>';
}
let page = read('index.html');
page = page.replace(/<link rel="preload"[^>]*>/g, '');
page = page.replace(/<link rel="stylesheet" href="\.\/([^"]+)"( data-theme-managed)?>/g,
  (_, file, managed) => '<style' + (managed || '') + '>' + read(file) + '</style>');
page = page.replace('<script src="./assets/shell/theme.js"></script>', () => inlineScript(read('assets/shell/theme.js')));
page = page.replace('<script type="module" src="./assets/shell/navigation.js"></script>', () => inlineScript(bundle('assets/shell/navigation.js'), true));
page=page.replace('<script src="./vendor/stage.js"></script>',()=>inlineScript(read('vendor/stage.js')));
const journey=bundle('trip.js');
const resources=['enoshima.webp','crest-ink.webp',...['corridor','paper','plates'].flatMap(dir=>fs.readdirSync(path.join(root,'assets',dir)).map(f=>dir+'/'+f)),...fs.readdirSync(path.join(root,'assets/regions')).map(f=>'regions/'+f)];
const blocks=resources.map(file=>{
  const mime=file.endsWith('.json')?'application/json':file.endsWith('.webp')?'image/webp':'application/octet-stream';
  const payload=fs.readFileSync(path.join(root,'assets',file)).toString('base64');
  return '<script type="application/octet-stream" id="packed:./assets/'+file+'" data-mime="'+mime+'">'+payload+'</script>';
}).join('\n');
page=page.replace('<script type="module" src="./trip.js"></script>',()=>blocks+'\n'+inlineScript(journey));
const output = path.join(root, '神奈川海岸.html');
fs.writeFileSync(output, page, 'utf8');
console.log('神奈川海岸.html · ' + fs.statSync(output).size + ' bytes');
