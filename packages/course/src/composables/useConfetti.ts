import { ref } from 'vue'

/**
 * Celebration trigger. <ConfettiLayer> (mounted once in App.vue) listens to
 * `bursts` and plays the animation, so it keeps going across route changes.
 */
const bursts = ref(0)

export function useConfetti() {
  return {
    bursts,
    fire: () => {
      bursts.value++
    },
  }
}
