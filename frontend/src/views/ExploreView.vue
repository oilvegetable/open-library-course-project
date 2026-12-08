<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AsyncContent from '../components/AsyncContent.vue'
import BookCard from '../components/BookCard.vue'
import { booksForTopic, catalogShelfPath, catalogTopics } from '../catalog-shelves.js'
import { useResource } from '../use-resource.js'

const route = useRoute()
const router = useRouter()
const keyword = ref('')
const sectionTitles = {
  subjects: '按主题浏览',
  trending: '精选书目',
  explorer: '浏览书架',
  collections: '馆藏专题',
  'student-library': '学生书架',
  'book-talks': '共读书目',
}
const title = computed(() => sectionTitles[route.params.section] ?? sectionTitles.subjects)
const selected = computed(() => catalogTopics.find(topic => topic.key === route.query.topic) ?? catalogTopics[0])
const { data, loading, error, reload } = useResource(catalogShelfPath)
const books = computed(() => booksForTopic(data.value?.items ?? [], selected.value))

function search() {
  const q = keyword.value.trim()
  router.push({ name: 'search', query: q ? { q } : {} })
}

function filterLink(topic) {
  return { name: 'explore', params: route.params, query: topic.key ? { topic: topic.key } : {} }
}
</script>

<template>
  <div class="ol-explore-page">
    <h1>{{ title }}</h1>
    <form class="ol-explore-search" role="search" @submit.prevent="search">
      <label class="sr-only" for="browse-search">搜索图书目录</label>
      <input id="browse-search" v-model="keyword" type="search" maxlength="200" placeholder="输入书名、作者或 ISBN">
      <button type="submit" class="button button-primary">搜索图书</button>
    </form>
    <nav class="ol-topic-links" aria-label="图书主题">
      <RouterLink
        v-for="topic in catalogTopics"
        :key="topic.key"
        :to="filterLink(topic)"
        custom
        v-slot="{ href, navigate }"
      >
        <a
          class="ol-topic-button"
          :aria-current="topic.key === selected.key ? 'page' : undefined"
          :href="href"
          @click="navigate"
        >{{ topic.key ? topic.title : '全部' }}</a>
      </RouterLink>
    </nav>
    <AsyncContent :loading="loading" :error="error" @retry="reload">
      <div class="section-heading home-section-heading ol-explore-results-head">
        <h2>{{ selected.key ? selected.title : '书架书目' }}</h2>
        <span>共 {{ books.length }} 部作品</span>
      </div>
      <ul v-if="books.length" class="book-grid home-book-grid">
        <BookCard v-for="book in books" :key="book.id" :book="book" />
      </ul>
      <p v-else class="notice">这个主题暂时没有收录作品。</p>
    </AsyncContent>
  </div>
</template>
