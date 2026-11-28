// Builds release/pena-cerdik-cell-scorm12.zip from dist/: upload it to Moodle
// (Add an activity → SCORM package) or any SCORM 1.2 LMS.
import { createWriteStream, mkdirSync, readdirSync, statSync, writeFileSync, readFileSync } from 'node:fs'
import { join, relative, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ZipArchive } from 'archiver'
import { createManifest } from '@pena-cerdik/scorm-kit/manifest'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const dist = join(root, 'dist')
const outDir = resolve(root, '../../release')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })
}

const files = walk(dist)
  .map((f) => relative(dist, f).split('\\').join('/'))
  .filter((f) => f !== 'imsmanifest.xml')
  .sort()

const manifest = createManifest({
  identifier: 'pena-cerdik-sci-f1-cell',
  version: pkg.version,
  organization: 'Pena Cerdik',
  title: 'Sains Tingkatan 1: Sel sebagai Unit Asas Hidupan (BM/EN)',
  launch: 'index.html',
  masteryScore: 60,
  files,
})
writeFileSync(join(dist, 'imsmanifest.xml'), manifest)

mkdirSync(outDir, { recursive: true })
const zipPath = join(outDir, 'pena-cerdik-cell-scorm12.zip')
const output = createWriteStream(zipPath)
const archive = new ZipArchive({ zlib: { level: 9 } })
archive.pipe(output)
// imsmanifest.xml must sit at the root of the zip
archive.directory(dist, false)
await archive.finalize()
await new Promise((r) => output.on('close', r))
console.log(`SCORM 1.2 package: ${relative(process.cwd(), zipPath)} (${(archive.pointer() / 1024).toFixed(0)} KB, ${files.length + 1} files)`)
