<script setup lang="ts">
import type { Localized } from '../../i18n'

/**
 * Bilingual text, Pelangi-book style:
 *   BM (main)
 *   English (italic, smaller, underneath)
 *
 * `html` allows simple inline markup (<strong>, <em>) from our own content files.
 */
withDefaults(defineProps<{ t: Localized; html?: boolean; tag?: string }>(), { html: false, tag: 'span' })
</script>

<template>
  <component :is="tag" class="bi">
    <span v-if="html" class="bi__ms" lang="ms" v-html="t.ms" />
    <span v-else class="bi__ms" lang="ms">{{ t.ms }}</span>
    <template v-if="t.en && t.en !== t.ms">
      <span v-if="html" class="bi__en" lang="en" v-html="t.en" />
      <span v-else class="bi__en" lang="en">{{ t.en }}</span>
    </template>
  </component>
</template>

<style>
/* Not scoped: these rules depend on the surrounding element. */
.bi { display: inline-flex; flex-direction: column; }
p.bi, li .bi { display: flex; }
.bi__en {
  display: block;
  font-style: italic;
  font-weight: 500;
  font-size: 0.86em;
  letter-spacing: 0;
  color: var(--bi-en, var(--ink-muted));
  margin-top: 0.08em;
  line-height: 1.35;
}
/* In headings, the English line is smaller and in the body font. */
h1 .bi__en,
h2 .bi__en,
h3 .bi__en {
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 0.6em;
  margin-top: 0.15em;
}
</style>
