<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AsyncContent from '../components/AsyncContent.vue'
import BookCard from '../components/BookCard.vue'
import { useResource } from '../use-resource.js'

const route = useRoute()
const path = computed(() => `/authors/${encodeURIComponent(route.params.id)}`)
const { data, error, loading, reload } = useResource(path)
</script>

<template>
  <p class="back-link"><RouterLink :to="{ name: 'search' }">← Back to search</RouterLink></p>
  <AsyncContent :loading="loading" :error="error" @retry="reload">
    <header class="author-header">
      <p class="section-kicker">Author</p>
      <h1>{{ data.author.name }}</h1>
      <p v-if="data.author.biography" class="description">{{ data.author.biography }}</p>
    </header>
    <section aria-labelledby="author-works-title">
      <div class="section-heading">
        <h2 id="author-works-title">Works by this author</h2>
        <span>{{ data.author.works.length }} works</span>
      </div>
      <ul v-if="data.author.works.length" class="book-grid">
        <BookCard v-for="book in data.author.works" :key="book.id" :book="book" />
      </ul>
      <p v-else class="notice">No works are currently listed for this author.</p>
    </section>
  </AsyncContent>
</template>
