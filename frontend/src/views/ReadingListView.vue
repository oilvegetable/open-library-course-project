<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchJson } from '../api.js'
import AsyncContent from '../components/AsyncContent.vue'
import BookCover from '../components/BookCover.vue'
import { readingStatusLabels } from '../labels.js'
import { useResource } from '../use-resource.js'

const route = useRoute()
const filters = { '': '全部', ...readingStatusLabels }
const dateFormat = new Intl.DateTimeFormat('zh-HK', { dateStyle: 'medium', timeStyle: 'short' })
const path = computed(() => {
  const query = new URLSearchParams()
  const status = route.query.status
  for (const value of Array.isArray(status) ? status : [status]) {
    if (value != null) query.append('status', value)
  }
  return query.size ? `/reading-list?${query}` : '/reading-list'
})
const { data, error, loading, reload } = useResource(path)
const saving = ref(false)
const actionError = ref('')
const feedback = ref('')

async function write(entry, method, body) {
  saving.value = true
  actionError.value = ''
  feedback.value = ''

  try {
    await fetchJson(`/reading-list/${entry.work.id}`, { method, body })
    feedback.value = method === 'DELETE' ? '已从阅读清单移除。' : '已更新阅读状态。'
    reload()
  } catch (requestError) {
    actionError.value = requestError.message
  } finally {
    saving.value = false
  }
}

function changeStatus(entry, event) {
  const status = event.target.value
  event.target.value = entry.status
  if (status !== entry.status) write(entry, 'PATCH', { status })
}
</script>

<template>
  <h1>阅读清单</h1>
  <nav class="reading-filters" aria-label="按阅读状态筛选">
    <RouterLink
      v-for="(label, status) in filters"
      :key="status"
      :to="{ name: 'reading-list', query: status ? { status } : {} }"
      custom
      v-slot="{ href, navigate }"
    >
      <a
        :href="href"
        :aria-current="(route.query.status ?? '') === status ? 'page' : undefined"
        @click="navigate"
      >{{ label }}</a>
    </RouterLink>
  </nav>

  <p v-if="feedback" class="reading-feedback" role="status">{{ feedback }}</p>
  <p v-if="actionError" class="action-error" role="alert">{{ actionError }}</p>
  <AsyncContent :loading="loading" :error="error" @retry="reload">
    <div v-if="!data.items.length" class="notice">
      <p>{{ route.query.status ? '此阅读状态下暂无作品。' : '阅读清单暂无作品。' }}</p>
      <RouterLink v-if="!route.query.status" :to="{ name: 'search' }">浏览图书</RouterLink>
    </div>
    <ul v-else class="reading-entries">
      <li v-for="entry in data.items" :key="entry.work.id" class="reading-entry">
        <BookCover :book="entry.work" />
        <div class="entry-main">
          <RouterLink class="book-title" :to="{ name: 'work', params: { id: entry.work.id } }">{{ entry.work.title }}</RouterLink>
          <p v-if="entry.work.description">{{ entry.work.description }}</p>
          <time :datetime="entry.updatedAt">更新于 {{ dateFormat.format(new Date(entry.updatedAt)) }}</time>
        </div>
        <div class="entry-actions">
          <label>
            <span>阅读状态</span>
            <select
              :aria-label="`${entry.work.title} 阅读状态`"
              :value="entry.status"
              :disabled="saving"
              @change="changeStatus(entry, $event)"
            >
              <option v-for="(label, status) in readingStatusLabels" :key="status" :value="status">{{ label }}</option>
            </select>
          </label>
          <button
            type="button"
            class="button button-secondary remove-button"
            :aria-label="`移除 ${entry.work.title}`"
            :disabled="saving"
            @click="write(entry, 'DELETE')"
          >移除</button>
        </div>
      </li>
    </ul>
  </AsyncContent>
</template>
