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
  <p class="back-link"><RouterLink :to="{ name: 'search' }">返回搜索</RouterLink></p>
  <AsyncContent :loading="loading" :error="error" @retry="reload">
    <header class="author-header">
      <h1>{{ data.author.name }}</h1>
      <p v-if="data.author.biography" class="description">{{ data.author.biography }}</p>
    </header>
    <section aria-labelledby="author-works-title">
      <div class="section-heading">
        <h2 id="author-works-title">作者的作品</h2>
        <span>{{ data.author.works.length }} 部作品</span>
      </div>
      <ul v-if="data.author.works.length" class="book-grid">
        <BookCard v-for="book in data.author.works" :key="book.id" :book="book" />
      </ul>
      <p v-else class="notice">暂无收录作品。</p>
    </section>
  </AsyncContent>
</template>
