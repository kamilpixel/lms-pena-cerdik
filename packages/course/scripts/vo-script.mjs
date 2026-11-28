// Generates docs/vo-script.md from src/data/voiceover.json (single source of truth).
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const vo = JSON.parse(readFileSync(resolve(here, '../src/data/voiceover.json'), 'utf8'))
const out = resolve(here, '../../../docs/vo-script.md')

let md = `# Skrip suara latar (VO): Pena Cerdik: Sel sebagai Unit Asas Hidupan

> Dijana daripada \`packages/course/src/data/voiceover.json\`. Edit fail itu, kemudian jalankan \`npm run vo-script\`.
> Narasi dalam **Bahasa Melayu sahaja** (teks di skrin dipapar dwibahasa BM + English).

**Arahan suara:** ${vo.voice.style}
**Bahasa:** ${vo.voice.language}

## Cara hasilkan audio (ElevenLabs)

1. Pilih **satu suara** dan guna untuk semua klip. Konsisten lebih penting daripada suara yang "sempurna".
2. Pilih model yang menyokong Bahasa Melayu (model multilingual), dan tetapkan bahasa kepada Malay jika ada pilihan itu.
3. Tampal setiap skrip di bawah ke Text to Speech dan jana audio. Dengar sekali; jika sebutan istilah sains kurang tepat (cth. *mitokondria*, *kloroplas*), jana semula atau ubah ejaan dalam skrip untuk sebutan sahaja.
4. Muat turun sebagai **MP3** dan namakan semula dengan nama fail yang tepat (cth. \`lesson-1-1.mp3\`).
5. Letak semua fail dalam \`packages/course/public/audio/\`.
6. Build semula. Butang **Dengar** akan muncul sendiri untuk setiap klip yang ada; klip yang belum ada akan disembunyikan.

Tip: nombor ditulis dalam perkataan ("seribu enam ratus enam puluh lima") supaya suara AI menyebutnya dengan betul.

| # | Fail | Dimainkan di |
|---|------|--------------|
`
const entries = Object.entries(vo.clips)
entries.forEach(([id, c], i) => (md += `| ${i + 1} | \`${id}.mp3\` | ${c.screen} |\n`))
md += '\n---\n'
entries.forEach(([id, c], i) => {
  md += `\n## ${i + 1}. \`${id}.mp3\`\n\n*${c.screen}*\n\n\`\`\`text\n${c.text}\n\`\`\`\n`
})
writeFileSync(out, md)
console.log(`Wrote ${out} (${entries.length} clips)`)
