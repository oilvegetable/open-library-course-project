<script setup>
import { ref } from 'vue'

defineProps({ book: { type: Object, required: true } })
const failedCover = ref('')
</script>

<template>
  <div v-if="book.coverPath && book.coverPath !== failedCover" class="book-cover">
    <img :src="book.coverPath" :alt="`${book.title} cover`" @error="failedCover = book.coverPath">
  </div>
  <div v-else class="book-cover fallback-cover" :data-tone="book.id % 4" aria-hidden="true">
    <span class="cover-title">{{ book.title }}</span>
  </div>
</template>
