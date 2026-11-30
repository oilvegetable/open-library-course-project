<script setup>
import BookCover from './BookCover.vue'

defineProps({
  book: { type: Object, required: true },
  variant: { type: String, default: 'grid' },
})
</script>

<template>
  <li class="book-card" :class="{ 'book-card-row': variant === 'row' }">
    <BookCover :book="book" />
    <div class="book-summary">
      <RouterLink
        class="book-title book-link"
        :to="{
          name: 'work',
          params: { id: book.id },
          query: book.matchedEditionId ? { edition: book.matchedEditionId } : {},
        }"
      >{{ book.title }}</RouterLink>
      <ul v-if="book.authors?.length" class="author-links" aria-label="作者">
        <li v-for="author in book.authors" :key="author.id">
          <RouterLink :to="{ name: 'author', params: { id: author.id } }">{{ author.name }}</RouterLink>
        </li>
      </ul>
      <p v-if="book.description">{{ book.description }}</p>
    </div>
  </li>
</template>
