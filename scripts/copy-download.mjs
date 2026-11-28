// Publishes the SCORM zip alongside the live demo so recruiters can download it.
import { copyFileSync, mkdirSync } from 'node:fs'
mkdirSync('packages/course/dist/downloads', { recursive: true })
copyFileSync('release/pena-cerdik-cell-scorm12.zip', 'packages/course/dist/downloads/pena-cerdik-cell-scorm12.zip')
console.log('Copied SCORM zip to dist/downloads/')
