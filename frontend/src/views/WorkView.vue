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
const edition = computed(() => {
  const editions = work.value?.editions ?? []
  return editions.find(item => String(item.id) === route.query.edition) ?? editions[0]
})
const saving = ref(false)
const actionError = ref('')
watch(path, () => { actionError.value = '' })

function selectEdition(event) {
  router.replace({ query: { ...route.query, edition: event.target.value } })
}

async function addToReadingList() {
  const currentPath = path.value
  const id = work.value.id
  saving.value = true
  actionError.value = ''

  try {
    await fetchJson(`/reading-list/${id}`, { method: 'PUT' })
    const result = await fetchJson(currentPath)
    if (currentPath === path.value) data.value = result
  } catch (requestError) {
    if (currentPath === path.value) actionError.value = requestError.message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <p class="back-link"><RouterLink :to="{ name: 'search' }">返回搜索</RouterLink></p>
  <AsyncContent :loading="loading" :error="error" @retry="reload">
    <article class="work-layout">
      <BookCover :book="work" />
      <div class="work-info">
        <h1>{{ work.title }}</h1>
        <ul v-if="work.authors.length" class="author-links work-authors" aria-label="作者">
          <li v-for="author in work.authors" :key="author.id">
            <RouterLink :to="{ name: 'author', params: { id: author.id } }">{{ author.name }}</RouterLink>
          </li>
        </ul>
        <p v-if="work.description" class="description">{{ work.description }}</p>

        <div class="reading-action">
          <button
            v-if="!work.readingStatus"
            type="button"
            class="button button-primary"
            :disabled="saving"
            @click="addToReadingList"
          >{{ saving ? '正在加入…' : '加入阅读清单' }}</button>
          <p v-else class="reading-state" role="status">
            阅读状态 <strong>{{ readingStatusLabels[work.readingStatus] }}</strong>
            <RouterLink :to="{ name: 'reading-list' }">查看阅读清单</RouterLink>
          </p>
          <p v-if="actionError" class="action-error" role="alert">{{ actionError }}</p>
        </div>

        <section class="edition-panel" aria-labelledby="editions-title">
          <h2 id="editions-title">出版版本</h2>
          <template v-if="edition">
            <label>
              <span>选择版本</span>
              <select :value="edition.id" @change="selectEdition">
                <option v-for="item in work.editions" :key="item.id" :value="item.id">
                  {{ [item.publisher, item.publicationYear, languageLabels[item.languageCode] ?? item.languageCode].filter(Boolean).join(' · ') }}
                </option>
              </select>
            </label>
            <dl class="edition-details">
              <div><dt>ISBN</dt><dd>{{ edition.isbn ?? '暂无资料' }}</dd></div>
              <div><dt>出版社</dt><dd>{{ edition.publisher ?? '暂无资料' }}</dd></div>
              <div><dt>出版年份</dt><dd>{{ edition.publicationYear ?? '暂无资料' }}</dd></div>
              <div><dt>出版语言</dt><dd>{{ languageLabels[edition.languageCode] ?? edition.languageCode }}</dd></div>
            </dl>
          </template>
          <p v-else>暂无出版版本。</p>
        </section>
      </div>
    </article>
  </AsyncContent>
</template>
