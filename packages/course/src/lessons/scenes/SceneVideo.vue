<script setup lang="ts">
import IconPlay from '~icons/akar-icons/play'
import IconArrowCycle from '~icons/akar-icons/arrow-cycle'
import { ref } from 'vue'
import Bi from '../../components/ui/Bi.vue'
import type { Localized } from '../../i18n'

// Short lesson video. No autoplay: a big play button sits on the poster,
// and native controls appear once the learner has started the video.
// Paths are relative (./video/...) so they work inside the SCORM package.
const props = defineProps<{ src: string; poster?: string; label: Localized; title: Localized; seconds: number }>()

const el = ref<HTMLVideoElement | null>(null)
const started = ref(false)
const playing = ref(false)
const ended = ref(false)

function play() {
  if (!el.value) return
  if (ended.value) el.value.currentTime = 0
  started.value = true
  el.value.play().catch(() => (playing.value = false))
}

const caption: Localized = {
  ms: `Tonton: ${props.title.ms} (${props.seconds} saat)`,
  en: `Watch: ${props.title.en} (${props.seconds} seconds)`,
}
</script>

<template>
  <figure class="vid">
    <div class="vid__frame">
      <video
        ref="el"
        class="vid__media"
        :src="src"
        :poster="poster"
        :aria-label="label.ms"
        :controls="started"
        playsinline
        preload="metadata"
        controlslist="nodownload"
        @play="playing = true; ended = false"
        @pause="playing = false"
        @ended="playing = false; ended = true"
      />
      <button v-if="!playing && (!started || ended)" class="vid__play" type="button" @click="play">
        <span class="vid__icon"><IconArrowCycle v-if="ended" /><IconPlay v-else /></span>
        <span class="vid__sr">{{ ended ? 'Main semula video' : 'Main video' }}</span>
      </button>
    </div>
    <figcaption class="vid__caption"><Bi :t="caption" /></figcaption>
  </figure>
</template>

<style scoped>
.vid { margin: 0; display: flex; flex-direction: column; gap: 0.75rem; }
.vid__frame { position: relative; border-radius: var(--radius); overflow: hidden; background: var(--green-100); }
.vid__media { width: 100%; height: auto; aspect-ratio: 16 / 9; display: block; }
.vid__play {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  border: 0;
  background: rgba(16, 48, 28, 0.18);
  cursor: pointer;
  transition: background 0.2s;
}
.vid__play:hover { background: rgba(16, 48, 28, 0.08); }
.vid__icon {
  display: grid;
  place-items: center;
  width: 76px;
  height: 76px;
  border-radius: 50%;
  background: var(--orange-500);
  color: var(--ink);
  font-size: 2rem;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.25);
  transition: transform 0.2s var(--ease-bounce, ease);
}
.vid__play:hover .vid__icon { transform: scale(1.08); }
.vid__play:focus-visible .vid__icon { outline: 3px solid var(--white, #fff); outline-offset: 3px; }
.vid__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.vid__caption { text-align: center; font-weight: 700; color: var(--green-700); }
</style>
