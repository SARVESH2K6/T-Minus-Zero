import { build } from 'esbuild'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
const require = createRequire(import.meta.url)
const read = (f) => fs.readFileSync(f, 'utf8')
const opts = { bundle: true, minify: true, legalComments: 'inline' }
const js = (await build({ ...opts, entryPoints: ['main.js'], format: 'iife', write: false })).outputFiles[0]
  .text
const licenses = ['three', 'ws']
  .map((n) => read(path.resolve(path.dirname(require.resolve(n)), n === 'three' ? '../LICENSE' : 'LICENSE')))
  .join('\n')
fs.writeFileSync(
  'index.html',
  read('template.html')
    .replace('/* STYLE */', () => read('ui/style.css'))
    .replace('/* GAME */', () => js.replace(/<\/script/gi, '<\\/script')) +
    '\n<!--\n' +
    licenses +
    '\n-->',
)
await build({
  ...opts,
  entryPoints: ['server.cjs'],
  platform: 'node',
  outfile: 'room-server.cjs',
  external: ['bufferutil', 'utf-8-validate'],
  banner: { js: '/* ' + licenses + ' */' },
})
