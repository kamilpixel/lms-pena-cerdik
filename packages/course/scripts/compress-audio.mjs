// Re-encodes every voice-over clip in public/audio/ to mono 64 kbps MP3.
// Speech stays clear and each clip shrinks to roughly a third, which matters
// on school networks. Requires ffmpeg on the PATH:
//   Windows: winget install Gyan.FFmpeg   macOS: brew install ffmpeg
// Clips already at mono ≤ 64 kbps are skipped, so running it twice is safe.
import { execFileSync } from 'node:child_process'
import { readdirSync, renameSync, statSync, unlinkSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const dir = resolve(here, '../public/audio')

function probe(file) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels,bit_rate', '-of', 'csv=p=0', file],
    { encoding: 'utf8' },
  ).trim()
  const [channels, bitRate] = out.split(',').map(Number)
  return { channels, bitRate }
}

try {
  execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' })
} catch {
  console.error('ffmpeg not found. Install it (Windows: winget install Gyan.FFmpeg) and run again.')
  process.exit(1)
}

const clips = readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.mp3'))
if (!clips.length) console.log('No .mp3 files in public/audio/')

for (const name of clips) {
  const file = join(dir, name)
  const { channels, bitRate } = probe(file)
  if (channels === 1 && bitRate && bitRate <= 66000) {
    console.log(`skip  ${name} (already mono ${Math.round(bitRate / 1000)} kbps)`)
    continue
  }
  const before = statSync(file).size
  const tmp = join(dir, `.${name}.tmp.mp3`)
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', file, '-ac', '1', '-b:a', '64k', '-ar', '44100', tmp])
  unlinkSync(file)
  renameSync(tmp, file)
  const after = statSync(file).size
  console.log(`done  ${name}  ${(before / 1024).toFixed(0)} KB → ${(after / 1024).toFixed(0)} KB`)
}
