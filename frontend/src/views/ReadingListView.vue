<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchJson } from '../api.js'
import AsyncContent from '../components/AsyncContent.vue'
import BookCover from '../components/BookCover.vue'
import { useResource } from '../use-resource.js'

const route = useRoute()
const { data, error, loading, reload } = useResource('/reading-list')
const savingId = ref(null)
const actionError = ref('')
const feedback = ref('')
const dateFormat = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' })
const shelves = [
  { status: 'reading', title: '正在阅读', linkText: '正在阅读' },
  { status: 'want_to_read', title: '想读', linkText: '想读' },
  { status: 'read', title: '已经阅读过的', linkText: '已经阅读过的' },
]
const entries = computed(() => Array.isArray(data.value?.items) ? data.value.items : [])
const selected = computed(() => {
  const value = Array.isArray(route.query.status) ? route.query.status[0] : route.query.status
  return shelves.some(s => s.status === value) ? value : ''
})
const counts = computed(() => Object.fromEntries(shelves.map(s => [s.status, entries.value.filter(e => e.status === s.status).length])))
const visibleShelves = computed(() => shelves.filter(s => !selected.value || s.status === selected.value))
const total = computed(() => entries.value.length)

async function write(entry, method, body) {
  savingId.value = entry.work.id
  actionError.value = ''
  feedback.value = ''
  try {
    await fetchJson(`/reading-list/${entry.work.id}`, { method, body })
    await reload()
    feedback.value = method === 'DELETE' ? '已从我的书籍中移除。' : '阅读状态已更新。'
  } catch (requestError) {
    actionError.value = requestError.message
  } finally {
    savingId.value = null
  }
}

function changeStatus(entry, event) {
  const status = event.target.value
  event.target.value = entry.status
  if (status !== entry.status) write(entry, 'PATCH', { status })
}

function inShelf(status) { return entries.value.filter(entry => entry.status === status) }
function formatDate(value) {
  if (!value) return ''
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '' : dateFormat.format(d)
}
</script>

<template>
  <div class="ol-reading-layout">
    <aside class="ol-reading-sidebar" aria-label="我的书籍导航">
      <div class="ol-reading-side-label">我的书架</div>
      <nav class="ol-reading-side-nav" aria-label="书籍分类">
        <RouterLink :to="{ name: 'reading-list' }" :aria-current="!selected ? 'page' : undefined">我的书籍</RouterLink>
      </nav>
      <div class="ol-reading-side-label">阅读状态</div>
      <nav class="ol-reading-side-nav" aria-label="按阅读状态筛选">
        <RouterLink
          v-for="shelf in shelves" :key="shelf.status"
          :to="{ name: 'reading-list', query: { status: shelf.status } }"
          :aria-current="selected === shelf.status ? 'page' : undefined"
        >
          <span>{{ shelf.linkText }}</span><span class="ol-reading-count">{{ counts[shelf.status] }}</span>
        </RouterLink>
      </nav>
      <div class="ol-reading-side-label">书籍管理</div>
      <nav class="ol-reading-side-nav">
        <RouterLink :to="{ name: 'search' }">浏览并添加书籍</RouterLink>
      </nav>
      <div class="ol-reading-side-label">我的清单</div>
      <p class="ol-reading-side-note">阅读清单使用本地演示数据；暂不支持自定义清单。</p>
    </aside>

    <section class="ol-reading-main" aria-labelledby="ol-reading-title">
      <div class="ol-reading-heading">
        <div class="ol-reading-avatar" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4.3 2.6-6.5 7-6.5s7 2.2 7 6.5"/></svg></div>
        <h1 id="ol-reading-title">演示用户 <span class="ol-reading-angle">›</span> <span>书籍</span></h1>
        <span class="ol-reading-total">{{ total }} 本已保存</span>
      </div>
      <div class="ol-reading-tools"><RouterLink :to="{ name: 'search' }">浏览书籍并添加到书架</RouterLink><span class="ol-reading-privacy">本地演示书架</span></div>
      <p v-if="feedback" class="reading-feedback" role="status">{{ feedback }}</p>
      <p v-if="actionError" class="action-error" role="alert">{{ actionError }}</p>

      <AsyncContent :loading="loading" :error="error" @retry="reload">
        <div v-if="!total && !selected" class="ol-reading-intro">你的书架目前是空的。<RouterLink :to="{ name: 'search' }">浏览图书</RouterLink>，将感兴趣的作品添加到书架。</div>
        <div class="ol-reading-sections">
          <section v-for="shelf in visibleShelves" :key="shelf.status" class="ol-reading-shelf">
            <h2>
              <RouterLink :to="{ name: 'reading-list', query: { status: shelf.status } }">{{ shelf.title }}</RouterLink>
              <span v-if="inShelf(shelf.status).length" class="ol-reading-section-count">({{ inShelf(shelf.status).length }})</span>
            </h2>
            <p v-if="!inShelf(shelf.status).length" class="ol-reading-empty">这个书架是空的</p>
            <ul v-else class="ol-reading-book-list">
              <li v-for="entry in inShelf(shelf.status)" :key="entry.work.id" class="ol-reading-book-row">
                <RouterLink :to="{ name: 'work', params: { id: entry.work.id } }" class="ol-reading-book-cover" :aria-label="`查看${entry.work.title}的详情`"><BookCover :book="entry.work" /></RouterLink>
                <div class="ol-reading-book-info">
                  <RouterLink class="ol-reading-book-title" :to="{ name: 'work', params: { id: entry.work.id } }">{{ entry.work.title }}</RouterLink>
                  <p v-if="entry.work.description" class="ol-reading-book-desc">{{ entry.work.description }}</p>
                  <p v-if="formatDate(entry.updatedAt)" class="ol-reading-book-date">最近更新：{{ formatDate(entry.updatedAt) }}</p>
                </div>
                <div class="ol-reading-book-actions">
                  <label :for="`reading-status-${entry.work.id}`">阅读状态</label>
                  <select :id="`reading-status-${entry.work.id}`" :value="entry.status" :disabled="savingId !== null" @change="changeStatus(entry, $event)">
                    <option value="want_to_read">想读</option>
                    <option value="reading">正在阅读</option>
                    <option value="read">已读</option>
                  </select>
                  <button type="button" :disabled="savingId !== null" @click="write(entry, 'DELETE')">移除</button>
                </div>
              </li>
            </ul>
          </section>
        </div>
      </AsyncContent>
    </section>
  </div>
</template>
