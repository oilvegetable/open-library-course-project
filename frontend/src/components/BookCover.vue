<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ book: { type: Object, required: true } })
const failed = ref(null)
const src = computed(() => props.book.coverPath === failed.value ? null : props.book.coverPath)
const tone = computed(() => (Number(props.book.id) || 0) % 6)
</script>

<template>
  <div class="book-cover" :class="{ 'fallback-cover': !src }" :data-tone="tone">
    <img v-if="src" :key="src" :src="src" :alt="`《${book.title}》封面`" loading="lazy" @error="failed = src">
    <span v-else class="cover-title">{{ book.title }}</span>
  </div>
</template>
