<script setup lang="ts">
import IconArrowCycle from '~icons/akar-icons/arrow-cycle'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import CellAnimal from '../../components/cells/CellAnimal.vue'
import CellPlant from '../../components/cells/CellPlant.vue'
import { ANIMAL_PARTS, PLANT_PARTS, type PartKey } from '../../components/cells/parts'
import { t } from '../../i18n'

// Builds a cell part-by-part with labels, then lets the learner replay it.
const props = defineProps<{ cell: 'animal' | 'plant' }>()
const order = props.cell === 'animal' ? ANIMAL_PARTS : PLANT_PARTS
const reveal = ref<PartKey[]>([])
const current = ref<PartKey | null>(null)
let timer: number | undefined

function play() {
  window.clearInterval(timer)
  reveal.value = []
  let i = 0
  timer = window.setInterval(() => {
    if (i >= order.length) {
      window.clearInterval(timer)
      current.value = null
      return
    }
    reveal.value = [...reveal.value, order[i]]
    current.value = order[i]
    i++
  }, 900)
}
onMounted(play)
onBeforeUnmount(() => window.clearInterval(timer))
</script>

<template>
  <div class="reveal">
    <CellAnimal v-if="cell === 'animal'" :reveal="reveal" labels :highlight="current ? [current] : []" />
    <CellPlant v-else :reveal="reveal" labels :highlight="current ? [current] : []" />
    <button class="btn btn--ghost btn--sm replay" @click="play"><IconArrowCycle /> {{ t('sc.replay') }}</button>
  </div>
</template>

<style scoped>
.reveal { position: relative; padding: 1.5rem 0.5rem 0.5rem; }
.replay { position: absolute; right: 0; top: -0.25rem; }
</style>
