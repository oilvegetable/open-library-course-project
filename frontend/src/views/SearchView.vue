<script setup>
import { computed, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AsyncContent from '../components/AsyncContent.vue'
import BookCard from '../components/BookCard.vue'
import { languageLabels } from '../labels.js'
import { useResource } from '../use-resource.js'

const router = useRouter()
const route = useRoute()
const filters = reactive({ q: '', field: 'all', language: '' })
const fields = { all: '所有字段', title: '书名', author: '作者', isbn: 'ISBN' }
const pageSize = 5

watch(() => route.query, ({ q, field, language }) => {
  filters.q = typeof q === 'string' ? q : ''
  filters.field = typeof field === 'string' && Object.hasOwn(fields, field) ? field : 'all'
  const code = typeof language === 'string' ? language.toLowerCase() : ''
  filters.language = Object.hasOwn(languageLabels, code) ? code : ''
}, { immediate: true })

const path = computed(() => {
  const query = new URLSearchParams({ pageSize })
  for (const key of ['q', 'field', 'language', 'page']) {
    const values = route.query[key]
    if (values == null) continue
    for (const value of Array.isArray(values) ? values : [values]) {
      if (value != null) query.append(key, value)
    }
  }
  return `/works/search?${query}`
})
const { data: results, error, loading, reload } = useResource(path)
const lastPage = computed(() => Math.ceil((results.value?.total ?? 0) / pageSize))

function search() {
  const query = {}
  if (route.query.advanced === '1') query.advanced = '1'
  const q = filters.q.trim()
  if (q) query.q = q
  if (filters.field !== 'all') query.field = filters.field
  if (filters.language) query.language = filters.language
  router.push({ name: 'search', query })
}

function pageLink(page) {
  return { name: 'search', query: { ...route.query, page: String(page) } }
}
</script>

<template>
  <h1>{{ route.query.advanced === '1' ? '高级搜索' : '搜索图书' }}</h1>
  <nav class="ol-search-tabs" aria-label="搜索方式">
    <RouterLink :class="{ active: !route.query.advanced && (!route.query.field || route.query.field === 'all') }" :to="{ name: 'search', query: { q: filters.q } }">图书</RouterLink>
    <RouterLink :class="{ active: !route.query.advanced && route.query.field === 'author' }" :to="{ name: 'search', query: { q: filters.q, field: 'author' } }">按作者找书</RouterLink>
    <RouterLink to="/browse/subjects">图书主题</RouterLink>
    <RouterLink to="/reading-list">我的书籍</RouterLink>
    <RouterLink :class="{ active: route.query.advanced === '1' }" :to="{ name: 'search', query: { ...route.query, advanced: '1' } }">高级搜索</RouterLink>
  </nav>
  <form class="filter-panel" role="search" @submit.prevent="search">
    <label class="search-keyword">
      <span>搜索词</span>
      <input v-model="filters.q" type="search" maxlength="200" placeholder="输入书名、作者或 ISBN">
    </label>
    <label>
      <span>搜索字段</span>
      <select v-model="filters.field">
        <option v-for="(label, field) in fields" :key="field" :value="field">{{ label }}</option>
      </select>
    </label>
    <label>
      <span>出版语言</span>
      <select v-model="filters.language">
        <option value="">全部语言</option>
        <option v-for="(label, code) in languageLabels" :key="code" :value="code">{{ label }}</option>
      </select>
    </label>
    <button class="button button-primary" type="submit">搜索</button>
    <RouterLink class="reset-link" :to="{ name: 'search', query: route.query.advanced === '1' ? { advanced: '1' } : {} }">清除筛选</RouterLink>
  </form>

  <AsyncContent :loading="loading" :error="error" @retry="reload">
    <div class="section-heading search-summary">
      <h2>搜索结果</h2>
      <span role="status">共 {{ results.total }} 部作品</span>
    </div>
    <ul v-if="results.items.length" class="book-results">
      <BookCard v-for="book in results.items" :key="book.id" :book="book" variant="row" />
    </ul>
    <p v-else class="notice">{{ results.total ? '这一页暂无作品。' : '没有找到符合条件的作品。可以换个搜索词或清除筛选。' }}</p>

    <nav v-if="lastPage > 1 || (results.page > 1 && results.total)" class="pagination" aria-label="结果分页">
      <RouterLink
        v-if="results.page > 1"
        class="button button-secondary"
        :to="pageLink(Math.min(results.page - 1, lastPage))"
      >上一页</RouterLink>
      <span>第 {{ results.page }} 页 / 共 {{ lastPage }} 页</span>
      <RouterLink v-if="results.page < lastPage" class="button button-secondary" :to="pageLink(results.page + 1)">
        下一页
      </RouterLink>
    </nav>
  </AsyncContent>
</template>
