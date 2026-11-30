# Pena Cerdik: Sel sebagai Unit Asas Hidupan

A Form 1 Science e-learning module (KSSM Chapter 2, cells) built in Vue 3 and packaged as **SCORM 1.2** for Moodle. Bilingual BM/EN content, Malay voice-over, and KSSM TP/KBAT tagging on every question.

This is a fictional portfolio project by Kamil ([kamilpixel](https://kamilpixel.com)). Pena Cerdik is not a real publisher.

[Live demo](https://lms.kamilpixel.com)

<img src="docs/lesson-1.png" alt="Lesson 1: What is a cell? with the AI-generated leaf-to-cells video" width="560">

## What it does

- 3 short lessons with animated SVG cells and voice-over
- 3 activities: microscope simulation, drag-and-drop cell labelling, chapter quiz
- Dashboard with score, progress and TP mastery
- Reports the learner's score, status, answers and TP levels to the LMS, and resumes where they left off
- Without an LMS it runs standalone and keeps progress in the browser session

## Stack

- Vue 3, TypeScript, Vite, vue-router
- Own SCORM 1.2 runtime (`packages/scorm-kit`), tested with Vitest
- Moodle 4.5 + PostgreSQL in Docker
- npm workspaces monorepo, deployed on Cloudflare Pages

## Install (frontend)

Requires Node 20+.

```bash
npm install
npm run dev              # http://localhost:5173
npm run package:scorm    # builds release/pena-cerdik-cell-scorm12.zip
npm test                 # SCORM runtime tests
```

## Install (Moodle)

Requires Docker Desktop.

```bash
cd moodle-docker
cp .env.example .env     # login: demo / demo
docker compose up -d     # http://localhost:8080 (first install takes a few minutes)
```

On Windows you can double-click `start-moodle.bat` / `stop-moodle.bat`.

Then in Moodle:

1. Create a course, turn on **Edit mode**, add a **SCORM package** activity.
2. Upload `release/pena-cerdik-cell-scorm12.zip`. Set the grading method to *Highest grade*.
3. Open it with **Enter** (Preview does not save anything).
4. Check the results under the activity's **Reports** and the course **Grades**.

After rebuilding the zip, replace the package in the activity's **Settings**.

## Deploy (Cloudflare Pages)

| Setting | Value |
|---|---|
| Framework preset | None |
| Build command | `npm run build:site` |
| Build output directory | `packages/course/dist` |
| Root directory (Advanced) | leave empty |
| Environment variable | `NODE_VERSION` = `22` |

## Credits

- Illustrations and logo: SVG designed by Kamil with AI assistance from Claude
- Fonts: [Baloo 2](https://fonts.google.com/specimen/Baloo+2) and [Nunito](https://fonts.google.com/specimen/Nunito), SIL Open Font License
- Lesson videos: start and end frames generated with Nano Banana Pro, animated with Omni Flash (both in Google Flow), then trimmed and labelled by Kamil with AI assistance from Claude (raw clips in `media-src/`)
- Voice-over: AI-generated with [ElevenLabs](https://elevenlabs.io), script in `docs/vo-script.md`
- Built with help from Claude (AI coding assistant)

## License

Code is MIT. Lesson content, illustrations and narration © Kamil, for portfolio use.
