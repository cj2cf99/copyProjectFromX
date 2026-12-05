const fs = require('node:fs');
const esbuild = require('esbuild');
esbuild.buildSync({
  entryPoints:['diorama.js'], bundle:true, format:'iife', globalName:'PaperStage',
  outfile:'vendor/stage.js', minify:true, target:'chrome100', legalComments:'inline',
  banner:{js:'/*! Babylon.js · Apache-2.0 · see vendor/babylon-LICENSE.md */'}
});
fs.copyFileSync('node_modules/@babylonjs/core/license.md','vendor/babylon-LICENSE.md');
console.log('vendor/stage.js · '+fs.statSync('vendor/stage.js').size+' bytes');
