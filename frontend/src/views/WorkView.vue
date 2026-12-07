<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchJson } from '../api.js'
import AsyncContent from '../components/AsyncContent.vue'
import BookCover from '../components/BookCover.vue'
import { languageLabels, readingStatusLabels } from '../labels.js'
import { useResource } from '../use-resource.js'

const route = useRoute()
const router = useRouter()
const path = computed(() => `/works/${encodeURIComponent(route.params.id)}`)
const { data, error, loading, reload } = useResource(path)
const work = computed(() => data.value?.work)
const editions = computed(() => work.value?.editions ?? [])
const edition = computed(() => editions.value.find(item => String(item.id) === String(route.query.edition)) ?? editions.value[0])
const saving = ref(false)
const actionError = ref('')
const actionSuccess = ref('')
const expandedDescription = ref(false)
watch(path, () => {
  actionError.value = ''
  actionSuccess.value = ''
  expandedDescription.value = false
})

function selectEdition(event) {
  router.replace({ query: { ...route.query, edition: event.target.value } })
}

async function addToReadingList() {
  if (!work.value?.id || saving.value) return
  const currentPath = path.value
  const id = work.value.id
  saving.value = true
  actionError.value = ''
  actionSuccess.value = ''
  try {
    await fetchJson(`/reading-list/${id}`, { method: 'PUT' })
    const result = await fetchJson(currentPath)
    if (currentPath === path.value) {
      data.value = result
      actionSuccess.value = '已添加到我的书籍。'
    }
  } catch (requestError) {
    if (currentPath === path.value) actionError.value = requestError.message
  } finally {
    saving.value = false
  }
}

function searchThisBook() {
  if (!work.value) return
  router.push({ name: 'search', query: { q: work.value.title } })
}
</script>

<template>
  <AsyncContent :loading="loading" :error="error" @retry="reload">
    <article v-if="work" class="ol-work-page">
      <nav class="ol-work-tabs" aria-label="书籍页面导航">
        <a class="is-active" href="#work-overview">概述</a>
        <a href="#work-editions">查看{{ editions.length }}个版本</a>
        <a href="#work-details">详情</a>
        <a href="#work-reviews">评价</a>
        <a href="#work-lists">清单</a>
        <a href="#work-related">相关图书</a>
      </nav>

      <div class="ol-work-grid">
        <aside class="ol-work-sidebar" aria-label="书籍操作">
          <div class="ol-work-cover-frame"><BookCover :book="work" /></div>
          <div class="ol-work-small-actions">
            <a href="#work-overview">◎ 预览</a>
            <button type="button" @click="searchThisBook">⌕ 搜索</button>
          </div>
          <button class="ol-work-borrow" type="button" :disabled="saving" @click="addToReadingList">{{ saving ? '处理中…' : work.readingStatus ? '已加入我的书籍' : '借阅' }} <span>⌄</span></button>
          <RouterLink class="ol-work-secondary-action" to="/reading-list">我的书籍 <span>›</span></RouterLink>
          <RouterLink class="ol-work-secondary-action" to="/reading-list">想读 <span>›</span></RouterLink>
          <div class="ol-work-rating" aria-label="课程演示目录，暂无评分">
            <span aria-hidden="true">★★★★★</span>
            <small>课程演示目录</small>
          </div>
          <div class="ol-work-side-links">
            <a href="#work-reviews">▤<span>评论</span></a>
            <a href="#work-details">▧<span>笔记</span></a>
            <button type="button" @click="searchThisBook">♧<span>分享</span></button>
          </div>
          <p v-if="actionSuccess" class="ol-work-feedback" role="status">{{ actionSuccess }}</p>
          <p v-if="actionError" class="action-error" role="alert">{{ actionError }}</p>
        </aside>

        <div class="ol-work-content">
          <section id="work-overview" class="ol-work-overview">
            <p class="ol-work-kicker">开放图书馆 · 书籍记录</p>
            <h1>{{ work.title }}</h1>
            <p v-if="work.authors?.length" class="ol-work-author-line">
              来自
              <template v-for="(author, index) in work.authors" :key="author.id">
                <RouterLink :to="{ name: 'author', params: { id: author.id } }">{{ author.name }}</RouterLink>{{ index < work.authors.length - 1 ? '、' : '' }}
              </template>
            </p>
            <p v-else class="ol-work-author-line">作者信息暂未提供</p>
            <p class="ol-work-summary" :class="{ 'is-expanded': expandedDescription }">
              {{ work.description || '这本书暂时没有提供简介。' }}
            </p>
            <button v-if="(work.description || '').length > 170" class="ol-read-more" type="button" @click="expandedDescription = !expandedDescription">{{ expandedDescription ? '收起' : '阅读更多' }}⌄</button>

            <div class="ol-work-metadata" id="work-details">
              <div><span>出版日期</span><strong>{{ edition?.publicationYear ?? '暂无信息' }}</strong></div>
              <div><span>出版商</span><strong>{{ edition?.publisher || '暂无信息' }}</strong></div>
              <div><span>语言</span><strong>{{ languageLabels[edition?.languageCode] ?? edition?.languageCode ?? '暂无信息' }}</strong></div>
              <div><span>ISBN</span><strong>{{ edition?.isbn || '暂无信息' }}</strong></div>
            </div>
            <p class="ol-work-edition-note">当前记录包含 {{ editions.length }} 个版本。<a href="#work-editions">查看所有版本 ↓</a></p>
          </section>

          <section id="work-editions" class="ol-editions-section">
            <div class="ol-editions-heading">
              <h2>版本</h2>
              <span>共 {{ editions.length }} 个版本</span>
            </div>
            <div v-if="edition" class="ol-edition-current">
              <label>
                <span>当前版本</span>
                <select :value="edition.id" @change="selectEdition">
                  <option v-for="item in editions" :key="item.id" :value="item.id">
                    {{ [item.publisher, item.publicationYear, languageLabels[item.languageCode] ?? item.languageCode].filter(Boolean).join(' · ') }}
                  </option>
                </select>
              </label>
            </div>
            <div v-if="editions.length" class="ol-editions-table-wrap">
              <table class="ol-editions-table">
                <thead><tr><th>版本</th><th>出版信息</th><th>可获得性</th></tr></thead>
                <tbody>
                  <tr v-for="item in editions" :key="item.id" :class="{ 'is-current': String(item.id) === String(edition?.id) }">
                    <td>
                      <a href="#work-overview" @click.prevent="router.replace({ query: { ...route.query, edition: String(item.id) } })">{{ work.title }}</a>
                      <small>{{ languageLabels[item.languageCode] ?? item.languageCode ?? '语言未知' }}</small>
                    </td>
                    <td>{{ item.publicationYear || '年份未知' }}<br><small>{{ item.publisher || '出版商未知' }}</small><small v-if="item.isbn">ISBN: {{ item.isbn }}</small></td>
                    <td><button type="button" class="ol-edition-borrow" @click="addToReadingList">{{ work.readingStatus ? '查看我的书籍' : '借阅' }}</button></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p v-else class="ol-edition-empty">目前没有可显示的版本信息。</p>
          </section>

          <section id="work-reviews" class="ol-work-lower-section"><h2>评价</h2><p>课程演示版本暂未提供读者评分。</p></section>
          <section id="work-lists" class="ol-work-lower-section"><h2>清单</h2><p><RouterLink to="/reading-list">在我的书籍中查看阅读清单</RouterLink></p></section>
          <section id="work-related" class="ol-work-lower-section"><h2>相关图书</h2><p><RouterLink :to="{ name: 'search', query: { q: work.authors?.[0]?.name || work.title } }">浏览更多相关书籍</RouterLink></p></section>
        </div>
      </div>
    </article>
  </AsyncContent>
</template>
