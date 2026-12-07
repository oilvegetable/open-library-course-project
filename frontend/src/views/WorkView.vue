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
  <p class="back-link"><RouterLink :to="{ name: 'search' }">← Back to search</RouterLink></p>
  <AsyncContent :loading="loading" :error="error" @retry="reload">
    <article class="work-layout">
      <BookCover :book="work" />
      <div class="work-info">
        <p class="section-kicker">Book details</p>
        <h1>{{ work.title }}</h1>
        <ul v-if="work.authors.length" class="author-links work-authors" aria-label="Authors">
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
          >{{ saving ? 'Adding…' : 'Add to My Books' }}</button>
          <p v-else class="reading-state" role="status">
            Reading status <strong>{{ readingStatusLabels[work.readingStatus] }}</strong>
            <RouterLink :to="{ name: 'reading-list' }">View My Books</RouterLink>
          </p>
          <p v-if="actionError" class="action-error" role="alert">{{ actionError }}</p>
        </div>

        <section class="edition-panel" aria-labelledby="editions-title">
          <h2 id="editions-title">Editions</h2>
          <template v-if="edition">
            <label>
              <span>Select an edition</span>
              <select :value="edition.id" @change="selectEdition">
                <option v-for="item in work.editions" :key="item.id" :value="item.id">
                  {{ [item.publisher, item.publicationYear, languageLabels[item.languageCode] ?? item.languageCode].filter(Boolean).join(' · ') }}
                </option>
              </select>
            </label>
            <dl class="edition-details">
              <div><dt>ISBN</dt><dd>{{ edition.isbn ?? 'Not available' }}</dd></div>
              <div><dt>Publisher</dt><dd>{{ edition.publisher ?? 'Not available' }}</dd></div>
              <div><dt>Publication year</dt><dd>{{ edition.publicationYear ?? 'Not available' }}</dd></div>
              <div><dt>Language</dt><dd>{{ languageLabels[edition.languageCode] ?? edition.languageCode }}</dd></div>
            </dl>
          </template>
          <p v-else>No editions are currently listed.</p>
        </section>
      </div>
    </article>
  </AsyncContent>
</template>
