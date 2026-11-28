<script setup lang="ts">
import IconPlay from '~icons/akar-icons/play'
import IconPause from '~icons/akar-icons/pause'
import { onBeforeUnmount, ref, watch } from 'vue'
import { t } from '../../i18n'

/**
 * Plays a voice-over clip from public/audio/<clip>.mp3.
 * The button only appears once the file actually loads, so the course works
 * (and looks finished) before the ElevenLabs VO has been generated.
 * Narration is recorded in Bahasa Melayu.
 */
const props = defineProps<{ clip: string; autoplay?: boolean }>()

const available = ref(false)
const playing = ref(false)
let audio: HTMLAudioElement | null = null

function load(clip: string) {
  stop()
  available.value = false
  audio = new Audio(`./audio/${clip}.mp3`)
  audio.preload = 'metadata'
  audio.addEventListener('loadedmetadata', () => {
    available.value = true
    if (props.autoplay) toggle()
  })
  audio.addEventListener('error', () => (available.value = false))
  audio.addEventListener('ended', () => (playing.value = false))
  audio.addEventListener('pause', () => (playing.value = false))
  audio.addEventListener('play', () => (playing.value = true))
}

function toggle() {
  if (!audio) return
  if (audio.paused) audio.play().catch(() => (playing.value = false))
  else audio.pause()
}

function stop() {
  if (audio) {
    audio.pause()
    audio.src = ''
  }
  playing.value = false
}

watch(() => props.clip, load, { immediate: true })
onBeforeUnmount(stop)
</script>

<template>
  <button v-if="available" lang="ms" class="vo" :class="{ 'vo--on': playing }" :aria-pressed="playing" @click="toggle">
    <IconPause v-if="playing" />
    <IconPlay v-else />
    {{ playing ? t('vo.pause') : t('vo.listen') }}
  </button>
</template>

<style scoped>
.vo {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 40px;
  padding: 0.3rem 1rem 0.3rem 0.8rem;
  border-radius: var(--radius-pill);
  border: 2px solid var(--green-200);
  background: var(--white);
  color: var(--green-700);
  font-weight: 800;
  cursor: pointer;
}
.vo--on { background: var(--green-100); border-color: var(--green-500); }
</style>
