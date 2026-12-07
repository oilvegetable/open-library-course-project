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
const fields = { all: 'All fields', title: 'Title', author: 'Author', isbn: 'ISBN' }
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
  <p class="section-kicker">Explore the catalog</p>
  <h1>{{ route.query.advanced === '1' ? 'Advanced Search' : 'Search' }}</h1>
  <nav class="ol-search-tabs" aria-label="Search types">
    <RouterLink :class="{ active: !route.query.advanced && (!route.query.field || route.query.field === 'all') }" :to="{ name: 'search', query: { q: filters.q } }">Books</RouterLink>
    <RouterLink :class="{ active: route.query.field === 'author' }" :to="{ name: 'search', query: { q: filters.q, field: 'author' } }">Authors</RouterLink>
    <RouterLink :to="{ name: 'search', query: { ...route.query, advanced: '1' } }">Search Inside</RouterLink>
    <RouterLink to="/browse/subjects">Subjects</RouterLink>
    <RouterLink to="/reading-list">Lists</RouterLink>
    <RouterLink :class="{ active: route.query.advanced === '1' }" :to="{ name: 'search', query: { ...route.query, advanced: '1' } }">Advanced Search</RouterLink>
  </nav>
  <form class="filter-panel" role="search" @submit.prevent="search">
    <label class="search-keyword">
      <span>Search terms</span>
      <input v-model="filters.q" type="search" maxlength="200" placeholder="Title, author, or ISBN">
    </label>
    <label>
      <span>Search in</span>
      <select v-model="filters.field">
        <option v-for="(label, field) in fields" :key="field" :value="field">{{ label }}</option>
      </select>
    </label>
    <label>
      <span>Language</span>
      <select v-model="filters.language">
        <option value="">All languages</option>
        <option v-for="(label, code) in languageLabels" :key="code" :value="code">{{ label }}</option>
      </select>
    </label>
    <button class="button button-primary" type="submit">Search</button>
    <RouterLink class="reset-link" :to="{ name: 'search' }">Clear filters</RouterLink>
  </form>

  <p v-if="route.query.advanced === '1'" class="ol-explore-footnote">This demo searches the local catalog (title, author, ISBN and language); full book-text indexing is not available.</p>
  <AsyncContent :loading="loading" :error="error" @retry="reload">
    <div class="section-heading search-summary">
      <h2>Search results</h2>
      <span role="status">{{ results.total }} works found</span>
    </div>
    <ul v-if="results.items.length" class="book-results">
      <BookCard v-for="book in results.items" :key="book.id" :book="book" variant="row" />
    </ul>
    <p v-else class="notice">{{ results.total ? 'There are no works on this page.' : 'No works match your search. Try another term or clear the filters.' }}</p>

    <nav v-if="lastPage > 1 || (results.page > 1 && results.total)" class="pagination" aria-label="Search result pages">
      <RouterLink
        v-if="results.page > 1"
        class="button button-secondary"
        :to="pageLink(Math.min(results.page - 1, lastPage))"
      >Previous</RouterLink>
      <span>Page {{ results.page }} of {{ lastPage }}</span>
      <RouterLink v-if="results.page < lastPage" class="button button-secondary" :to="pageLink(results.page + 1)">
        Next
      </RouterLink>
    </nav>
  </AsyncContent>
</template>
