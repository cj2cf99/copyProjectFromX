import { copyFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const exhibitName = '穿越时空的钟楼.html';
const rootEntry = new URL('./index.html', import.meta.url);

export default defineConfig({
  root: fileURLToPath(new URL('./src/', import.meta.url)),
  base: './',
  plugins: [viteSingleFile(),{
    name:'exhibit-filename',
    generateBundle:{order:'post',handler(_options,bundle){
      const html=bundle['index.html'];
      if(!html) this.error('缺少展柜 HTML 构建入口');
      delete bundle['index.html'];html.fileName=exhibitName;bundle[exhibitName]=html;
    }},
    async writeBundle({dir}) {
      await copyFile(join(dir, exhibitName), rootEntry);
    },
  }],
  build: { target: 'es2022', outDir: '../dist', emptyOutDir: false, chunkSizeWarningLimit: 1800 },
});
