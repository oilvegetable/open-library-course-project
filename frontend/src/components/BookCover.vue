<script setup>
import { computed, ref, watch } from 'vue'
const props = defineProps({ book: { type: Object, required: true } })
const failed = ref([])
const coverCandidates = computed(() => {
  const sources = []
  if (props.book.coverPath) sources.push(props.book.coverPath)
  const isbn = props.book.isbn || props.book.editions?.find(e => e.isbn)?.isbn
  if (isbn && /^[0-9Xx-]{10,17}$/.test(String(isbn))) {
    sources.push(`https://covers.openlibrary.org/b/isbn/${encodeURIComponent(String(isbn).replace(/-/g,''))}-M.jpg?default=false`)
  }
  return sources
})
watch(coverCandidates, () => { failed.value = [] })
const src = computed(() => coverCandidates.value.find(url => !failed.value.includes(url)))
function imageFailed() { if (src.value) failed.value = [...failed.value, src.value] }
</script>
<template>
  <div class="book-cover" :class="{ 'fallback-cover': !src }" :data-tone="(Number(book.id) || 0) % 4">
    <img v-if="src" :src="src" :alt="`${book.title} cover`" loading="lazy" @error="imageFailed">
    <span v-else class="cover-title">{{ book.title }}</span>
  </div>
</template>
