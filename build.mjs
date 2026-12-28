import { build } from 'esbuild'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
const require = createRequire(import.meta.url)
const read = (f) => fs.readFileSync(f, 'utf8')
const opts = { bundle: true, minify: true, legalComments: 'inline' }
const patchBuild = process.argv.includes('--patch')
const plugins = patchBuild
  ? [
      {
        name: 'patch-rooms',
        setup(b) {
          b.onResolve({ filter: /engine\/network\.js$/ }, () => ({
            path: path.resolve('engine/patchRoom.js'),
          }))
        },
      },
    ]
  : []
if (patchBuild) fs.mkdirSync('dist', { recursive: true })
const js = (await build({ ...opts, plugins, entryPoints: ['main.js'], format: 'iife', write: false }))
  .outputFiles[0].text
const licenses = ['three', 'ws']
  .map((n) => read(path.resolve(path.dirname(require.resolve(n)), n === 'three' ? '../LICENSE' : 'LICENSE')))
  .join('\n')
fs.writeFileSync(
  patchBuild ? 'dist/index.html' : 'index.html',
  read('template.html')
    .replace('/* STYLE */', () => read('ui/style.css'))
    .replace('/* GAME */', () => js.replace(/<\/script/gi, '<\\/script')) +
    '\n<!--\n' +
    licenses +
    '\n-->',
)
if (!patchBuild)
  await build({
    ...opts,
    entryPoints: ['server.cjs'],
    platform: 'node',
    outfile: 'room-server.cjs',
    external: ['bufferutil', 'utf-8-validate'],
    banner: { js: '/* ' + licenses + ' */' },
  })
