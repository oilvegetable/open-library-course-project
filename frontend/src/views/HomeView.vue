<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AsyncContent from '../components/AsyncContent.vue'
import BookCard from '../components/BookCard.vue'
import { useResource } from '../use-resource.js'

const router = useRouter()
const keyword = ref('')
const { data, error, loading, reload } = useResource('/works')

function search() {
  const q = keyword.value.trim()
  router.push({ name: 'search', query: q ? { q } : {} })
}
</script>

<template>
  <section class="search-hero" aria-labelledby="catalog-title">
    <h1 id="catalog-title">查找图书</h1>
    <form class="hero-form" role="search" @submit.prevent="search">
      <label class="sr-only" for="catalog-search">书名、作者或 ISBN</label>
      <input id="catalog-search" v-model="keyword" type="search" maxlength="200" placeholder="书名、作者或 ISBN">
      <button class="button button-accent" type="submit">搜索</button>
    </form>
  </section>

  <section aria-labelledby="featured-title">
    <div class="section-heading">
      <h2 id="featured-title">推荐书目</h2>
      <RouterLink :to="{ name: 'search' }">浏览全部图书</RouterLink>
    </div>
    <AsyncContent :loading="loading" :error="error" @retry="reload">
      <p v-if="!data.items.length" class="notice">目录暂无书目。</p>
      <ul v-else class="book-grid">
        <BookCard v-for="book in data.items" :key="book.id" :book="book" />
      </ul>
    </AsyncContent>
  </section>
</template>
