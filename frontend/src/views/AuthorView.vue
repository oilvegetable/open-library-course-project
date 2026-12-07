<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AsyncContent from '../components/AsyncContent.vue'
import BookCover from '../components/BookCover.vue'
import { useResource } from '../use-resource.js'

const route = useRoute()
const path = computed(() => `/authors/${encodeURIComponent(route.params.id)}`)
const { data, error, loading, reload } = useResource(path)
const keyword = ref('')
const sortBy = ref('title')
const layout = ref('list')
watch(() => route.params.id, () => { keyword.value = ''; sortBy.value = 'title'; layout.value = 'list' })

const author = computed(() => data.value?.author ?? {})
const works = computed(() => Array.isArray(author.value.works) ? author.value.works : [])
const visibleWorks = computed(() => {
  const q = keyword.value.trim().toLocaleLowerCase()
  const filtered = works.value.filter(book => !q || String(book.title ?? '').toLocaleLowerCase().includes(q))
  return [...filtered].sort((a,b) => {
    if (sortBy.value === 'year') return (getYear(b) ?? -1) - (getYear(a) ?? -1) || String(a.title).localeCompare(String(b.title))
    if (sortBy.value === 'editions') return (getEditionCount(b) ?? -1) - (getEditionCount(a) ?? -1) || String(a.title).localeCompare(String(b.title))
    return String(a.title ?? '').localeCompare(String(b.title ?? ''), 'zh-Hans-CN')
  })
})
function getEditionCount(book) {
  if (Array.isArray(book.editions)) return book.editions.length
  const n = Number(book.editionCount ?? book.edition_count)
  return Number.isFinite(n) && n >= 0 && (book.editionCount != null || book.edition_count != null) ? n : null
}
function getYear(book) {
  const year = book.firstPublishYear ?? book.first_publish_year ?? book.publicationYear ?? book.publication_year ?? book.year ?? book.editions?.[0]?.publicationYear ?? book.editions?.[0]?.publication_year
  const n = Number(year)
  return Number.isInteger(n) && n >= 1000 && n <= 2100 ? n : null
}
function workLink(book) { return { name: 'work', params: { id: book.id } } }
</script>

<template>
  <div class="ol-author-page">
    <AsyncContent :loading="loading" :error="error" @retry="reload">
      <div class="ol-author-layout">
        <main class="ol-author-main">
          <h1 class="ol-author-name">{{ author.name }}</h1>
          <p v-if="author.biography" class="ol-author-inline-bio">{{ author.biography }}</p>
          <div class="ol-author-section-title">
            <h2>{{ works.length }} 份作品</h2>
            <span v-if="keyword" class="ol-author-filter-count">显示 {{ visibleWorks.length }} 条</span>
          </div>
          <form class="ol-author-search" role="search" @submit.prevent>
            <label class="sr-only" for="ol-author-search-input">搜索该作者的作品</label>
            <input id="ol-author-search-input" v-model="keyword" type="search" :placeholder="`搜索${author.name || '该作者'}的书籍`" />
            <button type="submit" aria-label="搜索作者作品">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10.5" cy="10.5" r="6.3"/><path d="m15.3 15.3 5 5"/></svg>
            </button>
          </form>
          <div class="ol-author-toolbar">
            <span class="ol-author-result-label">作品列表</span>
            <div class="ol-author-toolbar-right">
              <label class="ol-author-sort-label">排序
                <select v-model="sortBy">
                  <option value="title">标题</option>
                  <option value="year">出版年份</option>
                  <option value="editions">版本数量</option>
                </select>
              </label>
              <div class="ol-author-view-switch" aria-label="作品视图">
                <button type="button" :class="{ active: layout === 'list' }" :aria-pressed="layout === 'list'" aria-label="列表视图" @click="layout = 'list'">☷</button>
                <button type="button" :class="{ active: layout === 'grid' }" :aria-pressed="layout === 'grid'" aria-label="网格视图" @click="layout = 'grid'">▦</button>
              </div>
            </div>
          </div>
          <ul v-if="visibleWorks.length" class="ol-author-works" :class="{ 'is-grid': layout === 'grid' }">
            <li v-for="book in visibleWorks" :key="book.id" class="ol-author-work">
              <RouterLink :to="workLink(book)" class="ol-author-work-cover" :aria-label="`查看${book.title}详情`">
                <BookCover :book="book" />
              </RouterLink>
              <div class="ol-author-work-content">
                <RouterLink class="ol-author-work-title" :to="workLink(book)">{{ book.title }}</RouterLink>
                <p class="ol-author-work-by">来自 <RouterLink :to="{ name:'author', params: { id: route.params.id } }">{{ author.name }}</RouterLink></p>
                <p v-if="getYear(book)" class="ol-author-work-meta">首次出版于 {{ getYear(book) }}</p>
                <p v-if="getEditionCount(book) !== null" class="ol-author-work-editions">{{ getEditionCount(book) }} 个版本</p>
                <p v-if="book.description && layout === 'list'" class="ol-author-work-excerpt">{{ book.description }}</p>
              </div>
              <div class="ol-author-work-actions">
                <RouterLink :to="workLink(book)" class="ol-author-borrow">查看书籍</RouterLink>
                <RouterLink :to="workLink(book)" class="ol-author-want">详情与阅读清单 <span aria-hidden="true">⌄</span></RouterLink>
              </div>
            </li>
          </ul>
          <p v-else class="ol-author-empty">{{ works.length ? '没有匹配的作品，请尝试其他关键词。' : '这位作者目前没有收录作品。' }}</p>
        </main>
        <aside class="ol-author-aside" aria-label="作者资料">
          <div class="ol-author-portrait" aria-label="无作者照片，显示默认头像">
            <svg viewBox="0 0 180 180" width="100%" height="100%" role="img" aria-label="默认作者头像">
              <rect x="17" y="9" width="146" height="162" fill="#dadada"/>
              <rect x="27" y="18" width="126" height="146" fill="#ececec" stroke="#fff" stroke-width="2"/>
              <circle cx="90" cy="64" r="31" fill="#82963d"/>
              <path d="M50 153v-30c0-24 17-39 40-39s40 15 40 39v30" fill="#82963d"/>
            </svg>
          </div>
          <p v-if="author.biography" class="ol-author-side-bio">{{ author.biography }}</p>
          <section v-if="Array.isArray(author.subjects) && author.subjects.length" class="ol-author-side-section">
            <h3>主题</h3><div class="ol-author-tags"><span v-for="subject in author.subjects" :key="subject">{{ subject }}</span></div>
          </section>
          <section v-if="author.location || author.birthPlace || author.birth_place" class="ol-author-side-section">
            <h3>地点</h3><p>{{ author.location || author.birthPlace || author.birth_place }}</p>
          </section>
          <section v-if="author.id" class="ol-author-side-section">
            <h3>作者编号</h3><p>{{ author.id }}</p>
          </section>
          <RouterLink class="ol-author-side-search" :to="{ name: 'search', query: { q: author.name, field: 'author' } }">搜索该作者的所有书籍</RouterLink>
        </aside>
      </div>
    </AsyncContent>
  </div>
</template>
